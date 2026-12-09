// test-syncsliderval-boundary: syncSliderMaxVals() — оркестратор value/max/pinnedMark.
// v12.226 (сгенерированная таска): syncSliderMaxVals() 0 direct unit-покрытия —
// syncSlider covered (v12.214), sliderSpecs covered (v12.57/v12.100), но оркестратор
// (specs → 3× syncSlider + pinnedMark-маркер) напрямую не вызывался:
// T12 sliders_buttons — только «не re-init», disabled-кнопки — B28/T7-T8 (syncSliderBtns).
// M1-M8: DOM value/max после вызова, pinnedMark-контракт, idempotent, 1:1 sliderSpecs.
const { makeAPI } = require('./test_env.js');
const API = makeAPI(['foodcap.js', 'territory.js'], '{ state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, syncSliderMaxVals, sliderSpecs, laborTotal, invalidateSliderEls }');

let failures = 0;
function check(name, cond, detail) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name + (detail ? ' [' + detail + ']' : ''));
    if (!cond) failures++;
}
const inp = id => API.document.getElementById(id);
const val = id => Number(inp(id).value);
const max = id => Number(inp(id).max);

// M1: no-pin p=100 ww=25 pr=30 — DOM = specs (val/max), pin = 📍 (no-pin маркер)
{ API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 25, priests: 30 });
  API.syncSliderMaxVals();
  const s = API.sliderSpecs();
  check('M1: food val = spec (75)', val('sl-food') === s.food.val, 'val=' + val('sl-food'));
  check('M1: food max = spec (120)', max('sl-food') === s.food.max, 'max=' + max('sl-food'));
  check('M1: wood val = 25', val('sl-wood') === 25);
  check('M1: wood max = 70 (100-30)', max('sl-wood') === 70);
  check('M1: sci val = 30', val('sl-sci') === 30);
  check('M1: sci max = 75 (100-25)', max('sl-sci') === 75);
  check('M1: pin = 📍 (no-pin)', inp('sl-pin').textContent === '📍'); }

// M2: pinned (ww=pr=0) — pin = 📌, food = весь labor
{ API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 0, priests: 0 });
  API.syncSliderMaxVals();
  check('M2: pinned food val = 100 (весь labor)', val('sl-food') === 100);
  check('M2: pinned food max = 100', max('sl-food') === 100);
  check('M2: pin = 📌 (pinned)', inp('sl-pin').textContent === '📌');
  check('M2: wood max = labor (v12.205: 100)', max('sl-wood') === 100);
  check('M2: sci max = labor (v12.205: 100)', max('sl-sci') === 100); }

// M3: idempotent — повторный вызов с тем же state → те же value/max
{ API.setState({ ...API.DEFAULT(), people: 150, woodWorkers: 40, priests: 20 });
  API.syncSliderMaxVals();
  const snap = ['sl-food', 'sl-wood', 'sl-sci'].map(id => val(id) + '/' + max(id));
  API.syncSliderMaxVals();
  const snap2 = ['sl-food', 'sl-wood', 'sl-sci'].map(id => val(id) + '/' + max(id));
  check('M3: idempotent (value/max идентичны)', snap.join(',') === snap2.join(','), snap.join(',')); }

// M4: изменение state → следующий вызов видит новый state (нет stale-кэша specs)
{ API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 50, priests: 0 });
  API.syncSliderMaxVals();
  check('M4: до — wood max = 100', max('sl-wood') === 100);
  API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 50, priests: 50 });
  API.syncSliderMaxVals();
  check('M4: после — wood max = 50 (100-50)', max('sl-wood') === 50); }

// M5: p=0 — все val=0, max=MIN_MAX (1), pin=📌 (pinned: ww=pr=0 в DEFAULT)
{ API.setState({ ...API.DEFAULT(), people: 0, woodWorkers: 0, priests: 0 });
  API.syncSliderMaxVals();
  check('M5: p=0 food val=0', val('sl-food') === 0);
  check('M5: p=0 wood max=1 (MIN_MAX)', max('sl-wood') === 1);
  check('M5: p=0 sci max=1 (MIN_MAX)', max('sl-sci') === 1); }

// M6: cap-wall — v12.514 (bug-slider-max-should-be-labor): p=200, ww=0 pr=0: food val = labor (200), food.max = labor (B27)
{ API.setState({ ...API.DEFAULT(), people: 200, woodWorkers: 0, priests: 0 });
  API.syncSliderMaxVals();
  check('M6: cap-wall food val = 200 (labor, v12.514)', val('sl-food') === 200, 'val=' + val('sl-food'));
  check('M6: cap-wall food max = 200 (labor, v12.514)', max('sl-food') === 200);
  check('M6: cap-wall wood max = labor (200, v12.205)', max('sl-wood') === 200); }

// M7: 1:1 sliderSpecs() — DOM после syncSliderMaxVals = specs (val/max) для всех 3 слотов
{ API.setState({ ...API.DEFAULT(), people: 120, woodWorkers: 30, priests: 20 });
  API.syncSliderMaxVals();
  const s = API.sliderSpecs();
  check('M7: food 1:1 spec', val('sl-food') === s.food.val && max('sl-food') === s.food.max);
  check('M7: wood 1:1 spec', val('sl-wood') === s.wood.val && max('sl-wood') === s.wood.max);
  check('M7: sci 1:1 spec', val('sl-sci') === s.sci.val && max('sl-sci') === s.sci.max); }

// M8: labels — sl-*-v обновлены (syncSlider пишет label = val)
{ API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 10, priests: 10 });
  API.syncSliderMaxVals();
  check('M8: food label = spec val', inp('sl-food-v').textContent === API.sliderSpecs().food.val);
  check('M8: wood label = 10', inp('sl-wood-v').textContent === 10);
  check('M8: sci label = 10', inp('sl-sci-v').textContent === 10); }

if (failures) { console.log(failures + ' FAIL'); process.exit(1); }
console.log('ALL PASS');