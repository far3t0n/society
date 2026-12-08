// test-setslider-split-boundary (v12.211): unit-тесты извлечённых хелперов setSlider.
// Таска: refactor-setslider-split.md — isPinned/setFoodSlider/setRoleSlider + dispatch.
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, setSlider, isPinned, setFoodSlider, setRoleSlider, laborTotal, DEFAULT: () => DEFAULT_STATE }');

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}
const S = () => API.state();
const base = () => API.DEFAULT();

// --- I1: isPinned — ww=0, pr=0 → true ---
{ API.setState({ ...base(), people: 100, woodWorkers: 0, priests: 0 });
  check('I1: isPinned ww=0 pr=0 → true', API.isPinned() === true); }

// --- I2: isPinned — ww>0 → false ---
{ API.setState({ ...base(), people: 100, woodWorkers: 10, priests: 0 });
  check('I2: isPinned ww=10 pr=0 → false', API.isPinned() === false); }

// --- I3: isPinned — pr>0 → false ---
{ API.setState({ ...base(), people: 100, woodWorkers: 0, priests: 5 });
  check('I3: isPinned ww=0 pr=5 → false', API.isPinned() === false); }

// --- I4: isPinned — оба >0 → false ---
{ API.setState({ ...base(), people: 100, woodWorkers: 10, priests: 5 });
  check('I4: isPinned ww=10 pr=5 → false', API.isPinned() === false); }

// --- F1: setFoodSlider — pinned, value < labor → unpin с новым food ---
{ API.setState({ ...base(), people: 100, woodWorkers: 0, priests: 0 }); // labor=100
  API.setFoodSlider(40, 100, true);
  check('F1: setFoodSlider(40,100,pinned) → wood/priests = splitRest(60)',
        S().woodWorkers === 30 && S().priests === 30); }

// --- F2: setFoodSlider — pinned, value = labor → no-op (guard value<labor) ---
{ API.setState({ ...base(), people: 100, woodWorkers: 0, priests: 0 });
  API.setFoodSlider(100, 100, true);
  check('F2: setFoodSlider(100,100,pinned) → no-op (ww=0 pr=0)',
        S().woodWorkers === 0 && S().priests === 0); }

// --- F3: setFoodSlider — pinned, value > labor → no-op ---
{ API.setState({ ...base(), people: 100, woodWorkers: 0, priests: 0 });
  API.setFoodSlider(150, 100, true);
  check('F3: setFoodSlider(150,100,pinned) → no-op',
        S().woodWorkers === 0 && S().priests === 0); }

// --- F4: setFoodSlider — not pinned → no-op (even value < labor) ---
{ API.setState({ ...base(), people: 100, woodWorkers: 20, priests: 10 });
  API.setFoodSlider(40, 100, false);
  check('F4: setFoodSlider(40,100,unpinned) → no-op (ww=20 pr=10)',
        S().woodWorkers === 20 && S().priests === 10); }

// --- R1: setRoleSlider — pinned, wood → mine=clamp(v,labor,0), other=0 ---
// v12.507 (task 043): wood ≤ people/4 → при p=100, wood_max=25
{ API.setState({ ...base(), people: 100, woodWorkers: 0, priests: 0 });
  API.setRoleSlider('wood', 25, 100, true);
  check('R1: setRoleSlider(wood,25,100,pinned) → ww=25 pr=0',
        S().woodWorkers === 25 && S().priests === 0); }

// --- R2: setRoleSlider — pinned, sci → priests=clamp, ww=0 ---
{ API.setState({ ...base(), people: 100, woodWorkers: 0, priests: 0 });
  API.setRoleSlider('sci', 25, 100, true);
  check('R2: setRoleSlider(sci,25,100,pinned) → ww=0 pr=25',
        S().woodWorkers === 0 && S().priests === 25); }

// --- R3: setRoleSlider — pinned, value > labor → clamp к labor ---
// v12.507 (task 043): wood ≤ people/4 → при p=100, wood_max=25
{ API.setState({ ...base(), people: 100, woodWorkers: 0, priests: 0 });
  API.setRoleSlider('wood', 150, 100, true);
  check('R3: setRoleSlider(wood,150,100,pinned) → ww=25 (clamp people/4)',
        S().woodWorkers === 25 && S().priests === 0); }

// --- R4: setRoleSlider — not pinned, wood → clamp с учётом other ---
// v12.507 (task 043): wood ≤ people/4 → при p=100, wood_max=25
{ API.setState({ ...base(), people: 100, woodWorkers: 20, priests: 30 }); // labor=100
  API.setRoleSlider('wood', 25, 100, false);
  // clampRoleValue(25, 100, 30) = min(25, 100-30)=25 → ww=25, pr не тронут
  check('R4: setRoleSlider(wood,25,100,unpinned) → ww=25 pr=30',
        S().woodWorkers === 25 && S().priests === 30); }

// --- R5: setRoleSlider — not pinned, sci → priests=clamp, ww не тронут ---
{ API.setState({ ...base(), people: 100, woodWorkers: 40, priests: 10 });
  API.setRoleSlider('sci', 35, 100, false);
  check('R5: setRoleSlider(sci,35,100,unpinned) → ww=40 pr=35',
        S().woodWorkers === 40 && S().priests === 35); }

// --- R6: setRoleSlider — not pinned, value > labor-other → clamp ---
// v12.507 (task 043): wood ≤ people/4 → при p=100, wood_max=25
{ API.setState({ ...base(), people: 100, woodWorkers: 20, priests: 60 });
  API.setRoleSlider('wood', 25, 100, false);
  // clampRoleValue(25, 100, 60) = min(25, 40) = 25 → ww=25, pr=60
  check('R6: setRoleSlider(wood,25,100,unpinned pr=60) → ww=25 pr=60',
        S().woodWorkers === 25 && S().priests === 60); }

// --- R7: setRoleSlider — not pinned, value=0 → ww=0 ---
{ API.setState({ ...base(), people: 100, woodWorkers: 50, priests: 20 });
  API.setRoleSlider('wood', 0, 100, false);
  check('R7: setRoleSlider(wood,0,100,unpinned) → ww=0 pr=20',
        S().woodWorkers === 0 && S().priests === 20); }

// --- D1: setSlider dispatch food (pinned) → unpin ---
{ API.setState({ ...base(), people: 100, woodWorkers: 0, priests: 0 });
  API.setSlider('food', 60);
  check('D1: setSlider(food,60) pinned → unpin split(40)=20/20',
        S().woodWorkers === 20 && S().priests === 20); }

// --- D2: setSlider dispatch wood (pinned) → role ---
// v12.507 (task 043): wood ≤ people/4 → при p=100, wood_max=25
{ API.setState({ ...base(), people: 100, woodWorkers: 0, priests: 0 });
  API.setSlider('wood', 25);
  check('D2: setSlider(wood,25) pinned → ww=25 pr=0',
        S().woodWorkers === 25 && S().priests === 0); }

// --- D3: setSlider dispatch sci (not pinned) → role ---
{ API.setState({ ...base(), people: 100, woodWorkers: 30, priests: 20 });
  API.setSlider('sci', 50);
  check('D3: setSlider(sci,50) unpinned → ww=30 pr=50',
        S().woodWorkers === 30 && S().priests === 50); }

console.log('\n' + (failures === 0 ? 'ALL PASS' : failures + ' FAILURES'));
process.exit(failures > 0 ? 1 : 0);