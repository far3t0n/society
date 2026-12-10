// test-sliders-boundary (v12.35, v12.39): boundary-тесты sliderSpecs + splitRestLabor + clampSliderValue.
// sliderSpecs: headless (foodcap/territory в extraFiles), v12.39.
const { makeAPI } = require('./test_env.js');
const API = makeAPI(['foodcap.js','territory.js'], '{ state: () => state, setState: s => { state = s; }, splitRestLabor, sliderSpecs, clampSliderValue, laborTotal, DEFAULT: () => DEFAULT_STATE, EPS: () => CONFIG.UI.EPSILON }');

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

// --- splitRestLabor: labor=0 → {wood:0, priests:0} ---
{ const r = API.splitRestLabor(0);
  check('splitRestLabor(0): wood=0', r.wood === 0);
  check('splitRestLabor(0): priests=0', r.priests === 0); }

// --- splitRestLabor: labor=1 → {wood:0, priests:1} (odd: priests gets remainder) ---
{ const r = API.splitRestLabor(1);
  check('splitRestLabor(1): wood=0', r.wood === 0);
  check('splitRestLabor(1): priests=1', r.priests === 1); }

// --- splitRestLabor: labor=2 → {wood:1, priests:1} (even: equal split) ---
{ const r = API.splitRestLabor(2);
  check('splitRestLabor(2): wood=1', r.wood === 1);
  check('splitRestLabor(2): priests=1', r.priests === 1); }

// --- splitRestLabor: labor=3 → {wood:1, priests=2} (odd: priests gets +1) ---
{ const r = API.splitRestLabor(3);
  check('splitRestLabor(3): wood=1', r.wood === 1);
  check('splitRestLabor(3): priests=2', r.priests === 2); }

// --- splitRestLabor: labor=10 → {wood:5, priests=5} (even) ---
{ const r = API.splitRestLabor(10);
  check('splitRestLabor(10): wood=5', r.wood === 5);
  check('splitRestLabor(10): priests=5', r.priests === 5); }

// --- splitRestLabor: sum = labor (invariant) ---
{ for (const labor of [0,1,2,3,4,5,7,10,13,100]) {
    const r = API.splitRestLabor(labor);
    check('splitRestLabor(' + labor + '): sum=labor', r.wood + r.priests === labor);
  } }

// --- clampSliderValue: NaN → 0 ---
{ check('clampSliderValue(NaN): 0', API.clampSliderValue(NaN, 10) === 0); }

// --- clampSliderValue: Infinity → 0 ---
{ check('clampSliderValue(Infinity): 0', API.clampSliderValue(Infinity, 10) === 0); }

// --- clampSliderValue: -Infinity → 0 ---
{ check('clampSliderValue(-Infinity): 0', API.clampSliderValue(-Infinity, 10) === 0); }

// --- clampSliderValue: negative → 0 ---
{ check('clampSliderValue(-5): 0', API.clampSliderValue(-5, 10) === 0); }

// --- clampSliderValue: value > labor → labor ---
{ check('clampSliderValue(15, 10): 10', API.clampSliderValue(15, 10) === 10); }

// --- clampSliderValue: value = labor (exact) → labor ---
{ check('clampSliderValue(10, 10): 10', API.clampSliderValue(10, 10) === 10); }

// --- clampSliderValue: value = 0 → 0 ---
{ check('clampSliderValue(0, 10): 0', API.clampSliderValue(0, 10) === 0); }

// --- clampSliderValue: fractional labor rounds (v12.7: round ПОСЛЕ min) ---
{ check('clampSliderValue(10.7, 10.7): 11', API.clampSliderValue(10.7, 10.7) === 11); }

// --- clampSliderValue: labor=0 → 0 ---
{ check('clampSliderValue(5, 0): 0', API.clampSliderValue(5, 0) === 0); }


// --- sliderSpecs: T1 pinned (ww=0, pr=0) — foodVal = labor, food.max = labor (B27) ---
{ API.setState({ ...API.state(), people: 100, woodWorkers: 0, priests: 0, literacyLevel: 0, territoryLevel: 0, yieldLevel: 0 });
  const s = API.sliderSpecs();
  check('sliderSpecs pinned: food.val = 100 (labor)', s.food.val === 100);
  check('sliderSpecs pinned: food.max = labor = 100 (v12.514: B27, cap не режет РАСПРЕДЕЛЕНИЕ)', s.food.max === 100);
  check('sliderSpecs pinned: food.pin = pin-mark', s.food.pinnedMark === '📌');
  // v12.205 (ui-sliders-broken): pinned → wood/sci max = labor (drag wood освобождает еду)
  check('sliderSpecs pinned: wood.max = labor (v12.205: drag wood освобождает еду)', s.wood.max === 100);
  check('sliderSpecs pinned: sci.max = labor (v12.205)', s.sci.max === 100); }

// --- sliderSpecs: T2 no-pin (ww=30, pr=10) — v12.286: foodVal = остаток (labor−ww−pr), maxOther = labor ---
{ API.setState({ ...API.state(), people: 100, woodWorkers: 30, priests: 10, literacyLevel: 0, territoryLevel: 0, yieldLevel: 0 });
  const s = API.sliderSpecs();
  check('sliderSpecs no-pin: food.val = 60 (остаток labor−ww−pr, v12.286)', s.food.val === 60);
  check('sliderSpecs no-pin: food.max = 100 (labor, v12.277)', s.food.max === 100);
  check('sliderSpecs no-pin: food.pin = non-pin mark', s.food.pinnedMark === '📍');
  check('sliderSpecs no-pin: wood.max = 90 (labor - priests)', s.wood.max === 90);
  check('sliderSpecs no-pin: sci.max = 70 (labor - ww)', s.sci.max === 70);
  check('sliderSpecs no-pin: wood.val = ww', s.wood.val === 30);
  check('sliderSpecs no-pin: sci.val = priests', s.sci.val === 10); }

// --- sliderSpecs: T3 labor=0 — все val=0, max=1 (MIN_MAX) ---
{ API.setState({ ...API.state(), people: 0, woodWorkers: 0, priests: 0 });
  const s = API.sliderSpecs();
  check('sliderSpecs labor=0: food.val = 0', s.food.val === 0);
  check('sliderSpecs labor=0: food.max = 1 (MIN_MAX)', s.food.max === 1);
  check('sliderSpecs labor=0: wood.max = 1 (MIN_MAX)', s.wood.max === 1);
  check('sliderSpecs labor=0: sci.max = 1 (MIN_MAX)', s.sci.max === 1); }

// --- sliderSpecs: T4 eff>1 (labor=101 < cap=120) pinned — foodVal = foodUsed = labor, food.max = labor (B27) ---
{ API.setState({ ...API.state(), people: 100, woodWorkers: 0, priests: 0, literacyLevel: 1, territoryLevel: 0, yieldLevel: 0 });
  const s = API.sliderSpecs();
  check('sliderSpecs eff>1 pinned: food.val = 101 (labor)', s.food.val === 101);
  check('sliderSpecs eff>1 pinned: food.max = labor = 101 (v12.514: B27)', s.food.max === 101); }

// --- sliderSpecs: T5 cap < labor (no-pin) — v12.514: food.max = labor (B27), val = остаток ---
{ API.setState({ ...API.state(), people: 100, woodWorkers: 40, priests: 0, literacyLevel: 100, territoryLevel: 0, yieldLevel: 0 });
  const s = API.sliderSpecs();
  check('sliderSpecs cap<labor no-pin: food.val = 160 (остаток labor-ww-pr, v12.514)', s.food.val === 160);
  check('sliderSpecs cap<labor no-pin: food.max = labor = 200 (v12.514: B27)', s.food.max === 200);
  check('sliderSpecs cap<labor no-pin: wood.max = 200 (labor)', s.wood.max === 200); }

console.log('---');
console.log(failures === 0 ? 'ALL PASS' : failures + ' FAIL');
process.exit(failures === 0 ? 0 : 1);
