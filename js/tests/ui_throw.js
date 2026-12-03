// test-ui-throw-audit: ui.js throw-пути ключевых render-функций — unit-тесты (v11.52).
// CODING_RULES 4: тест на каждый throw. Headless, eval js в одном scope (паттерн sliders_throw.js).
const fs = require('fs'), path = require('path');
const localStorage = { _d:{}, getItem(k){return this._d[k]||null}, setItem(k,v){this._d[k]=v} };
const __els = {};
function mkEl(id) {
    return { id, textContent: '', style: {}, disabled: false, innerHTML: '', offsetWidth: 0,
        value: '0', max: '1', valueAsNumber: 0, addEventListener(){},
        className: '', classList: { add(){}, remove(){}, toggle(){} },
        querySelectorAll: () => [], querySelector: () => null };
}
const __q = {};
const document = {
    getElementById(id) { if (id === '__missing__') return null; if (!__els[id]) __els[id] = mkEl(id); return __els[id]; },
    querySelector(sel) { if (!__q[sel]) __q[sel] = { className: '' }; return __q[sel]; }
};
global.setInterval = () => 0; global.confirm = () => true;
const dir = path.join(__dirname, '..');
const files = ['config.js','state.js','actions.js','foodcap.js','territory.js','stick.js','game.js','prestige.js','progress.js','sliders.js','core.js','tickdelta.js','buttons.js','hint.js','ui.js'];
let js = files.map(f => fs.readFileSync(path.join(dir, f),'utf8')).join('\n');
const API = (new Function('localStorage','document',
  js + '\nreturn { updateUI, renderCore, renderCoreResources, renderTickDelta, renderTickDeltaFood, renderTickDeltaPeople, renderBalance, renderButtons, renderHint, renderLog, renderDonut, markMaxed, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE };'))(localStorage, document);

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
    const r = document.getElementById; document.getElementById = (i) => i === id ? null : r(i);
    const ok = fn(); document.getElementById = r; return ok;
}

API.setState({ ...API.DEFAULT(), people: 100 });
const food = { produced: 40, consumption: 30, netSurplus: 10 };

// renderCore
check('throw: renderCore нет #people', hide('people', () => threw(() => API.renderCore(food), 'нет #people')));
check('throw: renderCore нет #labor', hide('labor', () => threw(() => API.renderCore(food), 'нет #labor')));
check('throw: renderCore нет #science', hide('science', () => threw(() => API.renderCore(food), 'нет #science')));
// renderCoreResources (v11.79: throw-guard audit)
check('throw: renderCoreResources нет #stickTicks', hide('stickTicks', () => threw(() => API.renderCoreResources(food), 'нет #stickTicks')));
check('throw: renderCoreResources нет #eq-fill', hide('eq-fill', () => threw(() => API.renderCoreResources(food), 'нет #eq-fill')));
check('throw: renderCoreResources нет #prestige', hide('prestige', () => threw(() => API.renderCoreResources(food), 'нет #prestige')));
check('throw: renderCoreResources нет #version', hide('version', () => threw(() => API.renderCoreResources(food), 'нет #version')));
// renderTickDeltaFood (v11.79: throw-guard audit)
check('throw: renderTickDeltaFood нет #td-cons-fill', hide('td-cons-fill', () => threw(() => API.renderTickDeltaFood(food, {}, true), 'нет #td-cons-fill')));
check('throw: renderTickDeltaFood нет #td-net-fill', hide('td-net-fill', () => threw(() => API.renderTickDeltaFood(food, {}, true), 'нет #td-net-fill')));
// renderTickDeltaPeople (v11.79: throw-guard audit)
check('throw: renderTickDeltaPeople нет #td-d-people', hide('td-d-people', () => threw(() => API.renderTickDeltaPeople({people: 1, sci: 0}, false), 'нет #td-d-people')));
// renderBalance
check('throw: renderBalance нет #balance', hide('balance', () => threw(() => API.renderBalance(food), 'нет #balance')));
// renderTickDelta
check('throw: renderTickDelta нет #tick-panel', hide('tick-panel', () => threw(() => API.renderTickDelta(food), 'нет #tick-panel')));
check('throw: renderTickDelta нет #td-prod-fill', hide('td-prod-fill', () => threw(() => API.renderTickDelta(food), 'нет #td-prod-fill')));
check('throw: renderTickDelta нет #td-sci-fill', hide('td-sci-fill', () => threw(() => API.renderTickDelta(food), 'нет #td-sci-fill')));
// renderButtons
check('throw: renderButtons нет #btn-literacy', hide('btn-literacy', () => threw(() => API.renderButtons(120), 'нет #btn-literacy')));
check('throw: renderButtons нет #btn-prestige', hide('btn-prestige', () => threw(() => API.renderButtons(120), 'нет #btn-prestige')));
check('throw: renderButtons нет #btn-yield', hide('btn-yield', () => threw(() => API.renderButtons(120), 'нет #btn-yield')));
// renderHint
check('throw: renderHint нет #hint', hide('hint', () => threw(() => API.renderHint(120), 'нет #hint')));
// renderLog
check('throw: renderLog нет #event-log', hide('event-log', () => threw(() => API.renderLog(), 'нет #event-log')));
// renderDonut
check('throw: renderDonut нет #donut', hide('donut', () => threw(() => API.renderDonut(120), 'нет #donut')));
check('throw: renderDonut нет #donut-wood', hide('donut-wood', () => threw(() => API.renderDonut(120), 'нет #donut-wood')));
check('throw: renderDonut нет #donut-food', hide('donut-food', () => threw(() => API.renderDonut(120), 'нет #donut-food'))); // v12.1: 3-й guard (was 2 of 3)
// updateUI (v12.15: orchestrator — throw через renderCore/#people и renderTickDelta/#tick-panel)
check('throw: updateUI нет #people', hide('people', () => threw(() => API.updateUI(), 'нет #people')));
check('throw: updateUI нет #tick-panel', hide('tick-panel', () => threw(() => API.updateUI(), 'нет #tick-panel')));
// markMaxed
check('throw: markMaxed нет btn', threw(() => API.markMaxed(null, mkEl('__btn'), 'макс'), 'нет btn'));
check('throw: markMaxed нет costEl', (function() { const el = mkEl('__mmbtn'); try { API.markMaxed(el, null, 'макс'); return false; } catch(e) { return e.message.includes('нет costEl'); } })());

console.log('');
if (failures) { console.log(failures + ' FAIL'); process.exit(1); }
else console.log('ALL PASS');
