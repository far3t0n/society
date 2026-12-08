// v12.325 (test-coreels-boundary): coreEls() (js/core.js:13) boundary-тесты B1-B11.
// 0 прямых unit-тестов (только косвенно через renderCorePeople).
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ coreEls, invalidateCoreEls, renderCorePeople, state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE }');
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
// hide(id) — временный missing-DOM узла
function hide(id, fn) {
    const r = API.document.getElementById;
    API.document.getElementById = (i) => i === id ? null : r(i);
    try { return fn(); } finally { API.document.getElementById = r; }
}

// Сброс кэша перед каждым тестом
function resetCache() {
    API.invalidateCoreEls();
}

// B1-B5: проверка структуры возвращаемого объекта
{
    resetCache();
    const els = API.coreEls();
    check('B1 coreEls возвращает объект', typeof els === 'object');
    check('B2 содержит people', 'people' in els);
    check('B3 содержит labor', 'labor' in els);
    check('B4 содержит laborDays', 'laborDays' in els);
    check('B5 нет лишних ключей', Object.keys(els).length === 3);
}

// B6-B8: throw-ветки при отсутствии элементов (CODING_RULES 12)
check('B6 throw при отсутствии #people', hide('people', () => threw(() => { resetCache(); API.coreEls(); }, 'coreEls: нет #people')));
check('B7 throw при отсутствии #labor', hide('labor', () => threw(() => { resetCache(); API.coreEls(); }, 'coreEls: нет #labor')));
check('B8 throw при отсутствии #labor-days', hide('labor-days', () => threw(() => { resetCache(); API.coreEls(); }, 'coreEls: нет #labor-days')));

// B9-B10: idempotent ×2/×3
{
    resetCache();
    const els1 = API.coreEls();
    const els2 = API.coreEls();
    check('B9 idempotent ×2 — тот же объект', els1 === els2);
    const els3 = API.coreEls();
    check('B10 idempotent ×3 — тот же объект', els1 === els3);
}

// B11: элементы не мутируются при повторном вызове (кэш стабильный)
{
    resetCache();
    const els = API.coreEls();
    const before = {
        people: els.people,
        labor: els.labor,
        laborDays: els.laborDays
    };
    API.coreEls(); // повторный вызов — должен вернуть тот же объект
    const after = {
        people: els.people,
        labor: els.labor,
        laborDays: els.laborDays
    };
    check('B11 ссылки стабильны (кэш работает)', 
          before.people === after.people && 
          before.labor === after.labor && 
          before.laborDays === after.laborDays);
}

if (failures) { console.log(failures + ' FAIL'); process.exit(1); }
console.log('ALL PASS');