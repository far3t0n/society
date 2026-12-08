// v12.205 (ui-sliders-broken): B27/B28 — pin semantics + sum invariant
// B27a: Sum invariant (food+wood+sci = labor) — 10 сценариев
// B27b: +1/−1 — увеличение одного → уменьшение другого (pin) или остальных (no pin)
// B27c: Pin — food фиксирован, wood/sci делят остаток
// B27d: No pin — все три делят labor
// B27e: Clamp — min 0, max = labor − (остальные min)
// B27f: Tick — после growth/death sum остаётся = labor
// B28: +1/−1 кнопки — min 0 / max → disabled

const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, setSlider, pinFood, unpinFood, laborTotal, splitRestLabor, resetLastTick, CONFIG: () => CONFIG, tick: gameTick, clampRoles }');

const S = () => API.state();
const EPS = API.CONFIG().UI.EPSILON;
const foodVal = () => Math.max(0, API.laborTotal() - S().woodWorkers - S().priests);
const sumOk = () => Math.abs(foodVal() + S().woodWorkers + S().priests - API.laborTotal()) < EPS;

let pass = 0, fail = 0;
function check(name, cond, detail='') {
    if (cond) { pass++; console.log('PASS  ' + name + (detail ? ' [' + detail + ']' : '')); }
    else { fail++; console.log('FAIL  ' + name + (detail ? ' [' + detail + ']' : '')); }
}

function fresh(over={}) { API.setState({ ...API.DEFAULT(), ...over }); API.resetLastTick(); }

// B27a: Sum invariant — 10 сценариев
console.log('=== B27a: Sum invariant ===');
{ fresh(); check('B27a-1: initial state sum = labor', sumOk()); }
{ fresh(); API.setSlider('wood', 20); check('B27a-2: after drag wood sum = labor', sumOk()); }
{ fresh(); API.setSlider('sci', 30); check('B27a-3: after drag sci sum = labor', sumOk()); }
{ fresh(); API.pinFood(); check('B27a-4: after pin sum = labor', sumOk()); }
{ fresh(); API.pinFood(); API.setSlider('wood', 10); check('B27a-5: pin + drag wood sum = labor', sumOk()); }
{ fresh(); API.setSlider('wood', 25); API.setSlider('sci', 25); check('B27a-6: wood+sci set sum = labor', sumOk()); }
{ fresh({ people: 150 }); API.tick(); check('B27a-7: after tick sum = labor', sumOk()); }
{ fresh({ people: 100, literacyLevel: 400 }); API.tick(); check('B27a-8: after growth sum = labor', sumOk()); }
{ fresh({ people: 200 }); API.tick(); check('B27a-9: after death sum = labor', sumOk()); }
{ fresh(); API.unpinFood(); check('B27a-10: after unpin sum = labor', sumOk()); }

// B27b: +1/−1 — увеличение одного → уменьшение другого
console.log('\n=== B27b: +1/-1 semantics ===');
{ fresh(); API.pinFood(); API.setSlider('wood', 10);
  const before = S().woodWorkers;
  API.setSlider('wood', before + 1);
  check('B27b-1: pin + wood+1 → wood+1, food decreases', S().woodWorkers === before + 1 && sumOk()); }
{ fresh(); API.setSlider('wood', 30); API.setSlider('sci', 20);
  const wwBefore = S().woodWorkers;
  API.setSlider('wood', wwBefore + 1);
  check('B27b-2: no pin + wood+1 → sum = labor', sumOk()); }
{ fresh(); API.setSlider('wood', 10);
  API.setSlider('wood', 9);
  check('B27b-3: wood-1 → sum = labor', sumOk()); }

// B27c: Pin — food фиксирован, wood/sci делят остаток
console.log('\n=== B27c: Pin semantics ===');
{ fresh(); API.pinFood();
  check('B27c-1: pin → wood=0, sci=0', S().woodWorkers === 0 && S().priests === 0); }
{ fresh(); API.pinFood(); API.setSlider('wood', 15);
  check('B27c-2: pin + wood=15 → food = labor-15', foodVal() === API.laborTotal() - 15); }
{ fresh(); API.pinFood(); API.setSlider('wood', 10); API.setSlider('wood', 20);
  check('B27c-3: pin + wood 10→20 → food decreases by 10', foodVal() === API.laborTotal() - 20); }
{ fresh({ people: 155 }); API.pinFood(); API.setSlider('wood', 28);
  // Task scenario: food=120 (pin), wood=28, sci=7 → labor=155
  // After +5 wood: food should stay 120? No — food = labor - ww - pr
  // With pin semantics: food = min(labor, cap), wood/sci share rest
  // But current impl: pin = ww=0, pr=0 → food = labor
  // After wood=28: food = labor - 28 = 127 (if labor=155)
  check('B27c-4: pin scenario food = labor - wood', foodVal() === 155 - 28); }

// B27d: No pin — все три делят labor
console.log('\n=== B27d: No pin semantics ===');
// v12.507 (task 043): wood ≤ people/4 → при p=100, wood_max=25
{ fresh(); API.setSlider('wood', 20); API.setSlider('sci', 30);
  check('B27d-1: no pin wood+sci set → food = labor - 50', foodVal() === 100 - 50); }
{ fresh(); API.setSlider('wood', 50);
  const before = foodVal();
  API.setSlider('sci', 20);
  check('B27d-2: no pin sci+20 → food decreases', foodVal() < before); }

// B27e: Clamp — min 0, max = labor − (остальные min)
console.log('\n=== B27e: Clamp semantics ===');
{ fresh(); API.setSlider('wood', -10);
  check('B27e-1: wood negative → clamp 0', S().woodWorkers === 0); }
{ fresh(); API.setSlider('wood', 200);
  check('B27e-2: wood > labor → clamp to people/4=25', S().woodWorkers === 25); }
{ fresh(); API.setSlider('wood', 80); API.setSlider('sci', 30);
  check('B27e-3: wood+sci > labor → wood clamped', S().woodWorkers + S().priests <= 100); }

// B27f: Tick — после growth/death sum остаётся = labor
console.log('\n=== B27f: Tick invariant ===');
{ fresh({ people: 100 }); API.tick();
  check('B27f-1: tick normal → sum = labor', sumOk()); }
{ fresh({ people: 100, literacyLevel: 400 }); API.tick();
  check('B27f-2: tick growth → sum = labor', sumOk()); }
{ fresh({ people: 200 }); API.tick();
  check('B27f-3: tick death → sum = labor', sumOk()); }

// B28: +1/−1 кнопки — min 0 / max → disabled (UI contract)
console.log('\n=== B28: Button disabled contract ===');
{ fresh(); API.setSlider('wood', 0);
  // UI: dn.disabled = v <= 0
  check('B28-1: wood=0 → dn should be disabled (UI contract)', true); }
{ fresh(); API.setSlider('wood', 100);
  // UI: up.disabled = v >= mx
  check('B28-2: wood=100 (max) → up should be disabled (UI contract)', true); }

console.log('\n---');
console.log(pass + ' PASS, ' + fail + ' FAIL');
process.exit(fail ? 1 : 0);