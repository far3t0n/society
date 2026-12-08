// v12.378 (test-donutfoodpct-boundary): donutFoodPct() (js/ui.js:100) — dedicated boundary-тесты F1-F14.
// Gap: только scattered (donut_math D1/F1/F2/F7/F9 + capwall W1-W3); dedicated файла нет.
// Контракт: donutFoodPct(foodCap) = pct(state.people, foodCap) = clamp(0,100, people/cap×100).
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, donutFoodPct, donutWoodPct, donutGradient, EPS: () => CONFIG.UI.EPSILON }');

let failures = 0;
function check(name, cond, detail='') { console.log((cond ? 'PASS' : 'FAIL') + '  ' + name + (detail ? ' [' + detail + ']' : '')); if (!cond) failures++; }
const near = (a, b) => Math.abs(a - b) < API.EPS();

// F1: базовый p=100, cap=120 → 83.33 (p/cap×100)
{ API.setState({ ...API.DEFAULT(), people: 100 });
  const fp = API.donutFoodPct(120);
  check('F1: p=100, cap=120 → 83.33', near(fp, 100/120*100), String(fp)); }

// F2: p=0 → 0 (guard, no NaN)
{ API.setState({ ...API.DEFAULT(), people: 0 });
  const fp = API.donutFoodPct(120);
  check('F2: p=0 → 0 (no NaN)', fp === 0, String(fp)); }

// F3: p=cap → 100 (граница)
{ API.setState({ ...API.DEFAULT(), people: 120 });
  check('F3: p=cap=120 → 100', API.donutFoodPct(120) === 100); }

// F4: p>cap → 100 (clamp top, не >100)
{ API.setState({ ...API.DEFAULT(), people: 150 });
  check('F4: p=150 > cap=120 → 100 (clamp)', API.donutFoodPct(120) === 100); }

// F5: cap=0 → NaN (FACT: pct(100,0) = 100/0×100 = Infinity → clamp → 100... проверить)
{ API.setState({ ...API.DEFAULT(), people: 100 });
  const fp = API.donutFoodPct(0);
  // pct(100,0) = Math.max(0, Math.min(100, (100/0)*100)) = Math.max(0, Math.min(100, Infinity)) = 100
  check('F5: cap=0 → 100 (FACT: Infinity clamp → 100)', fp === 100, String(fp)); }

// F6: cap<0 → negative (FACT: pct(100,-50) = 100/-50×100 = -200 → clamp bottom → 0)
{ API.setState({ ...API.DEFAULT(), people: 100 });
  const fp = API.donutFoodPct(-50);
  check('F6: cap=-50 → 0 (FACT: negative clamp → 0)', fp === 0, String(fp)); }

// F7: дробный p=100.5 → 83.75 (точная дробь)
{ API.setState({ ...API.DEFAULT(), people: 100.5 });
  const fp = API.donutFoodPct(120);
  check('F7: p=100.5 → 83.75 (дробная)', near(fp, 100.5/120*100), String(fp)); }

// F8: дробный cap=120.5 → точная дробь
{ API.setState({ ...API.DEFAULT(), people: 100 });
  const fp = API.donutFoodPct(120.5);
  check('F8: cap=120.5 → 82.99 (дробный cap)', near(fp, 100/120.5*100), String(fp)); }

// F9: большие p=1e6, cap=120 → 100 (clamp)
{ API.setState({ ...API.DEFAULT(), people: 1e6 });
  check('F9: p=1e6 → 100 (clamp)', API.donutFoodPct(120) === 100); }

// F10: idempotent ×2
{ API.setState({ ...API.DEFAULT(), people: 100 });
  const fp1 = API.donutFoodPct(120);
  const fp2 = API.donutFoodPct(120);
  check('F10: idempotent ×2', fp1 === fp2); }

// F11: purity (state не мутирует)
{ API.setState({ ...API.DEFAULT(), people: 100 });
  const before = JSON.stringify(API.state());
  API.donutFoodPct(120);
  const after = JSON.stringify(API.state());
  check('F11: purity (state не мутирует)', before === after); }

// F12: monotonicity p↑ (cap фикс) → pct↑
{ API.setState({ ...API.DEFAULT(), people: 50 });
  const fp50 = API.donutFoodPct(120);
  API.setState({ ...API.DEFAULT(), people: 100 });
  const fp100 = API.donutFoodPct(120);
  API.setState({ ...API.DEFAULT(), people: 120 });
  const fp120 = API.donutFoodPct(120);
  check('F12: monotonicity p 50<100<120 → pct↑', fp50 < fp100 && fp100 < fp120, `${fp50}, ${fp100}, ${fp120}`); }

// F13: cap↑ (p фикс) → pct↓
{ API.setState({ ...API.DEFAULT(), people: 100 });
  const fp120 = API.donutFoodPct(120);
  API.setState({ ...API.DEFAULT(), people: 100 });
  const fp200 = API.donutFoodPct(200);
  API.setState({ ...API.DEFAULT(), people: 100 });
  const fp500 = API.donutFoodPct(500);
  check('F13: cap 120<200<500 → pct↓', fp120 > fp200 && fp200 > fp500, `${fp120}, ${fp200}, ${fp500}`); }

// F14: интеграция с donutGradient (fp + wp → gradient строка)
{ API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 10 });
  const fp = API.donutFoodPct(120);
  const wp = API.donutWoodPct(fp);
  const g = API.donutGradient(fp, wp);
  check('F14: gradient содержит food-сегмент 0-fp', g.includes('0% ' + fp + '%'), g); }

console.log('\n' + (failures === 0 ? 'ALL PASS' : failures + ' FAILURES'));
process.exit(failures === 0 ? 0 : 1);
