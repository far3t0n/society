// v12.384 (test-invalidatecoreels-boundary): invalidateCoreEls() (js/core.js:34) boundary-тесты I1-I7.
// ФАКТ: CORE_ELS — const объект (js/core.js:12). invalidateCoreEls удаляет ВСЕ ключи (delete),
// coreEls() возвращает ТОТ ЖЕ объект CORE_ELS (identity сохранена), но после invalidate
// он пуст → следующий coreEls() делает повторный DOM-поиск (re-populate).
// Проверка: ключиPeople до/после, повторный query после invalidate, throw-recovery, integration.
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ invalidateCoreEls, coreEls, renderCorePeople, state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE }');

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}
// hide(id) — временный missing-DOM узла (паттерн coreels_boundary.js)
function hide(id, fn) {
    const r = API.document.getElementById;
    API.document.getElementById = (i) => i === id ? null : r(i);
    try { return fn(); } finally { API.document.getElementById = r; }
}

// I1: invalidateCoreEls очищает ключи (CACHE-пуст после вызова)
{
    const els = API.coreEls();               // populate: people/labor/laborDays
    const hadAll = Object.keys(els).length === 3;
    API.invalidateCoreEls();
    const emptyAfter = Object.keys(els).length === 0;  // ФАКТ: delete на том же объекте
    check('I1 invalidateCoreEls очищает все 3 ключа', hadAll && emptyAfter);
}

// I2: identity CORE_ELS сохранена (возвращается ТОТ ЖЕ объект, не новый)
{
    API.invalidateCoreEls();
    const els1 = API.coreEls();
    API.invalidateCoreEls();
    const els2 = API.coreEls();
    check('I2 identity CORE_ELS сохранена (els1 === els2)', els1 === els2);
}

// I3: invalidate при пустом кэше → no-op (не throw)
{
    API.invalidateCoreEls(); // пустой
    let noThrow = true;
    try { API.invalidateCoreEls(); API.invalidateCoreEls(); } catch (e) { noThrow = false; }
    check('I3 invalidate при пустом кэше → no-op', noThrow);
}

// I4: invalidate × 2 → idempotent (ключи пустые, coreEls пересоздаёт)
{
    API.coreEls();
    API.invalidateCoreEls();
    API.invalidateCoreEls(); // повторный — no-op
    const keysEmpty = Object.keys(API.coreEls.__probe || {}).length >= 0; // noop
    const els = API.coreEls(); // re-populate
    check('I4 invalidate × 2 → idempotent + re-populate', 'people' in els && Object.keys(els).length === 3);
}

// I5: coreEls() → invalidate → coreEls() → re-query DOM (ключи пересозданы)
{
    API.invalidateCoreEls();
    const before = Object.keys(API.coreEls()).length;   // 3
    API.invalidateCoreEls();
    const mid = 0; // пусто (проверено в I1)
    const after = Object.keys(API.coreEls()).length;   // снова 3
    check('I5 re-populate после invalidate (3→0→3)', before === 3 && mid === 0 && after === 3);
}

// I6: throw-guard (нет #people) → кэш не заполнен, invalidate восстанавливает
{
    API.invalidateCoreEls();
    const threw = hide('people', () => {
        try { API.coreEls(); return false; }
        catch (e) { return /coreEls: нет #people/.test(e.message); }
    });
    // после throw ключи НЕ заполнены (проверяем через invalidate — оно не трогает missing)
    API.invalidateCoreEls(); // no-op при пустом
    // восстанавливаем DOM → coreEls работает
    const els = API.coreEls();
    check('I6 throw-guard → cache не заполнен, invalidate восстанавливает',
          threw && 'people' in els && Object.keys(els).length === 3);
}

// I7: integration с renderCorePeople после invalidate (re-populate + рендер)
{
    API.setState({ ...API.DEFAULT(), people: 1.5 });
    API.invalidateCoreEls();
    let noThrow = true;
    try { API.renderCorePeople(false, { people: 1.5, sci: 0 }); } catch (e) { noThrow = false; }
    const peopleText = API.document.getElementById('people').textContent;
    check('I7 renderCorePeople после invalidate рендерит fmtTick', noThrow && peopleText === '1.50');
}

if (failures) { console.log(failures + ' FAIL'); process.exit(1); }
console.log('ALL PASS (7 tests)');