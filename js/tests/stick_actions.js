// v12.118 (test-stick-actions): stickBonusLabor (stick.js — 0 coverage) + payScience (actions.js) — v12.16: фабрика из test_env.js.
const { makeAPI } = require('./test_env.js');

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}
const _E = makeAPI(null, '{ EPS: () => CONFIG.UI.EPSILON }'); // v12.131: EPS из CONFIG (единая точка)
function approx(a, b) { return Math.abs(a - b) < _E.EPS(); }

// S1: stickBonusLabor = consumed × 1/3 × eff — consumed = min(production, people, cap).
// p=100, ww=25 → production = min(100,100)=100 → consumed=100 → 100 × 1/3 × 1.1 (lit10 = eff 1.1)
{ const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, stickBonusLabor, getLaborEff, foodCapSlots, payScience, logMsg: () => log }');
  API.setState({ ...API.state(), people: 100, woodWorkers: 25, literacyLevel: 10, science: 0 });
  check('S1: getLaborEff lit10 = 1.1', approx(API.getLaborEff(), 1.1));
  check('S1: stickBonusLabor p100/ww25/eff1.1 = 100×1/3×1.1', approx(API.stickBonusLabor(), 100 / 3 * 1.1)); }

// S2: p=0 → consumed=0 → bonus=0
{ const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, stickBonusLabor }');
  API.setState({ ...API.state(), people: 0, woodWorkers: 0 });
  check('S2: stickBonusLabor p=0 → 0', API.stickBonusLabor() === 0); }

// S3: consumed ограничен cap (foodCapSlots base=120) — p=200, ww=50 → production=200, consumed=min(200,200,120)=120
{ const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, stickBonusLabor, foodCapSlots, getLaborEff }');
  API.setState({ ...API.state(), people: 200, woodWorkers: 50, literacyLevel: 0 });
  check('S3: cap base = 120', API.foodCapSlots() === 120);
  check('S3: consumed от cap → 120×1/3×1.0', approx(API.stickBonusLabor(), 120 / 3)); }

// S4: payScience — sci < cost → no-op (fn не вызван, science не тратится)
{ const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, payScience, logMsg: () => log }');
  API.setState({ ...API.state(), science: 5 });
  let applied = false;
  API.payScience(10, () => { applied = true; });
  check('S4: sci<cost → fn не вызван', applied === false);
  check('S4: sci<cost → science не тронут', API.state().science === 5); }

// S5: payScience — sci >= cost → deduct + fn вызван
{ const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, payScience, logMsg: () => log }');
  API.setState({ ...API.state(), science: 10, literacyLevel: 3 });
  let applied = false;
  API.payScience(10, () => { applied = true; API.setState({ ...API.state(), literacyLevel: API.state().literacyLevel + 1 }); });
  check('S5: sci>=cost → fn вызван', applied === true);
  check('S5: sci>=cost → deduct (10-10=0)', API.state().science === 0);
  check('S5: apply применён (lit 3→4)', API.state().literacyLevel === 4); }

process.exit(failures === 0 ? 0 : 1);
