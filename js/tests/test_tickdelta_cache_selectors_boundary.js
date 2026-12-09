// Task 118: unit-тесты tdRowEl и tickPanelEl (js/tickdelta-cache.js)
// Gap: функции покрыты только через renderTickDelta (integration), нет direct-тестов.
// tdRowEl(cls): querySelector('#tick-delta .' + cls) с кэшем TD_ROW_ELS
// tickPanelEl(): getElementById('tick-panel') с кэшем TD_PANEL_ELS
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ tdRowEl, tickPanelEl, invalidateTickDeltaPanelCache, invalidateTickPanelCache, TD_ROW_ELS, TD_PANEL_ELS }');
const document = API.document;

let failures = 0;
function check(name, cond, detail='') {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name + (detail ? ' [' + detail + ']' : ''));
    if (!cond) failures++;
}

// === tdRowEl tests ===

// T1: Cached miss — первый вызов вызывает querySelector
{
    API.invalidateTickDeltaPanelCache();
    let querySelectorCalls = 0;
    const savedQS = API.document.querySelector;
    API.document.querySelector = (sel) => {
        querySelectorCalls++;
        return savedQS(sel);
    };
    
    API.tdRowEl('net-row');
    check('T1: первый вызов → querySelector вызван', querySelectorCalls === 1);
    
    API.document.querySelector = savedQS;
}

// T2: Cached hit — второй вызов возвращает тот же объект (querySelector ×0)
{
    API.invalidateTickDeltaPanelCache();
    let querySelectorCalls = 0;
    const savedQS = API.document.querySelector;
    API.document.querySelector = (sel) => {
        querySelectorCalls++;
        return savedQS(sel);
    };
    
    API.tdRowEl('net-row');
    const el1 = API.tdRowEl('net-row');
    const el2 = API.tdRowEl('net-row');
    
    check('T2: повторный вызов → querySelector ×0 (кэш)', querySelectorCalls === 1);
    check('T2: возвращает тот же объект', el1 === el2);
    
    API.document.querySelector = savedQS;
}

// T3: Non-null result — querySelector всегда возвращает объект (mock behavior)
{
    API.invalidateTickDeltaPanelCache();
    const el = API.tdRowEl('net-row');
    check('T3: querySelector → возвращает объект (mock не возвращает null)', el !== null && typeof el === 'object');
    check('T3: объект содержит id с селектором', el.id && el.id.includes('net-row'));
}

// T4: Cache invalidation — invalidateTickDeltaPanelCache сбрасывает кэш
{
    API.invalidateTickDeltaPanelCache();
    API.tdRowEl('net-row');
    check('T4: кэш populated после первого вызова', Object.keys(API.TD_ROW_ELS).length === 1);
    
    API.invalidateTickDeltaPanelCache();
    check('T4: invalidate → кэш пуст', Object.keys(API.TD_ROW_ELS).length === 0);
}

// T5: После invalidation → следующий вызов пересоздаёт кэш
{
    API.invalidateTickDeltaPanelCache();
    const el1 = API.tdRowEl('net-row');
    API.invalidateTickDeltaPanelCache();
    const el2 = API.tdRowEl('net-row');
    check('T5: после invalidate → querySelector вызван снова → тот же результат', el1 === el2);
}

// T6: Разные cls → разные ключи кэша
{
    API.invalidateTickDeltaPanelCache();
    API.tdRowEl('row-a');
    API.tdRowEl('row-b');
    API.tdRowEl('row-c');
    check('T6: 3 разных cls → 3 ключа в кэше', Object.keys(API.TD_ROW_ELS).length === 3);
}

// === tickPanelEl tests ===

// P1: Cached miss — первый вызов вызывает getElementById
{
    API.invalidateTickPanelCache();
    let getElementByIdCalls = 0;
    const savedGEBI = API.document.getElementById;
    API.document.getElementById = (id) => {
        getElementByIdCalls++;
        return savedGEBI(id);
    };
    
    API.tickPanelEl();
    check('P1: первый вызов → getElementById вызван', getElementByIdCalls === 1);
    
    API.document.getElementById = savedGEBI;
}

// P2: Cached hit — второй вызов возвращает тот же объект (getElementById ×0)
{
    API.invalidateTickPanelCache();
    let getElementByIdCalls = 0;
    const savedGEBI = API.document.getElementById;
    API.document.getElementById = (id) => {
        getElementByIdCalls++;
        return savedGEBI(id);
    };
    
    API.tickPanelEl();
    const el1 = API.tickPanelEl();
    const el2 = API.tickPanelEl();
    
    check('P2: повторный вызов → getElementById ×0 (кэш)', getElementByIdCalls === 1);
    check('P2: возвращает тот же объект', el1 === el2);
    
    API.document.getElementById = savedGEBI;
}

// P3: Null result — если getElementById вернул null (нет #tick-panel)
{
    API.invalidateTickPanelCache();
    const savedGEBI = API.document.getElementById;
    API.document.getElementById = (id) => null;
    
    const el = API.tickPanelEl();
    check('P3: getElementById → null → возвращает null', el === null);
    
    API.document.getElementById = savedGEBI;
}

// P4: Cache invalidation — invalidateTickPanelCache сбрасывает кэш
{
    API.invalidateTickPanelCache();
    API.tickPanelEl();
    check('P4: кэш populated после первого вызова', Object.keys(API.TD_PANEL_ELS).length === 1);
    
    API.invalidateTickPanelCache();
    check('P4: invalidate → кэш пуст', Object.keys(API.TD_PANEL_ELS).length === 0);
}

// P5: После invalidation → следующий вызов пересоздаёт кэш
{
    API.invalidateTickPanelCache();
    const el1 = API.tickPanelEl();
    API.invalidateTickPanelCache();
    const el2 = API.tickPanelEl();
    check('P5: после invalidate → getElementById вызван снова → тот же результат', el1 === el2);
}

console.log('---');
console.log(failures === 0 ? 'ALL PASS' : failures + ' FAIL');
process.exit(failures > 0 ? 1 : 0);