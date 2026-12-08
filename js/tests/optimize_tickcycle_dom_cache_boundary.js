// v12.417 (optimize-tickcycle-dom-cache): DOM-кэш для часов tick-cycle.js
// (cycleDomCache + getCycleEl + invalidateTickCycleCache).
// Gap: 0 прямых unit-тестов кэша часов (паттерн v12.404 main.js / v12.400 formatters.js /
// v12.416 tickdelta bars — у всех трёх кэшей были boundary-тесты, у часов не было).
// B1-B5: getCycleEl (query/первый-вызов, cache-hit identity, missing→null, idempotent ×2, 2 ключа)
// C1-C4: cycleDomCache структура (object, empty после invalidate, ключ после вызова, +1 key)
// D1-D4: invalidateTickCycleCache (очистка, пересоздание, идемпотент ×2, DOM-элементы не удаляются)
// I1-I4: интеграция (initTickCycle заполняет кэш, resetTickCycle после invalidate не throw,
//   getCycleEl возвращает тот же узел что и getElementById, state после gameTick жив)
const { makeAPI } = require('./test_env.js');
const API = makeAPI(['tick-cycle.js'], '{ initTickCycle, resetTickCycle, getCycleEl, invalidateTickCycleCache, cycleDomCache }');

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

// --- B1-B5: getCycleEl ---
// B1: первый вызов → узел найден (element из DOM-фабрики)
{
    API.invalidateTickCycleCache();
    const el = API.getCycleEl('tick-cycle-paint');
    check('B1: первый вызов → элемент найден', el === API.__els['tick-cycle-paint']);
}

// B2: cache-hit → тот же объект (identity), getElementById НЕ вызывался повторно
{
    API.invalidateTickCycleCache();
    const el1 = API.getCycleEl('tick-cycle-hand');
    let calls = 0;
    const realGE = API.document.getElementById;
    API.document.getElementById = (id) => { calls++; return realGE(id); };
    const el2 = API.getCycleEl('tick-cycle-hand');
    API.document.getElementById = realGE;
    check('B2: cache-hit → identity + 0 getElementById вызовов', el1 === el2 && calls === 0);
}

// B3: missing id → null (не throw — throw остаётся в guard'ах init/reset)
{
    API.invalidateTickCycleCache();
    const el = API.getCycleEl('tick-cycle-missing');
    check('B3: missing id → null', el === null);
}

// B4: idempotent ×2 → один и тот же объект
{
    API.invalidateTickCycleCache();
    const a = API.getCycleEl('tick-cycle-paint');
    const b = API.getCycleEl('tick-cycle-paint');
    check('B4: ×2 → identical', a === b);
}

// B5: два разных id → два разных узла
{
    API.invalidateTickCycleCache();
    const p = API.getCycleEl('tick-cycle-paint');
    const h = API.getCycleEl('tick-cycle-hand');
    check('B5: paint ≠ hand', p !== h && p && h);
}

// --- C1-C4: структура cycleDomCache ---
// C1: объект
check('C1: cycleDomCache — object', typeof API.cycleDomCache === 'object' && API.cycleDomCache !== null);

// C2: после invalidate → пустой
{
    API.getCycleEl('tick-cycle-paint');
    API.invalidateTickCycleCache();
    check('C2: после invalidate → 0 ключей', Object.keys(API.cycleDomCache).length === 0);
}

// C3: ключ 'tick-cycle-paint' существует после getCycleEl
{
    API.invalidateTickCycleCache();
    API.getCycleEl('tick-cycle-paint');
    check('C3: ключ после вызова', 'tick-cycle-paint' in API.cycleDomCache);
}

// C4: +1 key на новый id
{
    API.invalidateTickCycleCache();
    API.getCycleEl('tick-cycle-paint');
    const k1 = Object.keys(API.cycleDomCache).length;
    API.getCycleEl('tick-cycle-hand');
    const k2 = Object.keys(API.cycleDomCache).length;
    check('C4: +1 key на новый id', k2 === k1 + 1);
}

// --- D1-D4: invalidateTickCycleCache ---
// D1: очистка всех ключей
{
    API.getCycleEl('tick-cycle-paint');
    API.getCycleEl('tick-cycle-hand');
    API.invalidateTickCycleCache();
    check('D1: очистка → 0 ключей', Object.keys(API.cycleDomCache).length === 0);
}

// D2: пересоздание после invalidate (новый query → новый объект при мутации DOM-фабрики нет,
// но кэш пуст → getCycleEl снова вызывает getElementById)
{
    API.invalidateTickCycleCache();
    API.getCycleEl('tick-cycle-paint');
    API.invalidateTickCycleCache();
    check('D2: кэш пуст после invalidate → ключа нет', !('tick-cycle-paint' in API.cycleDomCache));
    API.getCycleEl('tick-cycle-paint');
    check('D2b: повторный getCycleEl → ключ снова создан', 'tick-cycle-paint' in API.cycleDomCache);
}

// D3: идемпотент ×2
{
    API.getCycleEl('tick-cycle-paint');
    API.invalidateTickCycleCache();
    API.invalidateTickCycleCache();
    check('D3: ×2 → 0 ключей', Object.keys(API.cycleDomCache).length === 0);
}

// D4: DOM-элементы не удаляются (invalidate чистит только кэш)
{
    API.invalidateTickCycleCache();
    API.getCycleEl('tick-cycle-paint');
    const el = API.__els['tick-cycle-paint'];
    API.invalidateTickCycleCache();
    check('D4: элемент не удалён', el === API.__els['tick-cycle-paint'] && el !== null);
}

// --- I1-I4: интеграция ---
// I1: initTickCycle заполняет кэш (2 ключа)
{
    API.invalidateTickCycleCache();
    API.initTickCycle();
    check('I1: initTickCycle → 2 ключа в кэше', Object.keys(API.cycleDomCache).length === 2);
}

// I2: resetTickCycle после invalidate → не throw, работает
{
    API.invalidateTickCycleCache();
    let threw = false;
    try { API.resetTickCycle(); } catch (e) { threw = true; }
    check('I2: reset после invalidate → не throw', !threw);
    check('I2b: reset → dashoffset сброшен', API.__els['tick-cycle-paint'].style.strokeDashoffset === '565');
}

// I3: getCycleEl('tick-cycle-hand') === document.getElementById('tick-cycle-hand')
{
    API.invalidateTickCycleCache();
    const el = API.getCycleEl('tick-cycle-hand');
    check('I3: getCycleEl === getElementById', el === API.document.getElementById('tick-cycle-hand'));
}

// I4: после gameTick-симуляции (init+reset) кэш содержит live-узлы (не null)
{
    API.invalidateTickCycleCache();
    API.initTickCycle();
    API.resetTickCycle();
    const p = API.cycleDomCache['tick-cycle-paint'];
    const h = API.cycleDomCache['tick-cycle-hand'];
    check('I4: кэш после init+reset → live-узлы', p !== null && h !== null && p === API.__els['tick-cycle-paint']);
}

console.log('');
if (failures) { console.log(failures + ' FAIL'); process.exit(1); }
else console.log('ALL PASS');