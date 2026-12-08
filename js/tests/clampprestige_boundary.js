// v12.477: clampPrestige() (js/prestige.js:20) edge-кейсы C1-C15.
// Gap: math.js (3 теста: 10/40/100), prestige_boundary T1 (4 теста: 0/CAP/CAP+1/10),
// prestige v12.9 (3 теста: 0/40/41), prestige_n_clamp_boundary (doPrestige-контракт).
// НЕТ: отрицательные, дробные, Infinity, NaN, overflow 1e308, idempotent ×3, purity,
//边界 n=CAP-1/CAP+1 строгая граница, CONFIG.PRESTIGE.CAP как единая точка.
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, clampPrestige, prestigeN, prestigeMult, DEFAULT: () => DEFAULT_STATE, CONFIG: () => CONFIG, EPS: () => CONFIG.UI.EPSILON }');
const C = API.CONFIG();
const CAP = C.PRESTIGE.CAP;

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

// C1-C3: базовые — n < CAP → n
check('C1: clamp(0) → 0', API.clampPrestige(0) === 0);
check('C2: clamp(1) → 1', API.clampPrestige(1) === 1);
check('C3: clamp(CAP-1) → CAP-1', API.clampPrestige(CAP - 1) === CAP - 1);

// C4-C6: граница — n >= CAP → CAP
check('C4: clamp(CAP) → CAP (граница, строгая >=)', API.clampPrestige(CAP) === CAP);
check('C5: clamp(CAP+1) → CAP', API.clampPrestige(CAP + 1) === CAP);
check('C6: clamp(CAP+100) → CAP', API.clampPrestige(CAP + 100) === CAP);

// C7-C9: отрицательные — Math.min(n, CAP) → n (не клампит вниз)
check('C7: clamp(-1) → -1 (min не клампит отрицательные)', API.clampPrestige(-1) === -1);
check('C8: clamp(-100) → -100', API.clampPrestige(-100) === -100);
check('C9: clamp(-0) → -0 (минус-ноль сохранён)', API.clampPrestige(-0) === -0);

// C10-C12: дробные — Math.min(d, CAP) → d (не floor/round)
check('C10: clamp(10.5) → 10.5 (дробный, не floor)', API.clampPrestige(10.5) === 10.5);
check('C11: clamp(CAP-0.5) → CAP-0.5', API.clampPrestige(CAP - 0.5) === CAP - 0.5);
check('C12: clamp(CAP+0.5) → CAP (clamp дробный)', API.clampPrestige(CAP + 0.5) === CAP);

// C13-C14: special — Infinity, NaN
check('C13: clamp(Infinity) → CAP (Math.min(Inf, CAP) = CAP)', API.clampPrestige(Infinity) === CAP);
check('C14: clamp(NaN) → NaN (Math.min(NaN, x) = NaN)', Number.isNaN(API.clampPrestige(NaN)));

// C15: overflow — 1e308 > CAP → CAP
check('C15: clamp(1e308) → CAP (overflow clamp)', API.clampPrestige(1e308) === CAP);

// C16-C17: idempotent ×2/×3
check('C16: clamp(CAP+5) ×2 → CAP (идемпотент)', API.clampPrestige(API.clampPrestige(CAP + 5)) === CAP);
check('C17: clamp(10) ×3 → 10 (идемпотент, n<CAP)', API.clampPrestige(API.clampPrestige(API.clampPrestige(10))) === 10);

// C18: purity — CONFIG не мутирован
const capBefore = C.PRESTIGE.CAP;
API.clampPrestige(999);
check('C18: CONFIG.PRESTIGE.CAP не мутирован (purity)', C.PRESTIGE.CAP === capBefore);

// C19: CAP как единая точка — clamp(CAP) = CONFIG.PRESTIGE.CAP
check('C19: clamp(CAP) = CONFIG.PRESTIGE.CAP (единая точка)', API.clampPrestige(CAP) === C.PRESTIGE.CAP);

// C20: монотонность — n1 < n2 < CAP → clamp(n1) < clamp(n2)
const n1 = 5, n2 = 15;
check('C20: монотонность clamp(5) < clamp(15), clamp(15) = 15', 
    API.clampPrestige(n1) < API.clampPrestige(n2) && API.clampPrestige(n2) === n2);

console.log('---');
console.log('clampprestige_boundary.js: ' + (failures === 0 ? 'ALL PASS' : failures + ' FAIL'));
process.exit(failures ? 1 : 0);