// v12.123 (test-actions-lit-boundary): actions.js literacy buy-path — 0 dedicated unit coverage
// (actions.js покрывает buyLiteracy одним happy-path кейсом; territory_actions/foodcap_actions —
// полный buy-pattern. Здесь: literacyCost-обёртка + buyLiteracy buy-pуть, паттерн v12.121/v12.122).
// literacyCost (sciCost-обёртка 1×10^L) + buyLiteracy (buy-pуть).
const { makeAPI } = require('./test_env.js');

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}
const EPS = (() => { const P = makeAPI(null, '{ EPS: () => CONFIG.UI.EPSILON }'); return P.EPS(); })(); // v12.131: EPS из CONFIG (единая точка)
function approx(a, b) { return Math.abs(a - b) < EPS; }

// L1: literacyCost — sciCost-обёртка (1 × 10^level, config.js — единая точка)
{ const API = makeAPI(null, '{ literacyCost, DEFAULT: () => DEFAULT_STATE, LIT: () => CONFIG.LIT }');
  const L = API.LIT();
  check('L1a: literacyCost(0) = BASE_COST (1)', API.literacyCost(0) === L.BASE_COST && L.BASE_COST === 1);
  check('L1b: literacyCost(1) = base×mult (10)', approx(API.literacyCost(1), L.BASE_COST * L.COST_MULT));
  check('L1c: literacyCost(10) = base×mult^10 finite (1e10)', approx(API.literacyCost(10), L.BASE_COST * Math.pow(L.COST_MULT, 10)) && Number.isFinite(API.literacyCost(10)));
  check('L1d: literacyCost(MAX-1=399) = 10^399 Infinity (float64 overflow — паттерн scicost S5)', !Number.isFinite(API.literacyCost(L.MAX_LEVEL - 1)));
  check('L1e: literacyCost(400) = 10^400 Infinity (за MAX — только формула)', !Number.isFinite(API.literacyCost(L.MAX_LEVEL)));
  check('L1f: монотонно растёт (0<1<5<10)', API.literacyCost(10) > API.literacyCost(5) && API.literacyCost(5) > API.literacyCost(1) && API.literacyCost(1) > API.literacyCost(0)); }

// L2: buy — sci 10, lit 0 → deduct 1, level 1
{ const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, buyLiteracy }');
  API.setState({ ...API.DEFAULT(), science: 10, literacyLevel: 0 });
  API.buyLiteracy();
  const s = API.state();
  check('L2a: buy — level 0→1', s.literacyLevel === 1);
  check('L2b: buy — sci 10→9 (cost 1)', s.science === 9); }

// L3: maxed (lit = MAX) → no-op + logMsg «макс» (v12.82, CODING_RULES 12)
{ const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, buyLiteracy, log: () => log, LIT: () => CONFIG.LIT }');
  API.setState({ ...API.DEFAULT(), science: 1e9, literacyLevel: API.LIT().MAX_LEVEL });
  const before = API.log().length;
  API.buyLiteracy();
  const s = API.state();
  check('L3a: maxed — level нетронуто', s.literacyLevel === API.LIT().MAX_LEVEL);
  check('L3b: maxed — sci нетронуто', s.science === 1e9);
  check('L3c: maxed — logMsg «макс»', API.log().slice(0, API.log().length - before).some(l => l.includes('макс'))); }

// L4: sci < cost → no-op (sci 0.5 < 1, payScience strict <)
{ const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, buyLiteracy }');
  API.setState({ ...API.DEFAULT(), science: 0.5, literacyLevel: 0 });
  API.buyLiteracy();
  const s = API.state();
  check('L4a: sci 0.5 < 1 — level нетронуто', s.literacyLevel === 0);
  check('L4b: sci 0.5 < 1 — sci нетронуто', s.science === 0.5); }

// L5: sci = cost ровно → покупается (payScience: sci < cost — строго)
{ const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, buyLiteracy }');
  API.setState({ ...API.DEFAULT(), science: 1, literacyLevel: 0 });
  API.buyLiteracy();
  const s = API.state();
  check('L5a: sci = cost (1) — level 0→1', s.literacyLevel === 1);
  check('L5b: sci = cost (1) — sci 1→0', s.science === 0); }

// L6: buy на non-zero level — cost растёт (lit 1: 1×10 = 10)
{ const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, buyLiteracy, LIT: () => CONFIG.LIT }');
  API.setState({ ...API.DEFAULT(), science: 50, literacyLevel: 1 });
  API.buyLiteracy();
  const s = API.state();
  check('L6a: lit 1→2', s.literacyLevel === 2);
  check('L6b: sci 50→40 (cost 10)', approx(s.science, 50 - 1 * API.LIT().COST_MULT)); }

console.log('---');
console.log('literacy_actions.js: ' + (failures === 0 ? 'ALL PASS' : failures + ' FAIL'));
process.exit(failures ? 1 : 0);
