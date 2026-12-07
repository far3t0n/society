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

// --- v12.174 (test-donut-frac-boundary): дробные people (v12.92 fractional) F1-F10 ---
// Gap: D1-D5 только целые values (0, 10, 100, 120). v12.92 добавил дробные people
// (остаток <1 остаётся в people) — дробные % в donut не покрыты.
{ API.setState({ ...API.DEFAULT(), people: 100.5 });
  check('F1: people=100.5, cap=120 → foodPct=83.75 (точная дробь)',
    Math.abs(API.donutFoodPct(120) - 83.75) < API.EPS(), String(API.donutFoodPct(120))); }

{ API.setState({ ...API.DEFAULT(), people: 119.5 });
  const fp = API.donutFoodPct(120);
  check('F2: people=119.5 → foodPct≈99.58 (почти 100)',
    Math.abs(fp - (119.5 / 120) * 100) < API.EPS(), String(fp));
  check('F2: foodPct > 99 (wall-зона)', fp > 99, String(fp)); }

{ API.setState({ ...API.DEFAULT(), people: 100.5, woodWorkers: 10 });
  // production = min(10×4, 100.5) = 40, cons = min(40, 100.5, 120) = 40 → cons/people×100 = 39.8
  // foodPct = 83.75 → clamp: woodPct = min(100−83.75, 39.8) = 16.25
  const fp = API.donutFoodPct(120);
  const wp = API.donutWoodPct(fp);
  check('F3: people=100.5, ww=10 → woodPct=100-foodPct (clamp)',
    Math.abs(wp - (100 - fp)) < API.EPS(), 'wp=' + wp + ' fp=' + fp); }

{ API.setState({ ...API.DEFAULT(), people: 100.5, woodWorkers: 30 });
  // production = min(30×4, 100.5) = 100.5, cons = min(100.5, 100.5, 120) = 100.5
  // cons/people×100 = 100 → clamp: woodPct = 100 − 83.75 = 16.25
  const fp = API.donutFoodPct(120);
  const wp = API.donutWoodPct(fp);
  check('F4: cons=people (дробные) → woodPct=100-foodPct (clamp)',
    Math.abs(wp - (100 - fp)) < API.EPS(), 'wp=' + wp + ' fp=' + fp); }

{ const g = API.donutGradient(83.75, 16.25);
  check('F5: gradient(83.75, 16.25) — дробные сегменты 0-83.75-100',
    g === 'conic-gradient(#4aff8a 0% 83.75%, #2a4a2a 83.75% 100%, #1a1a2e 100% 100%)', g); }

{ const g = API.donutGradient(99.58, 0.42);
  check('F6: gradient(99.58, 0.42) — wall-зона 0-99.58-100',
    g.includes('0% 99.58%') && g.includes('99.58% 100%'), g); }

{ API.setState({ ...API.DEFAULT(), people: 0.5 });
  check('F7: people=0.5 → foodPct≈0.42 (дробный min)',
    Math.abs(API.donutFoodPct(120) - (0.5 / 120) * 100) < API.EPS(), String(API.donutFoodPct(120))); }

{ API.setState({ ...API.DEFAULT(), people: 100.5, woodWorkers: 0 });
  // production = 0, cons = 0 → cons/people = 0 → woodPct = 0 (нет дровосеков)
  check('F8: people=100.5, ww=0 → woodPct=0',
    API.donutWoodPct(API.donutFoodPct(120)) === 0, String(API.donutWoodPct(API.donutFoodPct(120)))); }

{ API.setState({ ...API.DEFAULT(), people: 0.25 });
  const fp = API.donutFoodPct(120);
  check('F9: people=0.25 → foodPct≈0.208 (малый остаток)',
    Math.abs(fp - (0.25 / 120) * 100) < API.EPS(), String(fp));
  check('F9: gradient(0.208, 0) — почти пустой donut',
    API.donutGradient(fp, 0).includes('0% ' + fp + '%'), ''); }

console.log(failures === 0 ? '\nALL PASS' : '\n' + failures + ' FAILURES');
process.exit(failures === 0 ? 0 : 1);
