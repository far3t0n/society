// test-sliders-throw: sliders.js throw-пути — unit-тесты (v11.52).
// CODING_RULES 4: тест на каждый throw. Headless, eval js в одном scope (паттерн game_core.js).
const fs = require('fs'), path = require('path');
const localStorage = { _d:{}, getItem(k){return this._d[k]||null}, setItem(k,v){this._d[k]=v} };
const __els = {};
function mkEl(id) {
    return { id, textContent: '', style: {}, disabled: false, innerHTML: '', offsetWidth: 0,
        value: '0', max: '1', valueAsNumber: 0, addEventListener(){},
        classList: { add(){}, remove(){}, toggle(){} }, querySelectorAll: () => [], querySelector: () => null };
}
const document = {
    getElementById(id) { if (id === '__missing__') return null; if (!__els[id]) __els[id] = mkEl(id); return __els[id]; },
    querySelector(sel) { return { className: '' }; }
};
global.setInterval = () => 0; global.confirm = () => true;
const dir = path.join(__dirname, '..');
const files = ['config.js','state.js','actions.js','foodcap.js','territory.js','stick.js','game.js','prestige.js','progress.js','sliders.js','core.js','tickdelta.js','buttons.js','hint.js','ui.js'];
let js = files.map(f => fs.readFileSync(path.join(dir, f),'utf8')).join('\n');
const API = (new Function('localStorage','document',
  js + '\nreturn { syncSlider, syncSliderBtns, bindSliderListeners, renderSliders, destroySliders, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE };'))(localStorage, document);

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}
function threw(fn, msgPart) {
    try { fn(); return false; }
    catch (e) { return e.message.includes(msgPart); }
}
function hide(id) {
    const realGE = document.getElementById;
    document.getElementById = (i) => i === id ? null : realGE(i);
    const r = threw(fn, id);
    document.getElementById = realGE;
    return r;
}

API.setState({ ...API.DEFAULT(), people: 100 });
// v11.95 (refactor-sliderdom-cache): кэш SLIDER_ELS — throw-тесты через destroySliders (invalidate) + hide id.
// syncSlider(w,...) — w без префикса (кэш хранит по worker); throw из sliderEls() при первом заполнении.
function freshThrow(fn, msgPart) {
    API.destroySliders(); // invalidate кэш (el.innerHTML='' в mock)
    return threw(fn, msgPart);
}
function hideThrow(id, fn, msgPart) {
    API.destroySliders();
    const r = document.getElementById;
    document.getElementById = (i) => i === id ? null : r(i);
    const ok = threw(fn, msgPart);
    document.getElementById = r;
    return ok;
}

// syncSlider: missing #sl-pin (первый query при заполнении кэша) → throw
check('throw: syncSlider нет #sl-pin', hideThrow('sl-pin', () => API.syncSlider('food', 1, 10, '📌'), 'нет #sl-pin'));
// syncSlider: missing #sl-food (input) → throw
check('throw: syncSlider нет #sl-food', hideThrow('sl-food', () => API.syncSlider('food', 1, 10, null), 'нет #sl-food'));
// syncSlider: missing #sl-food-v (label) → throw
check('throw: syncSlider нет #sl-food-v', hideThrow('sl-food-v', () => API.syncSlider('food', 1, 10, null), 'нет #sl-food-v'));
// syncSlider: missing #sl-food-p (btn) → throw
check('throw: syncSlider нет #sl-food-p', hideThrow('sl-food-p', () => API.syncSlider('food', 1, 10, null), 'нет #sl-food-p'));
// syncSlider: кэш заполнен — повторный вызов без DOM-query (не throw)
check('throw: syncSlider — кэш (повтор без DOM-query)', freshThrow(() => API.syncSlider('food', 1, 10, '📌'), 'нет') === false);

// syncSliderBtns: missing #sl-food-m → throw
check('throw: syncSliderBtns нет #sl-food-m', hideThrow('sl-food-m', () => API.syncSliderBtns(), 'нет #sl-food-m'));
// syncSliderBtns: missing #sl-food-p → throw
check('throw: syncSliderBtns нет #sl-food-p', hideThrow('sl-food-p', () => API.syncSliderBtns(), 'нет #sl-food-p'));
// syncSliderBtns: missing #sl-wood-m → throw
check('throw: syncSliderBtns нет #sl-wood-m', hideThrow('sl-wood-m', () => API.syncSliderBtns(), 'нет #sl-wood-m'));
// syncSliderBtns: missing #sl-wood-p → throw
check('throw: syncSliderBtns нет #sl-wood-p', hideThrow('sl-wood-p', () => API.syncSliderBtns(), 'нет #sl-wood-p'));
// syncSliderBtns: missing #sl-sci-m → throw
check('throw: syncSliderBtns нет #sl-sci-m', hideThrow('sl-sci-m', () => API.syncSliderBtns(), 'нет #sl-sci-m'));
// syncSliderBtns: missing #sl-sci-p → throw
check('throw: syncSliderBtns нет #sl-sci-p', hideThrow('sl-sci-p', () => API.syncSliderBtns(), 'нет #sl-sci-p'));

// bindSliderListeners: missing #sl-pin → throw
check('throw: bindSliderListeners нет #sl-pin', hideThrow('sl-pin', () => API.bindSliderListeners(), 'нет #sl-pin'));
// bindSliderListeners: missing #sl-food → throw
check('throw: bindSliderListeners нет #sl-food', hideThrow('sl-food', () => API.bindSliderListeners(), 'нет #sl-food'));
// bindSliderListeners: missing #sl-wood → throw
check('throw: bindSliderListeners нет #sl-wood', hideThrow('sl-wood', () => API.bindSliderListeners(), 'нет #sl-wood'));
// bindSliderListeners: missing #sl-sci → throw
check('throw: bindSliderListeners нет #sl-sci', hideThrow('sl-sci', () => API.bindSliderListeners(), 'нет #sl-sci'));
// bindSliderListeners: missing #sl-food-p → throw
check('throw: bindSliderListeners нет #sl-food-p', hideThrow('sl-food-p', () => API.bindSliderListeners(), 'нет #sl-food-p'));
// bindSliderListeners: missing #sl-food-m → throw
check('throw: bindSliderListeners нет #sl-food-m', hideThrow('sl-food-m', () => API.bindSliderListeners(), 'нет #sl-food-m'));

// renderSliders: missing #sliders → throw
check('throw: renderSliders нет #sliders', hideThrow('sliders', () => API.renderSliders(), 'нет #sliders'));
// destroySliders: missing #sliders → throw
check('throw: destroySliders нет #sliders', hideThrow('sliders', () => API.destroySliders(), 'нет #sliders'));

console.log('');
if (failures) { console.log(failures + ' FAIL'); process.exit(1); }
else console.log('ALL PASS');
