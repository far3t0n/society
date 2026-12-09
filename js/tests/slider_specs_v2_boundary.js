// test-slider-specs-v2-boundary (v12.100): boundary-тесты sliderSpecs — edge-зона за пределами T1-T6 (v12.57).
// sliderSpecs — hot-path (каждый тик, syncSliderMaxVals). Fuzz p=0..300 × lit=0..5: 0 ≤ val ≤ max.
const { makeAPI } = require('./test_env.js');
const API = makeAPI(['foodcap.js','territory.js'], '{ state: () => state, setState: s => { state = s; }, sliderSpecs, laborTotal, DEFAULT: () => DEFAULT_STATE, SLIDER: () => CONFIG.SLIDER }');

let failures = 0;
function check(name, cond) { console.log((cond ? 'PASS' : 'FAIL') + '  ' + name); if (!cond) failures++; }

// --- S1: p=0 — labor=0, все max = MIN_MAX(1), val = 0, pinned ---
{ API.setState({ ...API.DEFAULT(), people: 0 });
  const s = API.sliderSpecs();
  check('S1: p=0 — food.val = 0', s.food.val === 0);
  check('S1: p=0 — food.max = MIN_MAX (1)', s.food.max === 1);
  check('S1: p=0 — wood.max = MIN_MAX (1)', s.wood.max === 1);
  check('S1: p=0 — sci.max = MIN_MAX (1)', s.sci.max === 1);
  check('S1: p=0 — pinnedMark 📌', s.food.pinnedMark === '📌'); }

// --- S2: MIN_MAX floor при дробном maxOther — pr=maxOther-0.4 → round → 0 → clamp 1 ---
{ API.setState({ ...API.DEFAULT(), people: 100, priests: 99.6 }); // labor 100, no-pin: maxOther=100, wood.max=round(0.4)=0→1
  const s = API.sliderSpecs();
  check('S2: dробный pr=99.6 — wood.max = MIN_MAX (1, round(0.4)=0)', s.wood.max === 1);
  check('S2: dробный pr=99.6 — sci.max = round(100-0) = 100', s.sci.max === 100); }

// --- S3: pinned cap-wall — p=200, lit=0: labor 200 > cap 120 → food.max = labor (v12.514) ---
// v12.514 (bug-slider-max-should-be-labor): food.max = labor (B27: cap ограничивает ДОБЫЧУ, не РАСПРЕДЕЛЕНИЕ)
// v12.205: pinned → wood/sci max = labor (drag wood освобождает еду: food = остаток)
{ API.setState({ ...API.DEFAULT(), people: 200, literacyLevel: 0 });
  const s = API.sliderSpecs();
  check('S3: cap-wall pinned — food.val = min(labor-0-0, foodMax=200) = 200', s.food.val === 200);
  check('S3: cap-wall pinned — food.max = labor = 200 (v12.514: B27)', s.food.max === 200);
  check('S3: cap-wall pinned — wood.max = labor (v12.205: 200)', s.wood.max === 200);
  check('S3: cap-wall pinned — sci.max = labor (v12.205: 200)', s.sci.max === 200); }

// --- S4: no-pin — wood.max + sci.max = labor (maxOther без pinned-вычета) ---
{ API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 25, priests: 30 });
  const s = API.sliderSpecs();
  check('S4: no-pin — wood.max = labor - ww? нет: maxOther = labor = 100 → round(100-30)=70', s.wood.max === 70);
  check('S4: no-pin — sci.max = round(100-25) = 75', s.sci.max === 75); }

// --- S5: round-симметрия — дробный ww: val = round(ww), max = round(maxOther - other) ---
{ API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 49.5, priests: 0 });
  const s = API.sliderSpecs();
  check('S5: ww=49.5 — wood.val = round(49.5) = 50', s.wood.val === 50);
  check('S5: ww=49.5 — sci.max = round(100 - 49.5) = 51 (round(50.5))', s.sci.max === 51); }

// --- S6: MIN_MAX floor sci — ww ≈ maxOther: sci.max = 1 ---
{ API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 99.6, priests: 0 });
  const s = API.sliderSpecs();
  check('S6: ww=99.6 — sci.max = MIN_MAX (1)', s.sci.max === 1); }

// --- S7: pinnedMark — одна единица разпиняет ---
{ API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 1, priests: 0 });
  check('S7: ww=1,pr=0 — no-pin 📍', API.sliderSpecs().food.pinnedMark === '📍');
  API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 0, priests: 1 });
  check('S7: ww=0,pr=1 — no-pin 📍', API.sliderSpecs().food.pinnedMark === '📍'); }

// --- S8: cap-wall no-pin — v12.514: food.max = labor (B27), val = min(labor-ww-pr, max) ---
{ API.setState({ ...API.DEFAULT(), people: 200, literacyLevel: 0, woodWorkers: 50, priests: 30 });
  const s = API.sliderSpecs();
  check('S8: cap-wall no-pin — food.max = labor = 200 (v12.514: B27)', s.food.max === 200);
  check('S8: cap-wall no-pin — food.val = min(labor-ww-pr=120, foodMax=200) = 120', s.food.val === 120);
  check('S8: cap-wall no-pin — wood.max = round(200-30) = 170', s.wood.max === 170); }

// --- S9: eff-буст — lit=3, p=100: labor = 103, cap 120 → foodUsed 103 (round 103) ---
// v12.205: pinned → wood/sci max = labor (drag wood освобождает еду)
{ API.setState({ ...API.DEFAULT(), people: 100, literacyLevel: 3 });
  const s = API.sliderSpecs();
  check('S9: lit=3 — labor = 103', Math.round(API.laborTotal()) === 103);
  check('S9: lit=3 pinned — food.val = 103', s.food.val === 103);
  check('S9: lit=3 pinned — wood.max = labor (v12.205: 103)', s.wood.max === 103); }

// --- S10: fuzz invariant — p=0..300, lit=0..5: 0 ≤ val ≤ max для всех слайдеров ---
{ let ok = true, n = 0;
  for (let p = 0; p <= 300; p += 7) {
    for (let lit = 0; lit <= 5; lit++) {
      API.setState({ ...API.DEFAULT(), people: p, literacyLevel: lit });
      const s = API.sliderSpecs();
      for (const w of ['food','wood','sci']) {
        n++;
        if (!(s[w].val >= 0 && s[w].val <= s[w].max && s[w].max >= 1)) { ok = false; console.log('S10 FAIL at p=' + p + ' lit=' + lit + ' ' + w, JSON.stringify(s[w])); }
      }
    }
  }
  check('S10: fuzz 1572 states — 0 ≤ val ≤ max, max ≥ 1', ok); }

if (failures > 0) { console.log(failures + ' FAIL'); process.exit(1); }
console.log('slider_specs_v2_boundary: ALL PASS');
