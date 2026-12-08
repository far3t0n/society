// v12.455 (test-uidomcache-lifecycle-boundary): UI_CACHE lifecycle тесты
// Gap v12.444 (uidomcache_boundary.js): B/C/D/E тесты — cache-контракт + throw + purity,
// но НЕ покрыт lifecycle: invalidate→destroy→repopulate, idempotent ×2/×3, независимость ключей.
// T1-T5: lifecycle (invalidate×2, re-populate после destroy)
// T6-T10: idempotent (uiEl/invalidateUiCache ×2/×3, не ломает кэш)
// T11-T15: independence (разные id не пересекаются, порядок populate не важен)
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, renderBalance, renderLog, renderDonut, donutEls, uiEl, UI_CACHE, invalidateUiCache, CONFIG: () => CONFIG }');

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

const food = { produced: 40, consumption: 30, netSurplus: 10, cap: 120 };
const cacheKeys = ['balance', 'event-log', 'donut', 'donut-food', 'donut-wood'];

API.setState({ ...API.DEFAULT(), people: 100 });

// ─── T1-T5: lifecycle ──────────────────────────────────────────────────────────

// T1: invalidate ×2 → кэш пуст (идемпотент)
{
    API.renderBalance(food);
    API.invalidateUiCache();
    API.invalidateUiCache();
    check('T1: invalidate ×2 → кэш пуст (идемпотент)', Object.keys(API.UI_CACHE).length === 0);
}

// T2: invalidate → re-populate → invalidate → re-populate → кэш идентичен
{
    API.invalidateUiCache();
    API.renderBalance(food);
    API.renderLog();
    API.renderDonut(120);
    const cache1 = JSON.stringify(Object.keys(API.UI_CACHE).sort());
    
    API.invalidateUiCache();
    API.renderBalance(food);
    API.renderLog();
    API.renderDonut(120);
    const cache2 = JSON.stringify(Object.keys(API.UI_CACHE).sort());
    
    check('T2: invalidate → re-populate → те же ключи', cache1 === cache2);
}

// T3: destroy → invalidate → re-create → re-populate → кэш восстановлен
{
    API.invalidateUiCache();
    API.renderBalance(food);
    API.renderDonut(120);
    check('T3a: populate → 4 ключа (balance + 3 donut)', Object.keys(API.UI_CACHE).length === 4);
    
    API.invalidateUiCache();
    check('T3b: invalidate → кэш пуст', Object.keys(API.UI_CACHE).length === 0);
    
    API.renderBalance(food);
    API.renderDonut(120);
    check('T3c: re-populate → 4 ключа восстановлены', Object.keys(API.UI_CACHE).length === 4);
}

// T4: populate → invalidate → populate → кэш не задвоен
{
    API.invalidateUiCache();
    API.renderBalance(food);
    API.invalidateUiCache();
    API.renderBalance(food);
    const keys = Object.keys(API.UI_CACHE);
    check('T4: populate → invalidate → populate → не задвоен', keys.length === 1 && keys[0] === 'balance');
}

// T5: partial invalidate → re-populate только удалённых
{
    API.invalidateUiCache();
    API.renderBalance(food);
    API.renderLog();
    const beforeKeys = Object.keys(API.UI_CACHE).sort();
    
    API.invalidateUiCache();
    API.renderLog(); // только #event-log
    const afterKeys = Object.keys(API.UI_CACHE);
    check('T5: partial re-populate → только вызванные функции', afterKeys.length === 1 && afterKeys[0] === 'event-log');
}

// ─── T6-T10: idempotent ───────────────────────────────────────────────────────

// T6: uiEl ×2 → cache hit (не вызов getElementById)
{
    API.invalidateUiCache();
    const el1 = API.uiEl('balance');
    const el2 = API.uiEl('balance');
    check('T6: uiEl ×2 → cache hit (одна ссылка)', el1 === el2);
}

// T7: uiEl ×3 → cache hit
{
    API.invalidateUiCache();
    const el1 = API.uiEl('balance');
    API.uiEl('balance');
    const el2 = API.uiEl('balance');
    check('T7: uiEl ×3 → cache hit', el1 === el2);
}

// T8: invalidate ×2 → кэш не ломается
{
    API.invalidateUiCache();
    API.renderBalance(food);
    const keys1 = Object.keys(API.UI_CACHE);
    
    API.invalidateUiCache();
    API.invalidateUiCache();
    API.renderBalance(food);
    const keys2 = Object.keys(API.UI_CACHE);
    
    check('T8: invalidate ×2 → re-populate не сломан', JSON.stringify(keys1) === JSON.stringify(keys2));
}

// T9: uiEl после invalidate ×3 → fresh cache
{
    API.invalidateUiCache();
    API.uiEl('balance');
    API.invalidateUiCache();
    API.invalidateUiCache();
    API.invalidateUiCache();
    API.uiEl('balance');
    check('T9: uiEl после invalidate ×3 → cache fresh', 'balance' in API.UI_CACHE);
}

// T10: invalidate не мутирует state/CONFIG
{
    API.invalidateUiCache();
    API.renderBalance(food);
    API.renderLog();
    API.renderDonut(120);
    const stateBefore = JSON.stringify(API.state());
    const cfgBefore = JSON.stringify(API.CONFIG());
    
    API.invalidateUiCache();
    API.invalidateUiCache();
    
    check('T10: invalidate не мутирует state/CONFIG',
        JSON.stringify(API.state()) === stateBefore && JSON.stringify(API.CONFIG()) === cfgBefore);
}

// ─── T11-T15: independence ────────────────────────────────────────────────────

// T11: balance и event-log независимы
{
    API.invalidateUiCache();
    API.renderBalance(food);
    API.renderLog();
    check('T11: balance и event-log независимы',
        API.UI_CACHE['balance'] && API.UI_CACHE['event-log'] &&
        API.UI_CACHE['balance'] !== API.UI_CACHE['event-log']);
}

// T12: donut и balance независимы
{
    API.invalidateUiCache();
    API.renderBalance(food);
    API.renderDonut(120);
    check('T12: donut и balance независимы',
        API.UI_CACHE['balance'] && API.UI_CACHE['donut'] &&
        API.UI_CACHE['balance'] !== API.UI_CACHE['donut']);
}

// T13: populate в порядке balance→donut→log = log→donut→balance (ключи те же)
{
    API.invalidateUiCache();
    API.renderBalance(food);
    API.renderDonut(120);
    API.renderLog();
    const keys1 = Object.keys(API.UI_CACHE).sort();
    
    API.invalidateUiCache();
    API.renderLog();
    API.renderDonut(120);
    API.renderBalance(food);
    const keys2 = Object.keys(API.UI_CACHE).sort();
    
    check('T13: порядок populate не важен (ключи идентичны)', JSON.stringify(keys1) === JSON.stringify(keys2));
}

// T14: 3 donut-узла независимы друг от друга
{
    API.invalidateUiCache();
    API.renderDonut(120);
    check('T14: donut/donut-food/donut-wood независимы',
        API.UI_CACHE['donut'] !== API.UI_CACHE['donut-food'] &&
        API.UI_CACHE['donut-food'] !== API.UI_CACHE['donut-wood'] &&
        API.UI_CACHE['donut'] !== API.UI_CACHE['donut-wood']);
}

// T15: все 5 ключей populate → все независимы
{
    API.invalidateUiCache();
    API.renderBalance(food);
    API.renderLog();
    API.renderDonut(120);
    const allIndependent = cacheKeys.every((k1, i) =>
        cacheKeys.slice(i + 1).every(k2 => API.UI_CACHE[k1] !== API.UI_CACHE[k2])
    );
    check('T15: все 5 ключей независимы', allIndependent);
}

console.log('---');
console.log(`uidomcache_lifecycle_boundary: ${15 - failures} PASS, ${failures} FAIL`);
process.exit(failures > 0 ? 1 : 0);
