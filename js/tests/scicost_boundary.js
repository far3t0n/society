// test-scicost-boundary (v12.99): boundary-тесты sciCost (actions.js — ЕДИНАЯ точка cost-формулы, v12.74).
// test-costcurve-v2-boundary (v12.75) покрывает cost(0)/MAX/monotonicity/cost(1) через обёртки;
// здесь — сама sciCost + обёртки-конструкты на границах:
//   S1: sciCost(10, 2, 0) = 10 (pow=1, любой base/mult)
//   S2: sciCost(500, 1.5, 3) = 1687.5 (дробный результат — без round)
//   S3: sciCost(10, 10, 307) finite (10^307 — верх float64), sciCost(10, 10, 308) = Infinity (overflow)
//   S4: sciCost(0, 10, 5) = 0 (base=0 — кривая мёртвая, не NaN)
//   S5: sciCost(10, 1, 99) = 10 (mult=1 — плоская кривая)
//   S6: sciCost(10, 2, -1) = 5 (отрицательный level — pow корректен; в игре level >= 0, boundary)
//   S7: sciCost(1, 10, 10) = 10^10 finite (LIT-кривая на level 10 — игровая зона)
//   S8: literacyCost(307/308) finite (10^308=1e308 — верх float64), literacyCost(309) = Infinity (MAX=400 давно за границей)
//   S9: yieldCost(39) finite (1.2^39), territoryCost(9) finite (1.5^9) — MAX-1 finite для всех 3 кривых
//   S10: sciCost(10, 10, 5) = literacyCost(5) (обёртка = 1:1 sciCost, CONFIG.LIT)
const { makeAPI } = require('./test_env.js');
const API = makeAPI(['actions.js'], '{ sciCost, literacyCost, yieldCost, territoryCost, LIT: () => CONFIG.LIT, YLD: () => CONFIG.YLD, TERR: () => CONFIG.TERR }');

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

// --- S1-S2: формула base*mult^level (дробность, без round) ---
{ check('S1: sciCost(10,2,0) = 10 (pow(mult,0)=1)', API.sciCost(10, 2, 0) === 10);
  check('S2: sciCost(500,1.5,3) = 1687.5 (дробный, без round)', API.sciCost(500, 1.5, 3) === 1687.5); }

// --- S3: float64 overflow boundary: 10^307 finite, 10^308 Infinity ---
{ check('S3a: sciCost(10,10,307) finite (10^307 — верх float64)', Number.isFinite(API.sciCost(10, 10, 307)));
  check('S3b: sciCost(10,10,308) = Infinity (10^308 — overflow)', API.sciCost(10, 10, 308) === Infinity); }

// --- S4: base=0 — мёртвая кривая, не NaN ---
{ check('S4: sciCost(0,10,5) = 0 (base=0 → 0, не NaN)', API.sciCost(0, 10, 5) === 0); }

// --- S5: mult=1 — плоская кривая ---
{ check('S5: sciCost(10,1,99) = 10 (mult=1 → base всегда)', API.sciCost(10, 1, 99) === 10); }

// --- S6: отрицательный level (в игре level >= 0; boundary: pow корректен) ---
{ check('S6: sciCost(10,2,-1) = 5 (level<0 → base/mult)', API.sciCost(10, 2, -1) === 5); }

// --- S7: игровая зона LIT-кривой (level 10) ---
{ check('S7: sciCost(1,10,10) = 10^10 (LIT level 10 — finite)', API.sciCost(1, 10, 10) === 1e10); }

// --- S8: LIT-кривая на границе overflow: 10^308 finite (1e308 — верх float64), 10^309 Infinity ---
{ check('S8a: literacyCost(307) finite (10^307 — верх float64)', Number.isFinite(API.literacyCost(307)));
  check('S8b: literacyCost(309) = Infinity (10^309 — overflow)', API.literacyCost(309) === Infinity); }

// --- S9: MAX-1 finite для YLD/TERR (1.2^39, 1.5^9) ---
{ check('S9a: yieldCost(MAX-1=39) finite (1.2^39)', Number.isFinite(API.yieldCost(API.YLD().MAX_LEVEL - 1)));
  check('S9b: territoryCost(MAX-1=9) finite (1.5^9)', Number.isFinite(API.territoryCost(API.TERR().MAX_LEVEL - 1))); }

// --- S10: обёртка = 1:1 sciCost (literacyCost(l) = sciCost(LIT.BASE_COST, LIT.COST_MULT, l)) ---
{ check('S10: literacyCost(5) = sciCost(LIT.base, LIT.mult, 5)',
        API.literacyCost(5) === API.sciCost(API.LIT().BASE_COST, API.LIT().COST_MULT, 5)); }

console.log('---');
console.log(failures === 0 ? 'ALL PASS (scicost_boundary)' : failures + ' FAILED');
process.exit(failures ? 1 : 0);
