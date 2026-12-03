// test-costcurve-v2-boundary (v12.75): boundary-тесты cost-кривых (sciCost — единая формула, v12.74).
// Покрытие: level=0 (старт), maxed finite, монотонность до MAX_LEVEL, formula cost(1)=base*mult.
// test-costcurve-boundary (v12.46): T1-T8 — короткие интервалы (0..10); здесь — границы.
// v12.75: C4 — 10^400 = Infinity (float64 overflow, LIT.COST_MULT=10 × MAX_LEVEL=400):
// документированный boundary, не баг — cost maxed-уровня недостижим (игрок maxed при cap,
// а формула корректна до overflow). YLD/TERR — finite (1.2^40, 1.5^10 — в float64).
const { makeAPI } = require('./test_env.js');
const API = makeAPI(['foodcap.js','territory.js'], '{ state: () => state, setState: s => { state = s; }, yieldCost, territoryCost, literacyCost, foodCapSlots, territoryCapSlots, DEFAULT: () => DEFAULT_STATE, YLD: () => CONFIG.YLD, TERR: () => CONFIG.TERR, LIT: () => CONFIG.LIT }');

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

// --- C1-C3: cost(0) = base (pow(mult, 0) = 1) — старт ---
{ check('C1: literacyCost(0) = LIT.BASE_COST', API.literacyCost(0) === API.LIT().BASE_COST);
  check('C2: yieldCost(0) = YLD.BASE_COST', API.yieldCost(0) === API.YLD().BASE_COST);
  check('C3: territoryCost(0) = TERR.BASE_COST', API.territoryCost(0) === API.TERR().BASE_COST); }

// --- C4-C6: cost на MAX_LEVEL ---
// C4: 10^400 → Infinity (float64 overflow) — зафиксирован как ожидаемый boundary.
// C5/C6: YLD 1.2^40, TERR 1.5^10 — finite.
{ check('C4: literacyCost(MAX=400) = Infinity (10^400 overflow, float64 boundary)',
        API.literacyCost(API.LIT().MAX_LEVEL) === Infinity);
  check('C5: yieldCost(MAX=40) finite (не Infinity)', Number.isFinite(API.yieldCost(API.YLD().MAX_LEVEL)));
  check('C6: territoryCost(MAX=10) finite (не Infinity)', Number.isFinite(API.territoryCost(API.TERR().MAX_LEVEL))); }

// --- C7: монотонность на ВСЁМ диапазоне finite-зоны (все 3 кривые) ---
{ const curves = [
      { name: 'literacy', f: API.literacyCost, max: API.LIT().MAX_LEVEL },
      { name: 'yield', f: API.yieldCost, max: API.YLD().MAX_LEVEL },
      { name: 'territory', f: API.territoryCost, max: API.TERR().MAX_LEVEL } ];
  for (const c of curves) {
      let mono = true;
      for (let l = 0; l < c.max - 1; l++) {
          const a = c.f(l), b = c.f(l + 1);
          // v12.75: на высоких LIT-уровнях Infinity — монотонность в finite-зоне
          if (!Number.isFinite(a) || !Number.isFinite(b)) break;
          if (b <= a) { mono = false; break; }
      }
      check('C7-' + c.name + ': монотонность cost(l+1) > cost(l) в finite-зоне', mono);
  } }

// --- C8: cost(1) = base*mult (первый шаг — проверка формулы sciCost) ---
{ check('C8a: literacyCost(1) = LIT.BASE_COST * LIT.COST_MULT', API.literacyCost(1) === API.LIT().BASE_COST * API.LIT().COST_MULT);
  check('C8b: yieldCost(1) = YLD.BASE_COST * YLD.COST_MULT', API.yieldCost(1) === API.YLD().BASE_COST * API.YLD().COST_MULT);
  check('C8c: territoryCost(1) = TERR.BASE_COST * TERR.COST_MULT', API.territoryCost(1) === API.TERR().BASE_COST * API.TERR().COST_MULT); }

process.exit(failures ? 1 : 0);
