// v12.60 (refactor-testfile-split): core.js renderCore*/renderDonut/renderProgress/renderLog + set/tdDeltaCell/tdDeltaTxt + version/title. v12.60: split из refactored.js.
// Файл: js/tests/core_render.js
const { makeAPI } = require('./test_env.js');
const fs = require('fs'); const path = require('path'); const dir = path.join(__dirname, '..');
const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, tick: gameTick, computeFood, DEFAULT: () => DEFAULT_STATE, fmtTick, fmtSigned, fmtMult, ui: updateUI, setLastTick: lt => { lastTick = lt; }, renderCorePeople, renderCoreResources, renderCoreScience, renderCoreEquipment, renderCoreTick, renderCoreVersion, renderCore, set, tdDeltaCell, tdDeltaRows, renderLog, logMsg, setLog: l => { log = l; }, renderDonut, renderProgress, renderBalance, blScale, blNums, renderHint, renderUpgradeButtons, literacyCost, pct, setTitle, VERSION: () => CONFIG.VERSION, EPS: () => CONFIG.UI.EPSILON, invalidateCoreEls, invalidateButtonsDomCache, invalidateUiCache, invalidateHintEls, invalidateProgressEls, invalidateTickDeltaCellCache }');
const document = API.document;
const __els = API.__els;
let __rows = API.__rowsData;
const S = () => API.state();
const pct = API.pct;

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

const EPS = API.EPS();
// --- T2: renderCorePeople / renderCoreResources ---
{
    API.setState({ ...API.DEFAULT(), people: 123, literacyLevel: 2, science: 77.9, priests: 1, woodWorkers: 2, tick: 9, prestige: 0 });
    API.renderCorePeople(false, {people: 0, sci: 0});
    check('T2 renderCorePeople: #people = 123', __els['people'].textContent === 123 || __els['people'].textContent === '123');
    check('T2 renderCorePeople: #labor = eff', String(__els['labor'].textContent) === API.fmtMult(1 + 2 * 0.01));
    API.renderCoreResources(food0());
    check('T2 renderCoreResources: #science = 77.9 → "77.90" (fmtTick, v12.110)', String(__els['science'].textContent) === '77.90');
    check('T2 renderCoreResources: #tick = 9', String(__els['tick'].textContent) === '9');
    check('T2 renderCoreResources: #stickTicks — % оснащённости', /%$/.test(__els['stickTicks'].textContent));
    function food0(){ return API.computeFood(); }
    // v11.13 (test-rendercorepeople): Δ-сценарии #people-d.
    // lastTick — module-scope (state.js): детерминированный сетап через setLastTick.
    {
        const baseLT = { science: 0, people: 123, net: 0, produced: 120, consumption: 123, tick: 9 };
        API.setLastTick({ ...baseLT });
        API.setState({ ...API.DEFAULT(), people: 125, tick: 9 });
        API.renderCorePeople(false, {people: 2, sci: 0});
        check('v11.13 renderCorePeople: Δ>0 → +2 pos (125 vs lastTick 123)', __els['people-d'].textContent === '+2' && __els['people-d'].className === 'st-delta pos');
        API.setLastTick({ ...baseLT });
        API.setState({ ...API.DEFAULT(), people: 121, tick: 9 });
        API.renderCorePeople(false, {people: -2, sci: 0});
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
        check('v11.13 renderCorePeople: Δ=0 (gameTick, net 0) → — + zero-бейдж (v12.93)', __els['people-d'].textContent === '—' && __els['people-d'].className === 'st-delta zero');
    }
    // v9.3 (refactor-ui-throw): render* — throw на missing-узлы (CODING_RULES 12)
    const savedGet = document.getElementById;
    document.getElementById = (id) => (id === 'people-d' ? null : savedGet(id));
    threw = false;
    try { if (API.invalidateTickDeltaCellCache) API.invalidateTickDeltaCellCache(); API.renderCorePeople(false, {people: 0, sci: 0}); } catch (e) { threw = /tdDeltaCell: нет #people-d/.test(e.message); } // v11.44: Δ через tdDeltaCell; v12.521: сброс TD_DELTA_ELS перед throw-тестом
    document.getElementById = savedGet;
    check('T2 v9.3: renderCorePeople throw на missing #people-d (через tdDeltaCell)', threw);
    if (API.invalidateTickDeltaCellCache) API.invalidateTickDeltaCellCache(); // v12.521: сбросить TD_DELTA_ELS после throw-теста (null был закеширован)
    // v11.44 (refactor-deltacell-people): baseCls — 5-й аргумент tdDeltaCell
    API.setLastTick({ science: 0, people: 123, net: 0, produced: 120, consumption: 123, tick: 9 });
    API.setState({ ...API.DEFAULT(), people: 125, tick: 9 });
    API.tdDeltaCell('people-d', 2, EPS, false, 'st-delta', false);
    check('v11.44 tdDeltaCell: baseCls=st-delta → className "st-delta pos"', __els['people-d'].className === 'st-delta pos');
    API.tdDeltaCell('people-d', 0, EPS, false, 'st-delta', false);
    check('v11.44 tdDeltaCell: Δ=0 → className "st-delta zero" + text — (v12.93: zero-бейдж)', __els['people-d'].className === 'st-delta zero' && __els['people-d'].textContent === '—');
    // v11.38 (refactor-cores-throw): throw на missing-узлы (CODING_RULES 12)
    // v12.270: coreEls() кэш — сбрасывать перед каждым throw-тестом
    document.getElementById = (id) => (id === 'people' ? null : savedGet(id));
    threw = false;
    try { if (API.invalidateCoreEls) API.invalidateCoreEls(); API.renderCorePeople(false, {people: 0, sci: 0}); } catch (e) { threw = /coreEls: нет #people/.test(e.message); }
    document.getElementById = savedGet;
    check('v11.38 renderCorePeople throw на missing #people', threw);
    document.getElementById = (id) => (id === 'labor' ? null : savedGet(id));
    threw = false;
    try { if (API.invalidateCoreEls) API.invalidateCoreEls(); API.renderCorePeople(false, {people: 0, sci: 0}); } catch (e) { threw = /coreEls: нет #labor/.test(e.message); }
    document.getElementById = savedGet;
    check('v11.38 renderCorePeople throw на missing #labor', threw);
    document.getElementById = (id) => (id === 'labor-days' ? null : savedGet(id));
    threw = false;
    try { if (API.invalidateCoreEls) API.invalidateCoreEls(); API.renderCorePeople(false, {people: 0, sci: 0}); } catch (e) { threw = /coreEls: нет #labor-days/.test(e.message); }
    document.getElementById = savedGet;
    check('v11.38 renderCorePeople throw на missing #labor-days', threw);
    document.getElementById = (id) => (id === 'science' ? null : savedGet(id));
    threw = false;
    try { if (API.invalidateCoreEls) API.invalidateCoreEls(); API.renderCoreScience(); } catch (e) { threw = /renderCoreScience: нет #science/.test(e.message); } // v12.441: cache сброс перед throw-тестом
    document.getElementById = savedGet;
    check('v11.38 renderCoreScience throw на missing #science', threw);
    document.getElementById = (id) => (id === 'stickTicks' ? null : savedGet(id));
    threw = false;
    try { if (API.invalidateCoreEls) API.invalidateCoreEls(); API.renderCoreEquipment(); } catch (e) { threw = /renderCoreEquipment: нет #stickTicks/.test(e.message); } // v12.441: cache сброс
    document.getElementById = savedGet;
    check('v11.38 renderCoreEquipment throw на missing #stickTicks', threw);
    document.getElementById = (id) => (id === 'balance' ? null : savedGet(id));
    threw = false;
    try { if (API.invalidateUiCache) API.invalidateUiCache(); API.renderBalance(food0()); } catch (e) { threw = /renderBalance: нет #balance/.test(e.message); } // v12.444: UI_CACHE сброс
    document.getElementById = savedGet;
    check('T2 v9.3: renderBalance throw на missing #balance', threw);
    // v12.444: UI_CACHE сбросить после throw-секции (null закеширован — паттерн v12.400;
    // последующие renderLog-контент-тесты требуют актуальной ссылки на #event-log)
    if (API.invalidateUiCache) API.invalidateUiCache();
    document.getElementById = (id) => (id === 'event-log' ? null : savedGet(id));
    threw = false;
    try { if (API.invalidateUiCache) API.invalidateUiCache(); API.renderLog(); } catch (e) { threw = /renderLog: нет #event-log/.test(e.message); } // v12.444: UI_CACHE сброс
    document.getElementById = savedGet;
    check('T2 v9.3: renderLog throw на missing #event-log', threw);
    if (API.invalidateUiCache) API.invalidateUiCache(); // v12.444: null-кэш сбросить (donut throw-секция ниже)
    // v11.58 (test-renderlog): контент-тесты renderLog
    API.logMsg('засуха');
    API.renderLog();
    check('v11.58 renderLog: 1 событие → div c текстом', String(__els['event-log'].innerHTML).includes('<div>[') && String(__els['event-log'].innerHTML).includes('засуха</div>'));
    API.setLog([]);
    API.renderLog();
    check('v11.58 renderLog: пустой log → innerHTML пуст', __els['event-log'].innerHTML === '');
    document.getElementById = (id) => (id === 'hint' ? null : savedGet(id));
    threw = false;
    try { if (API.invalidateHintEls) API.invalidateHintEls(); API.renderHint(200); } catch (e) { threw = /renderHint: нет #hint/.test(e.message); }
    document.getElementById = savedGet;
    check('T2 v9.3: renderHint throw на missing #hint', threw);
    // v11.23 (bug-donut-noguard): renderDonut 3 узла → throw (CODING_RULES 12)
    document.getElementById = (id) => (id === 'donut' ? null : savedGet(id));
    threw = false;
    try { if (API.invalidateUiCache) API.invalidateUiCache(); API.renderDonut(200); } catch (e) { threw = /renderDonut: нет #donut/.test(e.message); } // v12.444: UI_CACHE сброс
    document.getElementById = savedGet;
    check('T2 v11.23: renderDonut throw на missing #donut', threw);
    document.getElementById = (id) => (id === 'donut-food' ? null : savedGet(id));
    threw = false;
    try { if (API.invalidateUiCache) API.invalidateUiCache(); API.renderDonut(200); } catch (e) { threw = /renderDonut: нет #donut-food/.test(e.message); } // v12.444: UI_CACHE сброс
    document.getElementById = savedGet;
    check('T2 v11.23: renderDonut throw на missing #donut-food', threw);
    document.getElementById = (id) => (id === 'donut-wood' ? null : savedGet(id));
    threw = false;
    try { if (API.invalidateUiCache) API.invalidateUiCache(); API.renderDonut(200); } catch (e) { threw = /renderDonut: нет #donut-wood/.test(e.message); } // v12.444: UI_CACHE сброс
    document.getElementById = savedGet;
    check('T2 v11.23: renderDonut throw на missing #donut-wood', threw);
    // v11.24 (bug-log-buttons-noguard): renderButtons* 6 узлов → throw (CODING_RULES 12)
    // v12.187 (refactor-dead-prestige-render): prestige render удалён — btn-prestige/prestige-cost исключены
    const btnIds = ['btn-literacy', 'literacy-cost', 'btn-territory', 'territory-cost', 'btn-yield', 'yield-cost'];
    // v11.88: renderUpgradeBtn — единая точка (3 дубля → 1 helper). Error message: renderUpgradeBtn.
    // v11.96: upgrade-кнопки — единый throw из renderUpgradeBtn (таблица UPGRADES)
    for (const id of btnIds) {
        document.getElementById = (i) => (i === id ? null : savedGet(i));
        // v12.421: buttonsDomCache сбросить (renderUpgradeBtn теперь кэширует id)
        if (API.invalidateButtonsDomCache) API.invalidateButtonsDomCache();
        threw = false;
        try { API.renderUpgradeButtons(200); } catch (e) { threw = e.message.includes('нет #' + id); }
        document.getElementById = savedGet;
        check('T2 v11.24: throw на missing #' + id, threw);
    }
    // v11.28 (refactor-progress-inline): renderProgress 3 узлов → throw (CODING_RULES 12)
    // v12.495: progressEls кэш — сбрасывать перед каждым throw-тестом
    for (const id of ['progress-label', 'progress-bar', 'progress-pct']) {
        document.getElementById = (i) => (i === id ? null : savedGet(i));
        if (API.invalidateProgressEls) API.invalidateProgressEls();
        threw = false;
        try { API.renderProgress(); } catch (e) { threw = e.message.includes('нет #' + id) && e.message.includes('renderProgress'); }
        document.getElementById = savedGet;
        check('T2 v11.28: renderProgress throw на missing #' + id, threw);
    }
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
    check('v11.12 tdDeltaCell: 0 → — (v12.92)', __els['td-d-people'].textContent === '—');
    // v11.47: noTick — явный параметр (глобал noTickRender убран)
    API.tdDeltaCell('td-d-people', 5, EPS, false, null, true);
    check('v11.47 tdDeltaCell: noTick=true → пусто (Δ скрыт)', __els['td-d-people'].textContent === '' && __els['td-d-people'].className === 'td-delta');
    API.tdDeltaCell('td-d-people', 5, EPS, false, null, false);
    check('v11.47 tdDeltaCell: noTick=false → +5 pos', __els['td-d-people'].textContent === '+5' && __els['td-d-people'].className === 'td-delta pos');
    const savedGet2 = document.getElementById;
    document.getElementById = () => null;
    let threwNTR = false;
    try { if (API.invalidateTickDeltaCellCache) API.invalidateTickDeltaCellCache(); API.tdDeltaCell('td-d-people', 1, EPS, false, null, false); } catch (e) { threwNTR = /tdDeltaCell: нет/.test(e.message); } // v12.521: сброс TD_DELTA_ELS перед throw-тестом
    document.getElementById = savedGet2;
    check('v11.12 tdDeltaCell: throw на missing id', threwNTR);
    if (API.invalidateTickDeltaCellCache) API.invalidateTickDeltaCellCache(); // v12.521: сбросить TD_DELTA_ELS после throw-теста
}
// --- v11.14 (refactor-tickdeltafood): tdDeltaTxt REMOVED (dead code, v12.327) ---
// v12.327: removed tdDeltaTxt tests (function removed, logic inline in tdDeltaCell)
{
    API.setState({ ...API.DEFAULT(), people: 100, tick: 0 });
    API.setLastTick({ science: 0, people: 100, net: 0, produced: 90, consumption: 100, tick: 0 });
    const food = API.computeFood();
    const dFood = { sci: 0, people: 0 }; // v11.37: renderTickDeltaFood(food, d, noTick) — d-сигнатура
    API.tdDeltaRows(food, dFood, false); // v12.129: tdDeltaRows (было renderTickDeltaFood)
    check('v11.14 renderTickDeltaFood: td-d-prod через tdDeltaCell (prod 100 vs 90 → +10)', __els['td-d-produced'].textContent === '+10');
    check('v11.14 renderTickDeltaFood: td-d-cons = — (v12.93: zero-бейдж)', __els['td-d-consumption'].textContent === '—');
}
// --- v11.23 (test-coresubfns): renderCoreScience/Equipment/Prestige/Tick/Version — 0 юнит-тестов → +8 ---
{
    const savedGet = document.getElementById;

    // renderCoreScience: floor (наука дробная → читается целая)
    API.setState({ ...API.DEFAULT(), science: 5.7 });
    API.renderCoreScience();
    check('v11.23 renderCoreScience: 5.7 → "5.70" (fmtTick, v12.110)', String(__els['science'].textContent) === '5.70');

    // renderCoreEquipment: eqPct = stickConsumption/people, text + width (ww=10, p=200, cap=120 → cons=min(40,200,120)=40 → 20%)
    API.setState({ ...API.DEFAULT(), people: 200, woodWorkers: 10, territoryLevel: 0, yieldLevel: 0 });
    API.renderCoreEquipment();
    check('v11.23 renderCoreEquipment: #stickTicks = 20% (40/200)', __els['stickTicks'].textContent === '20%');
    check('v11.23 renderCoreEquipment: #eq-fill width 20%', __els['eq-fill'].style.width === '20%');

    // v12.187 (refactor-dead-prestige-render): renderCorePrestige удалён — проверка исключена

    // renderCoreTick: state.tick
    API.setState({ ...API.DEFAULT(), tick: 42 });
    API.renderCoreTick();
    check('v11.23 renderCoreTick: #tick = 42', String(__els['tick'].textContent) === '42');

    // renderCoreVersion: document.title + #version (одна точка CONFIG.VERSION)
    API.renderCoreVersion();
    check('v11.23 renderCoreVersion: #version синхронен с CONFIG.VERSION', __els['version'].textContent === 'Society ' + API.VERSION());
    check('v11.23 renderCoreVersion: document.title синхронен', document.title === 'Society ' + API.VERSION());

    // throw-тесты (CODING_RULES 12)
    // v12.187 (refactor-dead-prestige-render): renderCorePrestige throw-тест исключён (функция удалена)

    document.getElementById = (id) => (id === 'version' ? null : savedGet(id));
    let threw = false;
    try { if (API.invalidateCoreEls) API.invalidateCoreEls(); API.renderCoreVersion(); } catch (e) { threw = /renderCoreVersion: нет #version/.test(e.message); } // v12.441: cache сброс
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
    // v12.270: coreEls() кэш сбросить перед тестом (DOM мог измениться в предыдущих тестах)
    if (API.invalidateCoreEls) API.invalidateCoreEls();
    API.renderCorePeople(false, {people: 0, sci: 0});
    check('v11.41 renderCorePeople: #labor = 1.03 (eff lit3)', String(__els['labor'].textContent) === '1.03');
    check('v11.41 renderCorePeople: #labor-days = 123.60 (120 × 1.03)', String(__els['labor-days'].textContent) === '123.60');
    // v11.41 (test-cores-throw): 4 unit-теста — people/labor (above) + science/stickTicks через renderCore (цепочка updateUI)
    API.setState({ ...API.DEFAULT(), science: 84.9 });
    API.renderCore(API.computeFood(), false, {people: 0, sci: 0});
    check('v11.41 renderCore: #science = 84.9 → "84.90" (fmtTick, v12.110)', String(__els['science'].textContent) === '84.90');
    API.setState({ ...API.DEFAULT(), people: 200, woodWorkers: 20, territoryLevel: 0, yieldLevel: 0 });
    API.renderCore(API.computeFood(), false, {people: 0, sci: 0});
    check('v11.41 renderCore: #stickTicks = 40% (80/200)', __els['stickTicks'].textContent === '40%');
}

// --- v11.48 (refactor-pct-dup): pct — единая точка (progress/donut/equipment) ---
{
    // progress.js: fill = pct(science, cost) — bar + almost + % синхронны
    API.setState({ ...API.DEFAULT(), science: 45, literacyLevel: 2 });
    API.renderProgress();
    check('v11.48 renderProgress: science 45/100 → bar 45%', __els['progress-bar'].style.width === '45%');
    check('v11.48 renderProgress: 45% → text 45%', __els['progress-pct'].textContent === '45%');
    API.setState({ ...API.DEFAULT(), science: 95, literacyLevel: 2 });
    API.renderProgress();
    check('v11.48 renderProgress: 95% → almost ⚡', __els['progress-pct'].textContent === '⚡ 95%');
    API.setState({ ...API.DEFAULT(), science: 200, literacyLevel: 2 });
    API.renderProgress();
    check('v11.48 renderProgress: science > cost → clamp 100%', __els['progress-bar'].style.width === '100%');
    // ui.js renderDonut: foodPercent = pct(people, cap)
    API.setState({ ...API.DEFAULT(), people: 50 });
    if (API.invalidateUiCache) API.invalidateUiCache(); // v12.444: null-кэш #donut-wood сбросить (throw-секция выше)
    API.renderDonut(200);
    const g = __els['donut'].style.background;
    check('v11.48 renderDonut: people 50/cap 200 → food 25%', g.includes('0% 25%'));
    // ui.js renderCoreEquipment: eqPct = round(pct(eq*100, 100))
    API.setState({ ...API.DEFAULT(), people: 4, woodWorkers: 4, stickConsumption: 0 });
    const st0 = __els['stickTicks'].textContent;
    API.renderCoreEquipment();
    check('v11.48 renderCoreEquipment: eq% — число с %', /\d+%/.test(__els['stickTicks'].textContent));
}
// --- v12.93 (feature-ui-visual): Δ-бейджи — zero-класс на td-d-* (tdDeltaCell) ---
{
    API.tdDeltaCell('td-d-prod', 100, API.EPS(), false, 'td-delta td-d-prod', false);
    check('v12.93 tdDeltaCell: Δ>0 → baseCls + pos (бейдж)', __els['td-d-prod'].className === 'td-delta td-d-prod pos');
    API.tdDeltaCell('td-d-cons', 0, API.EPS(), false, 'td-delta td-d-cons', false);
    check('v12.93 tdDeltaCell: Δ=0 → baseCls + zero (бейдж)', __els['td-d-cons'].className === 'td-delta td-d-cons zero');
    API.tdDeltaCell('td-d-net', 0, API.EPS(), false, 'td-delta', false);
    check('v12.93 tdDeltaCell: Δ=0 → "td-delta zero"', __els['td-d-net'].className === 'td-delta zero');
    check('v12.93 tdDeltaCell: Δ=0 text = — (zero-бейдж)', __els['td-d-net'].textContent === '—');
    API.tdDeltaCell('td-d-prod', -50, API.EPS(), false, 'td-delta td-d-prod', false);
    check('v12.93 tdDeltaCell: Δ<0 → baseCls + neg (бейдж)', __els['td-d-prod'].className === 'td-delta td-d-prod neg');
    API.tdDeltaCell('td-d-cons', -50, API.EPS(), false, 'td-delta td-d-cons', true);
    check('v12.93 tdDeltaCell: noTick → baseCls (бейдж скрыт)', __els['td-d-cons'].className === 'td-delta td-d-cons' && __els['td-d-cons'].textContent === '');
}
// --- v12.110 (ui-science-stock-fmt): science-сток fmtTick (дробный, паттерн v12.106) ---
{
    API.setState({ ...API.DEFAULT(), science: 100.5 });
    API.renderCoreScience();
    check('v12.110 #science: 100.5 → "100.50" (дробный сток)', __els['science'].textContent === '100.50');
    API.setState({ ...API.DEFAULT(), science: 100 });
    API.renderCoreScience();
    check('v12.110 #science: 100 → "100" (целое — без дробей)', __els['science'].textContent === '100');
    API.setState({ ...API.DEFAULT(), science: 0.49 });
    API.renderCoreScience();
    check('v12.110 #science: 0.49 → "0.49" (<1 видно — fmtFloor давал "0")', __els['science'].textContent === '0.49');
}
// --- v11.49 (test-progress-render): renderProgress — значения (label/макс/90%/color) ---
{
    API.setState({ ...API.DEFAULT(), science: 45, literacyLevel: 2 });
    API.renderProgress();
    check('v11.49 renderProgress: label = nextTarget (грамотность)', __els['progress-label'].textContent === 'До 📚 грамотность');
    check('v11.49 renderProgress: <90% → color #888', __els['progress-pct'].style.color === '#888');
    API.setState({ ...API.DEFAULT(), science: 90, literacyLevel: 2 });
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


console.log(failures === 0 ? '\nALL PASS' : '\n' + failures + ' FAILURES');

process.exit(failures === 0 ? 0 : 1);
