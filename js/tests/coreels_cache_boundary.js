// v12.271 (test-coreels-cache-boundary): coreEls() cache (js/core.js:9, v12.270 refactor-dom-query-cache-corepeople)
// Прямые boundary-тесты ленивого кэша DOM-элементов renderCorePeople:
// E1-E10 — cache lifecycle (init/invalidate/reinit), throw-paths, стабильность ссылок.
// Паттерн v12.270: coreEls() — ленивый кэш (паттерн sliders.js SLIDER_ELS).
const { makeAPI } = require('./test_env.js');

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

// ─── E1-E3: cache lifecycle ───────────────────────────────────────────────
{
    const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, coreEls, invalidateCoreEls, renderCorePeople, fmtTick, getLaborEff, CONFIG: () => CONFIG }');
    API.setState({ ...API.DEFAULT(), people: 100, literacyLevel: 0 });

    // E1: первый вызов — кэш заполнен 3 узлами
    const els1 = API.coreEls();
    check('E1: coreEls() первый вызов — 3 узла (people/labor/laborDays)',
        els1.people !== undefined && els1.labor !== undefined && els1.laborDays !== undefined);

    // E2: повторный вызов — те же ссылки (кэш работает)
    const els2 = API.coreEls();
    check('E2: coreEls() повторный вызов — те же ссылки (кэш)',
        els1.people === els2.people && els1.labor === els2.labor && els1.laborDays === els2.laborDays);

    // E3: invalidateCoreEls() → кэш сброшен (следующий вызов reinit)
    API.invalidateCoreEls();
    const els3 = API.coreEls();
    check('E3: invalidateCoreEls() → reinit (новые ссылки)',
        els3.people !== undefined && els3.labor !== undefined && els3.laborDays !== undefined);
    // Примечание: ссылки могут быть новыми объектами (reinit), но те же DOM-узлы
    // (AUTO_IDS возвращает те же __els[id] если они были созданы)
}

// ─── E4-E6: throw-paths (missing nodes) ───────────────────────────────────
{
    const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, coreEls, invalidateCoreEls, renderCorePeople }');
    API.noAuto(true); // отключаем AUTO_IDS — getElementById вернёт null для неизвестных id

    // E4: throw при missing #people
    API.invalidateCoreEls();
    let threw = false;
    try { API.coreEls(); } catch (e) { threw = /coreEls: нет #people/.test(e.message); }
    check('E4: coreEls() throw при missing #people', threw);

    // E5: throw при missing #labor (создаём #people, но не #labor)
    API.el('people'); // создаём #people явно
    threw = false;
    try { API.coreEls(); } catch (e) { threw = /coreEls: нет #labor/.test(e.message); }
    check('E5: coreEls() throw при missing #labor', threw);

    // E6: throw при missing #labor-days (monkey-patch getElementById — паттерн core_render.js v11.38)
    // ВАЖНО: E5 создал #people через API.el('people'), но не #labor — нужно создать оба
    API.el('people');
    API.el('labor');
    const savedGet = API.document.getElementById.bind(API.document);
    API.document.getElementById = (id) => (id === 'labor-days' ? null : savedGet(id));
    API.invalidateCoreEls();
    threw = false;
    try { API.coreEls(); } catch (e) { threw = /coreEls: нет #labor-days/.test(e.message); }

    API.document.getElementById = savedGet;
    check('E6: coreEls() throw при missing #labor-days', threw);
}

// ─── E6b: частичный кэш не создаётся (lazy-fill) ──────────────────────────
{
    const API = makeAPI(null, '{ coreEls, invalidateCoreEls }');
    API.noAuto(true);
    API.el('people'); API.el('labor'); // нет #labor-days
    API.invalidateCoreEls();
    let threw = false;
    try { API.coreEls(); } catch (e) { threw = true; }
    check('E6b: coreEls() при incomplete DOM → throw (частичный кэш не живёт)', threw);
}

// ─── E7: renderCorePeople использует coreEls() ────────────────────────────
{
    const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, coreEls, renderCorePeople, fmtTick, getLaborEff, CONFIG: () => CONFIG }');
    API.setState({ ...API.DEFAULT(), people: 100, literacyLevel: 5 });

    // E7: renderCorePeople → coreEls() — 3 узла обновлены
    API.renderCorePeople(false, { people: 0, sci: 0 });
    const els = API.coreEls();
    check('E7: renderCorePeople → coreEls() — #people обновлён',
        els.people.textContent !== '');
    check('E7: renderCorePeople → coreEls() — #labor обновлён',
        els.labor.textContent !== '');
    check('E7: renderCorePeople → coreEls() — #labor-days обновлён',
        els.laborDays.textContent !== '');
}

// ─── E8: idempotent ×2 ─────────────────────────────────────────────────────
{
    const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, coreEls, invalidateCoreEls, renderCorePeople, fmtTick, getLaborEff, CONFIG: () => CONFIG }');
    API.setState({ ...API.DEFAULT(), people: 100 });

    // E8: renderCorePeople ×2 — не ломает кэш
    API.renderCorePeople(false, { people: 0 });
    API.renderCorePeople(false, { people: 5 });
    const els = API.coreEls();
    check('E8: renderCorePeople ×2 — кэш не сломан',
        els.people !== undefined && els.labor !== undefined && els.laborDays !== undefined);
}

// ─── E9: структура кэша ────────────────────────────────────────────────────
{
    const API = makeAPI(null, '{ coreEls, invalidateCoreEls }');
    API.invalidateCoreEls();
    const els = API.coreEls();
    const keys = Object.keys(els);
    check('E9: кэш — 3 ключа (people/labor/laborDays)',
        keys.length === 3 && keys.includes('people') && keys.includes('labor') && keys.includes('laborDays'));
}

// ─── E10: ссылки стабильны между вызовами ──────────────────────────────────
{
    const API = makeAPI(null, '{ coreEls, invalidateCoreEls, renderCorePeople, state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, fmtTick, getLaborEff, CONFIG: () => CONFIG }');
    API.setState({ ...API.DEFAULT(), people: 100 });

    API.invalidateCoreEls();
    const els1 = API.coreEls();
    API.renderCorePeople(false, { people: 0 });
    const els2 = API.coreEls();

    check('E10: ссылки стабильны (=== для всех 3 узлов)',
        els1.people === els2.people && els1.labor === els2.labor && els1.laborDays === els2.laborDays);
}

// ─── Итого ─────────────────────────────────────────────────────────────────
console.log('\n' + (failures === 0 ? '✅ ALL PASS' : '❌ ' + failures + ' FAILURES'));
process.exit(failures);