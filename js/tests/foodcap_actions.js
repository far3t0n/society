// v12.122 (test-foodcap-actions): foodcap.js — buy-path 0 unit coverage (actions.js покрывает формулы,
// foodcap_boundary — cap-математику; здесь buyYield-путь + yieldCost-обёртка, паттерн v12.121/v12.118).
// yieldCost (sciCost-обёртка 100×1.2^L) + buyYield (buy-pуть).
const { makeAPI } = require('./test_env.js');

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}
const EPS = (() => { const P = makeAPI(null, '{ EPS: () => CONFIG.UI.EPSILON }'); return P.EPS(); })(); // v12.131: EPS из CONFIG (единая точка)
function approx(a, b) { return Math.abs(a - b) < EPS; }

// Y1: yieldCost — sciCost-обёртка (100 × 1.2^level, config.js — единая точка)
{ const API = makeAPI(null, '{ yieldCost, DEFAULT: () => DEFAULT_STATE, YLD: () => CONFIG.YLD }');
  const Y = API.YLD();
  check('Y1a: yieldCost(0) = BASE_COST (100)', API.yieldCost(0) === Y.BASE_COST && Y.BASE_COST === 100);
  check('Y1b: yieldCost(1) = base×mult (120)', approx(API.yieldCost(1), Y.BASE_COST * Y.COST_MULT));
  check('Y1c: yieldCost(10) = base×mult^10 finite', approx(API.yieldCost(10), Y.BASE_COST * Math.pow(Y.COST_MULT, 10)) && Number.isFinite(API.yieldCost(10)));
  check('Y1d: yieldCost(MAX-1=39) finite (1.2^39)', Number.isFinite(API.yieldCost(Y.MAX_LEVEL - 1)));
  check('Y1e: монотонно растёт (0<1<5<10)', API.yieldCost(10) > API.yieldCost(5) && API.yieldCost(5) > API.yieldCost(1) && API.yieldCost(1) > API.yieldCost(0)); }

// Y2: buy — sci 200, yld 0 → deduct 100, level 1
{ const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, buyYield }');
  API.setState({ ...API.DEFAULT(), science: 200, yieldLevel: 0 });
  API.buyYield();
  const s = API.state();
  check('Y2a: buy — level 0→1', s.yieldLevel === 1);
  check('Y2b: buy — sci 200→100 (cost 100)', s.science === 100); }

// Y3: maxed (yld = MAX) → no-op + logMsg «макс» (v12.82, CODING_RULES 12)
{ const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, buyYield, log: () => log, YLD: () => CONFIG.YLD }');
  API.setState({ ...API.DEFAULT(), science: 1e9, yieldLevel: API.YLD().MAX_LEVEL });
  const before = API.log().length;
  API.buyYield();
  const s = API.state();
  check('Y3a: maxed — level нетронуто', s.yieldLevel === API.YLD().MAX_LEVEL);
  check('Y3b: maxed — sci нетронуто', s.science === 1e9);
  check('Y3c: maxed — logMsg «макс»', API.log().slice(0, API.log().length - before).some(l => l.includes('макс'))); }

// Y4: sci < cost → no-op (sci 99 < 100, payScience strict <)
{ const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, buyYield }');
  API.setState({ ...API.DEFAULT(), science: 99, yieldLevel: 0 });
  API.buyYield();
  const s = API.state();
  check('Y4a: sci 99 < 100 — level нетронуто', s.yieldLevel === 0);
  check('Y4b: sci 99 < 100 — sci нетронуто', s.science === 99); }

// Y5: sci = cost ровно → покупается (payScience: sci < cost — строго)
{ const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, buyYield }');
  API.setState({ ...API.DEFAULT(), science: 100, yieldLevel: 0 });
  API.buyYield();
  const s = API.state();
  check('Y5a: sci = cost (100) — level 0→1', s.yieldLevel === 1);
  check('Y5b: sci = cost (100) — sci 100→0', s.science === 0); }

// Y6: buy на non-zero level — cost растёт (yld 1: 100×1.2 = 120)
{ const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, buyYield, YLD: () => CONFIG.YLD }');
  API.setState({ ...API.DEFAULT(), science: 500, yieldLevel: 1 });
  API.buyYield();
  const s = API.state();
  check('Y6a: yld 1→2', s.yieldLevel === 2);
  check('Y6b: sci 500→380 (cost 120)', approx(s.science, 500 - 100 * API.YLD().COST_MULT)); }

console.log('---');
console.log('foodcap_actions.js: ' + (failures === 0 ? 'ALL PASS' : failures + ' FAIL'));
process.exit(failures ? 1 : 0);
