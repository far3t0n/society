// SLIDER-CACHE (v12.513, task 065) — DOM-кэш элементов слайдеров.
// Выделено из sliders.js (CODING_RULES 8: один файл = один модуль).
// v12.445: SLIDER_ROOT_CACHE — кэш root-элементов (#sliders, #sl-food) — getElementById ×2/тик → кэш ×1.
// v11.95: SLIDER_ELS — кэш элементов слайдеров (было: 15 getElementById/тик).


// v11.40: CODING_RULES 12 — каждый getElementById → явный throw (было: без guard, молча null).
// v11.95: ленивое заполнение (sliders создаются в initSliders); destroySliders() → invalidate.
// CODING_RULES 3: DOM-query не дублируются каждый тик.
const SLIDER_ELS = {};

// v12.445 (optimize-sliders-root-cache): кэш root-элементов (#sliders, #sl-food).
// Паттерн v12.400/v12.404/v12.441/v12.444.
const SLIDER_ROOT_CACHE = { sliders: null, foodInput: null, __missing__: false };

function sliderEls() {
    if (SLIDER_ELS.pin) return SLIDER_ELS;
    const pin = document.getElementById('sl-pin');
    if (!pin) throw new Error('sliderEls: нет #sl-pin');
    SLIDER_ELS.pin = pin;
    for (const w of WORKERS) {
        const inp = document.getElementById('sl-' + w);
        if (!inp) throw new Error('sliderEls: нет #sl-' + w);
        SLIDER_ELS[w] = { inp, v: sliderLabelEl(w), up: sliderBtnEl('sl-' + w + '-p'), dn: sliderBtnEl('sl-' + w + '-m') };
    }
    return SLIDER_ELS;
}

// v12.445: getCachedSliderRoot — ленивое заполнение кэша root-элементов.
// Кэшируется только #sliders (throw-контракт: null → renderSliders throw).
// #sl-food не кэшируется как null: initSliders() инвалидирует кэш → следующий
// вызов заполнит foodInput уже созданным (поведение 1:1 со старым getElementById).
function getCachedSliderRoot() {
    if (SLIDER_ROOT_CACHE.sliders) return SLIDER_ROOT_CACHE;
    const sliders = document.getElementById('sliders');
    if (!sliders) return null;
    SLIDER_ROOT_CACHE.sliders = sliders;
    SLIDER_ROOT_CACHE.foodInput = document.getElementById('sl-food');
    return SLIDER_ROOT_CACHE;
}

// v12.445: invalidateSliderRootCache — сброс кэша при destroy/re-init.
function invalidateSliderRootCache() {
    SLIDER_ROOT_CACHE.sliders = null;
    SLIDER_ROOT_CACHE.foodInput = null;
}

function sliderLabelEl(w) {
    const el = document.getElementById('sl-' + w + '-v');
    if (!el) throw new Error('sliderEls: нет #sl-' + w + '-v');
    return el;
}

function sliderBtnEl(id) {
    const el = document.getElementById(id);
    if (!el) throw new Error('sliderEls: нет #' + id);
    return el;
}

function invalidateSliderEls() {
    for (const k of Object.keys(SLIDER_ELS)) delete SLIDER_ELS[k];
}