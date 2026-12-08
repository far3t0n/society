// v12.416 (optimize-tickdelta-dom-cache): DOM-кэш для renderTickDeltaBars (td-*-fill).
// Gap: renderTickDeltaBars вызывается каждый тик (tdDeltaRow ×4 bar-строки), но элементы
// td-<rowId>-fill статичны (id из TD_ROWS, не пересоздаются). Паттерн v12.404 (main.js) /
// v12.400 (formatters.js): кэш уменьшает DOM-операции.
// B1-B5: базовое кэширование (первый вызов → query, повтор → cache-hit, throw на missing,
//   idempotent ×2, кэш не мутирует food/ctx)
// C1-C4: структура barDomCache (object / empty после invalidate / ключ существует / +1 key)
// D1-D4: invalidateTickDeltaBarsCache (очистка / пересоздание / идемпотент / элементы не удаляются)
// E1-E3: интеграция (renderTickDeltaBars заполняет кэш / работает после invalidate / throw на missing)
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ renderTickDeltaBars, barDomCache, invalidateTickDeltaBarsCache, getCachedBarEl, growthPerTick, pct }');

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

function makeCtx(food) {
    return { state: { tick: 1, people: food.produced, priests: 0, woodWorkers: 0 }, lastTick: { tick: 0, produced: 0, consumption: 0, net: 0, science: 0 }, d: { people: 0, sci: 0 }, noTick: false, food: food };
}
function makeFood(produced, consumption) {
    return { produced: produced, consumption: consumption, netSurplus: produced - consumption, cap: 200, eff: 1.0 };
}

// --- B1-B5: базовое кэширование ---
// B1: первый вызов → элемент найден, width установлен
{
    API.invalidateTickDeltaBarsCache();
    const ctx = makeCtx(makeFood(100, 60));
    API.renderTickDeltaBars('prod', ctx);
    const bar = API.el('td-prod-fill');
    check('B1: первый вызов → width установлен', bar.style.width === '100%');
}

// B2: повторный вызов → cache-hit (элемент тот же, width пересчитан)
{
    API.invalidateTickDeltaBarsCache();
    const ctx1 = makeCtx(makeFood(100, 60));
    API.renderTickDeltaBars('prod', ctx1);
    const ctx2 = makeCtx(makeFood(80, 60));
    API.renderTickDeltaBars('prod', ctx2);
    const bar = API.el('td-prod-fill');
    // flowShare = max(80, 60, 1) = 80; pct(80, 80) = 100
    check('B2: повторный вызов → width пересчитан', bar.style.width === '100%');
}

// B3: throw на missing element (CODING_RULES 12)
{
    API.invalidateTickDeltaBarsCache();
    const ctx = makeCtx(makeFood(100, 60));
    // td-xyz-fill не существует → throw
    let threw = false;
    try { API.renderTickDeltaBars('xyz', ctx); } catch (e) { threw = true; }
    check('B3: missing element → throw', threw);
}

// B4: idempotent ×2 (два вызова → два одинаковых width)
{
    API.invalidateTickDeltaBarsCache();
    const ctx = makeCtx(makeFood(100, 60));
    API.renderTickDeltaBars('prod', ctx);
    const w1 = API.el('td-prod-fill').style.width;
    API.renderTickDeltaBars('prod', ctx);
    const w2 = API.el('td-prod-fill').style.width;
    check('B4: idempotent ×2 → width одинаковый', w1 === w2);
}

// B5: кэш не мутирует food/ctx
{
    API.invalidateTickDeltaBarsCache();
    const food = makeFood(100, 60);
    const ctx = makeCtx(food);
    const foodCopy = JSON.parse(JSON.stringify(food));
    const ctxCopy = JSON.parse(JSON.stringify(ctx));
    API.renderTickDeltaBars('prod', ctx);
    check('B5: food не мутирован', JSON.stringify(food) === JSON.stringify(foodCopy));
    // ctx.food — тот же объект, но проверяем что поля не изменились
    check('B5: ctx.food.produced не мутирован', ctx.food.produced === 100);
}

// --- C1-C4: структура barDomCache ---
// C1: barDomCache — объект
check('C1: barDomCache — object', typeof API.barDomCache === 'object' && API.barDomCache !== null);

// C2: после invalidate → пустой (0 ключей)
{
    API.invalidateTickDeltaBarsCache();
    const keys = Object.keys(API.barDomCache);
    check('C2: после invalidate → пустой', keys.length === 0);
}

// C3: ключ существует после первого вызова (ключ = 'td-<rowId>-fill')
{
    API.invalidateTickDeltaBarsCache();
    const ctx = makeCtx(makeFood(100, 60));
    API.renderTickDeltaBars('prod', ctx);
    check('C3: ключ "td-prod-fill" существует после вызова', 'td-prod-fill' in API.barDomCache);
}

// C4: +1 key после вызова с новым rowId
{
    API.invalidateTickDeltaBarsCache();
    const ctx = makeCtx(makeFood(100, 60));
    API.renderTickDeltaBars('prod', ctx);
    const k1 = Object.keys(API.barDomCache).length;
    API.renderTickDeltaBars('cons', ctx);
    const k2 = Object.keys(API.barDomCache).length;
    check('C4: +1 key после нового rowId', k2 === k1 + 1);
}

// --- D1-D4: invalidateTickDeltaBarsCache ---
// D1: очистка (все ключи удалены)
{
    const ctx = makeCtx(makeFood(100, 60));
    API.renderTickDeltaBars('prod', ctx);
    API.renderTickDeltaBars('cons', ctx);
    API.invalidateTickDeltaBarsCache();
    check('D1: очистка → 0 ключей', Object.keys(API.barDomCache).length === 0);
}

// D2: пересоздание (после invalidate → новый query)
{
    API.invalidateTickDeltaBarsCache();
    const ctx = makeCtx(makeFood(100, 60));
    API.renderTickDeltaBars('prod', ctx);
    const bar1 = API.el('td-prod-fill');
    bar1.style.width = '50%'; // мутация для проверки
    API.invalidateTickDeltaBarsCache();
    API.renderTickDeltaBars('prod', ctx);
    const bar2 = API.el('td-prod-fill');
    check('D2: пересоздание → width пересчитан', bar2.style.width === '100%');
}

// D3: идемпотент ×2 (два invalidate → 0 ключей)
{
    const ctx = makeCtx(makeFood(100, 60));
    API.renderTickDeltaBars('prod', ctx);
    API.invalidateTickDeltaBarsCache();
    API.invalidateTickDeltaBarsCache();
    check('D3: идемпотент ×2 → 0 ключей', Object.keys(API.barDomCache).length === 0);
}

// D4: элементы не удаляются (invalidate только чистит кэш, DOM не трогается)
{
    const ctx = makeCtx(makeFood(100, 60));
    API.renderTickDeltaBars('prod', ctx);
    const bar = API.el('td-prod-fill');
    API.invalidateTickDeltaBarsCache();
    check('D4: элемент не удалён (width сохранён)', bar.style.width === '100%');
}

// --- E1-E3: интеграция с renderTickDeltaBars ---
// E1: renderTickDeltaBars заполняет кэш
{
    API.invalidateTickDeltaBarsCache();
    const ctx = makeCtx(makeFood(100, 60));
    API.renderTickDeltaBars('prod', ctx);
    check('E1: кэш заполнен (1 ключ)', Object.keys(API.barDomCache).length === 1);
}

// E2: работает после invalidate (throw не происходит)
{
    API.invalidateTickDeltaBarsCache();
    const ctx = makeCtx(makeFood(100, 60));
    API.renderTickDeltaBars('prod', ctx);
    API.invalidateTickDeltaBarsCache();
    let threw = false;
    try { API.renderTickDeltaBars('prod', ctx); } catch (e) { threw = true; }
    check('E2: после invalidate → не throw', !threw);
}

// E3: throw на missing id (после invalidate, элемент не найден)
{
    API.invalidateTickDeltaBarsCache();
    const ctx = makeCtx(makeFood(100, 60));
    // td-missing-fill не существует
    let threw = false;
    try { API.renderTickDeltaBars('missing', ctx); } catch (e) { threw = true; }
    check('E3: missing id → throw', threw);
}

console.log('\n' + (failures === 0 ? 'ALL PASS' : 'FAILURES: ' + failures));
process.exit(failures === 0 ? 0 : 1);
