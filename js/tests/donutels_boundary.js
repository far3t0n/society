// test-donutels-boundary: donutEls() — прямой unit-coverage guard-хелпера renderDonut.
// Gap: donut_math.js — математика (donutFoodPct/WoodPct/Gradient), renderdonut_boundary.js —
// рендер renderDonut (transitively), core_render.js T2 — throw через renderDonut (transitively),
// tickdelta_render.js v11.83 — 1 happy-path вызов. Прямых unit-тестов donutEls() не было.
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ donutEls, renderDonut, state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, invalidateUiCache }');
const __els = API.__els;

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}
function threw(fn, msgPart) {
    try { fn(); return false; }
    catch (e) { return e.message.includes(msgPart); }
}
// hide(id) — временный missing-DOM узла (паттерн core_render.js savedGet)
function hide(id, fn) {
    const r = API.document.getElementById;
    API.document.getElementById = (i) => i === id ? null : r(i);
    // v12.444: UI_CACHE сбросить при скрытии donut-узлов (donutEls кэширует 3 ссылки)
    if (API.invalidateUiCache) API.invalidateUiCache();
    try { return fn(); } finally { API.document.getElementById = r; }
}

// E1: happy-path — все 3 узла → {donut, foodEl, woodEl} все defined
{
    const els = API.donutEls();
    check('E1a: donutEls() — donut defined', els.donut !== undefined);
    check('E1b: donutEls() — foodEl defined', els.foodEl !== undefined);
    check('E1c: donutEls() — woodEl defined', els.woodEl !== undefined);
}

// E2: missing #donut → throw 'renderDonut: нет #donut'
check('E2: throw нет #donut', hide('donut', () => threw(() => API.donutEls(), 'renderDonut: нет #donut')));

// E3: missing #donut-food → throw 'renderDonut: нет #donut-food'
check('E3: throw нет #donut-food', hide('donut-food', () => threw(() => API.donutEls(), 'renderDonut: нет #donut-food')));

// E4: missing #donut-wood → throw 'renderDonut: нет #donut-wood'
check('E4: throw нет #donut-wood', hide('donut-wood', () => threw(() => API.donutEls(), 'renderDonut: нет #donut-wood')));

// E5: idempotent — два вызова → одинаковые ссылки (кэш DOM не пересоздаётся)
{
    if (API.invalidateUiCache) API.invalidateUiCache(); // v12.444: null-кэш сбросить после throw-секции
    const a = API.donutEls();
    const b = API.donutEls();
    check('E5a: idempotent — donut ссылка стабильна', a.donut === b.donut);
    check('E5b: idempotent — foodEl ссылка стабильна', a.foodEl === b.foodEl);
    check('E5c: idempotent — woodEl ссылка стабильна', a.woodEl === b.woodEl);
}

// E6: throw-message содержит префикс 'renderDonut:' (контракт error msg — не 'donutEls:')
check('E6: throw-msg префикс renderDonut:', hide('donut', () => {
    try { API.donutEls(); return false; }
    catch (e) { return e.message.startsWith('renderDonut:'); }
}));

// E7: возвращаемый объект — ровно 3 ключа (donut/foodEl/woodEl)
{
    if (API.invalidateUiCache) API.invalidateUiCache(); // v12.444: null-кэш сбросить после E6 throw-секции
    const els = API.donutEls();
    const keys = Object.keys(els).sort();
    check('E7: ровно 3 ключа (donut/foodEl/woodEl)', keys.length === 3 && keys.join(',') === 'donut,foodEl,woodEl');
}

if (failures) { console.log(failures + ' FAIL'); process.exit(1); }
console.log('ALL PASS');