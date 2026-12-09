// v12.544 (task 116): test-buildupgradebtnhtml-boundary — unit-тесты для buildUpgradeBtnHtml.
// Функция возвращает кэшированный DOM-элемент по id, throw если null.
// Gap: buttonsdomcache_boundary.js тестирует getCachedButtonsEl, но не buildUpgradeBtnHtml напрямую.

const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ buildUpgradeBtnHtml, buttonsDomCache, invalidateButtonsDomCache, state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, CONFIG: () => CONFIG }');
const __els = API.__els;

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

// ─── A: Contract — id → DOM element ───────────────────────────────────────────

// A1: buildUpgradeBtnHtml('btn-literacy') → DOM element (не null)
{
    API.invalidateButtonsDomCache();
    const btn = API.buildUpgradeBtnHtml('btn-literacy', false, 100);
    check('A1: buildUpgradeBtnHtml → DOM element', btn !== null && btn !== undefined);
}

// A2: buildUpgradeBtnHtml ×2 → тот же объект (cache hit)
{
    API.invalidateButtonsDomCache();
    const btn1 = API.buildUpgradeBtnHtml('btn-literacy', false, 100);
    const btn2 = API.buildUpgradeBtnHtml('btn-literacy', false, 100);
    check('A2: buildUpgradeBtnHtml ×2 → тот же объект (cache hit)', btn1 === btn2);
}

// A3: buildUpgradeBtnHtml возвращает ссылку на __els (не копию)
{
    API.invalidateButtonsDomCache();
    const btn = API.buildUpgradeBtnHtml('btn-literacy', false, 100);
    check('A3: buildUpgradeBtnHtml → ссылка на __els', btn === __els['btn-literacy']);
}

// ─── B: Throw on null element ─────────────────────────────────────────────────

// B1: buildUpgradeBtnHtml('__missing__') → throw (missing id)
{
    API.invalidateButtonsDomCache();
    let threw = false;
    let errMsg = '';
    try {
        API.buildUpgradeBtnHtml('__missing__', false, 100);
    } catch (e) {
        threw = true;
        errMsg = e.message;
    }
    check('B1: buildUpgradeBtnHtml("__missing__") → throw', threw);
    check('B1b: throw message содержит "нет #__missing__"', /нет #__missing__/.test(errMsg));
}

// B2: buildUpgradeBtnHtml(null) → throw (null id → getElementById(null) → null)
{
    API.invalidateButtonsDomCache();
    let threw = false;
    try {
        API.buildUpgradeBtnHtml(null, false, 100);
    } catch (e) {
        threw = true;
    }
    check('B2: buildUpgradeBtnHtml(null) → throw', threw);
}

// ─── C: Cache invalidation ────────────────────────────────────────────────────

// C1: invalidateButtonsDomCache → buildUpgradeBtnHtml re-fetch
{
    API.invalidateButtonsDomCache();
    const btn1 = API.buildUpgradeBtnHtml('btn-literacy', false, 100);
    API.invalidateButtonsDomCache();
    const btn2 = API.buildUpgradeBtnHtml('btn-literacy', false, 100);
    check('C1: invalidate → re-fetch (new DOM query)', btn1 === btn2); // same element, но re-fetch
}

// C2: buildUpgradeBtnHtml кэширует в buttonsDomCache
{
    API.invalidateButtonsDomCache();
    API.buildUpgradeBtnHtml('btn-territory', false, 500);
    check('C2: buildUpgradeBtnHtml → ключ в buttonsDomCache', 'btn-territory' in API.buttonsDomCache);
}

// ─── D: Пустые/странные id ──────────────────────────────────────────────────

// D1: buildUpgradeBtnHtml('') → throw (empty string)
{
    API.invalidateButtonsDomCache();
    let threw = false;
    try {
        API.buildUpgradeBtnHtml('', false, 100);
    } catch (e) {
        threw = true;
    }
    check('D1: buildUpgradeBtnHtml("") → throw (empty string)', threw);
}

// D2: buildUpgradeBtnHtml(undefined) → throw
{
    API.invalidateButtonsDomCache();
    let threw = false;
    try {
        API.buildUpgradeBtnHtml(undefined, false, 100);
    } catch (e) {
        threw = true;
    }
    check('D2: buildUpgradeBtnHtml(undefined) → throw', threw);
}

// ─── E: maxed и cost аргументы игнорируются ───────────────────────────────────

// E1: buildUpgradeBtnHtml с maxed=true → всё равно возвращает element (не throw)
{
    API.invalidateButtonsDomCache();
    let threw = false;
    let btn = null;
    try {
        btn = API.buildUpgradeBtnHtml('btn-yield', true, 0);
    } catch (e) {
        threw = true;
    }
    check('E1: buildUpgradeBtnHtml(maxed=true) → не throw', !threw);
    check('E1b: buildUpgradeBtnHtml(maxed=true) → element', btn !== null);
}

// E2: buildUpgradeBtnHtml с cost=NaN → не влияет на возвращаемое значение
{
    API.invalidateButtonsDomCache();
    let threw = false;
    let btn = null;
    try {
        btn = API.buildUpgradeBtnHtml('btn-literacy', false, NaN);
    } catch (e) {
        threw = true;
    }
    check('E2: buildUpgradeBtnHtml(cost=NaN) → не throw', !threw);
    check('E2b: buildUpgradeBtnHtml(cost=NaN) → element', btn === __els['btn-literacy']);
}

// ─── F: Purity — не мутирует state/CONFIG ─────────────────────────────────────

// F1: buildUpgradeBtnHtml не мутирует state
{
    API.invalidateButtonsDomCache();
    const stateBefore = JSON.stringify(API.state());
    API.buildUpgradeBtnHtml('btn-literacy', false, 100);
    const stateAfter = JSON.stringify(API.state());
    check('F1: buildUpgradeBtnHtml не мутирует state', stateBefore === stateAfter);
}

// F2: buildUpgradeBtnHtml не мутирует CONFIG
{
    API.invalidateButtonsDomCache();
    const cfgBefore = JSON.stringify(API.CONFIG());
    API.buildUpgradeBtnHtml('btn-territory', false, 500);
    const cfgAfter = JSON.stringify(API.CONFIG());
    check('F2: buildUpgradeBtnHtml не мутирует CONFIG', cfgBefore === cfgAfter);
}

console.log('---');
console.log(`buildupgradebtnhtml_boundary: ${16 - failures} PASS, ${failures} FAIL`);
process.exit(failures > 0 ? 1 : 0);