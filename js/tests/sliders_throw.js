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

// syncSlider: missing #sl-food → throw
check('throw: syncSlider нет #sl-food', threw(() => API.syncSlider('__missing__', 1, 10, '📌'), 'нет #__missing__'));
// syncSlider: missing #sl-food-v → throw
check('throw: syncSlider нет #sl-food-v',
  threw(() => API.syncSlider('sl-food', 1, 10, null).constructor ? (document.getElementById('sl-food-v') === null && API.syncSlider('sl-food', 1, 10, null)) : 0, 'нет #sl-food-v') ||
  (function() { const r = document.getElementById; document.getElementById = (i) => i === 'sl-food-v' ? null : r(i);
    const ok = threw(() => API.syncSlider('sl-food', 1, 10, null), 'нет #sl-food-v'); document.getElementById = r; return ok; })());
// syncSlider: missing #sl-pin (pinnedMark) → throw
check('throw: syncSlider нет #sl-pin', (function() { const r = document.getElementById; document.getElementById = (i) => i === 'sl-pin' ? null : r(i);
  const ok = threw(() => API.syncSlider('sl-food', 1, 10, '📌'), 'нет #sl-pin'); document.getElementById = r; return ok; })());

// syncSliderBtns: missing #sl-food-m → throw
check('throw: syncSliderBtns нет #sl-food-m', (function() { const r = document.getElementById; document.getElementById = (i) => i === 'sl-food-m' ? null : r(i);
  const ok = threw(() => API.syncSliderBtns(), 'нет #sl-food-m'); document.getElementById = r; return ok; })());
// syncSliderBtns: missing #sl-food-p → throw
check('throw: syncSliderBtns нет #sl-food-p', (function() { const r = document.getElementById; document.getElementById = (i) => i === 'sl-food-p' ? null : r(i);
  const ok = threw(() => API.syncSliderBtns(), 'нет #sl-food-p'); document.getElementById = r; return ok; })());
// syncSliderBtns: missing #sl-wood-m → throw
check('throw: syncSliderBtns нет #sl-wood-m', (function() { const r = document.getElementById; document.getElementById = (i) => i === 'sl-wood-m' ? null : r(i);
  const ok = threw(() => API.syncSliderBtns(), 'нет #sl-wood-m'); document.getElementById = r; return ok; })());
// syncSliderBtns: missing #sl-wood-p → throw
check('throw: syncSliderBtns нет #sl-wood-p', (function() { const r = document.getElementById; document.getElementById = (i) => i === 'sl-wood-p' ? null : r(i);
  const ok = threw(() => API.syncSliderBtns(), 'нет #sl-wood-p'); document.getElementById = r; return ok; })());
// syncSliderBtns: missing #sl-sci-m → throw
check('throw: syncSliderBtns нет #sl-sci-m', (function() { const r = document.getElementById; document.getElementById = (i) => i === 'sl-sci-m' ? null : r(i);
  const ok = threw(() => API.syncSliderBtns(), 'нет #sl-sci-m'); document.getElementById = r; return ok; })());
// syncSliderBtns: missing #sl-sci-p → throw
check('throw: syncSliderBtns нет #sl-sci-p', (function() { const r = document.getElementById; document.getElementById = (i) => i === 'sl-sci-p' ? null : r(i);
  const ok = threw(() => API.syncSliderBtns(), 'нет #sl-sci-p'); document.getElementById = r; return ok; })());

// bindSliderListeners: missing #sl-pin → throw
check('throw: bindSliderListeners нет #sl-pin', (function() { const r = document.getElementById; document.getElementById = (i) => i === 'sl-pin' ? null : r(i);
  const ok = threw(() => API.bindSliderListeners(), 'нет #sl-pin'); document.getElementById = r; return ok; })());
// bindSliderListeners: missing #sl-food → throw
check('throw: bindSliderListeners нет #sl-food', (function() { const r = document.getElementById; document.getElementById = (i) => i === 'sl-food' ? null : r(i);
  const ok = threw(() => API.bindSliderListeners(), 'нет #sl-food'); document.getElementById = r; return ok; })());

// bindSliderListeners: missing #sl-wood → throw
check('throw: bindSliderListeners нет #sl-wood', (function() { const r = document.getElementById; document.getElementById = (i) => i === 'sl-wood' ? null : r(i);
  const ok = threw(() => API.bindSliderListeners(), 'нет #sl-wood'); document.getElementById = r; return ok; })());
// bindSliderListeners: missing #sl-sci → throw
check('throw: bindSliderListeners нет #sl-sci', (function() { const r = document.getElementById; document.getElementById = (i) => i === 'sl-sci' ? null : r(i);
  const ok = threw(() => API.bindSliderListeners(), 'нет #sl-sci'); document.getElementById = r; return ok; })());
// bindSliderListeners: missing #sl-food-p → throw
check('throw: bindSliderListeners нет #sl-food-p', (function() { const r = document.getElementById; document.getElementById = (i) => i === 'sl-food-p' ? null : r(i);
  const ok = threw(() => API.bindSliderListeners(), 'нет #sl-food-p'); document.getElementById = r; return ok; })());
// bindSliderListeners: missing #sl-food-m → throw
check('throw: bindSliderListeners нет #sl-food-m', (function() { const r = document.getElementById; document.getElementById = (i) => i === 'sl-food-m' ? null : r(i);
  const ok = threw(() => API.bindSliderListeners(), 'нет #sl-food-m'); document.getElementById = r; return ok; })());

// renderSliders: missing #sliders → throw
check('throw: renderSliders нет #sliders', (function() { const r = document.getElementById; document.getElementById = (i) => i === 'sliders' ? null : r(i);
  const ok = threw(() => API.renderSliders(), 'нет #sliders'); document.getElementById = r; return ok; })());

// destroySliders: missing #sliders → throw
check('throw: destroySliders нет #sliders', (function() { const r = document.getElementById; document.getElementById = (i) => i === 'sliders' ? null : r(i);
  const ok = threw(() => API.destroySliders(), 'нет #sliders'); document.getElementById = r; return ok; })());

console.log('');
if (failures) { console.log(failures + ' FAIL'); process.exit(1); }
else console.log('ALL PASS');
