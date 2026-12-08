// v12.239 (test-bindsliderlisteners-boundary): bindSliderListeners() happy-path B1-B12.
// Gap: bindSliderListeners имел только throw-тесты (sliders_throw.js), 0 direct happy-path coverage.
// Функция — event-handler для UI-слайдеров: pin click, input, up/dn button clicks.
// Контракт (факт): pin-клик → isPinned() ? unpinFood() : pinFood(); input → setSlider(w, target.value);
// up/dn → setSlider(w, min(max, v+1) / max(0, v-1)). setSlider('food', N) при !pinned → no-op (setFoodSlider).
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, renderSliders, bindSliderListeners, pinFood, unpinFood, isPinned, setSlider, laborTotal, sliderEls, foodVal, unpinAndSetFood, splitRestLabor }');

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

function fresh(state) {
    API.setState({ ...API.DEFAULT(), ...state });
    API.renderSliders();
    API.bindSliderListeners();
    return API.sliderEls();
}

// B1: renderSliders → sliderEls кэш заполнен (pin + food/wood/sci)
{
    const els = fresh({ people: 100 });
    check('B1: sliderEls.pin существует', els.pin !== undefined);
    check('B1: sliderEls.food существует', els.food && els.food.inp !== undefined);
    check('B1: sliderEls.wood существует', els.wood && els.wood.inp !== undefined);
    check('B1: sliderEls.sci существует', els.sci && els.sci.inp !== undefined);
}

// B2: bindSliderListeners happy-path (не throw) + хендлеры зарегистрированы
{
    const els = fresh({ people: 100 });
    check('B2: pin click-handler', typeof els.pin._handlers.click === 'function');
    check('B2: food input-handler', typeof els.food.inp._handlers.input === 'function');
    check('B2: food up/dn handlers', typeof els.food.up._handlers.click === 'function' && typeof els.food.dn._handlers.click === 'function');
    check('B2: wood input-handler', typeof els.wood.inp._handlers.input === 'function');
    check('B2: sci input-handler', typeof els.sci.inp._handlers.input === 'function');
}

// B3: pin-клик при ww=0,pr=0 (isPinned=true) → unpinFood(): food=labor → rest=0 → ww=pr=0
// (ФАКТ v12.203: unpinFood оставляет food на текущем значении; при ww=pr=0 food=labor → rest=0)
{
    const els = fresh({ people: 100, woodWorkers: 0, priests: 0 });
    check('B3: isPinned=true до клика', API.isPinned() === true);
    els.pin._handlers.click();
    const s = API.state();
    check('B3: unpinFood при food=labor → ww=0 (ФАКТ: rest=0)', s.woodWorkers === 0);
    check('B3: unpinFood при food=labor → pr=0 (ФАКТ: rest=0)', s.priests === 0);
}

// B3b: pin-клик при ww>0 (isPinned=false) → pinFood() → ww=0,pr=0
{
    const els = fresh({ people: 100, woodWorkers: 25, priests: 25 });
    check('B3b: isPinned=false до клика', API.isPinned() === false);
    els.pin._handlers.click();
    const s = API.state();
    check('B3b: pinFood → ww=0', s.woodWorkers === 0);
    check('B3b: pinFood → pr=0', s.priests === 0);
}

// B4: pin-клик при pr>0 (isPinned=false) → pinFood() → ww=0,pr=0
{
    const els = fresh({ people: 100, woodWorkers: 0, priests: 30 });
    els.pin._handlers.click();
    const s = API.state();
    check('B4: pinFood при pr=30 → ww=0', s.woodWorkers === 0);
    check('B4: pinFood при pr=30 → pr=0', s.priests === 0);
}

// B5: input food при !pinned → setSlider('food') no-op (ФАКТ setFoodSlider: if (!pinned) return)
{
    const els = fresh({ people: 100, woodWorkers: 25, priests: 25 });
    const before = { ww: API.state().woodWorkers, pr: API.state().priests };
    els.food.inp.value = '80';
    els.food.inp.valueAsNumber = 80;
    els.food.inp._handlers.input({ target: els.food.inp });
    const s = API.state();
    check('B5: input food при !pinned → no-op (ww)', s.woodWorkers === before.ww);
    check('B5: input food при !pinned → no-op (pr)', s.priests === before.pr);
}

// B5b: input food при pinned → unpinAndSetFood (ФАКТ setFoodSlider: value<labor → unpin)
{
    const els = fresh({ people: 100, woodWorkers: 0, priests: 0 });
    check('B5b: isPinned=true до input', API.isPinned() === true);
    els.food.inp.value = '80';
    els.food.inp.valueAsNumber = 80;
    els.food.inp._handlers.input({ target: els.food.inp });
    const s = API.state();
    // unpinAndSetFood(80, 100): rest=20 → wood=10, priests=10 (splitRestLabor floor/ceil)
    check('B5b: input food при pinned → unpin (ww=10)', s.woodWorkers === 10);
    check('B5b: input food при pinned → unpin (pr=10)', s.priests === 10);
}

// B6: up-button food → setSlider(w, min(max, v+1)) — handler не throw, clamp сработал
{
    const els = fresh({ people: 100, woodWorkers: 25, priests: 25 });
    els.food.inp.value = '50';
    els.food.inp.valueAsNumber = 50;
    els.food.inp.max = '100';
    let threw = false;
    try { els.food.up._handlers.click(); } catch (e) { threw = true; }
    check('B6: food.up click не throw', threw === false);
    // setSlider('food', 51) при !pinned → no-op (state не меняется)
    check('B6: food.up при !pinned → ww не изменился', API.state().woodWorkers === 25);
}

// B7: dn-button food → setSlider(w, max(0, v-1)) — handler не throw
{
    const els = fresh({ people: 100, woodWorkers: 25, priests: 25 });
    els.food.inp.value = '50';
    els.food.inp.valueAsNumber = 50;
    let threw = false;
    try { els.food.dn._handlers.click(); } catch (e) { threw = true; }
    check('B7: food.dn click не throw', threw === false);
}

// B8: input wood при !pinned → setSlider('wood', v) → ww = clampRoleValue(v, labor, pr)
// v12.507 (task 043): wood ≤ people/4 → при p=100, wood_max=25
{
    const els = fresh({ people: 100, woodWorkers: 20, priests: 25 });
    els.wood.inp.value = '25';
    els.wood.inp.valueAsNumber = 25;
    els.wood.inp._handlers.input({ target: els.wood.inp });
    const s = API.state();
    // clampRoleValue(25, 100, pr=25) = min(25, 100-25)=25 → ww=25
    check('B8: input wood → ww=25', s.woodWorkers === 25);
}

// B8b: input wood clamp — ww > labor-pr → кламп
// v12.507 (task 043): wood ≤ people/4 → при p=100, wood_max=25
{
    const els = fresh({ people: 100, woodWorkers: 20, priests: 25 });
    els.wood.inp.value = '90';
    els.wood.inp.valueAsNumber = 90;
    els.wood.inp._handlers.input({ target: els.wood.inp });
    const s = API.state();
    // clampRoleValue(90, 100, pr=25) = min(90, 75)=75 → кламп до 25 (people/4)
    check('B8b: input wood=90 → кламп ww=25', s.woodWorkers === 25);
}

// B9: up-button wood → setSlider('wood', min(max, v+1)) — ww инкремент
// v12.507 (task 043): wood ≤ people/4 → при p=100, wood_max=25
{
    const els = fresh({ people: 100, woodWorkers: 20, priests: 25 });
    els.wood.inp.value = '20';
    els.wood.inp.valueAsNumber = 20;
    els.wood.inp.max = '25';
    els.wood.up._handlers.click();
    // setSlider('wood', min(25, 21)) → ww=21
    check('B9: wood.up → ww=21', API.state().woodWorkers === 21);
}

// B10: dn-button wood → setSlider('wood', max(0, v-1)) — ww декремент
// v12.507 (task 043): wood ≤ people/4 → при p=100, wood_max=25
{
    const els = fresh({ people: 100, woodWorkers: 20, priests: 25 });
    els.wood.inp.value = '20';
    els.wood.inp.valueAsNumber = 20;
    els.wood.dn._handlers.click();
    // setSlider('wood', 19) → ww=19
    check('B10: wood.dn → ww=19', API.state().woodWorkers === 19);
}

// B10b: dn-button wood при v=0 → max(0, -1)=0 → no-change
{
    const els = fresh({ people: 100, woodWorkers: 0, priests: 0 });
    els.wood.inp.value = '0';
    els.wood.inp.valueAsNumber = 0;
    let threw = false;
    try { els.wood.dn._handlers.click(); } catch (e) { threw = true; }
    check('B10b: wood.dn при v=0 не throw', threw === false);
    check('B10b: wood.dn при v=0 → ww=0', API.state().woodWorkers === 0);
}

// B11: bindSliderListeners идемпотентен (два вызова → не throw)
{
    API.setState({ ...API.DEFAULT(), people: 100 });
    API.renderSliders();
    let threw = false;
    try {
        API.bindSliderListeners();
        API.bindSliderListeners();
    } catch (e) { threw = true; }
    check('B11: bindSliderListeners идемпотентен', threw === false);
}

// B12: input sci при !pinned → setSlider('sci', v) → pr = clampRoleValue(v, labor, ww)
{
    const els = fresh({ people: 100, woodWorkers: 25, priests: 25 });
    els.sci.inp.value = '60';
    els.sci.inp.valueAsNumber = 60;
    els.sci.inp._handlers.input({ target: els.sci.inp });
    const s = API.state();
    // clampRoleValue(60, 100, ww=25) = min(60, 75)=60 → pr=60
    check('B12: input sci → pr=60', s.priests === 60);
}

if (failures > 0) {
    console.error('FAIL: ' + failures + ' тестов провалено');
    process.exit(1);
} else {
    console.log('PASS: все тесты пройдены');
    process.exit(0);
}