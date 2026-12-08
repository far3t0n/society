// v12.208 (test-sliderclamp-boundary): clampSliderValue() unit-тесты
// C1-C10: единая точка клампа значения ползунка (v12.3, js/sliders.js).
// Пара к clamprolevalue_boundary.js (v12.204) — clampRoleValue().
// Контракты: NaN/Infinity → 0 (guard), строка коэрсится (v12.205),
// round ПОСЛЕ min (v12.7: labor дробный при eff>1), нижний кламп 0.

const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, clampSliderValue, setSlider }');
let failures = 0;
function check(name, cond) { console.log((cond ? 'PASS' : 'FAIL') + '  ' + name); if (!cond) failures++; }
const S = API.state;

// C1: value в диапазоне — (30, labor=100) → 30
{
  const v = API.clampSliderValue(30, 100);
  check('C1: clampSliderValue(30, 100) = 30', v === 30);
}

// C2: value превышает labor — (150, 100) → 100 (clamp верхний)
{
  const v = API.clampSliderValue(150, 100);
  check('C2: clampSliderValue(150, 100) = 100 (clamp к labor)', v === 100);
}

// C3: отрицательное — (-5, 100) → 0 (max(0, ...))
{
  const v = API.clampSliderValue(-5, 100);
  check('C3: clampSliderValue(-5, 100) = 0 (clamp нижний)', v === 0);
}

// C4: NaN → 0 (NaN-guard, v11.93 контракт)
{
  const v = API.clampSliderValue(NaN, 100);
  check('C4: clampSliderValue(NaN, 100) = 0 (NaN-guard)', v === 0);
}

// C5: Infinity → 0 (Infinity-guard)
{
  const v = API.clampSliderValue(Infinity, 100);
  check('C5: clampSliderValue(Infinity, 100) = 0 (Infinity-guard)', v === 0);
}

// C6: строка из DOM ('50') → 50 (v12.205: Number() коэрсия до проверки finite)
{
  const v = API.clampSliderValue('50', 100);
  check('C6: clampSliderValue("50", 100) = 50 (string коэрсия)', v === 50);
}

// C6.5: нечисловая строка ('abc') → 0 (Number('abc') = NaN → guard)
{
  const v = API.clampSliderValue('abc', 100);
  check('C6.5: clampSliderValue("abc", 100) = 0 (NaN-guard после коэрсии)', v === 0);
}

// C7: labor дробный (eff>1) — round ПОСЛЕ min (v12.7):
// labor=121.2, value=105 → min(105, 121.2)=105 → round=105 (value целое, round не меняет)
{
  const v = API.clampSliderValue(105, 121.2);
  check('C7: clampSliderValue(105, 121.2) = 105 (value < labor)', v === 105);
}

// C7.5: labor дробный, value дробный — round после min:
// labor=100.4, value=100.6 → min=100.4 → round=100
{
  const v = API.clampSliderValue(100.6, 100.4);
  check('C7.5: clampSliderValue(100.6, 100.4) = 100 (round после min)', v === 100);
}

// C8: value=0 → 0
{
  const v = API.clampSliderValue(0, 100);
  check('C8: clampSliderValue(0, 100) = 0', v === 0);
}

// C9: labor=0 — (50, 0) → 0 (min(50, 0)=0)
{
  const v = API.clampSliderValue(50, 0);
  check('C9: clampSliderValue(50, 0) = 0 (labor=0)', v === 0);
}

// C10: 1:1 со setSlider контракт — setSlider('wood', 150) при labor=100 → wood=25 (clamp people/4)
// v12.507 (task 043): wood ≤ people/4 → при p=100, wood_max=25
{
  API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 0, priests: 0 });
  API.setSlider('wood', 150);
  check('C10: setSlider(wood,150) labor=100 → woodWorkers=25 (clamp people/4)', S().woodWorkers === 25);
}

// C10.5: 1:1 — setSlider('sci', -5) → priests=0
{
  API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 0, priests: 0 });
  API.setSlider('sci', -5);
  check('C10.5: setSlider(sci,-5) → priests=0', S().priests === 0);
}

console.log(failures === 0 ? '\nALL PASS' : '\n' + failures + ' FAILURES');
process.exit(failures === 0 ? 0 : 1);