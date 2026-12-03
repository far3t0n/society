// v12.124 (test-actions-cost-boundary): sciCost + cost-обёртки — boundary.
// sciCost (actions.js — ЕДИНАЯ точка cost-формулы v12.74) — прямой unit-coverage:
// costcurve_v2_boundary.js покрывает только cost() (config), а не sciCost.
// Обёртки (literacyCost/yieldCost/territoryCost) — buy-pути покрыты
// (literacy/foodcap/territory_actions, v12.121-123), здесь — cost-арифметика.
const { makeAPI } = require('./test_env.js');

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}
const EPS = (() => { const P = makeAPI(null, '{ EPS: () => CONFIG.UI.EPSILON }'); return P.EPS(); })(); // v12.131: EPS из CONFIG (единая точка)
function approx(a, b) { return Math.abs(a - b) < EPS; }

// C1: sciCost прямая арифметика — base × mult^level
{ const API = makeAPI(null, '{ sciCost }');
  check('C1a: sciCost(10,2,0) = 10', API.sciCost(10, 2, 0) === 10);
  check('C1b: sciCost(10,2,3) = 80', API.sciCost(10, 2, 3) === 80);
  check('C1c: sciCost(100,1.2,1) = 120 (YLD-пара)', approx(API.sciCost(100, 1.2, 1), 120));
  check('C1d: sciCost(500,1.5,1) = 750 (TERR-пара)', approx(API.sciCost(500, 1.5, 1), 750));
  check('C1e: sciCost(1,10,1) = 10 (LIT-пара)', API.sciCost(1, 10, 1) === 10); }

// C2: дробный результат (YLD 1.2^level) — не round/floor
{ const API = makeAPI(null, '{ sciCost }');
  check('C2a: sciCost(100,1.2,2) = 144 (finite, целое)', approx(API.sciCost(100, 1.2, 2), 144));
  check('C2b: sciCost(100,1.2,3) = 172.8 (дробный)', approx(API.sciCost(100, 1.2, 3), 172.8));
  check('C2c: sciCost(500,1.5,10) finite', Number.isFinite(API.sciCost(500, 1.5, 10))); }

// C3: base=0 → 0 на любом level (в т.ч. Infinity-safe: 0×Infinity=NaN НЕ возникает, 0^level=0)
{ const API = makeAPI(null, '{ sciCost }');
  check('C3a: sciCost(0,1.2,5) = 0', API.sciCost(0, 1.2, 5) === 0);
  check('C3b: sciCost(0,10,400) = NaN (0×Infinity — IEEE754, формула без guard — паттерн scicost S5)', Number.isNaN(API.sciCost(0, 10, 400))); }

// C4: mult=1 → flat (base на всех уровнях)
{ const API = makeAPI(null, '{ sciCost }');
  check('C4a: sciCost(7,1,0) = 7', API.sciCost(7, 1, 0) === 7);
  check('C4b: sciCost(7,1,100) = 7 (flat)', API.sciCost(7, 1, 100) === 7); }

// C5: level<0 — формула (без guard, только арифметика): 10×2^-1 = 5
{ const API = makeAPI(null, '{ sciCost }');
  check('C5: sciCost(10,2,-1) = 5 (формула, отрицательный level)', approx(API.sciCost(10, 2, -1), 5)); }

// C6: float64 overflow — sciCost = sciCost-обёртка формулы (паттерн scicost S5)
{ const API = makeAPI(null, '{ sciCost }');
  check('C6a: sciCost(1,10,307) finite (1e307 < MAX)', Number.isFinite(API.sciCost(1, 10, 307)));
  check('C6b: sciCost(1,10,309) Infinity (overflow)', !Number.isFinite(API.sciCost(1, 10, 309))); }

// C7: обёртки 1:1 с sciCost (config-константы — единая точка, v12.74)
{ const API = makeAPI(null, '{ sciCost, literacyCost, yieldCost, territoryCost, LIT: () => CONFIG.LIT, YLD: () => CONFIG.YLD, TERR: () => CONFIG.TERR }');
  for (const lvl of [0, 1, 5, 17]) {
      check('C7a: literacyCost(' + lvl + ') = sciCost(LIT)', API.literacyCost(lvl) === API.sciCost(API.LIT().BASE_COST, API.LIT().COST_MULT, lvl));
      check('C7b: yieldCost(' + lvl + ') = sciCost(YLD)', approx(API.yieldCost(lvl), API.sciCost(API.YLD().BASE_COST, API.YLD().COST_MULT, lvl)));
      check('C7c: territoryCost(' + lvl + ') = sciCost(TERR)', approx(API.territoryCost(lvl), API.sciCost(API.TERR().BASE_COST, API.TERR().COST_MULT, lvl))); } }

// C8: игровая зона — монотонность и конкретные значения (LIT level 10 = 1e10)
{ const API = makeAPI(null, '{ literacyCost, yieldCost, territoryCost }');
  check('C8a: literacyCost(10) = 1e10', API.literacyCost(10) === 1e10);
  check('C8b: yieldCost(0) = 100 (BASE_COST)', API.yieldCost(0) === 100);
  check('C8c: territoryCost(0) = 500 (BASE_COST)', API.territoryCost(0) === 500);
  check('C8d: territory монотон (0<1<10)', API.territoryCost(10) > API.territoryCost(1) && API.territoryCost(1) > API.territoryCost(0)); }

process.exit(failures === 0 ? 0 : 1);
