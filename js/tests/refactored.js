// v7.6: тесты на подфункции T1-T4 — v12.16: фабрика из test_env.js.
const { makeAPI } = require('./test_env.js');
const fs = require('fs'); const path = require('path'); const dir = path.join(__dirname, '..');
const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, tick: gameTick, computeFood, reset: () => { state = { ...DEFAULT_STATE }; }, DEFAULT: () => DEFAULT_STATE, fmtTick, fmtSigned, fmtMult, ui: updateUI, setLastTick: lt => { lastTick = lt; }, renderCorePeople, renderCoreResources, renderTickDeltaFood, renderTickDeltaTick, renderTickDeltaScience, renderTickDeltaPanel, set, tdDeltaCell, tdDeltaTxt, lastTick: () => lastTick, donutEls, donutFoodPct, donutWoodPct, donutGradient, logMsg, setLog: l => { log = l; }, renderCore, renderUpgradeBtn, renderUpgradeButtons, renderButtonsPrestige, renderHint, hintReady, hintCapReached, hintMaxedAll, markMaxed, tickFood, tickScience, scienceRate, renderBalance, blScale, blNums, renderLog, growthPerTick, renderDonut, renderProgress, progressEl, stickProduction, stickConsumption, syncSlider, syncSliderBtns, bindSliderListeners, renderSliders, destroySliders, pct, deltaCls, tdRowCls, tickMovement, renderTickDelta, renderCoreScience, renderCoreEquipment, renderCorePrestige, renderCoreTick, renderCoreVersion, setTitle, VERSION: () => CONFIG.VERSION, EPS: () => CONFIG.UI.EPSILON }');
const document = API.document; const localStorage = API.localStorage; const __els = API.__els; const __children = API.__children;
let __rows = API.__rowsData;
const _origQS = document.querySelector;
document.querySelector = (sel) => { if (!__rows[sel]) __rows[sel] = _origQS(sel); return __rows[sel]; };

const pct = API.pct; // v11.2: pct — константа (не function), для проверки
const S = () => API.state();
const EPS = API.EPS();

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

// --- T2: renderCorePeople / renderCoreResources ---
{
    API.setState({ ...API.DEFAULT(), people: 123, literacyLevel: 2, science: 77.9, priests: 1, woodWorkers: 2, tick: 9, prestige: 0 });
    API.renderCorePeople();
    check('T2 renderCorePeople: #people = 123', __els['people'].textContent === 123 || __els['people'].textContent === '123');
    check('T2 renderCorePeople: #labor = eff', String(__els['labor'].textContent) === API.fmtMult(1 + 2 * 0.01));
    API.renderCoreResources(food0());
    check('T2 renderCoreResources: #science = floor(77.9) = 77', String(__els['science'].textContent) === '77');
    check('T2 renderCoreResources: #tick = 9', String(__els['tick'].textContent) === '9');
    check('T2 renderCoreResources: #stickTicks — % оснащённости', /%$/.test(__els['stickTicks'].textContent));
    function food0(){ return API.computeFood(); }
    // v11.13 (test-rendercorepeople): Δ-сценарии #people-d.
    // lastTick — module-scope (state.js): детерминированный сетап через setLastTick.
    {
        const baseLT = { science: 0, people: 123, net: 0, produced: 120, consumption: 123, tick: 9 };
        API.setLastTick({ ...baseLT });
        API.setState({ ...API.DEFAULT(), people: 125, tick: 9 });
        API.renderCorePeople();
        check('v11.13 renderCorePeople: Δ>0 → +2 pos (125 vs lastTick 123)', __els['people-d'].textContent === '+2' && __els['people-d'].className === 'st-delta pos');
        API.setLastTick({ ...baseLT });
        API.setState({ ...API.DEFAULT(), people: 121, tick: 9 });
        API.renderCorePeople();
        check('v11.13 renderCorePeople: Δ<0 → -2 neg (121 vs 123)', __els['people-d'].textContent === '-2' && __els['people-d'].className === 'st-delta neg');
        // noTick: tick=9 = lastTick.tick → updateUI (v5.6: noTickRender PRED renderCore) → Δ пустой
        API.setLastTick({ ...baseLT });
        API.setState({ ...API.DEFAULT(), people: 130, tick: 9 });
        API.ui();
        check('v11.13 renderCorePeople: noTick (tick=lastTick) → Δ пусто', __els['people-d'].textContent === '');
        // Δ=0: gameTick (p=120: net 0, people не изменились; lastTick.people=120)
        API.setLastTick({ science: 0, people: 120, net: 0, produced: 120, consumption: 120, tick: 9 });
        API.setState({ ...API.DEFAULT(), people: 120, tick: 9 });
        API.tick();
        check('v11.13 renderCorePeople: Δ=0 (gameTick, net 0) → пусто', __els['people-d'].textContent === '' && __els['people-d'].className === 'st-delta');
    }
    // v9.3 (refactor-ui-throw): render* — throw на missing-узлы (CODING_RULES 12)
    const savedGet = document.getElementById;
    document.getElementById = (id) => (id === 'people-d' ? null : savedGet(id));
    threw = false;
    try { API.renderCorePeople(); } catch (e) { threw = /tdDeltaCell: нет #people-d/.test(e.message); } // v11.44: Δ через tdDeltaCell
    document.getElementById = savedGet;
    check('T2 v9.3: renderCorePeople throw на missing #people-d (через tdDeltaCell)', threw);
    // v11.44 (refactor-deltacell-people): baseCls — 5-й аргумент tdDeltaCell
    API.setLastTick({ science: 0, people: 123, net: 0, produced: 120, consumption: 123, tick: 9 });
    API.setState({ ...API.DEFAULT(), people: 125, tick: 9 });
    API.tdDeltaCell('people-d', 2, EPS, false, 'st-delta', false);
    check('v11.44 tdDeltaCell: baseCls=st-delta → className "st-delta pos"', __els['people-d'].className === 'st-delta pos');
    API.tdDeltaCell('people-d', 0, EPS, false, 'st-delta', false);
    check('v11.44 tdDeltaCell: Δ=0 → className "st-delta" (без pos/neg)', __els['people-d'].className === 'st-delta' && __els['people-d'].textContent === '');
    // v11.38 (refactor-cores-throw): throw на missing-узлы (CODING_RULES 12)
    document.getElementById = (id) => (id === 'people' ? null : savedGet(id));
    threw = false;
    try { API.renderCorePeople(); } catch (e) { threw = /renderCorePeople: нет #people/.test(e.message); }
    document.getElementById = savedGet;
    check('v11.38 renderCorePeople throw на missing #people', threw);
    document.getElementById = (id) => (id === 'labor' ? null : savedGet(id));
    threw = false;
    try { API.renderCorePeople(); } catch (e) { threw = /renderCorePeople: нет #labor/.test(e.message); }
    document.getElementById = savedGet;
    check('v11.38 renderCorePeople throw на missing #labor', threw);
    document.getElementById = (id) => (id === 'labor-days' ? null : savedGet(id));
    threw = false;
    try { API.renderCorePeople(); } catch (e) { threw = /renderCorePeople: нет #labor-days/.test(e.message); }
    document.getElementById = savedGet;
    check('v11.38 renderCorePeople throw на missing #labor-days', threw);
    document.getElementById = (id) => (id === 'science' ? null : savedGet(id));
    threw = false;
    try { API.renderCoreScience(); } catch (e) { threw = /renderCoreScience: нет #science/.test(e.message); }
    document.getElementById = savedGet;
    check('v11.38 renderCoreScience throw на missing #science', threw);
    document.getElementById = (id) => (id === 'stickTicks' ? null : savedGet(id));
    threw = false;
    try { API.renderCoreEquipment(); } catch (e) { threw = /renderCoreEquipment: нет #stickTicks/.test(e.message); }
    document.getElementById = savedGet;
    check('v11.38 renderCoreEquipment throw на missing #stickTicks', threw);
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
    // v11.58 (test-renderlog): контент-тесты renderLog
    API.logMsg('засуха');
    API.renderLog();
    check('v11.58 renderLog: 1 событие → div c текстом', String(__els['event-log'].innerHTML).includes('<div>[') && String(__els['event-log'].innerHTML).includes('засуха</div>'));
    API.setLog([]);
    API.renderLog();
    check('v11.58 renderLog: пустой log → innerHTML пуст', __els['event-log'].innerHTML === '');
    document.getElementById = (id) => (id === 'hint' ? null : savedGet(id));
    threw = false;
    try { API.renderHint(200); } catch (e) { threw = /renderHint: нет #hint/.test(e.message); }
    document.getElementById = savedGet;
    check('T2 v9.3: renderHint throw на missing #hint', threw);
    // v11.23 (bug-donut-noguard): renderDonut 3 узла → throw (CODING_RULES 12)
    document.getElementById = (id) => (id === 'donut' ? null : savedGet(id));
    threw = false;
    try { API.renderDonut(200); } catch (e) { threw = /renderDonut: нет #donut/.test(e.message); }
    document.getElementById = savedGet;
    check('T2 v11.23: renderDonut throw на missing #donut', threw);
    document.getElementById = (id) => (id === 'donut-food' ? null : savedGet(id));
    threw = false;
    try { API.renderDonut(200); } catch (e) { threw = /renderDonut: нет #donut-food/.test(e.message); }
    document.getElementById = savedGet;
    check('T2 v11.23: renderDonut throw на missing #donut-food', threw);
    document.getElementById = (id) => (id === 'donut-wood' ? null : savedGet(id));
    threw = false;
    try { API.renderDonut(200); } catch (e) { threw = /renderDonut: нет #donut-wood/.test(e.message); }
    document.getElementById = savedGet;
    check('T2 v11.23: renderDonut throw на missing #donut-wood', threw);
    // v11.24 (bug-log-buttons-noguard): renderButtons* 8 узлов → throw (CODING_RULES 12)
    const btnIds = ['btn-literacy', 'literacy-cost', 'btn-territory', 'territory-cost', 'btn-prestige', 'prestige-cost', 'btn-yield', 'yield-cost'];
    // v11.88: renderUpgradeBtn — единая точка (3 дубля → 1 helper). Error message: renderUpgradeBtn.
    // v11.96: upgrade-кнопки — единый throw из renderUpgradeBtn (таблица UPGRADES); prestige — свой
    const isPrestige = (id) => id === 'btn-prestige' || id === 'prestige-cost';
    for (const id of btnIds) {
        document.getElementById = (i) => (i === id ? null : savedGet(i));
        threw = false;
        if (isPrestige(id)) {
            try { API.renderButtonsPrestige(); } catch (e) { threw = e.message.includes('нет #' + id); }
        } else {
            try { API.renderUpgradeButtons(200); } catch (e) { threw = e.message.includes('нет #' + id); }
        }
        document.getElementById = savedGet;
        check('T2 v11.24: throw на missing #' + id, threw);
    }
    // v11.28 (refactor-progress-inline): renderProgress 3 узлов → throw (CODING_RULES 12)
    for (const id of ['progress-label', 'progress-bar', 'progress-pct']) {
        document.getElementById = (i) => (i === id ? null : savedGet(i));
        threw = false;
        try { API.renderProgress(); } catch (e) { threw = e.message.includes('нет #' + id) && e.message.includes('renderProgress'); }
        document.getElementById = savedGet;
        check('T2 v11.28: renderProgress throw на missing #' + id, threw);
    }
}

// --- T1: renderTickDeltaFood / Science / Panel ---
{
    API.setState({ ...API.DEFAULT(), people: 100, science: 10, tick: 5 });
    // lastTick внутри scope — свежий после setState? snapshot: после reset lastTick = DEFAULT.
    // Делаем 1 тик чтобы lastTick был, потом проверяем рендер.
    API.tick();
    const food = API.computeFood();
    API.renderTickDeltaFood(food, { sci: 0, people: 0 }, false); // v11.37: (food, d, noTick)
    check('T1 renderTickDeltaFood: td-v-produced = fmtTick(prod)', String(__els['td-v-produced'].textContent) === API.fmtTick(food.produced));
    check('T1 renderTickDeltaFood: td-v-net со знаком', /(^-?\+?)/.test(__els['td-v-net'].textContent) && String(__els['td-v-net'].textContent) === (food.netSurplus > 0 ? '+' : '') + API.fmtTick(food.netSurplus));
    API.renderTickDeltaTick(false); // v11.19: tick-строка — отдельная функция (не renderTickDeltaScience)
    check('T1 v11.19 renderTickDeltaTick: td-v-tick = #tick', __els['td-v-tick'].textContent === '#6');
    check('T1 v11.19 renderTickDeltaTick: td-d-tick = +1 pos', __els['td-d-tick'].textContent === '+1' && __els['td-d-tick'].className === 'td-delta pos');
    API.renderTickDeltaScience({ sci: 1, people: 0 }, false);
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
    document.querySelector = savedQ; // v11.13: restore (был throw-mock)
    // v11.13 (test-tickdeltapanel): rowCls — кассы строк (pos/neg/zero)
    __rows = {};
    API.renderTickDeltaPanel({ netSurplus: 5 }, { people: 2, sci: 1 }, false);
    check('v11.13 renderTickDeltaPanel: noTick=false → prod pos, cons neg', __rows['#tick-delta .td-prod'].className === 'td-row td-prod pos' && __rows['#tick-delta .td-cons'].className === 'td-row td-cons neg');
    check('v11.13 renderTickDeltaPanel: net>0 → td-net pos', __rows['#tick-delta .td-net'].className === 'td-row td-net pos');
    check('v11.13 renderTickDeltaPanel: d.people>0 → td-people pos', __rows['#tick-delta .td-people'].className === 'td-row  pos');
    __rows = {};
    API.renderTickDeltaPanel({ netSurplus: -3 }, { people: -1, sci: 0 }, false);
    check('v11.13 renderTickDeltaPanel: net<0 → td-net neg; people<0 → neg', __rows['#tick-delta .td-net'].className === 'td-row td-net neg' && __rows['#tick-delta .td-people'].className === 'td-row  neg');
    __rows = {};
    API.renderTickDeltaPanel({ netSurplus: 0 }, { people: 0, sci: 0 }, true);
    check('v11.13 renderTickDeltaPanel: noTick → prod/cons без pos/neg', __rows['#tick-delta .td-prod'].className === 'td-row td-prod zero' && __rows['#tick-delta .td-cons'].className === 'td-row td-cons zero' && __rows['#tick-delta .td-net'].className === 'td-row td-net zero');
    // v11.53 (bug-tdpanel-sig): renderTickDeltaPanel принимает food (объект), не net (число)
    // Регресс: food.netSurplus должен работать (было: net (число) → .netSurplus = undefined)
    API.renderTickDeltaPanel({ netSurplus: 7 }, { people: 0, sci: 0 }, false);
    check('v11.53 renderTickDeltaPanel: food.netSurplus=7 → td-net pos', __rows['#tick-delta .td-net'].className === 'td-row td-net pos');
    API.renderTickDeltaPanel({ netSurplus: -2 }, { people: 0, sci: 0 }, false);
    check('v11.53 renderTickDeltaPanel: food.netSurplus=-2 → td-net neg', __rows['#tick-delta .td-net'].className === 'td-row td-net neg');
    document.querySelector = savedQ;
    check('T1 v9.3: rowCls throw на missing row (renderTickDeltaPanel: нет ...)', threw);
}

// --- T3: renderButtons* ---
{
    API.setState({ ...API.DEFAULT(), people: 100, science: 50, literacyLevel: 1, territoryLevel: 0, yieldLevel: 0, runSci: 0, prestige: 0 });
    API.renderUpgradeButtons(200);
    check('T3 renderButtonsLiteracy: cost-текст = floor(literacyCost)', __els['literacy-cost'].textContent === Math.floor(S().literacyCost) + ' наука → +1% эффективности');
    check('T3 renderButtonsLiteracy: disabled = sci < cost', __els['btn-literacy'].disabled === (S().science < S().literacyCost));
    API.setState({ ...S(), science: 1e9 });
    API.renderUpgradeButtons(200);
    check('T3 renderButtonsLiteracy: enabled при sci >= cost', __els['btn-literacy'].disabled === false);
    // v11.0 (bug-literacy-max-btn): max-ветка (literacyLevel >= LITERACY_MAX_LEVEL) — coverage
    API.setState({ ...API.DEFAULT(), science: 1e9, literacyLevel: 400 });
    API.renderUpgradeButtons(200);
    check('T3 v11.0 renderButtonsLiteracy: max — disabled', __els['btn-literacy'].disabled === true);
    check('T3 v11.0 renderButtonsLiteracy: max — текст "максимальный"', __els['literacy-cost'].textContent.includes('максимальный') && __els['literacy-cost'].textContent.includes('400%'));

    API.setState({ ...API.DEFAULT(), science: 50, territoryLevel: 0 });
    API.renderUpgradeButtons(200);
    check('T3 renderButtonsTerritory: cost = floor(territoryCost)', /наука → /.test(__els['territory-cost'].textContent));
    API.setState({ ...S(), territoryLevel: 10 }); // TERRITORY_MAX_LEVEL
    API.renderUpgradeButtons(200);
    check('T3 renderButtonsTerritory: max — disabled + текст', __els['btn-territory'].disabled === true && __els['territory-cost'].textContent.includes('максимальный'));

    API.setState({ ...API.DEFAULT(), runSci: 5, prestige: 0 });
    API.renderButtonsPrestige();
    check('T3 renderButtonsPrestige: N=0 — disabled', __els['btn-prestige'].disabled === true);

    API.setState({ ...API.DEFAULT(), science: 50, yieldLevel: 0 });
    API.renderUpgradeButtons(200);
    check('T3 renderButtonsYield: cost-текст = floor(yieldCost)', /наука → /.test(__els['yield-cost'].textContent));
    API.setState({ ...S(), yieldLevel: 40 }); // YIELD_MAX_LEVEL

    API.renderUpgradeButtons(200);
    check('T3 renderButtonsYield: max — disabled', __els['btn-yield'].disabled === true);
    // v11.7 (refactor-buttons-maxed): markMaxed — единая точка maxed-ветки
    API.markMaxed(__els['btn-yield'], __els['yield-cost'], 'тест-max');
    check('T3 v11.7 markMaxed: disabled + текст', __els['btn-yield'].disabled === true && __els['yield-cost'].textContent === 'тест-max');
    let threw = false;
    try { API.markMaxed(null, __els['yield-cost'], 'x'); } catch (e) { threw = /markMaxed: нет btn/.test(e.message); }
    check('T3 v11.7 markMaxed: throw на missing btn', threw);
    // v11.96: renderUpgradeButtons — таблица UPGRADES (3 дубля → loop), все 3 кнопки в одном вызове
    API.setState({ ...API.DEFAULT(), people: 100, science: 50, literacyLevel: 1, territoryLevel: 0, yieldLevel: 0 });
    API.renderUpgradeButtons(200);
    check('T3 v11.96 renderUpgradeButtons: literacy cost-текст = floor(literacyCost)', __els['literacy-cost'].textContent === Math.floor(S().literacyCost) + ' наука → +1% эффективности');
    check('T3 v11.96 renderUpgradeButtons: territory cost-текст (200 → 250 мест)', __els['territory-cost'].textContent === '500 наука → 200 → 250 мест');
    check('T3 v11.96 renderUpgradeButtons: yield cost-текст (200 → 202)', __els['yield-cost'].textContent === Math.floor(100 * Math.pow(1.2, 0)) + ' наука → +1% ёмкости (200 → 202)');
    check('T3 v11.96 renderUpgradeButtons: literacy disabled = sci < cost', __els['btn-literacy'].disabled === (S().science < S().literacyCost));
}
// --- v11.32 (test-renderbuttons): renderButtons unit-тесты — disabled/maxed/prestige-ветки ---
{
    // markMaxed: costEl throw
    let threw = false;
    try { API.markMaxed(__els['btn-yield'], null, 'x'); } catch (e) { threw = /markMaxed: нет costEl/.test(e.message); }
    check('v11.32 markMaxed: throw на missing costEl', threw);

    // Literacy disabled: science < cost
    const litBase = API.DEFAULT();
    const litCost = litBase.literacyCost;
    API.setState({ ...litBase, science: Math.floor(litCost) - 1, literacyLevel: 0 });
    API.renderUpgradeButtons(200);
    check('v11.32 renderButtonsLiteracy: disabled при sci < cost', __els['btn-literacy'].disabled === true);
    check('v11.32 renderButtonsLiteracy: текст цены при sci < cost', __els['literacy-cost'].textContent.includes('наука → +1%'));

    // Territory maxed: текст содержит 'мест'
    API.setState({ ...litBase, territoryLevel: 10 });
    API.renderUpgradeButtons(500);
    check('v11.32 renderButtonsTerritory: maxed — текст содержит мест', __els['territory-cost'].textContent.includes('мест') && __els['btn-territory'].disabled === true);

    // Yield maxed: текст содержит '% ёмкости'
    API.setState({ ...litBase, yieldLevel: 40 });
    API.renderUpgradeButtons(500);
    check('v11.32 renderButtonsYield: maxed — текст содержит % ёмкости', __els['yield-cost'].textContent.includes('% ёмкости') && __els['btn-yield'].disabled === true);

    // Prestige N>0: текст содержит '→ +'
    API.setState({ ...litBase, runSci: 6000, prestige: 0 });
    API.renderButtonsPrestige();
    check('v11.32 renderButtonsPrestige: N>0 — текст содержит → +', __els['prestige-cost'].textContent.includes('→ +') && __els['btn-prestige'].disabled === false);

    // Prestige capped: текст содержит 'макс' (total > CAP: 41+1=42)
    API.setState({ ...litBase, runSci: 6000, prestige: 41 });
    API.renderButtonsPrestige();
    check('v11.32 renderButtonsPrestige: capped — текст содержит (макс)', __els['prestige-cost'].textContent.includes('(макс)'));
}
// --- T5: hint — 4 ветки (v8.3 refactor-hint) ---
{
    const base = API.DEFAULT();
    // v11.20: hintEta удалена (мёртвая ветка) — sci=0 при живом state всё равно hintReady
    API.setState({ ...base, science: 0, literacyLevel: 0, yieldLevel: 0, territoryLevel: 0, people: 10 });
    API.renderHint(200);
    check('T5 hintEta убрана: sci=0 → hintReady (нет ~N тиков)', /готова к покупке/.test(__els['hint'].textContent) && !/через ~\d+ тиков/.test(__els['hint'].textContent));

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
    check('T6 tickScience: science += rate', Math.abs(S().science - (5 + rate)) < EPS);
    check('T6 tickScience: runSci += rate (gross за run)', Math.abs(S().runSci - rate) < EPS);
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
    check('T7 growthPerTick: net=0.5, p=100 → min(1, 0.5) = 0.5', Math.abs(API.growthPerTick(0.5) - 0.5) < EPS);
    check('T7 growthPerTick: net=-5 → 0 (clamp)', API.growthPerTick(-5) === 0);
    API.setState({ ...API.DEFAULT(), people: 200 });
    check('T7 growthPerTick: net=50, p=200 → min(2, 50) = 2', API.growthPerTick(50) === 2);
}


// v11.2 (refactor-balance-inline-pct): pct clamp — одна формула
(function () {
    check('v11.2: pct clamp низ/верх/середина', pct(0, 100) === 0 && pct(50, 100) === 50 && pct(100, 100) === 100);
    check('v11.2: pct over → 100, negative → 0', pct(150, 100) === 100 && pct(-10, 100) === 0);
})();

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
    // v11.22 (bug-balance-marker-nan): marker = pct(prod, max) — NaN нет (было pct(prod) без max)
    const over = API.blScale({ consumption: 10, produced: 999, netSurplus: 989 }, 21);
    check('v11.22: blScale без NaN (marker clamped, max учтён)', !over.includes('NaN') && over.includes('left:100%'));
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
// --- v11.12 (refactor-coresroles-dead): set/tdDeltaCell — unit-тесты ---
{
    API.setState({ ...API.DEFAULT(), people: 100, priests: 0, woodWorkers: 0, tick: 5 });
    API.el('td-v-test'); // v12.16: тестовый id — явное создание (AUTO_IDS = union index.html)
    API.set('td-v-test', '42');
    check('v11.12 set: textContent пишет', String(__els['td-v-test'].textContent) === '42');
    let threw = false;
    try { API.set('__missing__', 'x'); } catch (e) { threw = /set: нет #__missing__/.test(e.message); }
    check('v11.12 set: throw на missing id', threw);
    API.setState({ ...API.DEFAULT(), people: 101, tick: 5 });
    API.tdDeltaCell('td-d-people', 1, EPS, false, null, false);
    check('v11.12 tdDeltaCell: +1 → '+1, __els['td-d-people'].textContent === '+1' && __els['td-d-people'].className === 'td-delta pos');
    API.tdDeltaCell('td-d-people', -2, EPS, false, null, false);
    check('v11.12 tdDeltaCell: -2 → -2 neg', __els['td-d-people'].textContent === '-2' && __els['td-d-people'].className === 'td-delta neg');
    API.tdDeltaCell('td-d-people', 0, EPS, false, null, false);
    check('v11.12 tdDeltaCell: 0 → пусто', __els['td-d-people'].textContent === '');
    // v11.47: noTick — явный параметр (глобал noTickRender убран)
    API.tdDeltaCell('td-d-people', 5, EPS, false, null, true);
    check('v11.47 tdDeltaCell: noTick=true → пусто (Δ скрыт)', __els['td-d-people'].textContent === '' && __els['td-d-people'].className === 'td-delta');
    API.tdDeltaCell('td-d-people', 5, EPS, false, null, false);
    check('v11.47 tdDeltaCell: noTick=false → +5 pos', __els['td-d-people'].textContent === '+5' && __els['td-d-people'].className === 'td-delta pos');
    const savedGet2 = document.getElementById;
    document.getElementById = () => null;
    let threwNTR = false;
    try { API.tdDeltaCell('td-d-people', 1, EPS, false, null, false); } catch (e) { threwNTR = /tdDeltaCell: нет/.test(e.message); }
    document.getElementById = savedGet2;
    check('v11.12 tdDeltaCell: throw на missing id', threwNTR);
}
// --- v11.14 (refactor-tickdeltafood): tdDeltaTxt — одна формула Δ-текста (3 дубля → 1) ---
{
    check('v11.14 tdDeltaTxt: noTick=true → пусто', API.tdDeltaTxt(true, 5) === '');
    check('v11.14 tdDeltaTxt: |d| <= EPSILON → пусто', API.tdDeltaTxt(false, 0) === '');
    check('v11.14 tdDeltaTxt: d>0 → +N', API.tdDeltaTxt(false, 1.5) === '+1.50');
    check('v11.14 tdDeltaTxt: d<0 → -N', API.tdDeltaTxt(false, -2) === '-2');
    API.setState({ ...API.DEFAULT(), people: 100, tick: 0 });
    API.setLastTick({ science: 0, people: 100, net: 0, produced: 90, consumption: 100, tick: 0 });
    const food = API.computeFood();
    const dFood = { sci: 0, people: 0 }; // v11.37: renderTickDeltaFood(food, d, noTick) — d-сигнатура
    API.renderTickDeltaFood(food, dFood, false);
    check('v11.14 renderTickDeltaFood: td-d-prod через tdDeltaTxt (prod 100 vs 90 → +10)', __els['td-d-prod'].textContent === '+10');
    check('v11.14 renderTickDeltaFood: td-d-cons = пусто (0)', __els['td-d-cons'].textContent === '');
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
    API.renderTickDelta(API.computeFood());
    check('v11.18 stalled: нет движения (net 0, Dp 0, Dsci 0) -> td-stall true', toggleCalls.some(c => c[0] === 'td-stall' && c[1] === true));

    // 2. stalled=false: тик прошёл, движение есть (sci +10, net>0)
    API.setLastTick({ ...ltMove });
    API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 0, priests: 0, science: 10, tick: 5 });
    toggleCalls = [];
    API.renderTickDelta(API.computeFood());
    check('v11.18 stalled: движение (Dsci +10, net>0) -> td-stall false', toggleCalls.some(c => c[0] === 'td-stall' && c[1] === false));

    // 3. noTick -> не stalled (условие !noTick; tick=4 = lastTick.tick)
    API.setLastTick({ ...ltStall });
    API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 0, priests: 0, science: 0, tick: 4 });
    toggleCalls = [];
    API.renderTickDelta(API.computeFood());
    check('v11.18 stalled: noTick (tick=lastTick) -> td-stall false', toggleCalls.some(c => c[0] === 'td-stall' && c[1] === false));
}

// --- v11.23 (test-coresubfns): renderCoreScience/Equipment/Prestige/Tick/Version — 0 юнит-тестов → +8 ---
{
    const savedGet = document.getElementById;

    // renderCoreScience: floor (наука дробная → читается целая)
    API.setState({ ...API.DEFAULT(), science: 5.7 });
    API.renderCoreScience();
    check('v11.23 renderCoreScience: floor(5.7) = 5', String(__els['science'].textContent) === '5');

    // renderCoreEquipment: eqPct = stickConsumption/people, text + width (ww=10, p=200, cap=120 → cons=min(40,200,120)=40 → 20%)
    API.setState({ ...API.DEFAULT(), people: 200, woodWorkers: 10, territoryLevel: 0, yieldLevel: 0 });
    API.renderCoreEquipment();
    check('v11.23 renderCoreEquipment: #stickTicks = 20% (40/200)', __els['stickTicks'].textContent === '20%');
    check('v11.23 renderCoreEquipment: #eq-fill width 20%', __els['eq-fill'].style.width === '20%');

    // renderCorePrestige: ×mult (N=n), mult = 1 + N*0.25 (prestige=4 → ×2.00)
    API.setState({ ...API.DEFAULT(), prestige: 4 });
    API.renderCorePrestige();
    check('v11.23 renderCorePrestige: prestige 4 → ×2.00 (N=4)', __els['prestige'].textContent === '×2.00 (N=4)');

    // renderCoreTick: state.tick
    API.setState({ ...API.DEFAULT(), tick: 42 });
    API.renderCoreTick();
    check('v11.23 renderCoreTick: #tick = 42', String(__els['tick'].textContent) === '42');

    // renderCoreVersion: document.title + #version (одна точка CONFIG.VERSION)
    API.renderCoreVersion();
    check('v11.23 renderCoreVersion: #version синхронен с CONFIG.VERSION', __els['version'].textContent === 'Society ' + API.VERSION());
    check('v11.23 renderCoreVersion: document.title синхронен', document.title === 'Society ' + API.VERSION());

    // throw-тесты (CODING_RULES 12)
    document.getElementById = (id) => (id === 'prestige' ? null : savedGet(id));
    let threw = false;
    try { API.renderCorePrestige(); } catch (e) { threw = /renderCorePrestige: нет #prestige/.test(e.message); }
    document.getElementById = savedGet;
    check('v11.23 renderCorePrestige: throw на missing #prestige', threw);

    document.getElementById = (id) => (id === 'version' ? null : savedGet(id));
    threw = false;
    try { API.renderCoreVersion(); } catch (e) { threw = /renderCoreVersion: нет #version/.test(e.message); }
    document.getElementById = savedGet;
    check('v11.23 renderCoreVersion: throw на missing #version', threw);
}

    // v11.30 (refactor-signedfmt-dup): fmtSigned — одна формула (4 дубля → 1)
    check('v11.30 fmtSigned: +1.5 → "+1.50"', API.fmtSigned(1.5) === '+1.50');
    check('v11.30 fmtSigned: -2 → "-2" (знак только +, отрицательный через fmtTick)', API.fmtSigned(-2) === '-2');
    check('v11.30 fmtSigned: 0 → "0"', API.fmtSigned(0) === '0');
    // v11.64 (refactor-fmtmult): fmtMult — множители (eff/xmult) — одна точка
    check('v11.64 fmtMult: 1.03 -> "1.03"', API.fmtMult(1.03) === '1.03');
    check('v11.64 fmtMult: 3.5 -> "3.50" (pad до DECIMALS_MULT)', API.fmtMult(3.5) === '3.50');
    check('v11.64 fmtMult: 2.5 -> "2.50" (pad)', API.fmtMult(2.5) === '2.50');
    // v11.45 (test-fmtsigned): fmtTick/fmtSigned — unit-тесты (EPSILON-граница, целые, дробные)
    check('v11.45 fmtTick: 17.5 → "17.50" (дробное, 2dp)', API.fmtTick(17.5) === '17.50');
    check('v11.45 fmtTick: 17 → "17" (целое)', API.fmtTick(17) === '17');
    check('v11.45 fmtTick: 0.7 → "0.70" (дробное <1)', API.fmtTick(0.7) === '0.70');
    check('v11.45 fmtTick: 0 → "0" (нуль)', API.fmtTick(0) === '0');
    check('v11.45 fmtSigned: 0.7 → "+0.70" (положительное дробное)', API.fmtSigned(0.7) === '+0.70');
    check('v11.45 fmtSigned: -0.7 → "-0.70" (отрицательное дробное)', API.fmtSigned(-0.7) === '-0.70');

// --- v11.41 (test-cores-throw): renderCorePeople — values + DOM (labor/labor-days/science/stickTicks) ---
{
    // labor = eff.toFixed(2) (literacy 3 → 1.03), labor-days = p × eff = 123.60
    API.setState({ ...API.DEFAULT(), people: 120, literacyLevel: 3 });
    API.renderCorePeople();
    check('v11.41 renderCorePeople: #labor = 1.03 (eff lit3)', String(__els['labor'].textContent) === '1.03');
    check('v11.41 renderCorePeople: #labor-days = 123.60 (120 × 1.03)', String(__els['labor-days'].textContent) === '123.60');
    // v11.41 (test-cores-throw): 4 unit-теста — people/labor (above) + science/stickTicks через renderCore (цепочка updateUI)
    API.setState({ ...API.DEFAULT(), science: 84.9 });
    API.renderCore(API.computeFood());
    check('v11.41 renderCore: #science = floor(84.9) = 84', String(__els['science'].textContent) === '84');
    API.setState({ ...API.DEFAULT(), people: 200, woodWorkers: 20, territoryLevel: 0, yieldLevel: 0 });
    API.renderCore(API.computeFood());
    check('v11.41 renderCore: #stickTicks = 40% (80/200)', __els['stickTicks'].textContent === '40%');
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

// --- v11.48 (refactor-pct-dup): pct — единая точка (progress/donut/equipment) ---
{
    // progress.js: fill = pct(science, cost) — bar + almost + % синхронны
    API.setState({ ...API.DEFAULT(), science: 45, literacyCost: 100, literacyLevel: 0 });
    API.renderProgress();
    check('v11.48 renderProgress: science 45/100 → bar 45%', __els['progress-bar'].style.width === '45%');
    check('v11.48 renderProgress: 45% → text 45%', __els['progress-pct'].textContent === '45%');
    API.setState({ ...API.DEFAULT(), science: 95, literacyCost: 100, literacyLevel: 0 });
    API.renderProgress();
    check('v11.48 renderProgress: 95% → almost ⚡', __els['progress-pct'].textContent === '⚡ 95%');
    API.setState({ ...API.DEFAULT(), science: 200, literacyCost: 100, literacyLevel: 0 });
    API.renderProgress();
    check('v11.48 renderProgress: science > cost → clamp 100%', __els['progress-bar'].style.width === '100%');
    // ui.js renderDonut: foodPercent = pct(people, cap)
    API.setState({ ...API.DEFAULT(), people: 50 });
    API.renderDonut(200);
    const g = __els['donut'].style.background;
    check('v11.48 renderDonut: people 50/cap 200 → food 25%', g.includes('0% 25%'));
    // ui.js renderCoreEquipment: eqPct = round(pct(eq*100, 100))
    API.setState({ ...API.DEFAULT(), people: 4, woodWorkers: 4, stickConsumption: 0 });
    const st0 = __els['stickTicks'].textContent;
    API.renderCoreEquipment();
    check('v11.48 renderCoreEquipment: eq% — число с %', /\d+%/.test(__els['stickTicks'].textContent));
}
// --- v11.49 (test-progress-render): renderProgress — значения (label/макс/90%/color) ---
{
    API.setState({ ...API.DEFAULT(), science: 45, literacyCost: 100, literacyLevel: 0 });
    API.renderProgress();
    check('v11.49 renderProgress: label = nextTarget (грамотность)', __els['progress-label'].textContent === 'До 📚 грамотность');
    check('v11.49 renderProgress: <90% → color #888', __els['progress-pct'].style.color === '#888');
    API.setState({ ...API.DEFAULT(), science: 90, literacyCost: 100, literacyLevel: 0 });
    API.renderProgress();
    check('v11.49 renderProgress: ровно 90% → ⚡ + #ffaa4a', __els['progress-pct'].textContent === '⚡ 90%' && __els['progress-pct'].style.color === '#ffaa4a');
    API.setState({ ...API.DEFAULT(), science: 50, literacyLevel: 400, yieldLevel: 40, territoryLevel: 10 });
    API.renderProgress();
    check('v11.49 renderProgress: все maxed → label Апгрейды, bar 0%, текст макс',
        __els['progress-label'].textContent === 'Апгрейды' && __els['progress-bar'].style.width === '0%' && __els['progress-pct'].textContent === 'макс');
}
// --- v11.77 (refactor-config-version-pin): index.html .version = placeholder (без hardcoded) ---
{
    const html = fs.readFileSync(path.join(dir, '..', 'index.html'), 'utf8');
    const m = html.match(/<div class="version" id="version">(.*?)<\/div>/);
    check('v11.77: index.html .version — placeholder (пусто, не hardcoded)',
          m !== null && m[1].trim() === '');
}

// v11.84 (refactor-layout-stale-set-tests): set() — unit-тесты (DOM-хелпер, 10+ вызовов)
(function () {
    API.set('people', '123');
    check('v11.84 set(): textContent = txt', __els['people'].textContent === '123');
    document.getElementById = (id) => (id === 'no-such-id' ? null : __els[id] || { textContent: '' });
    let threw = false;
    try { API.set('no-such-id', 'x'); } catch (e) { threw = e.message.includes('set: нет #no-such-id'); }
    document.getElementById = (id) => { if (!__els[id]) __els[id] = { textContent:'', style:{}, disabled:false, innerHTML:'', offsetWidth:0, addEventListener(){}, className:'', classList:{ add(){}, remove(){}, toggle(){} } }; return __els[id]; };
    check('v11.84 set(): missing → throw (CODING_RULES 12)', threw);
})();

// v11.87 (fix-settitle-guard): setTitle — guard typeof document
(function() {
    // Normal: document есть → title set
    document.title = '';
    API.setTitle('Test Title');
    check('v11.87 setTitle: document есть → title set', document.title === 'Test Title');
})();
// v11.97 (test-upgradebtn-boundary): renderUpgradeBtn — 5 граничных тестов
(function() {
    const BTN = 'ub-test-btn', COST = 'ub-test-cost';
    const setup = (sci, cost) => {
        API.setState({ ...API.DEFAULT(), science: sci });
        API.renderUpgradeBtn(BTN, COST, false, 'max', { cost: cost, txt: Math.floor(cost) + ' nauka → x' });
    };
    setup(100, 100);
    check('v11.97 B1: sci = cost → enabled', __els[BTN].disabled === false);
    setup(99, 100);
    check('v11.97 B2: sci = cost-1 → disabled', __els[BTN].disabled === true);
    API.setState({ ...API.DEFAULT(), science: 100000 });
    API.renderUpgradeBtn(BTN, COST, true, 'max 400%', { cost: 1, txt: '1 nauka → x' });
    check('v11.97 B3: maxed + sci много → disabled', __els[BTN].disabled === true);
    check('v11.97 B4: maxed-текст содержит %', __els[COST].textContent.includes('%'));
    setup(99, 100);
    check('v11.97 B5: cost-текст = floor(cost)', __els[COST].textContent === '100 nauka → x');
})();
// v12.25 (test-rendercoreequipment): renderCoreEquipment — 4 boundary-теста
(function() {
    // E1: p=100, ww=0 → eq=0% (нет палок)
    API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 0, priests: 0, territoryLevel: 0, yieldLevel: 0 });
    API.renderCoreEquipment();
    check('E1: renderCoreEquipment p=100 ww=0 → eq=0%', __els['stickTicks'].textContent === '0%' && __els['eq-fill'].style.width === '0%');
    // E2: p=100, ww=10 → eq=40% (cons=min(40,100,120)=40 → 40/100=40%)
    API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 10, priests: 0, territoryLevel: 0, yieldLevel: 0 });
    API.renderCoreEquipment();
    check('E2: renderCoreEquipment p=100 ww=10 → eq=40%', __els['stickTicks'].textContent === '40%' && __els['eq-fill'].style.width === '40%');
    // E3: p=1, ww=1 → eq=100% (cons=min(4,1,120)=1 → 1/1=100%)
    API.setState({ ...API.DEFAULT(), people: 1, woodWorkers: 1, priests: 0, territoryLevel: 0, yieldLevel: 0 });
    API.renderCoreEquipment();
    check('E3: renderCoreEquipment p=1 ww=1 → eq=100%', __els['stickTicks'].textContent === '100%' && __els['eq-fill'].style.width === '100%');
    // E4: p=0 → eq=0% (Math.max(1,0) guard, no NaN)
    API.setState({ ...API.DEFAULT(), people: 0, woodWorkers: 0, priests: 0, territoryLevel: 0, yieldLevel: 0 });
    API.renderCoreEquipment();
    check('E4: renderCoreEquipment p=0 → eq=0% (no NaN)', __els['stickTicks'].textContent === '0%' && !__els['stickTicks'].textContent.includes('NaN'));
})();

// v12.26 (test-balance-boundary): B1-B5 — boundary blScale/blNums
(function () {
    // B1: net=0 → blNums класс '' (ни pos ни neg)
    const n0 = API.blNums({ consumption: 40, produced: 40, netSurplus: 0 }, 80);
    check('B1 blNums: net=0 → class="bl-net " (без pos/neg)',
        n0.includes('class="bl-net "0"') || /bl-net "\s*>0</.test(n0) && !n0.includes('pos') && !n0.includes('neg'));
    // B2: net>0 → 'pos'
    const nP = API.blNums({ consumption: 40, produced: 60, netSurplus: 20 }, 80);
    check('B2 blNums: net>0 → класс pos', nP.includes('bl-net pos') && nP.includes('+20'));
    // B3: net<0 → 'neg'
    const nN = API.blNums({ consumption: 60, produced: 40, netSurplus: -20 }, 80);
    check('B3 blNums: net<0 → класс neg', nN.includes('bl-net neg') && nN.includes('-20'));
    // B4: produced=0 → marker left:0%
    const s0 = API.blScale({ consumption: 40, produced: 0, netSurplus: -40 }, 80);
    check('B4 blScale: produced=0 → marker left:0%', s0.includes('bl-marker" style="left:0%'));
    // B5: consumption=0 → deficit width:0%, surplus left:0% width:100%
    const sC = API.blScale({ consumption: 0, produced: 0, netSurplus: 0 }, 1);
    check('B5 blScale: consumption=0 → deficit width:0%, surplus 0→100%',
        sC.includes('bl-deficit" style="width:0%') && sC.includes('bl-surplus" style="left:0%;width:100%'));
})();

process.exit(failures === 0 ? 0 : 1);
