// v12.443 (test-buttonsdomcache-boundary): buttonsDomCache кэш js/buttons.js (v12.421 refactor-buttons-dom-cache).
// Gap: getCachedButtonsEl/invalidateButtonsDomCache — 0 dedicated unit-тестов (используются только
// косвенно через renderUpgradeBtn; invalidateButtonsDomCache — только как сброс в 3 файлах).
// Кэш-контракт: одна ссылка на id (паттерн test_formatters_getcachedel B2 / optimize_core_dom_cache B1-B3),
// null-кэширование missing id, populate ×6 через renderUpgradeButtons, invalidate + re-populate.
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ buttonsDomCache, getCachedButtonsEl, invalidateButtonsDomCache, state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, renderUpgradeButtons, CONFIG: () => CONFIG }');
const __els = API.__els;

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

// ─── B: кэш-контракт (getIdentity + cache hit) ────────────────────────────────

// B1: initial cache пуст (новый env — кэш не предзаполнен)
check('B1: buttonsDomCache пуст при старте', Object.keys(API.buttonsDomCache).length === 0);

// B2: getCachedButtonsEl('btn-literacy') → ключ в кэше
{
    API.invalidateButtonsDomCache();
    API.getCachedButtonsEl('btn-literacy');
    check('B2: getCachedButtonsEl("btn-literacy") → ключ закеширован', 'btn-literacy' in API.buttonsDomCache);
}

// B3: getCachedButtonsEl ×2 → одна ссылка (cache hit, getElementById ×1)
{
    API.invalidateButtonsDomCache();
    const el1 = API.getCachedButtonsEl('btn-literacy');
    const el2 = API.getCachedButtonsEl('btn-literacy');
    check('B3: getCachedButtonsEl ×2 → одна ссылка (cache hit)', el1 === el2);
}

// B4: missing id → null закеширован (повторный вызов не делает getElementById)
{
    API.invalidateButtonsDomCache();
    const el = API.getCachedButtonsEl('__missing__');
    check('B4: getCachedButtonsEl("__missing__") → null + ключ закеширован',
        el === null && '__missing__' in API.buttonsDomCache);
    const el2 = API.getCachedButtonsEl('__missing__');
    check('B4b: __missing__ ×2 → null (cache hit)', el2 === null);
}

// B5: два разных id → два независимых ключа
{
    API.invalidateButtonsDomCache();
    API.getCachedButtonsEl('btn-literacy');
    API.getCachedButtonsEl('btn-territory');
    check('B5: два id → два ключа (независимое кэширование)', Object.keys(API.buttonsDomCache).length === 2);
}

// ─── C: populate через renderUpgradeButtons ──────────────────────────────────

// C6: renderUpgradeButtons → 6 id закэшированы (btn×3 + cost×3)
{
    API.invalidateButtonsDomCache();
    API.setState({ ...API.DEFAULT(), science: 0 });
    API.renderUpgradeButtons(120);
    const keys = Object.keys(API.buttonsDomCache);
    check('C6: renderUpgradeButtons → 6 id закэшированы', keys.length === 6);
    check('C6b: все 6 id — btn×3 + cost×3',
        keys.includes('btn-literacy') && keys.includes('btn-territory') && keys.includes('btn-yield') &&
        keys.includes('literacy-cost') && keys.includes('territory-cost') && keys.includes('yield-cost'));
}

// C7: renderUpgradeButtons ×2 → cache hit (те же 6 ключей, не дубли)
{
    const before = Object.keys(API.buttonsDomCache).length;
    API.renderUpgradeButtons(120);
    check('C7: renderUpgradeButtons ×2 → cache hit (6 ключей, не больше)', Object.keys(API.buttonsDomCache).length === before);
}

// C8: ссылки идентичны __els (кэш хранит element, не копию)
{
    check('C8: кэш хранит ссылки на __els (btn-literacy)', API.buttonsDomCache['btn-literacy'] === __els['btn-literacy']);
    check('C8b: кэш хранит ссылки на __els (yield-cost)', API.buttonsDomCache['yield-cost'] === __els['yield-cost']);
}

// ─── D: invalidateButtonsDomCache ────────────────────────────────────────────

// D9: invalidate → кэш пуст
{
    API.renderUpgradeButtons(120);
    API.invalidateButtonsDomCache();
    check('D9: invalidateButtonsDomCache → кэш пуст', Object.keys(API.buttonsDomCache).length === 0);
}

// D10: invalidate → re-populate (renderUpgradeButtons снова 6 ключей)
{
    API.renderUpgradeButtons(120);
    API.invalidateButtonsDomCache();
    API.renderUpgradeButtons(120);
    check('D10: invalidate → re-populate → 6 ключей', Object.keys(API.buttonsDomCache).length === 6);
}

// ─── E: edge + purity ────────────────────────────────────────────────────────

// E11: getCachedButtonsEl(null) → ключ "null" (String coercion), не throw
{
    API.invalidateButtonsDomCache();
    let threw = false;
    let res;
    try { res = API.getCachedButtonsEl(null); } catch (e) { threw = true; }
    check('E11: getCachedButtonsEl(null) → не throw', !threw);
    check('E11b: null → ключ "null" закеширован', 'null' in API.buttonsDomCache && res === null);
}

// E12: purity — getCachedButtonsEl не мутирует state/CONFIG
{
    API.invalidateButtonsDomCache();
    const stateBefore = JSON.stringify(API.state());
    const cfgBefore = JSON.stringify(API.CONFIG());
    API.getCachedButtonsEl('btn-literacy');
    API.getCachedButtonsEl('btn-territory');
    check('E12: getCachedButtonsEl не мутирует state/CONFIG',
        JSON.stringify(API.state()) === stateBefore && JSON.stringify(API.CONFIG()) === cfgBefore);
}

console.log('---');
console.log(`buttonsdomcache_boundary: ${12 - failures} PASS, ${failures} FAIL`);
process.exit(failures > 0 ? 1 : 0);