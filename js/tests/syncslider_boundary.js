// test-syncslider-boundary: syncSlider(w, val, max, pinnedMark) — прямые boundary-тесты.
// v12.214 (test-syncslider-boundary): syncSlider() имел только throw-тесты (sliders_throw.js)
// и интеграцию через syncSliderMaxVals — value/max/label/pinnedMark напрямую не проверялись.
// S1-S5: value/max в DOM, label, pinnedMark (null → pin не трогается), idempotent, изменение value.
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, syncSlider, sliderEls, invalidateSliderEls }');

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

// S1: syncSlider('food', 5, 10, null) — value/max/label, pin не трогается
{ const pinBefore = API.document.getElementById('sl-pin').textContent;
  API.syncSlider('food', 5, 10, null);
  const inp = API.document.getElementById('sl-food');
  check('S1: inp.value = 5 (string)', String(inp.value) === '5');
  check('S1: inp.max = 10 (string)', String(inp.max) === '10');
  check('S1: label v = 5', API.document.getElementById('sl-food-v').textContent === 5);
  check('S1: pin НЕ обновлён (pinnedMark=null)', API.document.getElementById('sl-pin').textContent === pinBefore); }

// S2: syncSlider('wood', 7, 12, '📌') — все 4 поля
{ API.syncSlider('wood', 7, 12, '📌');
  check('S2: wood inp.value = 7', String(API.document.getElementById('sl-wood').value) === '7');
  check('S2: wood inp.max = 12', String(API.document.getElementById('sl-wood').max) === '12');
  check('S2: wood label = 7', API.document.getElementById('sl-wood-v').textContent === 7);
  check('S2: pin = 📌', API.document.getElementById('sl-pin').textContent === '📌'); }

// S3: pinnedMark=null → pin остаётся прежним (S2 установил 📌)
{ API.syncSlider('sci', 3, 15, null);
  check('S3: sci inp.value = 3', String(API.document.getElementById('sl-sci').value) === '3');
  check('S3: sci inp.max = 15', String(API.document.getElementById('sl-sci').max) === '15');
  check('S3: pin остаётся 📌 (null ≠ установка)', API.document.getElementById('sl-pin').textContent === '📌'); }

// S4: idempotent — повторный вызов с теми же аргументами
{ API.syncSlider('food', 5, 10, null);
  API.syncSlider('food', 5, 10, null);
  check('S4: repeat → value = 5', String(API.document.getElementById('sl-food').value) === '5');
  check('S4: repeat → label = 5', API.document.getElementById('sl-food-v').textContent === 5); }

// S5: изменение value — label обновляется
{ API.syncSlider('food', 0, 10, null);
  check('S5: value 5→0 → label = 0', API.document.getElementById('sl-food-v').textContent === 0);
  API.syncSlider('food', 10, 10, null);
  check('S5: value 0→10 → label = 10', API.document.getElementById('sl-food-v').textContent === 10); }

// S6: все 3 worker-слота независимы (syncSlider не cross-записывает)
{ API.syncSlider('food', 1, 1, null); API.syncSlider('wood', 2, 2, null); API.syncSlider('sci', 3, 3, null);
  check('S6: food=1 wood=2 sci=3 (независимые слоты)',
    String(API.document.getElementById('sl-food').value) === '1' && String(API.document.getElementById('sl-wood').value) === '2' && String(API.document.getElementById('sl-sci').value) === '3'); }

if (failures) { console.log(failures + ' FAIL'); process.exit(1); }
console.log('ALL PASS');