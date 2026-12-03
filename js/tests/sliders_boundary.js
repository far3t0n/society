// test-sliders-boundary (v12.35): boundary-тесты splitRestLabor + clampSliderValue.
// sliderSpecs — через syncSliderMaxVals (DOM-dependent, covered in sliders.js).
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, splitRestLabor, clampSliderValue, laborTotal, DEFAULT: () => DEFAULT_STATE, EPS: () => CONFIG.UI.EPSILON }');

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

console.log('---');
console.log(failures === 0 ? 'ALL PASS' : failures + ' FAIL');
process.exit(failures === 0 ? 0 : 1);
