// test-ui-throw-audit: ui.js throw-пути ключевых render-функций — unit-тесты (v11.52).
// CODING_RULES 4: тест на каждый throw. v12.17: фабрика из test_env.js (был свой mkEl/document/files).
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ updateUI, renderCore, renderCoreResources, renderTickDelta, tdDeltaRows, tdDeltaRow, TD_ROWS, renderBalance, renderButtons, renderHint, renderLog, renderDonut, markMaxed, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, invalidateCoreEls, invalidateTickDeltaBarsCache, invalidateTickDeltaCellCache, invalidateButtonsDomCache, invalidateUiCache }');

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}
function threw(fn, msgPart) {
    try { fn(); return false; }
    catch (e) { return e.message.includes(msgPart); }
}
function hide(id, fn) {
    const r = API.document.getElementById;
    API.document.getElementById = (i) => i === id ? null : r(i);
    // v12.270: coreEls() кэш сбросить при скрытии #people/#labor/#labor-days/#science
    if (id === 'people' || id === 'labor' || id === 'labor-days' || id === 'science') {
        if (API.invalidateCoreEls) API.invalidateCoreEls();
    }
    // v12.416: barDomCache сбросить при ЛЮБОМ скрытии (кэш заполняется впрок по всем
    // TD_ROWS до первого throw — hide('td-sci-fill') должен очистить весь кэш)
    if (API.invalidateTickDeltaBarsCache) API.invalidateTickDeltaBarsCache();
    // v12.421: buttonsDomCache сбросить при ЛЮБОМ скрытии (renderUpgradeBtn кэширует 6 id)
    if (API.invalidateButtonsDomCache) API.invalidateButtonsDomCache();
    // v12.444: UI_CACHE сбросить при ЛЮБОМ скрытии (renderBalance/renderLog/donutEls кэшируют 5 id)
    if (API.invalidateUiCache) API.invalidateUiCache();
    // v12.521: TD_DELTA_ELS сбросить при ЛЮБОМ скрытии (tdDeltaCell кэширует td-d-* id)
    if (API.invalidateTickDeltaCellCache) API.invalidateTickDeltaCellCache();
    const ok = fn();
    API.document.getElementById = r;
    return ok;
}

API.setState({ ...API.DEFAULT(), people: 100 });
const food = { produced: 40, consumption: 30, netSurplus: 10 };

check('throw: renderCore нет #people', hide('people', () => threw(() => API.renderCore(food, false, {people: 0, sci: 0}), 'нет #people')));
check('throw: renderCore нет #labor', hide('labor', () => threw(() => API.renderCore(food, false, {people: 0, sci: 0}), 'нет #labor')));
check('throw: renderCore нет #science', hide('science', () => threw(() => API.renderCore(food, false, {people: 0, sci: 0}), 'нет #science')));

check('throw: renderCoreResources нет #stickTicks', hide('stickTicks', () => threw(() => API.renderCoreResources(food), 'нет #stickTicks')));
check('throw: renderCoreResources нет #eq-fill', hide('eq-fill', () => threw(() => API.renderCoreResources(food), 'нет #eq-fill')));
// v12.175 (ui-remove-prestige): #prestige узел удалён — renderCorePrestige не вызывается.
check('throw: renderCoreResources нет #version', hide('version', () => threw(() => API.renderCoreResources(food), 'нет #version')));

check('throw: tdDeltaRows нет #td-cons-fill', hide('td-cons-fill', () => threw(() => API.tdDeltaRows(food, {}, false), 'нет #td-cons-fill'))); // v12.129: noTick=false (bars)
check('throw: tdDeltaRows нет #td-net-fill', hide('td-net-fill', () => threw(() => API.tdDeltaRows(food, {}, true), 'нет #td-net-fill')));

check('throw: tdDeltaRows нет #td-d-people', hide('td-d-people', () => threw(() => API.tdDeltaRows(food, {people: 1, sci: 0}, false), 'нет #td-d-people')));

check('throw: renderBalance нет #balance', hide('balance', () => threw(() => API.renderBalance(food), 'нет #balance')));

check('throw: renderTickDelta нет #tick-panel', hide('tick-panel', () => threw(() => API.renderTickDelta(food, {people: 0, sci: 0}, false), 'нет #tick-panel')));
check('throw: renderTickDelta нет #td-prod-fill', hide('td-prod-fill', () => threw(() => API.renderTickDelta(food, {people: 0, sci: 0}, false), 'нет #td-prod-fill'))); // v12.129: renderTickDeltaBars
check('throw: renderTickDelta нет #td-sci-fill', hide('td-sci-fill', () => threw(() => API.renderTickDelta(food, {people: 0, sci: 0}, false), 'нет #td-sci-fill')));

check('throw: renderButtons нет #btn-literacy', hide('btn-literacy', () => threw(() => API.renderButtons(120), 'нет #btn-literacy')));
// v12.175 (ui-remove-prestige): #btn-prestige удалён — renderButtonsPrestige не вызывается.
check('throw: renderButtons нет #btn-yield', hide('btn-yield', () => threw(() => API.renderButtons(120), 'нет #btn-yield')));

check('throw: renderHint нет #hint', hide('hint', () => threw(() => API.renderHint(120), 'нет #hint')));

check('throw: renderLog нет #event-log', hide('event-log', () => threw(() => API.renderLog(), 'нет #event-log')));

check('throw: renderDonut нет #donut', hide('donut', () => threw(() => API.renderDonut(120), 'нет #donut')));
check('throw: renderDonut нет #donut-wood', hide('donut-wood', () => threw(() => API.renderDonut(120), 'нет #donut-wood')));
check('throw: renderDonut нет #donut-food', hide('donut-food', () => threw(() => API.renderDonut(120), 'нет #donut-food'))); // v12.1: 3-й guard (was 2 of 3)

check('throw: updateUI нет #people', hide('people', () => threw(() => API.updateUI(), 'нет #people')));
check('throw: updateUI нет #tick-panel', hide('tick-panel', () => threw(() => API.updateUI(), 'нет #tick-panel')));

check('throw: markMaxed нет btn', threw(() => API.markMaxed(null, API.el('__btn'), 'макс'), 'нет btn'));
check('throw: markMaxed нет costEl', (function() { const el = API.el('__mmbtn'); try { API.markMaxed(el, null, 'макс'); return false; } catch(e) { return e.message.includes('нет costEl'); } })());

console.log('');
if (failures) { console.log(failures + ' FAIL'); process.exit(1); }
else console.log('ALL PASS');
