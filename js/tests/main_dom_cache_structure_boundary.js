// v12.410 (test-main-dom-cache-structure-boundary P3): main.js DOM-кэш — прямые boundary-тесты.
// Gap: v12.404/v12.405/v12.407 добавили mainDomCache/getCachedMainEl/invalidateMainDomCache/pulseId —
// но 0 прямых unit-тестов контракта этих сущностей (существующие тесты используют invalidate как сброс).
// C1-C5: mainDomCache структура; I1-I4: invalidate; P1-P5: pulseId; E1-E3: интеграция flash-функций.
const { makeAPI } = require('./test_env.js');
const API = makeAPI(['main.js'], '{ mainDomCache, getCachedMainEl, invalidateMainDomCache, pulseId, pulse, flashExternals, flashTickPanel, document }');
const cache = API.mainDomCache;
const doc = API.document;
const __els = API.__els;

let failures = 0;
function check(name, cond, detail='') {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name + (detail ? ' [' + detail + ']' : ''));
    if (!cond) failures++;
}

// --- C1-C5: mainDomCache структура ---

// C1: mainDomCache — объект
check('C1: mainDomCache — объект', typeof cache === 'object' && cache !== null);

// C2: после invalidateMainDomCache() → пустой (0 ключей)
API.invalidateMainDomCache();
check('C2: invalidate → 0 ключей', Object.keys(cache).length === 0);

// C3: getCachedMainEl(id) первый вызов → элемент создан, ключ в кэше
{
    API.invalidateMainDomCache();
    const el = API.getCachedMainEl('tick');
    check('C3: getCachedMainEl("tick") → элемент', el !== null && el !== undefined);
    check('C3: ключ "tick" создан в кэше', 'tick' in cache);
}

// C4: getCachedMainEl(id) повторный вызов → cache-hit (ссылка идентична)
{
    API.invalidateMainDomCache();
    const el1 = API.getCachedMainEl('tick');
    const el2 = API.getCachedMainEl('tick');
    check('C4: повторный getCachedMainEl → cache-hit (идентичная ссылка)', el1 === el2);
}

// C5: getCachedMainEl(missing) → null, ключ создан со значением null
{
    API.invalidateMainDomCache();
    const el = API.getCachedMainEl('__missing__');
    check('C5: getCachedMainEl("__missing__") → null', el === null);
    check('C5: ключ "__missing__" создан (со значением null)', '__missing__' in cache && cache['__missing__'] === null);
}

// --- I1-I4: invalidateMainDomCache ---

// I1: первый вызов → очищает кэш
{
    API.invalidateMainDomCache();
    API.getCachedMainEl('tick');
    API.getCachedMainEl('people');
    check('I1: кэш заполнен (2 ключа)', Object.keys(cache).length >= 2);
    API.invalidateMainDomCache();
    check('I1: invalidate → 0 ключей', Object.keys(cache).length === 0);
}

// I2: повторный вызов → идемпотентен (не throw, кэш пуст)
{
    API.invalidateMainDomCache();
    API.invalidateMainDomCache();
    let threw = false;
    try { API.invalidateMainDomCache(); } catch (e) { threw = true; }
    check('I2: повторный invalidate не throw', !threw);
    check('I2: кэш пуст после повторного invalidate', Object.keys(cache).length === 0);
}

// I3: кэш заполнен 3 ключами → invalidate → 0 ключей
{
    API.invalidateMainDomCache();
    API.getCachedMainEl('tick');
    API.getCachedMainEl('people');
    API.getCachedMainEl('donut');
    check('I3: кэш заполнен (3 ключа)', Object.keys(cache).length === 3);
    API.invalidateMainDomCache();
    check('I3: invalidate → 0 ключей', Object.keys(cache).length === 0);
}

// I4: DOM-элементы не удаляются из документа (invalidate только чистит JS-кэш)
{
    API.invalidateMainDomCache();
    const el1 = API.getCachedMainEl('tick');
    API.invalidateMainDomCache();
    const el2 = API.getCachedMainEl('tick');
    check('I4: DOM-элемент жив после invalidate (та же ссылка)', el1 === el2);
}

// --- P1-P5: pulseId helper ---

// P1: pulseId(id, cls) при наличии id → pulse вызван (класс добавлен элементу)
{
    API.invalidateMainDomCache();
    let threw = false;
    try { API.pulseId('tick', 'test-pulse'); } catch (e) { threw = true; }
    check('P1: pulseId("tick", cls) не throw', !threw);
    check('P1: класс добавлен элементу', __els['tick'].added.includes('test-pulse'));
}

// P2: pulseId(missing, cls) → throw (guard v12.407)
{
    API.invalidateMainDomCache();
    let threw = false;
    let msg = '';
    try { API.pulseId('__missing__', 'cls'); } catch (e) { threw = true; msg = e.message; }
    check('P2: pulseId("__missing__") → throw', threw);
    check('P2: throw-сообщение содержит id', msg.includes('__missing__'));
}

// P3: pulseId не мутирует mainDomCache после вызова (ключ мог быть создан getCachedMainEl, но pulseId сам не добавляет)
{
    API.invalidateMainDomCache();
    API.pulseId('tick', 'cls');
    const keysAfterPulse = Object.keys(cache);
    // getCachedMainEl создаёт ключ — это ожидаемо; pulseId не добавляет ДОПОЛНИТЕЛЬНЫХ ключей
    check('P3: pulseId не добавляет лишних ключей (только через getCachedMainEl)', keysAfterPulse.length <= 1);
}

// P4: pulseId идемпотентен ×2 (два вызова → два pulse: remove→add дважды)
{
    API.invalidateMainDomCache();
    API.pulseId('tick', 'dup-pulse');
    API.pulseId('tick', 'dup-pulse');
    const added = __els['tick'].added.filter(c => c === 'dup-pulse');
    check('P4: pulseId ×2 → класс добавлен 2 раза (remove→add ×2)', added.length === 2);
}

// P5: pulseId использует getCachedMainEl (id в кэше после pulseId)
{
    API.invalidateMainDomCache();
    API.pulseId('people', 'cls');
    check('P5: pulseId → getCachedMainEl заполняет кэш', 'people' in cache);
}

// --- E1-E3: интеграция с flash-функциями ---

// E1: flashExternals() заполняет mainDomCache (pulseId → getCachedMainEl → cache)
{
    API.invalidateMainDomCache();
    API.flashExternals();
    const keys = Object.keys(cache);
    check('E1: flashExternals заполняет кэш (6 FE_TICK_TARGETS)', keys.length >= 6);
    check('E1: ключ "tick" в кэше', 'tick' in cache);
    check('E1: ключ "balance" в кэше', 'balance' in cache);
}

// E2: flashExternals() после invalidate → работает (cache重建)
{
    API.invalidateMainDomCache();
    API.flashExternals();
    API.invalidateMainDomCache();
    let threw = false;
    try { API.flashExternals(); } catch (e) { threw = true; }
    check('E2: flashExternals после invalidate не throw', !threw);
    check('E2: кэш снова заполнен', Object.keys(cache).length >= 6);
}

// E3: flashTickPanel() использует pulseId для Δ-id (tdDeltaIds loop)
{
    API.invalidateMainDomCache();
    let threw = false;
    try { API.flashTickPanel(); } catch (e) { threw = true; }
    check('E3: flashTickPanel не throw', !threw);
    // Δ-id из TD_ROWS: td-d-tick, td-d-produced, td-d-consumption, td-d-net, td-d-sci, td-d-people
    const dIds = ['td-d-tick','td-d-produced','td-d-consumption','td-d-net','td-d-sci','td-d-people'];
    const inCache = dIds.filter(id => id in cache);
    check('E3: Δ-id в кэше после flashTickPanel (6 из 6)', inCache.length === 6, inCache.join(','));
}

console.log('\n' + (failures === 0 ? 'ALL PASS' : failures + ' FAILURES'));
process.exit(failures === 0 ? 0 : 1);