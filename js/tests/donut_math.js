// test-donut-math: donutFoodPct/donutWoodPct/donutGradient — 5 boundary-тестов.
// Чистая математика (ui.js), DOM не нужен. v12.16: фабрика из test_env.js.
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, donutFoodPct, donutWoodPct, donutGradient, EPS: () => CONFIG.UI.EPSILON }');

let failures = 0;
function check(name, cond, detail='') { console.log((cond ? 'PASS' : 'FAIL') + '  ' + name + (detail ? ' [' + detail + ']' : '')); if (!cond) failures++; }

// D1: people=0 → foodPct=0 (no NaN)
{ API.setState({ ...API.DEFAULT(), people: 0 });
  check('D1: people=0 → donutFoodPct=0 (no NaN)', API.donutFoodPct(120) === 0, String(API.donutFoodPct(120))); }

// D2: people=cap → foodPct=100, woodPct=0 (clamp 100-food)
{ API.setState({ ...API.DEFAULT(), people: 120, woodWorkers: 10 });
  const fp = API.donutFoodPct(120);
  check('D2: people=cap → foodPct=100', fp === 100, String(fp));
  check('D2: foodPct=100 → woodPct=0 (clamp)', API.donutWoodPct(fp) === 0, String(API.donutWoodPct(fp))); }

// D3: cons/people×100 > 100-foodPct → woodPct = 100-foodPct (clamp, не overflow)
{ API.setState({ ...API.DEFAULT(), people: 10, woodWorkers: 10 });
  // production = min(10*?, 10)=10, cons = min(10, 10, cap) = 10 → cons/people = 100%
  // foodPct = 10/120 ≈ 8.33 → clamp: woodPct = 100 - 8.33
  const fp = API.donutFoodPct(120);
  const wp = API.donutWoodPct(fp);
  check('D3: cons=people → woodPct = 100-foodPct (clamp)', Math.abs(wp - (100 - fp)) < API.EPS(), 'wp=' + wp + ' fp=' + fp); }

// D4: people=0, woodWorkers>0 → woodPct=0 (Math.max(1,people) guard, no NaN)
{ API.setState({ ...API.DEFAULT(), people: 0, woodWorkers: 5 });
  check('D4: people=0, ww=5 → donutWoodPct=0 (guard, no NaN)', API.donutWoodPct(0) === 0, String(API.donutWoodPct(0))); }

// D5: donutGradient(50,30) — конка 0-50-80-100 (структура строки)
{ const g = API.donutGradient(50, 30);
  check('D5: gradient конка 0-50-80-100',
    g === 'conic-gradient(#4aff8a 0% 50%, #2a4a2a 50% 80%, #1a1a2e 80% 100%)', g); }

console.log(failures === 0 ? '\nALL PASS' : '\n' + failures + ' FAILURES');
process.exit(failures === 0 ? 0 : 1);
