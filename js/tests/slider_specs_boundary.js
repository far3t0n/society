// test-slider-specs-boundary (v12.57): boundary-тесты sliderSpecs (sliders.js).
// sliderSpecs — value/max/pinnedMark для 3 ползунков; hot-path (каждый тик, renderSliders).
const { makeAPI } = require('./test_env.js');
const API = makeAPI(['foodcap.js','territory.js'], '{ state: () => state, setState: s => { state = s; }, sliderSpecs, laborTotal, DEFAULT: () => DEFAULT_STATE, SLIDER: () => CONFIG.SLIDER }');

let failures = 0;
function check(name, cond) { console.log((cond ? 'PASS' : 'FAIL') + '  ' + name); if (!cond) failures++; }

// --- T1: pinned (ww=0, pr=0) — food.val = foodUsed, wood/sci max = labor - foodUsed ---
{ API.setState({ ...API.DEFAULT(), people: 100, literacyLevel: 0 }); // cap 120, labor 100 → foodUsed 100
  const s = API.sliderSpecs();
  check('T1: pinned — food.val = foodUsed (100)', s.food.val === 100);
  check('T1: pinned — food.max = 100', s.food.max === 100);
  // v12.205 (ui-sliders-broken): pinned → wood/sci max = labor (drag wood освобождает еду)
  check('T1: pinned — wood.max = labor (v12.205: drag wood освобождает еду)', s.wood.max === 100);
  check('T1: pinned — sci.max = labor (v12.205)', s.sci.max === 100); }

// --- T2: no-pin — v12.286: food.val = остаток (labor−ww−pr), food.max = labor ---
{ API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 30, priests: 20 });
  const s = API.sliderSpecs();
  check('T2: no-pin — food.max = labor (100, v12.277)', s.food.max === 100);
  check('T2: no-pin — food.val = остаток (50 = labor-ww-pr, v12.286)', s.food.val === 50);
  check('T2: no-pin — wood.max = labor - pr (80)', s.wood.max === 80);
  check('T2: no-pin — sci.max = labor - ww (70)', s.sci.max === 70);
  check('T2: no-pin — wood.val = ww (30)', s.wood.val === 30); }

// --- T3: дробный labor (p=101, lit=1 → eff 1.01 → labor 102.01) — round в val ---
{ API.setState({ ...API.DEFAULT(), people: 101, literacyLevel: 1 }); // labor 102.01, cap 120 → foodUsed 102.01
  const s = API.sliderSpecs();
  check('T3: дробный labor — food.val = round(102.01) = 102', s.food.val === 102);
  check('T3: дробный labor — food.max = round(102.01) = 102', s.food.max === 102); }

// --- T4: cap < labor — v12.514 (bug-slider-max-should-be-labor): food.max = labor (B27) ---
// v12.205: pinned → wood/sci max = labor (drag wood освобождает еду)
{ API.setState({ ...API.DEFAULT(), people: 200, literacyLevel: 0 }); // labor 200, cap 120
  const s = API.sliderSpecs();
  check('T4: cap<labor — food.max = labor = 200 (v12.514: B27)', s.food.max === 200);
  check('T4: cap<labor — food.val = min(labor-0-0, foodMax) = 200', s.food.val === 200);
  check('T4: cap<labor — wood.max = labor (v12.205: 200)', s.wood.max === 200); }

// --- T5: wood.max floor — pr ≥ maxOther → MIN_MAX ---
{ API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 0, priests: 100 });
  const s = API.sliderSpecs();
  check('T5: pr=maxOther — wood.max = MIN_MAX (1)', s.wood.max === 1);
  check('T5: pr=maxOther — sci.max = labor - ww (100)', s.sci.max === 100); }

// --- T6: pinnedMark — pinned '📌', no-pin '📍' ---
{ API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 0, priests: 0 });
  check('T6: pinned — pinnedMark 📌', API.sliderSpecs().food.pinnedMark === '📌');
  API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 50, priests: 50 });
  check('T6: no-pin — pinnedMark 📍', API.sliderSpecs().food.pinnedMark === '📍'); }

if (failures > 0) { console.log(failures + ' FAIL'); process.exit(1); }
console.log('slider_specs_boundary: ALL PASS');
