// v12.121 (test-territory-actions): territory.js — 0 unit coverage.
// territoryCost (actions.js sciCost-обёртка) + expandTerritory (buy-pуть).
// Паттерн v12.118 (test-stick-actions): фабрика из test_env.js.
const { makeAPI } = require('./test_env.js');

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}
const EPS = (() => { const P = makeAPI(null, '{ EPS: () => CONFIG.UI.EPSILON }'); return P.EPS(); })(); // v12.131: EPS из CONFIG (единая точка)
function approx(a, b) { return Math.abs(a - b) < EPS; }

// T1: territoryCost — sciCost-обёртка (500 × 1.5^level, config.js — единая точка)
{ const API = makeAPI(null, '{ territoryCost, DEFAULT: () => DEFAULT_STATE, TERR: () => CONFIG.TERR }');
  const T = API.TERR();
  check('T1a: territoryCost(0) = BASE_COST (500)', API.territoryCost(0) === T.BASE_COST && T.BASE_COST === 500);
  check('T1b: territoryCost(1) = base×mult (750)', approx(API.territoryCost(1), T.BASE_COST * T.COST_MULT));
  check('T1c: territoryCost(10) = base×mult^10 finite', approx(API.territoryCost(10), T.BASE_COST * Math.pow(T.COST_MULT, 10)) && Number.isFinite(API.territoryCost(10)));
  check('T1d: монотонно растёт (0<1<5<10)', API.territoryCost(10) > API.territoryCost(5) && API.territoryCost(5) > API.territoryCost(1) && API.territoryCost(1) > API.territoryCost(0)); }

// T2: buy — sci 1000, terr 0 → deduct 500, level 1
{ const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, expandTerritory }');
  API.setState({ ...API.DEFAULT(), science: 1000, territoryLevel: 0 });
  API.expandTerritory();
  const s = API.state();
  check('T2a: buy — level 0→1', s.territoryLevel === 1);
  check('T2b: buy — sci 1000→500 (cost 500)', s.science === 500); }

// T3: maxed (terr = MAX) → no-op + logMsg «макс» (v12.82, CODING_RULES 12)
{ const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, expandTerritory, log: () => log, TERR: () => CONFIG.TERR }');
  API.setState({ ...API.DEFAULT(), science: 1e9, territoryLevel: API.TERR().MAX_LEVEL });
  const before = API.log().length;
  API.expandTerritory();
  const s = API.state();
  check('T3a: maxed — level нетронуто', s.territoryLevel === API.TERR().MAX_LEVEL);
  check('T3b: maxed — sci нетронуто', s.science === 1e9);
  check('T3c: maxed — logMsg «макс»', API.log().slice(0, API.log().length - before).some(l => l.includes('макс'))); }

// T4: sci < cost → no-op (sci 499 < 500, payScience strict <)
{ const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, expandTerritory }');
  API.setState({ ...API.DEFAULT(), science: 499, territoryLevel: 0 });
  API.expandTerritory();
  const s = API.state();
  check('T4a: sci 499 < 500 — level нетронуто', s.territoryLevel === 0);
  check('T4b: sci 499 < 500 — sci нетронуто', s.science === 499); }

// T5: sci = cost ровно → покупается (payScience: sci < cost — строго)
{ const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, expandTerritory }');
  API.setState({ ...API.DEFAULT(), science: 500, territoryLevel: 0 });
  API.expandTerritory();
  const s = API.state();
  check('T5a: sci = cost (500) — level 0→1', s.territoryLevel === 1);
  check('T5b: sci = cost (500) — sci 500→0', s.science === 0); }

// T6: buy на non-zero level — cost растёт (terr 1: 500×1.5 = 750)
{ const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, expandTerritory, TERR: () => CONFIG.TERR }');
  API.setState({ ...API.DEFAULT(), science: 1000, territoryLevel: 1 });
  API.expandTerritory();
  const s = API.state();
  check('T6a: terr 1→2', s.territoryLevel === 2);
  check('T6b: sci 1000→250 (cost 750)', s.science === 250); }

console.log('---');
console.log('territory_actions.js: ' + (failures === 0 ? 'ALL PASS' : failures + ' FAIL'));
process.exit(failures ? 1 : 0);
