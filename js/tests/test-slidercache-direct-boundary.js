// test-slidercache-direct-boundary: slider-cache.js — прямые unit-тесты всех функций.
// Task 270: getCachedSliderRoot, invalidateSliderRootCache, sliderEls, sliderLabelEl, sliderBtnEl, invalidateSliderEls.
// Gap: sliderrootcache_boundary.js покрывает getCachedSliderRoot через renderSliders (SR1-SR8),
// getcachedsliderroot_boundary.js — прямые тесты getCachedSliderRoot (GC1-GC8),
// но sliderEls/sliderLabelEl/sliderBtnEl/invalidateSliderEls не покрыты напрямую.
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, renderSliders, destroySliders, initSliders, sliderEls, invalidateSliderEls, invalidateSliderRootCache, getCachedSliderRoot, sliderLabelEl, sliderBtnEl, SLIDER_ELS, SLIDER_ROOT_CACHE }');

let failures = 0;
function check(name, cond, detail) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name + (detail ? ' [' + detail + ']' : ''));
    if (!cond) failures++;
}
function threw(fn, msgPart) {
    try { fn(); return false; }
    catch (e) { return e.message.includes(msgPart); }
}
function hide(id) {
    const r = API.document.getElementById;
    API.document.getElementById = (i) => i === id ? null : r(i);
    return () => { API.document.getElementById = r; };
}

API.setState({ ...API.DEFAULT(), people: 100 });

// --- SC1: sliderEls() — кэш заполнен после renderSliders ---
{
    API.renderSliders();
    const els = API.sliderEls();
    check('SC1: sliderEls() pin существует', els.pin !== undefined);
    check('SC1: sliderEls() food существует', els.food !== undefined);
    check('SC1: sliderEls() wood существует', els.wood !== undefined);
    check('SC1: sliderEls() sci существует', els.sci !== undefined);
    check('SC1: food.inp существует', els.food && els.food.inp !== undefined);
    check('SC1: food.v существует', els.food && els.food.v !== undefined);
    check('SC1: food.up существует', els.food && els.food.up !== undefined);
    check('SC1: food.dn существует', els.food && els.food.dn !== undefined);
}

// --- SC2: sliderEls() idempotent — два вызова → тот же объект ---
{
    API.renderSliders();
    const els1 = API.sliderEls();
    const els2 = API.sliderEls();
    check('SC2: sliderEls() ×2 → тот же объект', els1 === els2);
    check('SC2: food.inp идентичен', els1.food.inp === els2.food.inp);
}

// --- SC3: sliderEls() throw при missing #sl-pin ---
{
    API.invalidateSliderEls();
    const restore = hide('sl-pin');
    check('SC3: missing #sl-pin → throw', threw(() => API.sliderEls(), 'нет #sl-pin'));
    restore();
}

// --- SC4: invalidateSliderEls() — кэш пуст ---
{
    API.renderSliders();
    API.sliderEls(); // заполняем
    API.invalidateSliderEls();
    check('SC4: invalidate → SLIDER_ELS.pin undefined', API.SLIDER_ELS.pin === undefined);
    check('SC4: invalidate → SLIDER_ELS.food undefined', API.SLIDER_ELS.food === undefined);
}

// --- SC5: invalidateSliderEls() → sliderEls() пересоздаёт ---
{
    API.renderSliders();
    API.sliderEls();
    API.invalidateSliderEls();
    const els = API.sliderEls(); // re-fill
    check('SC5: re-fill после invalidate → pin существует', els.pin !== undefined);
    check('SC5: re-fill → food.inp существует', els.food && els.food.inp !== undefined);
}

// --- SC6: sliderLabelEl(w) — happy-path ---
{
    const label = API.sliderLabelEl('food');
    check('SC6: sliderLabelEl("food") → не null', label !== null && label !== undefined);
    check('SC6: label.id = sl-food-v', label.id === 'sl-food-v');
}

// --- SC7: sliderLabelEl(w) — throw при missing ---
{
    const restore = hide('sl-food-v');
    check('SC7: missing sl-food-v → throw', threw(() => API.sliderLabelEl('food'), 'нет #sl-food-v'));
    restore();
}

// --- SC8: sliderBtnEl(id) — happy-path ---
{
    const btn = API.sliderBtnEl('sl-food-p');
    check('SC8: sliderBtnEl("sl-food-p") → не null', btn !== null && btn !== undefined);
    check('SC8: btn.id = sl-food-p', btn.id === 'sl-food-p');
}

// --- SC9: sliderBtnEl(id) — throw при missing ---
{
    const restore = hide('sl-food-m');
    check('SC9: missing sl-food-m → throw', threw(() => API.sliderBtnEl('sl-food-m'), 'нет #sl-food-m'));
    restore();
}

// --- SC10: destroy → invalidate → sliderEls() throw (missing DOM) ---
{
    API.noAuto(true);
    for (const id of ['sl-food','sl-wood','sl-sci','sl-pin','sl-food-v','sl-wood-v','sl-sci-v','sl-food-p','sl-food-m','sl-wood-p','sl-wood-m','sl-sci-p','sl-sci-m']) delete API.__els[id];
    API.destroySliders();
    check('SC10: destroy + missing DOM → sliderEls throw', threw(() => API.sliderEls(), 'нет #sl-pin'));
    API.noAuto(false);
}

// --- SC11: getCachedSliderRoot() happy-path — прямой вызов ---
{
    API.invalidateSliderRootCache();
    const cache = API.getCachedSliderRoot();
    check('SC11: getCachedSliderRoot() → не null', cache !== null);
    check('SC11: cache.sliders существует', cache.sliders !== null && cache.sliders !== undefined);
    check('SC11: cache.foodInput существует', cache.foodInput !== null && cache.foodInput !== undefined);
}

// --- SC12: getCachedSliderRoot() idempotent ---
{
    API.invalidateSliderRootCache();
    const cache1 = API.getCachedSliderRoot();
    const cache2 = API.getCachedSliderRoot();
    check('SC12: getCachedSliderRoot() ×2 → тот же объект', cache1 === cache2);
}

// --- SC13: getCachedSliderRoot() throw при missing #sliders ---
{
    API.invalidateSliderRootCache();
    const restore = hide('sliders');
    const cache = API.getCachedSliderRoot();
    check('SC13: missing #sliders → null', cache === null);
    restore();
}

// --- SC14: invalidateSliderRootCache() — сброс ---
{
    API.getCachedSliderRoot(); // заполняем
    API.invalidateSliderRootCache();
    check('SC14: invalidate → SLIDER_ROOT_CACHE.sliders = null', API.SLIDER_ROOT_CACHE.sliders === null);
    check('SC14: invalidate → SLIDER_ROOT_CACHE.foodInput = null', API.SLIDER_ROOT_CACHE.foodInput === null);
}

// --- SC15: destroy → init → sliderEls() — полный цикл ---
{
    API.renderSliders();
    API.sliderEls();
    API.destroySliders();
    API.renderSliders(); // re-init
    const els = API.sliderEls();
    check('SC15: destroy → re-init → sliderEls pin', els.pin !== undefined);
    check('SC15: destroy → re-init → food.inp', els.food && els.food.inp !== undefined);
}

console.log(failures === 0 ? '\nALL PASS' : '\n' + failures + ' FAILURES');
process.exit(failures === 0 ? 0 : 1);