// test-syncsliderbtns-boundary: syncSliderBtns() — прямые boundary-тесты behavioral-контракта.
// v12.235 (test-syncsliderbtns-boundary): syncSliderBtns() имел только throw-тесты (sliders_throw.js)
// и интеграцию через renderSliders (sliders_buttons T7-T8) — прямые unit-тесты disabled-контракта не было.
// B1-B13: food/wood/sci × v=0/v=max/0<v<max, integer/max коэрсия (parseInt), idempotent, независимость.
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, syncSliderBtns, syncSlider, sliderEls, invalidateSliderEls }');

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

// B1: food v=0 → dn.disabled=true, up.disabled=false (max>0)
{ API.syncSlider('food', 0, 10, null);
  API.syncSliderBtns();
  const dn = API.document.getElementById('sl-food-m');
  const up = API.document.getElementById('sl-food-p');
  check('B1: food v=0 → dn.disabled=true', dn.disabled === true, 'dn=' + dn.disabled);
  check('B1: food v=0 → up.disabled=false', up.disabled === false, 'up=' + up.disabled); }

// B2: food v=max → dn.disabled=false (v>0), up.disabled=true
{ API.syncSlider('food', 10, 10, null);
  API.syncSliderBtns();
  const dn = API.document.getElementById('sl-food-m');
  const up = API.document.getElementById('sl-food-p');
  check('B2: food v=max → dn.disabled=false', dn.disabled === false, 'dn=' + dn.disabled);
  check('B2: food v=max → up.disabled=true', up.disabled === true, 'up=' + up.disabled); }

// B3: food 0<v<max → dn=false, up=false
{ API.syncSlider('food', 5, 10, null);
  API.syncSliderBtns();
  const dn = API.document.getElementById('sl-food-m');
  const up = API.document.getElementById('sl-food-p');
  check('B3: food 0<v<max → dn.disabled=false', dn.disabled === false, 'dn=' + dn.disabled);
  check('B3: food 0<v<max → up.disabled=false', up.disabled === false, 'up=' + up.disabled); }

// B4: wood v=0 → dn.disabled=true, up.disabled=false
{ API.syncSlider('wood', 0, 12, null);
  API.syncSliderBtns();
  const dn = API.document.getElementById('sl-wood-m');
  const up = API.document.getElementById('sl-wood-p');
  check('B4: wood v=0 → dn.disabled=true', dn.disabled === true, 'dn=' + dn.disabled);
  check('B4: wood v=0 → up.disabled=false', up.disabled === false, 'up=' + up.disabled); }

// B5: wood v=max → dn=false, up=true
{ API.syncSlider('wood', 12, 12, null);
  API.syncSliderBtns();
  const dn = API.document.getElementById('sl-wood-m');
  const up = API.document.getElementById('sl-wood-p');
  check('B5: wood v=max → dn.disabled=false', dn.disabled === false, 'dn=' + dn.disabled);
  check('B5: wood v=max → up.disabled=true', up.disabled === true, 'up=' + up.disabled); }

// B6: wood 0<v<max → dn=false, up=false
{ API.syncSlider('wood', 6, 12, null);
  API.syncSliderBtns();
  const dn = API.document.getElementById('sl-wood-m');
  const up = API.document.getElementById('sl-wood-p');
  check('B6: wood 0<v<max → dn.disabled=false', dn.disabled === false, 'dn=' + dn.disabled);
  check('B6: wood 0<v<max → up.disabled=false', up.disabled === false, 'up=' + up.disabled); }

// B7: sci v=0 → dn=true, up=false
{ API.syncSlider('sci', 0, 15, null);
  API.syncSliderBtns();
  const dn = API.document.getElementById('sl-sci-m');
  const up = API.document.getElementById('sl-sci-p');
  check('B7: sci v=0 → dn.disabled=true', dn.disabled === true, 'dn=' + dn.disabled);
  check('B7: sci v=0 → up.disabled=false', up.disabled === false, 'up=' + up.disabled); }

// B8: sci v=max → dn=false, up=true
{ API.syncSlider('sci', 15, 15, null);
  API.syncSliderBtns();
  const dn = API.document.getElementById('sl-sci-m');
  const up = API.document.getElementById('sl-sci-p');
  check('B8: sci v=max → dn.disabled=false', dn.disabled === false, 'dn=' + dn.disabled);
  check('B8: sci v=max → up.disabled=true', up.disabled === true, 'up=' + up.disabled); }

// B9: sci 0<v<max → dn=false, up=false
{ API.syncSlider('sci', 7, 15, null);
  API.syncSliderBtns();
  const dn = API.document.getElementById('sl-sci-m');
  const up = API.document.getElementById('sl-sci-p');
  check('B9: sci 0<v<max → dn.disabled=false', dn.disabled === false, 'dn=' + dn.disabled);
  check('B9: sci 0<v<max → up.disabled=false', up.disabled === false, 'up=' + up.disabled); }

// B10: integer коэрсия — inp.value='50' (string) → parseInt=50, не '50'<=0 → true
{ API.syncSlider('food', 50, 100, null);
  API.syncSliderBtns();
  const dn = API.document.getElementById('sl-food-m');
  const up = API.document.getElementById('sl-food-p');
  check('B10: value="50" (string) → parseInt=50 → dn=false', dn.disabled === false, 'dn=' + dn.disabled);
  check('B10: value="50" < max=100 → up=false', up.disabled === false, 'up=' + up.disabled); }

// B11: max коэрсия — inp.max='100' (string), value=100 → parseInt=100 → up.disabled=true
{ API.syncSlider('food', 100, 100, null);
  API.syncSliderBtns();
  const up = API.document.getElementById('sl-food-p');
  check('B11: max="100" (string), v=100 → up.disabled=true', up.disabled === true, 'up=' + up.disabled); }

// B12: idempotent — вызов ×2, состояние не меняется
{ API.syncSlider('wood', 0, 12, null);
  API.syncSliderBtns();
  const dn1 = API.document.getElementById('sl-wood-m').disabled;
  const up1 = API.document.getElementById('sl-wood-p').disabled;
  API.syncSliderBtns();
  const dn2 = API.document.getElementById('sl-wood-m').disabled;
  const up2 = API.document.getElementById('sl-wood-p').disabled;
  check('B12: idempotent — dn.disabled ×2', dn1 === dn2, 'dn1=' + dn1 + ' dn2=' + dn2);
  check('B12: idempotent — up.disabled ×2', up1 === up2, 'up1=' + up1 + ' up2=' + up2); }

// B13: независимость слайдеров — food v=0 не влияет на wood/sci
{ API.syncSlider('food', 0, 10, null);
  API.syncSlider('wood', 5, 12, null);
  API.syncSlider('sci', 7, 15, null);
  API.syncSliderBtns();
  const foodDn = API.document.getElementById('sl-food-m').disabled;
  const woodDn = API.document.getElementById('sl-wood-m').disabled;
  const sciDn = API.document.getElementById('sl-sci-m').disabled;
  check('B13: food v=0 → dn=true, wood/sci v>0 → dn=false',
    foodDn === true && woodDn === false && sciDn === false,
    `food=${foodDn} wood=${woodDn} sci=${sciDn}`); }

if (failures) { console.log(failures + ' FAIL'); process.exit(1); }
console.log('ALL PASS');