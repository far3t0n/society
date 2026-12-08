// v12.396 (test-rendercoresources-boundary): renderCoreResources() оркестратор (js/core.js:39)
// Gap: subfunctions покрыты individually (rendercorescience S1-S14, equipment E1-E10, rendercoremeta M1-M5),
// но 0 прямых тестов контракта оркестратора — что renderCoreResources вызывает все 3 подфункции
// и пробрасывает noTick в renderCoreMeta (v12.150). O1-O12.
const { makeAPI } = require('./test_env.js');

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

function mkApi() {
    return makeAPI(null, '{ state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, renderCoreResources, renderCorePeople, renderCoreScience, renderCoreEquipment, renderCoreMeta, renderCoreTick, renderCoreVersion, CONFIG: () => CONFIG }');
}
// state: people=100, sci=5.5, tick=9, terr=0/yld=0 → cap=120, ww=10 → cons=40 → eq=40%
function st(API, people, ww) {
    API.setState({ ...API.DEFAULT(), people, woodWorkers: ww, science: 5.5, tick: 9, territoryLevel: 0, yieldLevel: 0 });
}

// ─── O1-O4: делегирование (все 3 подфункции → DOM обновлён) ────────────────
{
    const API = mkApi();
    st(API, 100, 10);
    API.renderCoreResources({ produced: 0, consumption: 0, netSurplus: 0 }, false);
    const els = API.__els;
    // O1: renderCoreScience → #science
    check('O1: renderCoreResources → #science = "5.50" (fmtTick, через renderCoreScience)', String(els['science'].textContent) === '5.50');
    // O2: renderCoreEquipment → #stickTicks + #eq-fill
    check('O2: renderCoreResources → #stickTicks = "40%" (через renderCoreEquipment)', String(els['stickTicks'].textContent) === '40%');
    check('O2b: renderCoreResources → #eq-fill width = "40%"', els['eq-fill'].style.width === '40%');
    // O3: renderCoreMeta → #tick + #version (через renderCoreTick + renderCoreVersion)
    check('O3: renderCoreResources → #tick = "9" (через renderCoreMeta→renderCoreTick)', String(els['tick'].textContent) === '9');
    check('O3b: renderCoreResources → #version = "Society <VERSION>"', String(els['version'].textContent) === 'Society ' + API.CONFIG().VERSION);
    // O4: renderCoreResources НЕ трогает renderCorePeople (разделение оркестраторов).
    // #people узел не существует в __els (lazy AUTO_IDS) — renderCorePeople не вызывался.
    check('O4: renderCoreResources → #people НЕ создан (renderCorePeople отдельный)', API.__els['people'] === undefined);
}

// ─── O5: food-аргумент игнорируется (dead-параметр, контракт v7.5) ──────────
{
    const API = mkApi();
    st(API, 100, 10);
    API.renderCoreResources({ produced: 999, consumption: 1, netSurplus: 998 }, false);
    check('O5: food-аргумент игнорируется — #science = "5.50" (не зависит от food)', String(API.__els['science'].textContent) === '5.50');
}

// ─── O6-O7: noTick пробрасывается в renderCoreMeta (v12.150) ───────────────
{
    const API = mkApi();
    st(API, 100, 10);
    API.renderCoreResources({ produced: 0, consumption: 0, netSurplus: 0 }, true);
    // noTick=true → renderCoreTick(true) → tdDeltaCell('tick', 1, ..., noTick=true):
    // класс = 'st-delta' (без бейджа), номер тика виден (контракт v12.150 T2)
    const tickEl = API.__els['tick'];
    check('O6: noTick=true → #tick className = "st-delta" (без pos/zero, v12.150)', tickEl.className === 'st-delta');
    check('O6b: noTick=true → #tick = "9" (номер тика виден)', String(tickEl.textContent) === '9');
}
{
    const API = mkApi();
    st(API, 100, 10);
    API.renderCoreResources({ produced: 0, consumption: 0, netSurplus: 0 }, false);
    // noTick=false → renderCoreTick(false) → tdDeltaCell(..., noTick=false): pos-бейдж (контракт T1)
    const tickEl = API.__els['tick'];
    check('O7: noTick=false → #tick = "9" + className "st-delta pos"', String(tickEl.textContent) === '9' && tickEl.className === 'st-delta pos');
}

// ─── O8: idempotent ×2 ─────────────────────────────────────────────────────
{
    const API = mkApi();
    st(API, 100, 10);
    API.renderCoreResources({ produced: 0, consumption: 0, netSurplus: 0 }, false);
    const snap = { sci: String(API.__els['science'].textContent), eq: String(API.__els['stickTicks'].textContent), tick: String(API.__els['tick'].textContent), ver: String(API.__els['version'].textContent) };
    API.renderCoreResources({ produced: 0, consumption: 0, netSurplus: 0 }, false);
    const snap2 = { sci: String(API.__els['science'].textContent), eq: String(API.__els['stickTicks'].textContent), tick: String(API.__els['tick'].textContent), ver: String(API.__els['version'].textContent) };
    check('O8: idempotent ×2 — все 4 узла идентичны', JSON.stringify(snap) === JSON.stringify(snap2));
}

// ─── O9-O10: purity (state не мутирован) ───────────────────────────────────
{
    const API = mkApi();
    st(API, 100, 10);
    const before = JSON.stringify({ people: API.state().people, science: API.state().science, tick: API.state().tick, ww: API.state().woodWorkers });
    API.renderCoreResources({ produced: 0, consumption: 0, netSurplus: 0 }, false);
    const after = JSON.stringify({ people: API.state().people, science: API.state().science, tick: API.state().tick, ww: API.state().woodWorkers });
    check('O9: purity — state не мутирован', before === after);
    const foodArg = { produced: 42, consumption: 17, netSurplus: 25 };
    const foodSnap = JSON.stringify(foodArg);
    API.renderCoreResources(foodArg, false);
    check('O10: purity — food-аргумент не мутирован', JSON.stringify(foodArg) === foodSnap);
}

// ─── O11-O12: throw-paths (guard'ы подфункций пробрасываются) ──────────────
{
    const API = mkApi();
    st(API, 100, 10);
    API.noAuto(true);
    // O11: missing #science → renderCoreScience throw → renderCoreResources throw
    let threw = false, msg = '';
    try { API.renderCoreResources({ produced: 0, consumption: 0, netSurplus: 0 }, false); } catch (e) { threw = true; msg = e.message; }
    check('O11: missing #science → throw "renderCoreScience: нет #science"', threw && /renderCoreScience: нет #science/.test(msg));
}
{
    const API = mkApi();
    st(API, 100, 10);
    API.noAuto(true);
    API.el('science'); // science есть, stickTicks нет
    let threw = false, msg = '';
    try { API.renderCoreResources({ produced: 0, consumption: 0, netSurplus: 0 }, false); } catch (e) { threw = true; msg = e.message; }
    check('O12: missing #stickTicks → throw "renderCoreEquipment: нет #stickTicks"', threw && /renderCoreEquipment: нет #stickTicks/.test(msg));
}

console.log('rendercoresources_boundary.js: ' + (failures === 0 ? 'ALL PASS' : failures + ' FAIL'));
process.exit(failures ? 1 : 0);