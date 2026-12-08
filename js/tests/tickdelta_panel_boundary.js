// v12.225 (test-tickdelta-panel-boundary): renderTickDeltaPanel() + inline rowCls — прямые boundary-тесты P1-P7.
// tickdelta_render.js T1 = интеграция через renderTickDelta (stall/snapshot), tickdelta.js:118 = кассы TD_ROWS.
// Здесь — касс-контракт TD_ROWS + rowCls throw + idempotent. Код tickdelta.js НЕ тронут.
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, setLastTick: lt => { lastTick = lt; }, snapshot, TD_ROWS, renderTickDeltaPanel, tdRowCls, rowVal, invalidateTickDeltaPanelCache }');
const document = API.document;
const __els = API.__els;
let __rows = API.__rowsData;
const _origQS = document.querySelector;
document.querySelector = (sel) => { if (!__rows[sel]) __rows[sel] = _origQS(sel); return __rows[sel]; };

// v12.528 (task-085): TD_ROW_ELS кэш — invalidate перед каждым тест-кейсом
// чтобы тесты не зависели от состояния кэша между прогонками

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}
const food = (produced, consumption, net) => ({ produced, consumption, netSurplus: net !== undefined ? net : produced - consumption });

// P1: валидный вызов — не падает, className установлен на все 6 TD_ROWS
{
    API.setState({ ...API.DEFAULT(), people: 100, science: 10, tick: 5 });
    API.setLastTick({ tick: 5, people: 100, science: 10, produced: 100, consumption: 100, net: 0 });
    API.renderTickDeltaPanel(food(100, 100), { sci: 0, people: 0 }, false);
    check('P1: валидный вызов — не падает', true);
    check('P1: className на всех 6 TD_ROWS', API.TD_ROWS.every(r => typeof __rows['#tick-delta .' + r.cls]?.className === 'string'));
}

// P2: throw на missing row — querySelector → null → throw
{
    API.invalidateTickDeltaPanelCache(); // v12.528: сбросить кэш перед throw-тестом
    const savedQ = document.querySelector;
    document.querySelector = (sel) => (sel === '#tick-delta .td-prod' ? null : savedQ(sel));
    let threw = false;
    try { API.renderTickDeltaPanel(food(0, 0), { sci: 0, people: 0 }, true); } catch (e) { threw = /нет #tick-delta \.td-prod/.test(e.message); }
    document.querySelector = savedQ;
    API.invalidateTickDeltaPanelCache(); // v12.528: сбросить кэш после throw-теста
    check('P2: throw на missing row', threw);
}

// P3: касс-контракт pos/neg/zero — rowVal → tdRowCls → className
{
    API.invalidateTickDeltaPanelCache(); // v12.528
    __rows = {};
    API.setLastTick({ tick: 5, people: 100, science: 10, produced: 100, consumption: 100, net: 0 });
    API.renderTickDeltaPanel(food(110, 100), { sci: 1, people: 2 }, false); // net=+10, d.sci=1, d.people=2
    check('P3: prod pos (noTick=false)', __rows['#tick-delta .td-prod']?.className === 'td-row td-prod pos');
    check('P3: cons neg', __rows['#tick-delta .td-cons']?.className === 'td-row td-cons neg');
    check('P3: net pos (net>0)', __rows['#tick-delta .td-net']?.className === 'td-row td-net pos');
    check('P3: sci pos (d.sci>0)', __rows['#tick-delta .td-sci']?.className === 'td-row td-sci pos');
    check('P3: people pos (d.people>0)', __rows['#tick-delta .td-people']?.className === 'td-row td-people pos');
}

// P4: noTick=true — prod/cons/tick → zero (rowVal 0)
{
    API.invalidateTickDeltaPanelCache(); // v12.528
    __rows = {};
    API.setLastTick({ tick: 5, people: 100, science: 10, produced: 100, consumption: 100, net: 0 });
    API.renderTickDeltaPanel(food(110, 100), { sci: 0, people: 0 }, true);
    check('P4: noTick → prod zero', __rows['#tick-delta .td-prod']?.className === 'td-row td-prod zero');
    check('P4: noTick → cons zero', __rows['#tick-delta .td-cons']?.className === 'td-row td-cons zero');
    check('P4: noTick → tick zero (rowVal tick/produced = 0)', __rows['#tick-delta .td-head']?.className === 'td-row td-head zero');
}

// P5: noTick=false дельты — net<0 → neg, sci/people из d.*
{
    API.invalidateTickDeltaPanelCache(); // v12.528
    __rows = {};
    API.setLastTick({ tick: 5, people: 100, science: 10, produced: 100, consumption: 100, net: 0 });
    API.renderTickDeltaPanel(food(90, 100), { sci: -1, people: -2 }, false); // net=-10, d.sci=-1, d.people=-2
    check('P5: net<0 → neg', __rows['#tick-delta .td-net']?.className === 'td-row td-net neg');
    check('P5: d.sci<0 → neg', __rows['#tick-delta .td-sci']?.className === 'td-row td-sci neg');
    check('P5: d.people<0 → neg', __rows['#tick-delta .td-people']?.className === 'td-row td-people neg');
}

// P6: idempotent — 2 вызова → тот же className
{
    API.setLastTick({ tick: 5, people: 100, science: 10, produced: 100, consumption: 100, net: 0 });
    API.renderTickDeltaPanel(food(110, 100), { sci: 1, people: 2 }, false);
    const cls1 = Object.keys(__rows).reduce((o, k) => (o[k] = __rows[k].className, o), {});
    API.renderTickDeltaPanel(food(110, 100), { sci: 1, people: 2 }, false);
    const cls2 = Object.keys(__rows).reduce((o, k) => (o[k] = __rows[k].className, o), {});
    check('P6: idempotent — 2 вызова → тот же className', JSON.stringify(cls1) === JSON.stringify(cls2));
}

// P7: food-объект (регресс v11.53) — food.netSurplus работает (не net-число)
{
    API.invalidateTickDeltaPanelCache(); // v12.528
    __rows = {};
    API.setLastTick({ tick: 5, people: 100, science: 10, produced: 100, consumption: 100, net: 0 });
    API.renderTickDeltaPanel({ netSurplus: 7 }, { people: 0, sci: 0 }, false);
    check('P7: food.netSurplus=7 → net pos (не net-число)', __rows['#tick-delta .td-net']?.className === 'td-row td-net pos');
}

document.querySelector = _origQS;
console.log('---');
console.log(failures === 0 ? 'ALL PASS' : failures + ' FAIL');
process.exit(failures);