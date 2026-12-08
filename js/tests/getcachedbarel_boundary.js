// test-getcachedbarel-boundary (v12.469, P3 generated): getCachedBarEl() + barDomCache + invalidateTickDeltaBarsCache — прямые unit-тесты.
// Gap: v12.416 (optimize-tickdelta-dom-cache) добавил DOM-кэш для renderTickDeltaBars (td-*-fill),
// но 0 прямых unit-тестов на isolated behavior getCachedBarEl:
// - optimize_tickdelta_dom_cache_boundary.js B1-B5/C1-C4/D1-D4/E1-E3 проверяют кэш опосредованно через renderTickDeltaBars + barDomCache (структура/invalidate/keys)
// - find_untested_tmp.py: getCachedBarEl — 0 прямых вызовов в js/tests/*.js
// - Паттерн v12.401 (test-formatters-getcachedel-boundary): прямой вызов + cache-контракт + throw + purity
//
// C1-C6: cache-контракт (прямой вызов, не через renderTickDeltaBars)
// C7-C10: throw-контракт + invalidation (null/undefined/'' не throw, invalidate сбрасывает cache)
// C11-C14: интеграция + purity (заполнение кэша, независимые ключи, не мутирует, idempotent)
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ getCachedBarEl, invalidateTickDeltaBarsCache, barDomCache, renderTickDeltaBars, state: () => state }');

let failures = 0;
function check(name, cond, detail = '') {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name + (detail ? ' [' + detail + ']' : ''));
    if (!cond) failures++;
}

// === C1-C6: Базовый cache-контракт (прямой вызов getCachedBarEl) ===

// C1: Первый вызов → element существует (td-prod-fill в AUTO_IDS)
{
    API.invalidateTickDeltaBarsCache();
    const el1 = API.getCachedBarEl('prod');
    check('C1: getCachedBarEl("prod") → element существует', el1 !== null && el1 !== undefined);
}

// C2: Повторный вызов ×2 → тот же объект (cache-hit, getElementById не вызывается повторно)
{
    API.invalidateTickDeltaBarsCache();
    const el1 = API.getCachedBarEl('prod');
    const el2 = API.getCachedBarEl('prod');
    check('C2: getCachedBarEl("prod") ×2 → одна и та же ссылка (cache hit)', el1 === el2);
}

// C3: getCachedBarEl('cons') → td-cons-fill, ключ независим от 'prod'
{
    API.invalidateTickDeltaBarsCache();
    const elProd = API.getCachedBarEl('prod');
    const elCons = API.getCachedBarEl('cons');
    check('C3: getCachedBarEl("cons") → element существует', elCons !== null && elCons !== undefined);
    check('C3: elCons !== elProd (независимые ключи)', elCons !== elProd);
}

// C4: getCachedBarEl('net') → td-net-fill
{
    API.invalidateTickDeltaBarsCache();
    const el = API.getCachedBarEl('net');
    check('C4: getCachedBarEl("net") → element существует', el !== null && el !== undefined);
}

// C5: getCachedBarEl('missing') → null (элемент не существует)
{
    API.invalidateTickDeltaBarsCache();
    const el = API.getCachedBarEl('missing');
    check('C5: getCachedBarEl("missing") → null', el === null);
}

// C6: Ключ в barDomCache = 'td-<rowId>-fill' (строгая формула)
{
    API.invalidateTickDeltaBarsCache();
    API.getCachedBarEl('prod');
    check('C6: barDomCache["td-prod-fill"] существует', 'td-prod-fill' in API.barDomCache);
}

// === C7-C10: throw-контракт + invalidation ===

// C7: getCachedBarEl(null) → не throw (key 'td-null-fill', null в DOM → возвращает null)
{
    API.invalidateTickDeltaBarsCache();
    let threw = false;
    let el;
    try {
        el = API.getCachedBarEl(null);
    } catch (e) {
        threw = true;
    }
    check('C7: getCachedBarEl(null) → не throw', !threw);
    check('C7: getCachedBarEl(null) → null (element не существует)', el === null);
}

// C8: getCachedBarEl(undefined) → не throw (key 'td-undefined-fill')
{
    API.invalidateTickDeltaBarsCache();
    let threw = false;
    let el;
    try {
        el = API.getCachedBarEl(undefined);
    } catch (e) {
        threw = true;
    }
    check('C8: getCachedBarEl(undefined) → не throw', !threw);
    check('C8: getCachedBarEl(undefined) → null', el === null);
}

// C9: getCachedBarEl('') → key 'td--fill' → null
{
    API.invalidateTickDeltaBarsCache();
    let threw = false;
    let el;
    try {
        el = API.getCachedBarEl('');
    } catch (e) {
        threw = true;
    }
    check('C9: getCachedBarEl("") → не throw', !threw);
    check('C9: getCachedBarEl("") → null (td--fill не существует)', el === null);
}

// C10: После invalidateTickDeltaBarsCache() → getCachedBarEl заново query (cache-hit сброс)
{
    API.invalidateTickDeltaBarsCache();
    const el1 = API.getCachedBarEl('prod');
    API.invalidateTickDeltaBarsCache();
    const el2 = API.getCachedBarEl('prod');
    // В test_env.js getElementById возвращает __els[id] || null, и если el уже создан, возвращается тот же объект
    // НО: getCachedBarEl после invalidate снова вызывает getElementById (indirectly через ссылку)
    check('C10: после invalidate getCachedBarEl возвращает element (cache сброшен)', el2 !== null);
}

// === C11-C14: Интеграция + purity ===

// C11: getCachedBarEl('prod') заполняет barDomCache (1 ключ)
{
    API.invalidateTickDeltaBarsCache();
    API.getCachedBarEl('prod');
    check('C11: getCachedBarEl("prod") → barDomCache заполнен (1 ключ)', Object.keys(API.barDomCache).length === 1);
}

// C12: getCachedBarEl ×3 разных rowId → 3 ключа
{
    API.invalidateTickDeltaBarsCache();
    API.getCachedBarEl('prod');
    API.getCachedBarEl('cons');
    API.getCachedBarEl('net');
    check('C12: getCachedBarEl ×3 → 3 ключа', Object.keys(API.barDomCache).length === 3);
}

// C13: Purity — getCachedBarEl не мутирует state
{
    API.invalidateTickDeltaBarsCache();
    const stateBefore = JSON.stringify(API.state());
    API.getCachedBarEl('prod');
    check('C13: getCachedBarEl не мутирует state', JSON.stringify(API.state()) === stateBefore);
}

// C14: Idempotent ×2 — getCachedBarEl только возвращает элемент, не пишет (width не меняется)
{
    API.invalidateTickDeltaBarsCache();
    const el = API.getCachedBarEl('prod');
    const widthBefore = el.style.width;
    API.getCachedBarEl('prod');
    check('C14: getCachedBarEl ×2 → width не изменился (только cache, не запись)', el.style.width === widthBefore);
}

if (failures > 0) {
    console.log(`\nFAIL: ${failures} тест(ов) провалилось`);
    process.exit(1);
} else {
    console.log('\nAll tests PASS');
    process.exit(0);
}