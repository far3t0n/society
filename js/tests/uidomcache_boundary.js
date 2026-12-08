// v12.444 (optimize-ui-dom-cache): UI_CACHE кэш ui.js — renderBalance (#balance),
// renderLog (#event-log), donutEls (#donut/#donut-food/#donut-wood).
// Gap: эти 5 getElementById вызывались КАЖДЫЙ ТИК (updateUI → 3 render-функции),
// id статичны в index.html. Теперь: uiEl(id) — ×1 на id (паттерн v12.400/v12.404/
// v12.421/v12.441). Кэш-контракт через ссылочную идентичность + структура UI_CACHE.
// invalidateUiCache — сброс при пересоздании DOM (hide-хелперы ui_throw.js).
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, renderBalance, renderLog, renderDonut, donutEls, uiEl, UI_CACHE, invalidateUiCache, CONFIG: () => CONFIG }');
const __els = API.__els;
const cacheKeys = ['balance', 'event-log', 'donut', 'donut-food', 'donut-wood'];

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}
function hide(id, fn) {
    const r = API.document.getElementById;
    API.document.getElementById = (i) => i === id ? null : r(i);
    API.invalidateUiCache(); // v12.444: кэш сбросить при скрытии (паттерн ui_throw.js)
    const ok = fn();
    API.document.getElementById = r;
    return ok;
}
const food = { produced: 40, consumption: 30, netSurplus: 10, cap: 120 };

API.setState({ ...API.DEFAULT(), people: 100 });

// ─── B: кэш-контракт (идентичность) ───────────────────────────────────────────

// B1: renderBalance ×2 → #balance закэширован, идентичен __els (cache hit)
{
    API.invalidateUiCache();
    API.renderBalance(food);
    check('B1: renderBalance → UI_CACHE.balance === __els.balance', API.UI_CACHE['balance'] === __els['balance']);
    const first = API.UI_CACHE['balance'];
    API.renderBalance(food);
    check('B1b: renderBalance ×2 → cache hit (тот же элемент)', API.UI_CACHE['balance'] === first);
}

// B2: renderLog ×2 → #event-log закэширован, идентичен __els
{
    API.invalidateUiCache();
    API.renderLog();
    check('B2: renderLog → UI_CACHE["event-log"] === __els["event-log"]', API.UI_CACHE['event-log'] === __els['event-log']);
    const first = API.UI_CACHE['event-log'];
    API.renderLog();
    check('B2b: renderLog ×2 → cache hit', API.UI_CACHE['event-log'] === first);
}

// B3: renderDonut ×2 → все 3 donut-узла закэшированы, идентичны __els
{
    API.invalidateUiCache();
    API.renderDonut(120);
    check('B3: renderDonut → 3 узла закэшированы (donut/donut-food/donut-wood)',
        API.UI_CACHE['donut'] === __els['donut'] &&
        API.UI_CACHE['donut-food'] === __els['donut-food'] &&
        API.UI_CACHE['donut-wood'] === __els['donut-wood']);
    const d = API.UI_CACHE['donut'], f = API.UI_CACHE['donut-food'], w = API.UI_CACHE['donut-wood'];
    API.renderDonut(120);
    check('B3b: renderDonut ×2 → cache hit (все 3)',
        API.UI_CACHE['donut'] === d && API.UI_CACHE['donut-food'] === f && API.UI_CACHE['donut-wood'] === w);
}

// B4: donutEls() ×2 → те же 3 ссылки (cache hit)
{
    API.invalidateUiCache();
    const e1 = API.donutEls();
    const e2 = API.donutEls();
    check('B4: donutEls() ×2 → cache hit (те же ссылки)',
        e1.donut === e2.donut && e1.foodEl === e2.foodEl && e1.woodEl === e2.woodEl);
}

// B5: uiEl(id) ×2 → одна ссылка
{
    API.invalidateUiCache();
    const el1 = API.uiEl('balance');
    const el2 = API.uiEl('balance');
    check('B5: uiEl("balance") ×2 → одна ссылка (cache hit)', el1 === el2);
}

// ─── C: структура кэша ────────────────────────────────────────────────────────

// C1: кэш пуст при старте (после invalidate)
{
    API.invalidateUiCache();
    check('C1: UI_CACHE пуст после invalidate', Object.keys(API.UI_CACHE).length === 0);
}

// C2: populate всех 3 функций → ровно 5 ключей
{
    API.invalidateUiCache();
    API.renderBalance(food);
    API.renderLog();
    API.renderDonut(120);
    const keys = Object.keys(API.UI_CACHE);
    check('C2: populate → ровно 5 ключей', keys.length === 5);
    check('C2b: все 5 id — balance/event-log/donut/donut-food/donut-wood',
        cacheKeys.every(k => k in API.UI_CACHE));
}

// C3: кэш хранит ссылки на __els (не копии)
{
    check('C3: UI_CACHE хранит ссылки на __els',
        cacheKeys.every(k => API.UI_CACHE[k] === __els[k]));
}

// ─── D: invalidate → re-populate ──────────────────────────────────────────────

// D1: invalidate → renderBalance снова кэширует #balance
{
    API.invalidateUiCache();
    API.renderBalance(food);
    check('D1: invalidate → renderBalance re-populate',
        API.UI_CACHE['balance'] === __els['balance'] && __els['balance'].innerHTML.includes('bl-scale'));
}

// D2: invalidate → renderDonut снова кэширует 3 узла
{
    API.invalidateUiCache();
    API.renderDonut(120);
    check('D2: invalidate → renderDonut re-populate (3 ключа)',
        API.UI_CACHE['donut'] && API.UI_CACHE['donut-food'] && API.UI_CACHE['donut-wood']);
}

// D3: invalidate → renderLog снова кэширует #event-log
{
    API.invalidateUiCache();
    API.renderLog();
    check('D3: invalidate → renderLog re-populate', API.UI_CACHE['event-log'] === __els['event-log']);
}

// ─── E: throw-ветки + purity ──────────────────────────────────────────────────

// E1: missing #balance → throw, null закэширован (паттерн v12.400 domCache)
{
    let threw = false;
    hide('balance', () => {
        try { API.renderBalance(food); } catch (e) { threw = e.message.includes('нет #balance'); }
        return true;
    });
    check('E1: missing #balance → throw', threw);
    // v12.400 паттерн: domCache[id] = document.getElementById(id) → null закеширован
    // Повторный вызов не делает getElementById (cache hit null) — behavior 1:1
    check('E1b: null закэширован (cache hit на повторный вызов)', 'balance' in API.UI_CACHE && API.UI_CACHE['balance'] === null);
}

// E2: missing #event-log → throw
{
    let threw = false;
    hide('event-log', () => {
        try { API.renderLog(); } catch (e) { threw = e.message.includes('нет #event-log'); }
        return true;
    });
    check('E2: missing #event-log → throw', threw);
}

// E3: missing #donut → throw из donutEls
{
    let threw = false;
    hide('donut', () => {
        try { API.renderDonut(120); } catch (e) { threw = e.message.includes('нет #donut'); }
        return true;
    });
    check('E3: missing #donut → throw', threw);
}

// E4: missing #donut-food → throw
{
    let threw = false;
    hide('donut-food', () => {
        try { API.renderDonut(120); } catch (e) { threw = e.message.includes('нет #donut-food'); }
        return true;
    });
    check('E4: missing #donut-food → throw', threw);
}

// E5: purity — render-функции не мутируют state/CONFIG
{
    API.invalidateUiCache();
    const stateBefore = JSON.stringify(API.state());
    const cfgBefore = JSON.stringify(API.CONFIG());
    API.renderBalance(food);
    API.renderLog();
    API.renderDonut(120);
    check('E5: renderBalance/Log/Donut не мутируют state/CONFIG',
        JSON.stringify(API.state()) === stateBefore && JSON.stringify(API.CONFIG()) === cfgBefore);
}

console.log('---');
console.log(`uidomcache_boundary: ${21 - failures} PASS, ${failures} FAIL`);
process.exit(failures > 0 ? 1 : 0);