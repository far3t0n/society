// test-setroleslider-edge-boundary: setRoleSlider() — edge-случаи, не покрытые существующими тестами.
// Gap: setRoleSlider() покрыта только косвенно через setSlider dispatch (setslider_split_boundary R1-R7).
// Здесь: прямые unit-тесты на саму функцию — value=0/>labor/negative/дробные, pinned/not-pinned.
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, setRoleSlider, EPS: () => CONFIG.UI.EPSILON }');

const EPS = API.EPS();
let pass = 0, fail = 0;
function check(name, cond, detail) {
    if (cond) { pass++; console.log('PASS ' + name); }
    else { fail++; console.log('FAIL ' + name + (detail !== undefined ? ' [' + detail + ']' : '')); }
}

const base = () => ({ people: 100, woodWorkers: 0, priests: 0, territoryLevel: 0, yieldLevel: 0, science: 0, literacyLevel: 0, tick: 0, runSci: 0, prestige: 0 });

// --- E1: value=0 → ww=0 (pinned, wood) ---
{ API.setState({ ...base(), people: 100 });
  API.setRoleSlider('wood', 0, 100, true);
  const s = API.state();
  check('E1: wood value=0 pinned → ww=0', Math.abs(s.woodWorkers) < EPS, s.woodWorkers);
  check('E1: wood value=0 pinned → pr=0', Math.abs(s.priests) < EPS, s.priests); }

// --- E2: value=0 → pr=0 (pinned, sci) ---
{ API.setState({ ...base(), people: 100 });
  API.setRoleSlider('sci', 0, 100, true);
  const s = API.state();
  check('E2: sci value=0 pinned → ww=0', Math.abs(s.woodWorkers) < EPS, s.woodWorkers);
  check('E2: sci value=0 pinned → pr=0', Math.abs(s.priests) < EPS, s.priests); }

// --- E3: value > labor → clamp к labor (pinned, wood) ---
// v12.507 (task 043): wood ≤ people/4 → при p=100, wood_max=25
{ API.setState({ ...base(), people: 100 });
  API.setRoleSlider('wood', 150, 100, true);
  const s = API.state();
  check('E3: wood value=150 labor=100 pinned → ww=25 (clamp people/4)', Math.abs(s.woodWorkers - 25) < EPS, s.woodWorkers);
  check('E3: wood value=150 labor=100 pinned → pr=0', Math.abs(s.priests) < EPS, s.priests); }

// --- E4: value > labor → clamp к labor (pinned, sci) ---
{ API.setState({ ...base(), people: 100 });
  API.setRoleSlider('sci', 200, 100, true);
  const s = API.state();
  check('E4: sci value=200 labor=100 pinned → pr=100 (clamp labor)', Math.abs(s.priests - 100) < EPS, s.priests);
  check('E4: sci value=200 labor=100 pinned → ww=0', Math.abs(s.woodWorkers) < EPS, s.woodWorkers); }

// --- E5: value < 0 → clamp к 0 (pinned, wood) ---
{ API.setState({ ...base(), people: 100 });
  API.setRoleSlider('wood', -50, 100, true);
  const s = API.state();
  check('E5: wood value=-50 pinned → ww=0 (clamp 0)', Math.abs(s.woodWorkers) < EPS, s.woodWorkers);
  check('E5: wood value=-50 pinned → pr=0', Math.abs(s.priests) < EPS, s.priests); }

// --- E6: value < 0 → clamp к 0 (pinned, sci) ---
{ API.setState({ ...base(), people: 100 });
  API.setRoleSlider('sci', -30, 100, true);
  const s = API.state();
  check('E6: sci value=-30 pinned → pr=0 (clamp 0)', Math.abs(s.priests) < EPS, s.priests);
  check('E6: sci value=-30 pinned → ww=0', Math.abs(s.woodWorkers) < EPS, s.woodWorkers); }

// --- E7: дробный value → round (pinned, wood) ---
// v12.507 (task 043): wood ≤ people/4 → при p=100, wood_max=25
{ API.setState({ ...base(), people: 100 });
  API.setRoleSlider('wood', 24.7, 100, true);
  const s = API.state();
  check('E7: wood value=24.7 pinned → ww=25 (round+clamp)', Math.abs(s.woodWorkers - 25) < EPS, s.woodWorkers); }

// --- E8: дробный value → round (pinned, sci) ---
{ API.setState({ ...base(), people: 100 });
  API.setRoleSlider('sci', 52.3, 100, true);
  const s = API.state();
  check('E8: sci value=52.3 pinned → pr=52 (round)', Math.abs(s.priests - 52) < EPS, s.priests); }

// --- E9: not-pinned, ww=20, pr=30, value=25 → ww=25 (clamp с учётом other: labor=100, max=70) ---
// v12.507 (task 043): wood ≤ people/4 → при p=100, wood_max=25
{ API.setState({ ...base(), people: 100, woodWorkers: 20, priests: 30 });
  API.setRoleSlider('wood', 25, 100, false);
  const s = API.state();
  check('E9: wood not-pinned value=25 ww=20 pr=30 → ww=25 (clamp people/4)', Math.abs(s.woodWorkers - 25) < EPS, s.woodWorkers);
  check('E9: wood not-pinned value=25 → pr=30 (other не тронут)', Math.abs(s.priests - 30) < EPS, s.priests); }

// --- E10: not-pinned, value > labor-other → clamp ---
// v12.507 (task 043): wood ≤ people/4 → при p=100, wood_max=25
{ API.setState({ ...base(), people: 100, woodWorkers: 20, priests: 60 });
  API.setRoleSlider('wood', 100, 100, false);
  const s = API.state();
  // clampRoleValue(100, 100, 60) = min(100, max(0, 100-60)) = 40 → кламп до 25 (people/4)
  check('E10: wood not-pinned value=100 ww=20 pr=60 → ww=25 (clamp people/4)', Math.abs(s.woodWorkers - 25) < EPS, s.woodWorkers);
  check('E10: wood not-pinned value=100 → pr=60 (other не тронут)', Math.abs(s.priests - 60) < EPS, s.priests); }

// --- E11: sci not-pinned → симметрия (other=ww, clamp с учётом ww) ---
{ API.setState({ ...base(), people: 100, woodWorkers: 50, priests: 20 });
  API.setRoleSlider('sci', 80, 100, false);
  const s = API.state();
  // clampRoleValue(80, 100, 50) = min(80, max(0, 100-50)) = 50
  check('E11: sci not-pinned value=80 ww=50 pr=20 → pr=50 (clamp labor-ww)', Math.abs(s.priests - 50) < EPS, s.priests);
  check('E11: sci not-pinned value=80 → ww=50 (other не тронут)', Math.abs(s.woodWorkers - 50) < EPS, s.woodWorkers); }

// --- E12: labor < 100 (people=50) → clamp к labor ---
// v12.507 (task 043): wood ≤ people/4 → при p=50, wood_max=12
{ API.setState({ ...base(), people: 50 });
  API.setRoleSlider('wood', 80, 50, true);
  const s = API.state();
  check('E12: wood value=80 labor=50 → ww=12 (clamp people/4)', Math.abs(s.woodWorkers - 12) < EPS, s.woodWorkers); }

// --- E13: value=labor ровно (pinned, wood) ---
// v12.507 (task 043): wood ≤ people/4 → при p=100, wood_max=25
{ API.setState({ ...base(), people: 100 });
  API.setRoleSlider('wood', 100, 100, true);
  const s = API.state();
  check('E13: wood value=100 labor=100 → ww=25 (clamp people/4)', Math.abs(s.woodWorkers - 25) < EPS, s.woodWorkers);
  check('E13: wood value=100 labor=100 → pr=0', Math.abs(s.priests) < EPS, s.priests); }

// --- E14: labor=0 (people=0) → ww=0 ---
{ API.setState({ ...base(), people: 0 });
  API.setRoleSlider('wood', 10, 0, true);
  const s = API.state();
  check('E14: wood value=10 labor=0 → ww=0 (clamp labor=0)', Math.abs(s.woodWorkers) < EPS, s.woodWorkers); }

// --- E15: which='wood' vs 'sci' — симметрия (pinned, value=25) ---
// v12.507 (task 043): wood ≤ people/4 → при p=100, wood_max=25
{ API.setState({ ...base(), people: 100 });
  API.setRoleSlider('wood', 25, 100, true);
  const s1 = API.state();
  API.setState({ ...base(), people: 100 });
  API.setRoleSlider('sci', 40, 100, true);
  const s2 = API.state();
  check('E15: wood=25 pinned → ww=25 pr=0', Math.abs(s1.woodWorkers - 25) < EPS && Math.abs(s1.priests) < EPS);
  check('E15: sci=40 pinned → ww=0 pr=40 (симметрия)', Math.abs(s2.woodWorkers) < EPS && Math.abs(s2.priests - 40) < EPS); }

console.log('\n' + pass + ' PASS, ' + fail + ' FAIL');
process.exit(fail > 0 ? 1 : 0);
