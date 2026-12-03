// test-slimain-integration: SLIDER_ELS кэш + main-интеграция (destroy → init → пересоздание),
// otherSliderSpec direct, sliderBtnEl/sliderLabelEl throw-пути (CODING_RULES 12).
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, renderSliders, destroySliders, initSliders, sliderEls, invalidateSliderEls, otherSliderSpec, sliderBtnEl, sliderLabelEl }');

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}
function threw(fn, msgPart) {
    try { fn(); return false; }
    catch (e) { return e.message.includes(msgPart); }
}

// noAuto + delete из __els = честный missing-DOM (v12.16: __els = живые узлы)
function hideSliders() {
    API.noAuto(true);
    for (const id of ['sl-food','sl-wood','sl-sci','sl-food-p','sl-food-m','sl-wood-p','sl-wood-m','sl-sci-p','sl-sci-m','sl-pin','sl-food-v','sl-wood-v','sl-sci-v']) delete API.__els[id];
}
function showSliders() { API.noAuto(false); }

API.setState({ ...API.DEFAULT(), people: 100 });

// T1: initSliders → sliderEls() → кэш заполнен (pin + 3 worker-слота)
API.renderSliders(); // auto-mock: #sliders есть → initSliders (sl-food нет) → sync
{
    const els = API.sliderEls();
    check('T1: sliderEls кэш заполнен (pin)', els.pin !== undefined);
    check('T1: sliderEls кэш заполнен (food/wood/sci)', els.food && els.wood && els.sci);
}

// T2: destroySliders → invalidateSliderEls → кэш пуст; fill-ветка видит missing DOM
hideSliders();
API.destroySliders();
check('T2: destroy → invalidate → fill-ветка throw (кэш пуст)',
    threw(() => API.sliderEls(), 'нет #sl-pin'));

// T2b: direct invalidateSliderEls → кэш пуст (fill-ветка видит missing DOM)
showSliders();
API.renderSliders();
hideSliders();
API.invalidateSliderEls();
check('T2b: invalidateSliderEls → кэш пуст (fill-ветка throw)',
    threw(() => API.sliderEls(), 'нет #sl-pin'));

// T3: destroy → renderSliders (re-init) → sliderEls → кэш пересоздан
showSliders();
API.destroySliders();
API.renderSliders();
{
    const els = API.sliderEls();
    check('T3: destroy → re-init → кэш пересоздан (pin)', els.pin !== undefined);
    check('T3: destroy → re-init → кэш пересоздан (wood)', els.wood && els.wood.inp !== undefined);
}

// T4: sliderBtnEl — throw при missing (noAuto)
hideSliders();
check('T4: sliderBtnEl missing → throw', threw(() => API.sliderBtnEl('sl-food-p'), 'нет #sl-food-p'));

// T5: sliderLabelEl — throw при missing (noAuto)
check('T5: sliderLabelEl missing → throw', threw(() => API.sliderLabelEl('food'), 'нет #sl-food-v'));
showSliders();

// T6: otherSliderSpec direct — wood.max = maxOther - priests, sci.max = maxOther - wood
{
    const spec = API.otherSliderSpec(100, 30, 20);
    check('T6: otherSliderSpec wood.max = 80', spec.wood.max === 80);
    check('T6: otherSliderSpec sci.max = 70', spec.sci.max === 70);
    check('T6: otherSliderSpec val (ww=30, pr=20)', spec.wood.val === 30 && spec.sci.val === 20);
}

console.log(failures ? 'FAIL: ' + failures : 'ALL PASS');
process.exit(failures ? 1 : 0);
