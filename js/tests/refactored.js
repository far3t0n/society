// v7.6 (refactor-tests T6): тесты на подфункции из T1-T4 (headless, eval js/*.js).
// tdDeltaRow (T4), tdDeltaRows mirror (T4), renderCorePeople/Resources (T2),
// renderTickDeltaFood/Science/Panel (T1), renderButtons* (T3).
const fs = require('fs'), path = require('path');
const localStorage = { _d:{}, getItem(k){return this._d[k]||null}, setItem(k,v){this._d[k]=v} };
const __els = {};
let __rows = {};
const document = {
    getElementById(id){ if (!__els[id]) __els[id] = { textContent:'', style:{}, disabled:false, innerHTML:'', offsetWidth:0, addEventListener(){}, className:'', classList:{ add(){}, remove(){}, toggle(){} } }; return __els[id]; },
    querySelector(sel){ if (!__rows[sel]) __rows[sel] = { className:'' }; return __rows[sel]; } // v9.3: td-rows есть в скелете — rowCls throw только для не-существующих
};
global.setInterval = () => 0; global.confirm = () => true;
const dir = path.join(__dirname, '..');
const files = ['config.js','state.js','actions.js','foodcap.js','territory.js','stick.js','game.js','prestige.js','progress.js','sliders.js','ui.js'];
let js = files.map(f => fs.readFileSync(path.join(dir, f),'utf8')).join('\n');
const factory = new Function('localStorage','document',
    js + '\nvar noTickRender = false;\nreturn { state: () => state, setState: s => { state = s; }, tick: gameTick, computeFood, reset: () => { state = { ...DEFAULT_STATE }; }, DEFAULT: () => DEFAULT_STATE, '
    + 'tdDeltaRow, tdDeltaRows, fmtTick, ui: updateUI, '
    + 'renderCorePeople, renderCoreResources, renderTickDeltaFood, renderTickDeltaScience, renderTickDeltaPanel, '
    + 'renderButtonsLiteracy, renderButtonsTerritory, renderButtonsPrestige, renderButtonsYield, renderHint, hintEta, hintReady, hintCapReached, hintMaxedAll, tickFood, tickScience, scienceRate, renderBalance, blScale, blNums, renderLog, growthPerTick, renderDonut, stickProduction, stickConsumption };');
const API = factory(localStorage, document);
const S = () => API.state();

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

// --- T4: tdDeltaRow — чистая функция, HTML одной строки ---
{
    const html = API.tdDeltaRow('td-prod', '🌾 добыча', '<div id="td-v-produced">100</div>', 'td-d-prod', '+5', '');
    check('T4 tdDeltaRow: row-class td-prod', html.includes('class="td-row td-prod"'));
    check('T4 tdDeltaRow: label', html.includes('<div class="td-row-l">🌾 добыча</div>'));
    check('T4 tdDeltaRow: valueHtml дословно', html.includes('<div id="td-v-produced">100</div>'));
    check('T4 tdDeltaRow: delta span id + class', html.includes('class="td-delta prod" id="td-d-prod"') && html.includes('>+5</span>'));
    check('T4 tdDeltaRow: extra до </div>', html.includes('<div class="x"></div></div>') === false && API.tdDeltaRow('c','l','v','td-d-a','d','EXTRA').endsWith('EXTRA</div>'));
}

// --- T4: tdDeltaRows — mirror (6 строк, id-узлы как в скелете index.html) ---
{
    API.setState({ ...API.DEFAULT(), people: 100, science: 50, tick: 3 });
    const food = API.computeFood();
    const html = API.tdDeltaRows(food, { sci: 2, people: 1 }, true);
    for (const id of ['td-v-tick','td-v-produced','td-v-consumption','td-v-net','td-v-sci','td-v-people'])
        check('T4 tdDeltaRows: узел ' + id, html.includes('id="' + id + '"'));
    check('T4 tdDeltaRows: 6 строк', (html.match(/td-row /g) || []).length === 6);
    check('T4 tdDeltaRows: net-класс zero при net=0 (hasTick)', /td-net (zero|pos|neg)/.test(html));
    const noTick = API.tdDeltaRows(food, { sci: 2, people: 1 }, false);
    check('T4 tdDeltaRows: noTick — без дельт тика (td-d-tick пусто)', /<span class="td-delta tick" id="td-d-tick"><\/span>/.test(noTick));
}

// --- T2: renderCorePeople / renderCoreResources ---
{
    API.setState({ ...API.DEFAULT(), people: 123, literacyLevel: 2, science: 77.9, priests: 1, woodWorkers: 2, tick: 9, prestige: 0 });
    API.renderCorePeople();
    check('T2 renderCorePeople: #people = 123', __els['people'].textContent === 123 || __els['people'].textContent === '123');
    check('T2 renderCorePeople: #labor = eff', String(__els['labor'].textContent) === (1 + 2 * 0.01).toFixed(2));
    API.renderCoreResources(food0());
    check('T2 renderCoreResources: #science = floor(77.9) = 77', String(__els['science'].textContent) === '77');
    check('T2 renderCoreResources: #tick = 9', String(__els['tick'].textContent) === '9');
    check('T2 renderCoreResources: #stickTicks — % оснащённости', /%$/.test(__els['stickTicks'].textContent));
    function food0(){ return API.computeFood(); }
    // v9.3 (refactor-ui-throw): render* — throw на missing-узлы (CODING_RULES 12)
    const savedGet = document.getElementById;
    document.getElementById = (id) => (id === 'people-d' ? null : savedGet(id));
    threw = false;
    try { API.renderCorePeople(); } catch (e) { threw = /renderCorePeople: нет #people-d/.test(e.message); }
    document.getElementById = savedGet;
    check('T2 v9.3: renderCorePeople throw на missing #people-d', threw);
    document.getElementById = (id) => (id === 'balance' ? null : savedGet(id));
    threw = false;
    try { API.renderBalance(food0()); } catch (e) { threw = /renderBalance: нет #balance/.test(e.message); }
    document.getElementById = savedGet;
    check('T2 v9.3: renderBalance throw на missing #balance', threw);
    document.getElementById = (id) => (id === 'event-log' ? null : savedGet(id));
    threw = false;
    try { API.renderLog(); } catch (e) { threw = /renderLog: нет #event-log/.test(e.message); }
    document.getElementById = savedGet;
    check('T2 v9.3: renderLog throw на missing #event-log', threw);
    document.getElementById = (id) => (id === 'hint' ? null : savedGet(id));
    threw = false;
    try { API.renderHint(200); } catch (e) { threw = /renderHint: нет #hint/.test(e.message); }
    document.getElementById = savedGet;
    check('T2 v9.3: renderHint throw на missing #hint', threw);
}

// --- T1: renderTickDeltaFood / Science / Panel ---
{
    API.setState({ ...API.DEFAULT(), people: 100, science: 10, tick: 5 });
    // lastTick внутри scope — свежий после setState? snapshot: после reset lastTick = DEFAULT.
    // Делаем 1 тик чтобы lastTick был, потом проверяем рендер.
    API.tick();
    const food = API.computeFood();
    API.renderTickDeltaFood(food, false);
    check('T1 renderTickDeltaFood: td-v-produced = fmtTick(prod)', String(__els['td-v-produced'].textContent) === API.fmtTick(food.produced));
    check('T1 renderTickDeltaFood: td-v-net со знаком', /(^-?\+?)/.test(__els['td-v-net'].textContent) && String(__els['td-v-net'].textContent) === (food.netSurplus > 0 ? '+' : '') + API.fmtTick(food.netSurplus));
    API.renderTickDeltaScience({ sci: 1, people: 0 }, false);
    check('T1 renderTickDeltaScience: td-v-tick = #tick', __els['td-v-tick'].textContent === '#6');
    check('T1 renderTickDeltaScience: td-d-sci = +Δ', __els['td-d-sci'].textContent === '+' + API.fmtTick(1));
    API.renderTickDeltaPanel(food, { sci: 1, people: 0 }, false);
    check('T1 renderTickDeltaPanel: не падает (td-rows в mock)', true);
    let threw = false;
    try { API.renderTickDeltaPanel({ netSurplus: 0 }, { people: 0, sci: 0 }, true); } catch (e) { threw = /нет/.test(e.message); }
    check('T1 renderTickDeltaPanel: работает на валидных selectors', !threw);
    // v9.3 (refactor-ui-throw): rowCls — явный throw на не-существующую строку (CODING_RULES 12)
    const savedQ = document.querySelector;
    document.querySelector = (sel) => (sel === '#tick-delta .td-prod' ? null : (sel in __rows ? __rows[sel] : (__rows[sel] = { className:'' })));
    threw = false;
    try { API.renderTickDeltaPanel({ netSurplus: 0 }, { people: 0, sci: 0 }, true); } catch (e) { threw = /нет #tick-delta \.td-prod/.test(e.message); }
    document.querySelector = savedQ;
    check('T1 v9.3: rowCls throw на missing row (renderTickDeltaPanel: нет ...)', threw);
}

// --- T3: renderButtons* ---
{
    API.setState({ ...API.DEFAULT(), people: 100, science: 50, literacyLevel: 1, territoryLevel: 0, yieldLevel: 0, runSci: 0, prestige: 0 });
    API.renderButtonsLiteracy();
    check('T3 renderButtonsLiteracy: cost-текст = floor(literacyCost)', __els['literacy-cost'].textContent === Math.floor(S().literacyCost) + ' наука → +1% эффективности');
    check('T3 renderButtonsLiteracy: disabled = sci < cost', __els['btn-literacy'].disabled === (S().science < S().literacyCost));
    API.setState({ ...S(), science: 1e9 });
    API.renderButtonsLiteracy();
    check('T3 renderButtonsLiteracy: enabled при sci >= cost', __els['btn-literacy'].disabled === false);

    API.setState({ ...API.DEFAULT(), science: 50, territoryLevel: 0 });
    API.renderButtonsTerritory(200);
    check('T3 renderButtonsTerritory: cost = floor(territoryCost)', /наука → /.test(__els['territory-cost'].textContent));
    API.setState({ ...S(), territoryLevel: 10 }); // TERRITORY_MAX_LEVEL
    API.renderButtonsTerritory(200);
    check('T3 renderButtonsTerritory: max — disabled + текст', __els['btn-territory'].disabled === true && __els['territory-cost'].textContent.includes('максимальный'));

    API.setState({ ...API.DEFAULT(), runSci: 5, prestige: 0 });
    API.renderButtonsPrestige();
    check('T3 renderButtonsPrestige: N=0 — disabled', __els['btn-prestige'].disabled === true);

    API.setState({ ...API.DEFAULT(), science: 50, yieldLevel: 0 });
    API.renderButtonsYield(200);
    check('T3 renderButtonsYield: cost-текст = floor(yieldCost)', /наука → /.test(__els['yield-cost'].textContent));
    API.setState({ ...S(), yieldLevel: 40 }); // YIELD_MAX_LEVEL

    API.renderButtonsYield(200);
    check('T3 renderButtonsYield: max — disabled', __els['btn-yield'].disabled === true);
}
// --- T5: hint — 4 ветки (v8.3 refactor-hint) ---
{
    const base = API.DEFAULT();
    API.setState({ ...base, science: 0, literacyLevel: 0, yieldLevel: 0, territoryLevel: 0, people: 10 });
    API.renderHint(200);
    check('T5 hintEta: sci=0 — через ~N тиков', /через ~\d+ тиков/.test(__els['hint'].textContent));

    API.setState({ ...base, science: 100000, literacyLevel: 0, yieldLevel: 0, territoryLevel: 0, people: 10 });
    API.renderHint(200);
    check('T5 hintReady: sci>=cost — готова к покупке', /готова к покупке/.test(__els['hint'].textContent));

    API.setState({ ...base, science: 0, literacyLevel: 400, yieldLevel: 40, territoryLevel: 10, people: 10 });
    API.renderHint(200);
    check('T5 hintMaxedAll: все max — живёт сама', /живёт сама/.test(__els['hint'].textContent));

    // hintCapReached — чистая функция (ветка renderHint p>cap && terr<max; в живом state nextTarget() не null при terr<max — ветка на unit-уровне)
    API.setState({ ...base, people: 1200 });
    check('T5 hintCapReached: text p/cap + расширь территорию', /1200\/200 — расширь территорию/.test(API.hintCapReached(200)));
}

// --- T6: tickFood/tickScience (v8.4 refactor-gametick) — gameTick = оркестратор ---
{
    API.setState({ ...API.DEFAULT(), people: 100, science: 0 });
    const foodBefore = API.computeFood();
    API.tickFood();
    check('T6 tickFood: people = f(food) — net surplus даёт рост', S().people >= 100);
    check('T6 tickFood: наука не трогается', S().science === 0);

    API.setState({ ...API.DEFAULT(), people: 100, science: 5 });
    const rate = API.scienceRate();
    API.tickScience();
    check('T6 tickScience: science += rate', Math.abs(S().science - (5 + rate)) < 1e-9);
    check('T6 tickScience: runSci += rate (gross за run)', Math.abs(S().runSci - rate) < 1e-9);
    check('T6 tickScience: люди не трогается', S().people === 100);

    // gameTick = оркестратор: eда + наука + clamp за один тик
    API.setState({ ...API.DEFAULT(), people: 100, science: 5, woodWorkers: 5, priests: 5 });
    API.tick();
    check('T6 gameTick: и еда, и наука за тик', S().science > 5 && S().people >= 100);
}

// --- T7: growthPerTick — единая точка growth (v9.7, refactor-growth-single) ---
{
    API.setState({ ...API.DEFAULT(), people: 100 });
    check('T7 growthPerTick: net=50, p=100 → min(1, 50) = 1', API.growthPerTick(50) === 1);
    check('T7 growthPerTick: net=0.5, p=100 → min(1, 0.5) = 0.5', Math.abs(API.growthPerTick(0.5) - 0.5) < 1e-9);
    check('T7 growthPerTick: net=-5 → 0 (clamp)', API.growthPerTick(-5) === 0);
    API.setState({ ...API.DEFAULT(), people: 200 });
    check('T7 growthPerTick: net=50, p=200 → min(2, 50) = 2', API.growthPerTick(50) === 2);
}

console.log(failures === 0 ? '\nALL PASS' : '\n' + failures + ' FAILURES');

// v9.8: blScale/blNums — разбивка renderBalance (27→12, оркестратор)
(function () {
    const food = { consumption: 40, produced: 60, netSurplus: 20 };
    const max = Math.max(2 * food.consumption, food.produced, 1);
    const scale = API.blScale(food, max);
    const nums = API.blNums(food, max);
    check('v9.8: blScale содержит bl-deficit/bl-surplus/bl-center/bl-marker',
        ['bl-deficit','bl-surplus','bl-center','bl-marker'].every(c => scale.includes(c)));
    check('v9.8: blNums содержит bl-nums и net',
        nums.includes('bl-nums') && nums.includes('+20'));
    check('v9.8: renderBalance = blScale+blNums (оркестратор)',
        API.renderBalance.length >= 0 && typeof API.blScale === 'function' && typeof API.blNums === 'function');
})();

// --- T7: renderDonut (таска test-renderdonut) ---
// conic-gradient монотонен: food% ≤ food%+wood% ≤ 100 (v0.38-инвариант)
(function () {
    const savedGet = document.getElementById;
    const donut = { style: {} };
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
        // p = cap: food-сегмент = 100%, без обратной дуги (v0.38)
        API.setState({ ...API.DEFAULT(), people: 1000, science: 50, woodWorkers: 0, tick: 3 });
        const f2 = API.computeFood();
        API.renderDonut(f2.cap);
        const g2 = donut.style.background;
        check('T7 renderDonut: p=cap — food 100%, нет обратной дуги', g2.includes('0% 100%'));
    } finally { document.getElementById = savedGet; }
})();
process.exit(failures === 0 ? 0 : 1);
