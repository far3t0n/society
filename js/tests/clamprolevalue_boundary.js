// v12.204 (refactor-slider-validation): clampRoleValue unit-тесты
// B1-B6: единая точка клампа значений ролей (убран дубль inline в setSlider)

const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, clampRoleValue, clampSliderValue }');
let failures = 0;
function check(name, cond) { console.log((cond ? 'PASS' : 'FAIL') + '  ' + name); if (!cond) failures++; }

// B1: value в диапазоне — value=30, labor=100, other=20 → 30 (min(30, 80)=30)
{
  API.setState({ ...API.DEFAULT(), woodWorkers: 30, priests: 20 });
  const v = API.clampRoleValue(30, 100, 20);
  check('B1: clampRoleValue(30, 100, 20) = 30', v === 30);
}

// B2: value превышает доступный остаток — value=100, labor=100, other=30 → 70 (min(100, 70)=70)
{
  API.setState({ ...API.DEFAULT(), woodWorkers: 100, priests: 30 });
  const v = API.clampRoleValue(100, 100, 30);
  check('B2: clampRoleValue(100, 100, 30) = 70 (clamp к labor-other)', v === 70);
}

// B3: value отрицательный — value=-10, labor=100, other=0 → 0 (max(0, round(min(-10, 100))))
{
  API.setState({ ...API.DEFAULT() });
  const v = API.clampRoleValue(-10, 100, 0);
  check('B3: clampRoleValue(-10, 100, 0) = 0 (clamp нижний)', v === 0);
}

// B4: NaN из DOM → 0 (v11.93 контракт)
{
  API.setState({ ...API.DEFAULT() });
  const v = API.clampRoleValue(NaN, 100, 20);
  check('B4: clampRoleValue(NaN, 100, 20) = 0 (NaN-guard)', v === 0);
}

// B5: Infinity из DOM → 0 (v11.93 контракт)
{
  API.setState({ ...API.DEFAULT() });
  const v = API.clampRoleValue(Infinity, 100, 20);
  check('B5: clampRoleValue(Infinity, 100, 20) = 0 (Infinity-guard)', v === 0);
}

// B6: labor дробный (eff>1), value дробный — round ПОСЛЕ min (v12.7 контракт)
// labor=121.2, other=20 → max=101.2, value=105 → min(105, 101.2)=101.2 → round=101
{
  API.setState({ ...API.DEFAULT(), people: 120, literacyLevel: 1, woodWorkers: 0, priests: 20 });
  const labor = 120 * 1.01; // 121.2 (lit1 → eff=1.01)
  const v = API.clampRoleValue(105, labor, 20);
  check('B6: clampRoleValue(105, 121.2, 20) = 101 (round после min, labor дробный)', v === 101);
}

// B7: otherValue превышает labor — value=50, labor=100, other=120 → 0 (max(0, 100-120)=0)
{
  API.setState({ ...API.DEFAULT(), woodWorkers: 50, priests: 120 });
  const v = API.clampRoleValue(50, 100, 120);
  check('B7: clampRoleValue(50, 100, 120) = 0 (other > labor → 0)', v === 0);
}

// B8: value=0 — value=0, labor=100, other=50 → 0 (min(0, 50)=0)
{
  API.setState({ ...API.DEFAULT(), woodWorkers: 0, priests: 50 });
  const v = API.clampRoleValue(0, 100, 50);
  check('B8: clampRoleValue(0, 100, 50) = 0', v === 0);
}

// B9: 1:1 со setSlider контракт (W2 из sliders.js тестов)
// setSlider('wood', 150) при labor=100 → wood=100
{
  API.setState({ ...API.DEFAULT(), woodWorkers: 0, priests: 0 });
  const labor = 100;
  const v = API.clampRoleValue(150, labor, 0);
  check('B9: clampRoleValue(150, 100, 0) = 100 (clamp к labor, 1:1 setSlider)', v === 100);
}

// B10: 1:1 со setSlider контракт (W5 из sliders.js тестов)
// setSlider('wood', -5) → wood=0
{
  API.setState({ ...API.DEFAULT() });
  const v = API.clampRoleValue(-5, 100, 0);
  check('B10: clampRoleValue(-5, 100, 0) = 0 (1:1 setSlider)', v === 0);
}

console.log(failures === 0 ? '\nALL PASS' : '\n' + failures + ' FAILURES');
process.exit(failures === 0 ? 0 : 1);