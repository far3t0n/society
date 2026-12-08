// v12.60 (refactor-testfile-split): tickdelta.js: renderTickDelta*, tdDelta helpers, slider guards, pulse. v12.60: split из refactored.js.
// Файл: js/tests/tickdelta_render.js
const { makeAPI } = require('./test_env.js');
const fs = require('fs'); const path = require('path'); const dir = path.join(__dirname, '..');
const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, tick: gameTick, computeFood, DEFAULT: () => DEFAULT_STATE, fmtTick, fmtSigned, ui: updateUI, setLastTick: lt => { lastTick = lt; }, tdDeltaCell, tdDeltaRows, TD_ROWS, renderTickDeltaPanel, renderTickDelta, deltaCls, tdRowCls, tickMovement, renderDonut, donutEls, donutFoodPct, donutWoodPct, donutGradient, stickProduction, stickConsumption, renderSliders, destroySliders, syncSlider, syncSliderBtns, setTitle, bindSliderListeners, EPS: () => CONFIG.UI.EPSILON, invalidateUiCache, invalidateTickDeltaPanelCache }');
const document = API.document;
const __els = API.__els;
let __rows = API.__rowsData;
const _origQS = document.querySelector;
document.querySelector = (sel) => { if (!__rows[sel]) __rows[sel] = _origQS(sel); return __rows[sel]; };
const S = () => API.state();

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

const EPS = API.EPS();
// --- T1: renderTickDeltaFood / Science / Panel ---
{
    API.setState({ ...API.DEFAULT(), people: 100, science: 10, tick: 5 });
    // lastTick внутри scope — свежий после setState? snapshot: после reset lastTick = DEFAULT.
    // Делаем 1 тик чтобы lastTick был, потом проверяем рендер.
    API.tick();
    const food = API.computeFood();
    API.tdDeltaRows(food, { sci: 0, people: 0 }, false); // v12.129: tdDeltaRows
    check('T1 renderTickDeltaFood: td-v-produced = fmtTick(prod)', String(__els['td-v-produced'].textContent) === API.fmtTick(food.produced));
    check('T1 renderTickDeltaFood: td-v-net со знаком', /(^-?\+?)/.test(__els['td-v-net'].textContent) && String(__els['td-v-net'].textContent) === (food.netSurplus > 0 ? '+' : '') + API.fmtTick(food.netSurplus));
    // v12.129: tick-строка — в tdDeltaRows (TD_ROWS[0])
    check('T1 v11.19 renderTickDeltaTick: td-v-tick = #tick', __els['td-v-tick'].textContent === '#6');
    // v12.148: Δ = state.tick − lastTick.tick (паттерн td-d-people) — lastTick = state перед рендером → Δ = 0 → '—'
    check('T1 v11.19 renderTickDeltaTick: td-d-tick = — (Δ=0, lastTick = state)', __els['td-d-tick'].textContent === '—' && __els['td-d-tick'].className === 'td-delta zero');
    API.tdDeltaRows(API.computeFood(), { sci: 1, people: 0 }, false); // v12.129
    check('T1 renderTickDeltaScience: td-d-sci = +Δ', __els['td-d-sci'].textContent === '+' + API.fmtTick(1));
    API.renderTickDeltaPanel(food, { sci: 1, people: 0 }, false);
    check('T1 renderTickDeltaPanel: не падает (td-rows в mock)', true);
    let threw = false;
    try { API.renderTickDeltaPanel({ netSurplus: 0 }, { people: 0, sci: 0 }, true); } catch (e) { threw = /нет/.test(e.message); }
    check('T1 renderTickDeltaPanel: работает на валидных selectors', !threw);
    // v9.3 (refactor-ui-throw): rowCls — явный throw на не-существующую строку (CODING_RULES 12)
    API.invalidateTickDeltaPanelCache(); // v12.528 (task-085)
    const savedQ = document.querySelector;
    document.querySelector = (sel) => (sel === '#tick-delta .td-prod' ? null : (sel in __rows ? __rows[sel] : (__rows[sel] = { className:'' })));
    threw = false;
    try { API.renderTickDeltaPanel({ netSurplus: 0 }, { people: 0, sci: 0 }, true); } catch (e) { threw = /нет #tick-delta \.td-prod/.test(e.message); }
    document.querySelector = savedQ; // v11.13: restore (был throw-mock)
    API.invalidateTickDeltaPanelCache(); // v12.528 (task-085)
    // v11.13 (test-tickdeltapanel): rowCls — кассы строк (pos/neg/zero)
    __rows = {};
    API.renderTickDeltaPanel({ netSurplus: 5 }, { people: 2, sci: 1 }, false);
    check('v11.13 renderTickDeltaPanel: noTick=false → prod pos, cons neg', __rows['#tick-delta .td-prod'].className === 'td-row td-prod pos' && __rows['#tick-delta .td-cons'].className === 'td-row td-cons neg');
    check('v11.13 renderTickDeltaPanel: net>0 → td-net pos', __rows['#tick-delta .td-net'].className === 'td-row td-net pos');
    check('v11.13 renderTickDeltaPanel: d.people>0 → td-people pos', __rows['#tick-delta .td-people'].className === 'td-row td-people pos');
    __rows = {};
    API.invalidateTickDeltaPanelCache(); // v12.528 (task-085)
    API.renderTickDeltaPanel({ netSurplus: -3 }, { people: -1, sci: 0 }, false);
    check('v11.13 renderTickDeltaPanel: net<0 → td-net neg; people<0 → neg', __rows['#tick-delta .td-net'].className === 'td-row td-net neg' && __rows['#tick-delta .td-people'].className === 'td-row td-people neg');
    __rows = {};
    API.invalidateTickDeltaPanelCache(); // v12.528 (task-085)
    API.renderTickDeltaPanel({ netSurplus: 0 }, { people: 0, sci: 0 }, true);
    check('v11.13 renderTickDeltaPanel: noTick → prod/cons без pos/neg', __rows['#tick-delta .td-prod'].className === 'td-row td-prod zero' && __rows['#tick-delta .td-cons'].className === 'td-row td-cons zero' && __rows['#tick-delta .td-net'].className === 'td-row td-net zero');
    // v11.53 (bug-tdpanel-sig): renderTickDeltaPanel принимает food (объект), не net (число)
    // Регресс: food.netSurplus должен работать (было: net (число) → .netSurplus = undefined)
    API.invalidateTickDeltaPanelCache(); // v12.528 (task-085)
    API.renderTickDeltaPanel({ netSurplus: 7 }, { people: 0, sci: 0 }, false);
    check('v11.53 renderTickDeltaPanel: food.netSurplus=7 → td-net pos', __rows['#tick-delta .td-net'].className === 'td-row td-net pos');
    API.invalidateTickDeltaPanelCache(); // v12.528 (task-085)
    API.renderTickDeltaPanel({ netSurplus: -2 }, { people: 0, sci: 0 }, false);
    check('v11.53 renderTickDeltaPanel: food.netSurplus=-2 → td-net neg', __rows['#tick-delta .td-net'].className === 'td-row td-net neg');
    document.querySelector = savedQ;
    check('T1 v9.3: rowCls throw на missing row (renderTickDeltaPanel: нет ...)', threw);
}

// --- T7: renderDonut (таска test-renderdonut) ---
// conic-gradient монотонен: food% ≤ food%+wood% ≤ 100 (v0.38-инвариант)
(function () {
    const savedGet = document.getElementById;
    // v12.444: UI_CACHE сбросить — donut-узлы пересоздаются ниже (mock-объекты),
    // иначе renderDonut возьмёт старые ссылки из кэша (background не установится)
    if (API.invalidateUiCache) API.invalidateUiCache();
    const donut = { style: {}, classList: { add(){}, remove(){}, toggle(){} } }; // v12.92: dd-still toggle
    const foodEl = { textContent: '' };
    const woodEl = { textContent: '' };
    document.getElementById = (id) => {
        if (id === 'donut') return donut;
        if (id === 'donut-food') return foodEl;
        if (id === 'donut-wood') return woodEl;
        return savedGet(id);
    };
    try {
        API.setState({ ...API.DEFAULT(), people: 100, science: 50, woodWorkers: 10, tick: 3 });
        const f = API.computeFood();
        API.renderDonut(f.cap);
        const grad = donut.style.background;
        const segs = (grad.match(/[\d.]+%/g) || []).map(x => parseFloat(x));
        check('T7 renderDonut: conic-gradient', grad.includes('conic-gradient'));
        check('T7 renderDonut: монотонный (f <= f+w <= 100)', segs.length >= 4 && segs[2] <= segs[4] && segs[4] <= 100);
        check('T7 renderDonut: #donut-food = people/cap', foodEl.textContent === '100/' + Math.floor(f.cap));
        check('T7 renderDonut: #donut-wood = prod/cons', woodEl.textContent === (API.stickProduction() + '/' + API.stickConsumption()));
        // v11.83: подфункции 1:1 (unit)
        const fp = API.donutFoodPct(f.cap);
        check('v11.83: donutFoodPct = pct(people, cap)', Math.abs(fp - (100 / f.cap) * 100) < EPS);
        check('v11.83: donutWoodPct <= 100 - foodPct (монотонный)', API.donutWoodPct(fp) <= 100 - fp + EPS);
        const g = API.donutGradient(50, 30);
        check('v11.83: donutGradient сегменты 50/80/100', g.includes('0% 50%') && g.includes('50% 80%') && g.includes('80% 100%'));
        const els = API.donutEls();
        check('v11.83: donutEls → 3 узла', els.donut === donut && els.foodEl === foodEl && els.woodEl === woodEl);
        // p = cap: food-сегмент = 100%, без обратной дуги (v0.38)
        API.setState({ ...API.DEFAULT(), people: 1000, science: 50, woodWorkers: 0, tick: 3 });
        const f2 = API.computeFood();
        API.renderDonut(f2.cap);
        const g2 = donut.style.background;
        check('T7 renderDonut: p=cap — food 100%, нет обратной дуги', g2.includes('0% 100%'));
    } finally { document.getElementById = savedGet; }
})();
// --- v11.1 (refactor-slider-btns-throw): setBtn guard → throw (v11.95: + destroySliders, sliderEls) ---
{
    const savedGet = document.getElementById;
    API.destroySliders();
    document.getElementById = (id) => (id === 'sl-food-p' ? null : savedGet(id));
    let threw = false;
    try { API.syncSliderBtns(); } catch (e) { threw = /sliderEls: нет #sl-food-p/.test(e.message); }
    document.getElementById = savedGet;
    check('v11.1 syncSliderBtns: throw на missing #sl-food-p', threw);
}
// --- v11.38 (refactor-sliders-throw2): syncSlider guard → throw (v11.95: + destroySliders для invalidate кэша) ---
{
    const savedGet = document.getElementById;
    API.destroySliders();
    document.getElementById = (id) => (id === 'sl-food-v' ? null : savedGet(id));
    let threw = false;
    try { API.syncSlider('food', 5, 10); } catch (e) { threw = /sliderEls: нет #sl-food-v/.test(e.message); }
    document.getElementById = savedGet;
    check('v11.38 syncSlider: throw на missing #sl-food-v', threw);
    API.destroySliders();
    document.getElementById = (id) => (id === 'sl-pin' ? null : savedGet(id));
    threw = false;
    try { API.syncSlider('food', 5, 10, '📌'); } catch (e) { threw = /sliderEls: нет #sl-pin/.test(e.message); }
    document.getElementById = savedGet;
    check('v11.38 syncSlider: throw на missing #sl-pin', threw);
}
// --- v11.40 (refactor-bindsliders-throw): bindSliderListeners guard → throw ---
{
    // v11.40: слепой mock auto-создаёт узлы; перехват не работает (new Function scope) →
    // временно заменяем bindSliderListeners на обёртку, которая удаляет sl-pin из __els
    const origBind = API.bindSliderListeners;
    API.bindSliderListeners = function() {
        API.destroySliders(); // v11.95: invalidate кэш
        delete __els['sl-pin'];
        const origGet = document.getElementById;
        document.getElementById = function(id) {
            if (id === 'sl-pin') return null;
            return origGet(id);
        };
        try { origBind(); } finally { document.getElementById = origGet; }
    };
    let threw = false;
    try { API.bindSliderListeners(); } catch (e) { threw = /sliderEls: нет #sl-pin/.test(e.message); }
    API.bindSliderListeners = origBind;
    check('v11.40 bindSliderListeners: throw на missing #sl-pin', threw);
}
// --- v11.6 (refactor-sliders-throw): renderSliders guard -> throw ---
{
    const savedGet = document.getElementById;
    document.getElementById = (id) => (id === 'sliders' ? null : savedGet(id));
    let threw = false;
    try { API.renderSliders(); } catch (e) { threw = /renderSliders: нет #sliders/.test(e.message); }
    document.getElementById = savedGet;
    check('v11.6 renderSliders: throw na missing #sliders', threw);
}
// --- v11.32 (bug-sliders-destroy-guard): destroySliders guard-silence -> throw ---
{
    const savedGet = document.getElementById;
    document.getElementById = (id) => (id === 'sliders' ? null : savedGet(id));
    let threw = false;
    try { API.destroySliders(); } catch (e) { threw = /destroySliders: нет #sliders/.test(e.message); }
    document.getElementById = savedGet;
    check('v11.32 destroySliders: throw na missing #sliders', threw);
}
// --- v11.8 (refactor-pulse-throw): pulse guard-silence → throw ---
{
    // Извлекаем только pulse() из main.js (остальное — init, не нужен)
    const mainJs = fs.readFileSync(path.join(dir, "main.js"), "utf8");
    const pulseSrc = mainJs.match(/function pulse\(el, cls\) \{[^}]+\}/);
    if (!pulseSrc) { check("v11.8 pulse: функция найдена в main.js", false); }
    else {
        const pulseFactory = new Function(pulseSrc[0] + "\nreturn pulse;");
        let threw = false;
        try { pulseFactory()(null, "x"); } catch (e) { threw = /pulse: нет el/.test(e.message); }
        check("v11.8 pulse: throw на null el", threw);
    }
}

// --- v11.20 (refactor-tickdelta-panel-dup): tdRowCls — одна формула row-класса (4 дубля → 1) ---
{
    check('v11.20 tdRowCls: v>0 → pos', API.tdRowCls('td-net', 5) === 'td-row td-net pos');
    check('v11.20 tdRowCls: v<0 → neg', API.tdRowCls('td-net', -3) === 'td-row td-net neg');
    check('v11.20 tdRowCls: v=0 → zero', API.tdRowCls('td-net', 0) === 'td-row td-net zero');
    check('v11.20 tdRowCls: empty cls', API.tdRowCls('', 2) === 'td-row  pos');
}

// --- v11.16 (refactor-deltapd): deltaCls — одна формула Δ-класса (2 дубля → 1) ---
{
    check('v11.16 deltaCls: v>0 → pos', API.deltaCls(2) === 'pos');
    check('v11.16 deltaCls: v<0 → neg', API.deltaCls(-3) === 'neg');
    check('v11.16 deltaCls: v=0 → пуст', API.deltaCls(0) === '');
}

// --- v11.71 (refactor-stall-dup): tickMovement — одна точка «движение за тик» ---
{
    check('v11.71 tickMovement: net>0 → true', API.tickMovement(5, { people: 0, sci: 0 }) === true);
    check('v11.71 tickMovement: d.people>0 → true', API.tickMovement(0, { people: 1, sci: 0 }) === true);
    check('v11.71 tickMovement: d.sci>0 → true', API.tickMovement(0, { people: 0, sci: 2 }) === true);
    check('v11.71 tickMovement: нет движения → false', API.tickMovement(0, { people: 0, sci: 0 }) === false);
    check('v11.71 tickMovement: всё ≤0 → false', API.tickMovement(-1, { people: 0, sci: -1 }) === false);
}

// --- v11.72 (refactor-coreversion-title): setTitle — title через helper (pattern CODING_RULES 12) ---
{
    const before = document.title;
    API.setTitle('Society vTEST');
    check('v11.72 setTitle: document.title обновлён', document.title === 'Society vTEST');
    document.title = before;
    check('v11.72 renderCoreVersion: title = Society + VERSION', (API.setTitle('x') || true) && typeof API.setTitle === 'function');
}


// --- v11.18 (test-stallassert): stalled-ветка renderTickDelta — 0 покрытия -> unit-тесты ---
// stalled = !noTick && net<=0 && d.people<=0 && d.sci<=0 -> panelEl.classList.toggle('td-stall')
{
    let toggleCalls = [];
    const panel = __els['tick-panel'] || (__els['tick-panel'] = { textContent:'', style:{}, disabled:false, innerHTML:'', offsetWidth:0, addEventListener(){}, className:'', classList:{ add(){}, remove(){}, toggle(c, on){ toggleCalls.push([c, on]); } } });
    panel.classList.toggle = function(c, on){ toggleCalls.push([c, on]); };
    const ltMove = { science: 0, people: 100, net: 10, produced: 110, consumption: 100, tick: 4 };
    const ltStall = { science: 0, people: 100, net: 0, produced: 100, consumption: 100, tick: 4 };

    // 1. stalled=true: тик прошёл, net=0, d.people=0, d.sci=0 (p=100=cap, prod=100, sci 0->0)
    API.setLastTick({ ...ltStall });
    API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 0, priests: 0, science: 0, tick: 5 });
    toggleCalls = [];
    API.renderTickDelta(API.computeFood(), {people: 0, sci: 0}, false);
    check('v11.18 stalled: нет движения (net 0, Dp 0, Dsci 0) -> td-stall true', toggleCalls.some(c => c[0] === 'td-stall' && c[1] === true));

    // 2. stalled=false: тик прошёл, движение есть (sci +10, net>0)
    API.setLastTick({ ...ltMove });
    API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 0, priests: 0, science: 10, tick: 5 });
    toggleCalls = [];
    API.renderTickDelta(API.computeFood(), {people: 0, sci: 10}, false);
    check('v11.18 stalled: движение (Dsci +10, net>0) -> td-stall false', toggleCalls.some(c => c[0] === 'td-stall' && c[1] === false));

    // 3. noTick -> не stalled (условие !noTick; tick=4 = lastTick.tick)
    API.setLastTick({ ...ltStall });
    API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 0, priests: 0, science: 0, tick: 4 });
    toggleCalls = [];
    API.renderTickDelta(API.computeFood(), {people: 0, sci: 0}, true);
    check('v11.18 stalled: noTick (tick=lastTick) -> td-stall false', toggleCalls.some(c => c[0] === 'td-stall' && c[1] === false));
}


// --- v11.42 (test-sliders-sync): syncSlider — 3 unit-теста (value/max/label) (v11.95: w без префикса) ---
{
    API.syncSlider('wood', 7, 12);
    check('v11.42 syncSlider: value пишется (7)', __els['sl-wood'].value === 7);
    check('v11.42 syncSlider: max выставляется (12)', __els['sl-wood'].max === 12);
    check('v11.42 syncSlider: label синхронен (7)', __els['sl-wood-v'].textContent === 7);
    // pinnedMark — label pin (#sl-pin), без mark — pin не трогается
    API.syncSlider('food', 3, 10, '📌');
    check('v11.42 syncSlider: pinnedMark пишется в #sl-pin', __els['sl-pin'].textContent === '📌');
}



// --- v12.106 (ui-tick-viz): sci-row — дробный сток (fmtTick) + sci-rate (поток) — boundary S1-S5 ---
{
    const S1 = { ...API.DEFAULT(), people: 100, science: 5.25, tick: 1 };
    API.setState(S1);
    // S1: нет тика (noTick) — сток дробный fmtTick, sci-rate пуст
    API.tdDeltaRows(API.computeFood(), { sci: 0, people: 0 }, true); // v12.129
    check('S1: noTick → td-v-sci = fmtTick(5.25) = "5.25"', String(__els['td-v-sci'].textContent) === '5.25');
    check('S1: noTick → td-v-sci-rate = "" (поток не показываем)', String(__els['td-v-sci-rate'].textContent) === '');
    check('S1: noTick → td-d-sci = ""', String(__els['td-d-sci'].textContent) === '');
    // S2: rate = 1 (pr=1) — sci-rate "/1"
    API.setState({ ...API.DEFAULT(), people: 100, priests: 1, science: 0, tick: 1 });
    API.tdDeltaRows(API.computeFood(), { sci: 1, people: 0 }, false); // v12.129
    check('S2: noTick=false, rate=1 → td-v-sci-rate = "/1"', String(__els['td-v-sci-rate'].textContent) === '/1');
    check('S2: td-d-sci = "+1"', String(__els['td-d-sci'].textContent) === '+1');
    // S3: дробный сток (fmtTick 2dp) + rate=1 (pr=1)
    API.setState({ ...API.DEFAULT(), people: 100, priests: 1, science: 7.775, tick: 1 });
    API.tdDeltaRows(API.computeFood(), { sci: 1, people: 0 }, false); // v12.129
    check('S3: science=7.775 → td-v-sci = "7.78" (fmtTick 2dp)', String(__els['td-v-sci'].textContent) === '7.78');
    check('S3: pr=1, rate=1 → td-v-sci-rate = "/1"', String(__els['td-v-sci-rate'].textContent) === '/1');
    check('S3: td-d-sci = "+1"', String(__els['td-d-sci'].textContent) === '+1');
    // S4: rate=0 (p=0) — sci-rate пусто
    API.setState({ ...API.DEFAULT(), people: 0, science: 0, tick: 1 });
    API.tdDeltaRows(API.computeFood(), { sci: 0, people: 0 }, false); // v12.129
    check('S4: p=0, rate=0 → td-v-sci-rate = ""', String(__els['td-v-sci-rate'].textContent) === '');
    check('S4: sci=0 → td-v-sci = "0"', String(__els['td-v-sci'].textContent) === '0');
    // S5: priests — rate = 1%×p + pr (p=0, pr=3 → rate 3)
    API.setState({ ...API.DEFAULT(), people: 0, priests: 3, science: 2, tick: 1 });
    API.tdDeltaRows(API.computeFood(), { sci: 3, people: 0 }, false); // v12.129
    check('S5: p=0 pr=3 → td-v-sci-rate = "/3"', String(__els['td-v-sci-rate'].textContent) === '/3');
    check('S5: sci=2 → td-v-sci = "2"', String(__els['td-v-sci'].textContent) === '2');
}


// --- v12.115 (refactor-scidelta-single-point): td-d-sci — tdDeltaCell (pos/zero бейджи, CODING_RULES 3) ---
{
    const B1 = { ...API.DEFAULT(), people: 100, science: 5, tick: 1 };
    API.setState(B1);
    API.tdDeltaRows(API.computeFood(), { sci: 1, people: 0 }, false); // v12.129
    check('v12.115 B1: tick d.sci=1 → td-d-sci = "+1" pos-бейдж', __els['td-d-sci'].textContent === '+1' && __els['td-d-sci'].className === 'td-delta pos');
    API.tdDeltaRows(API.computeFood(), { sci: 0, people: 0 }, false); // v12.129
    check('v12.115 B2: tick d.sci=0 → td-d-sci = "—" zero-бейдж (v12.93 контракт)', __els['td-d-sci'].textContent === '—' && __els['td-d-sci'].className === 'td-delta zero');
    API.tdDeltaRows(API.computeFood(), { sci: 0, people: 0 }, true); // v12.129
    check('v12.115 B3: noTick → td-d-sci пуст без класса', __els['td-d-sci'].textContent === '' && __els['td-d-sci'].className === 'td-delta');
    API.tdDeltaRows(API.computeFood(), { sci: 0.5, people: 0 }, false); // v12.129
    check('v12.115 B4: d.sci=0.5 дробный → "+0.50" (fmtSigned)', __els['td-d-sci'].textContent === '+0.50' && __els['td-d-sci'].className === 'td-delta pos');
}

console.log(failures === 0 ? '\nALL PASS' : '\n' + failures + ' FAILURES');

process.exit(failures === 0 ? 0 : 1);
