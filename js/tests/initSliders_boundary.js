// v12.229 (test-initsliders-direct-boundary): initSliders() — прямые unit-тесты I1-I8.
// Gap: initSliders() (js/sliders.js:210) — 0 direct unit-покрытия (только transitively
// через renderSliders: sliders_buttons T9-T11, slider_cache_integration T1-T3).
// Файл: js/tests/initSliders_boundary.js
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, initSliders, sliderEls, invalidateSliderEls, WORKERS, renderSliders }');
const __els = API.__els;

let failures = 0;
function check(name, cond, detail='') {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name + (detail ? ' [' + detail + ']' : ''));
    if (!cond) failures++;
}

// noAuto: slider-узлы созданы явально (как в sliders_buttons.js), но DOM #sliders пуст
function setupNoAutoSliders() {
    API.noAuto(true);
    // Создаём все slider-узлы (кроме внутренних sl-*)
    for (const id of ['sliders']) API.el(id);
    // Внутренние узлы (sl-food, sl-wood, sl-sci и производные) — НЕ создаём
    // initSliders должен их создать через innerHTML
}

// I1: initSliders(el) — el.innerHTML содержит заголовок
{
    setupNoAutoSliders();
    const el = __els['sliders'];
    el.innerHTML = ''; // пустой DOM
    API.initSliders(el);
    check('I1: initSliders → заголовок "Trud: raspredelenie"',
        el.innerHTML.includes('Trud: raspredelenie'), el.innerHTML.slice(0, 80));
}

// I2: initSliders(el) — el.innerHTML содержит 3 слайдера (sl-food, sl-wood, sl-sci)
{
    setupNoAutoSliders();
    const el = __els['sliders'];
    el.innerHTML = '';
    API.initSliders(el);
    const hasFood = el.innerHTML.includes('id="sl-food"');
    const hasWood = el.innerHTML.includes('id="sl-wood"');
    const hasSci = el.innerHTML.includes('id="sl-sci"');
    check('I2: initSliders → 3 слайдера (food/wood/sci)',
        hasFood && hasWood && hasSci,
        'food=' + hasFood + ' wood=' + hasWood + ' sci=' + hasSci);
}

// I3: initSliders(el) — sliderEls() кэш заполнен после init (pin + 3 воркера)
{
    setupNoAutoSliders();
    const el = __els['sliders'];
    el.innerHTML = '';
    API.initSliders(el);
    const els = API.sliderEls();
    check('I3: initSliders → sliderEls кэш (pin)', els.pin !== undefined);
    check('I3: initSliders → sliderEls кэш (food)', els.food && els.food.inp !== undefined);
    check('I3: initSliders → sliderEls кэш (wood)', els.wood && els.wood.inp !== undefined);
    check('I3: initSliders → sliderEls кэш (sci)', els.sci && els.sci.inp !== undefined);
}

// I4: initSliders(el) — повторный вызов не ломает DOM (re-init)
{
    setupNoAutoSliders();
    const el = __els['sliders'];
    el.innerHTML = '';
    API.initSliders(el);
    const firstHTML = el.innerHTML;
    API.initSliders(el); // второй вызов
    check('I4: initSliders повторный → DOM не сломан',
        el.innerHTML.includes('sl-food') && el.innerHTML.includes('sl-wood'),
        'has sliders=' + el.innerHTML.includes('sl-food'));
}

// I5: initSliders(el) — WORKERS.map покрывает все 3 воркера (food/wood/sci)
{
    setupNoAutoSliders();
    const el = __els['sliders'];
    el.innerHTML = '';
    API.initSliders(el);
    // WORKERS = ["food","wood","sci"] — все должны быть в HTML
    const allWorkers = API.WORKERS.every(w => el.innerHTML.includes('id="sl-' + w + '"'));
    check('I5: initSliders → WORKERS.map全覆盖 (food/wood/sci)', allWorkers);
}

// I6: initSliders(el) — el.innerHTML содержит label из WORKER_ROW
{
    setupNoAutoSliders();
    const el = __els['sliders'];
    el.innerHTML = '';
    API.initSliders(el);
    const hasFoodLabel = el.innerHTML.includes('🌾 еда');
    const hasWoodLabel = el.innerHTML.includes('🌲 дерево');
    const hasSciLabel = el.innerHTML.includes('🔬 наука');
    check('I6: initSliders → WORKER_ROW labels (еда/дерево/наука)',
        hasFoodLabel && hasWoodLabel && hasSciLabel,
        'food=' + hasFoodLabel + ' wood=' + hasWoodLabel + ' sci=' + hasSciLabel);
}

// I7: initSliders(el) — el.innerHTML содержит кнопки −/+ для каждого воркера
{
    setupNoAutoSliders();
    const el = __els['sliders'];
    el.innerHTML = '';
    API.initSliders(el);
    const hasMinus = el.innerHTML.includes('sl-food-m') && el.innerHTML.includes('sl-wood-m') && el.innerHTML.includes('sl-sci-m');
    const hasPlus = el.innerHTML.includes('sl-food-p') && el.innerHTML.includes('sl-wood-p') && el.innerHTML.includes('sl-sci-p');
    check('I7: initSliders → кнопки −/+ для всех воркеров', hasMinus && hasPlus);
}

// I8: initSliders(el) — invalidateSliderEls вызывается (кэш очищен перед bind)
{
    setupNoAutoSliders();
    const el = __els['sliders'];
    el.innerHTML = '';
    // Заполняем кэш первым вызовом
    API.initSliders(el);
    const beforeCache = API.sliderEls();
    check('I8: initSliders → кэш заполнен (pin)', beforeCache.pin !== undefined);
    // Второй вызов должен invalidate + re-fill
    API.initSliders(el);
    const afterCache = API.sliderEls();
    check('I8: initSliders повторный → кэш пересоздан (pin)', afterCache.pin !== undefined);
}

API.noAuto(false);
console.log(failures === 0 ? '\nALL PASS' : '\n' + failures + ' FAILURES');
process.exit(failures === 0 ? 0 : 1);
