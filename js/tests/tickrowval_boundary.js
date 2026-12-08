// v12.164 (test-tickrowval-boundary): rowVal/tdDeltaRow — tickdelta.js unit-coverage.
// Gap: rowVal (6 веток по row.id) — 0 dedicated coverage (tickdelta_render.js — только
// transitively через mocked querySelector); tdDeltaRow (v-клетка string/signed/fmtTick,
// sci-rate branch, bar branch) — 0 direct coverage.
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, rowVal, tdDeltaRow, TD_ROWS, set, fmtTick, fmtSigned, scienceRate, DEFAULT: () => DEFAULT_STATE, EPS: () => CONFIG.UI.EPSILON, invalidateDomCache }');
const els = API.__els;

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

const food0 = { produced: 0, consumption: 0, netSurplus: 0 };
const row = (id) => API.TD_ROWS.find(r => r.id === id);

// R1: rowVal × 6 row.id, noTick=false
{
    const d = { sci: 0.5, people: 2, tick: 3 };
    check('R1 tick: noTick=false → d.tick=3 (v12.252: был hardcoded 1)', API.rowVal(row('tick'), food0, d, false) === 3);
    check('R1 produced: noTick=false → 1', API.rowVal(row('produced'), food0, d, false) === 1);
    check('R1 consumption: noTick=false → -1 (потребление — neg)', API.rowVal(row('consumption'), food0, d, false) === -1);
    check('R1 net: → food.netSurplus', API.rowVal(row('net'), { netSurplus: 7 }, d, false) === 7);
    check('R1 sci: → d.sci', API.rowVal(row('sci'), food0, d, false) === 0.5);
    check('R1 people: → d.people', API.rowVal(row('people'), food0, d, false) === 2);
}

// R2: rowVal — noTick=true: tick/produced/consumption → 0 (zero-класс); net/sci/people — live (ФАКТ: нет noTick-ветки)
{
    const d = { sci: -0.5, people: -2, tick: 1 };
    check('R2 tick: noTick=true → 0', API.rowVal(row('tick'), food0, d, true) === 0);
    check('R2 produced: noTick=true → 0', API.rowVal(row('produced'), food0, d, true) === 0);
    check('R2 consumption: noTick=true → 0', API.rowVal(row('consumption'), food0, d, true) === 0);
    check('R2 net: noTick=true → food.netSurplus (ФАКТ: без noTick-ветки)', API.rowVal(row('net'), { netSurplus: -3 }, d, true) === -3);
    check('R2 sci: noTick=true → d.sci (ФАКТ)', API.rowVal(row('sci'), food0, d, true) === -0.5);
    check('R2 people: noTick=true → d.people (ФАКТ)', API.rowVal(row('people'), food0, d, true) === -2);
}

// R3: tdDeltaRow — v-клетка: tick (string '#N', без fmtTick), sci (fmtTick), net (fmtSigned)
{
    const ctx = { state: { tick: 7, science: 5.25, people: 100 }, lastTick: { tick: 6 }, d: { sci: 0.25, people: 1 }, noTick: false, food: food0 };
    API.tdDeltaRow(row('tick'), ctx, '#' + 7, 1, false);
    check('R3 tick: td-v-tick = "#7" (string, не fmtTick("#7")=NaN)', String(els['td-v-tick'].textContent) === '#7');
    API.tdDeltaRow(row('sci'), ctx, 5.25, 0.25, false);
    check('R3 sci: td-v-sci = fmtTick(5.25) = "5.25"', String(els['td-v-sci'].textContent) === '5.25');
    API.tdDeltaRow(row('net'), ctx, -3, 0, false);
    check('R3 net: td-v-net = fmtSigned(-3) = "-3"', String(els['td-v-net'].textContent) === '-3');
    API.tdDeltaRow(row('net'), ctx, 3, 0, false);
    check('R3 net: td-v-net = fmtSigned(3) = "+3" (signed: +)', String(els['td-v-net'].textContent) === '+3');
    API.tdDeltaRow(row('produced'), ctx, 10.5, 0, false);
    check('R3 produced: td-v-produced = fmtTick(10.5) = "10.50" (signed=false)', String(els['td-v-produced'].textContent) === '10.50');
    // дробный sci — 2dp
    API.tdDeltaRow(row('sci'), ctx, 1.005, 0, false);
    check('R3 sci: td-v-sci = fmtTick(1.005) = "1.00" (IEEE754, паттерн fmttick S: 0.95→0.9)', String(els['td-v-sci'].textContent) === '1.00');
}

// R4: tdDeltaRow — sci-rate branch (rate=true): noTick → '', rate>0 → '/N'
{
    const ctx = (noTick) => ({ state: { tick: 1, science: 0, people: 100 }, lastTick: { tick: 0 }, d: { sci: 0, people: 0 }, noTick, food: food0 });
    API.setState({ ...API.DEFAULT(), people: 100, priests: 1 }); // v12.493: rate = pr×PRIEST_MULT×M(1) = 1
    API.tdDeltaRow(row('sci'), ctx(true), 0, 0, true);
    check('R4 noTick=true → td-v-sci-rate = ""', String(els['td-v-sci-rate'].textContent) === '');
    API.tdDeltaRow(row('sci'), ctx(false), 1, 0, false);
    check('R4 noTick=false, rate=1 → td-v-sci-rate = "/1"', String(els['td-v-sci-rate'].textContent) === '/1');
    API.setState({ ...API.DEFAULT(), people: 0, priests: 3 }); // rate = 3
    API.tdDeltaRow(row('sci'), ctx(false), 3, 0, false);
    check('R4 p=0 pr=3 → rate=3 → "/3"', String(els['td-v-sci-rate'].textContent) === '/3');
    API.setState({ ...API.DEFAULT(), people: 0, priests: 0 }); // rate = 0 → пусто
    API.tdDeltaRow(row('sci'), ctx(false), 0, 0, false);
    check('R4 rate=0 → td-v-sci-rate = "" (не "/0")', String(els['td-v-sci-rate'].textContent) === '');
    // sci-rate пишет только sci-row (bar=true + rate=true); produced-row (bar, без rate) не трогает
    const before = els['td-v-sci-rate'].textContent;
    API.tdDeltaRow(row('produced'), ctx(false), 10, 0, false);
    check('R4 produced-row не трогает sci-rate', String(els['td-v-sci-rate'].textContent) === before);
}

// R5: tdDeltaRow — bar branch: нет throw (td-prod-fill/td-cons-fill/td-net-fill в AUTO_IDS); sci (bar=true) тоже не трогает prod-fill
{
    const ctx = { state: { tick: 1, science: 0, people: 100 }, lastTick: { tick: 0 }, d: { sci: 0, people: 0 }, noTick: false, food: { produced: 120, consumption: 100, netSurplus: 20 } };
    API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 0 });
    let threw = false;
    try {
        API.tdDeltaRow(row('produced'), ctx, 120, 0, false);
        API.tdDeltaRow(row('consumption'), ctx, 100, 0, false);
        API.tdDeltaRow(row('net'), ctx, 20, 0, false);
        API.tdDeltaRow(row('sci'), ctx, 1, 0, false);
    } catch (e) { threw = true; }
    check('R5 bar-rows не падают (td-*-fill существуют)', !threw);
    check('R5 prod-fill width set (bar: produced/flowShare)', /%$/.test(String(els['td-prod-fill'].style.width)));
    check('R5 cons-fill width set', /%$/.test(String(els['td-cons-fill'].style.width)));
}

// R6: set() — явный throw на missing (CODING_RULES 12, через tdDeltaRow с вырезанным id)
{
    const savedGet = API.document.getElementById;
    API.document.getElementById = (id) => (id === 'td-v-tick' ? null : savedGet(id));
    // v12.400: сбросить DOM-кэш перед скрытием id
    if (API.invalidateDomCache) API.invalidateDomCache();
    const ctx = { state: { tick: 7 }, lastTick: { tick: 6 }, d: { sci: 0, people: 0 }, noTick: false, food: food0 };
    let threw = false;
    try { API.tdDeltaRow(row('tick'), ctx, '#7', 1, false); } catch (e) { threw = /set: нет #td-v-tick/.test(e.message); }
    API.document.getElementById = savedGet;
    check('R6 set: throw на missing #td-v-tick (через tdDeltaRow)', threw);
}

console.log('---');
console.log('tickrowval_boundary.js: ' + (failures === 0 ? 'ALL PASS' : failures + ' FAIL'));
process.exit(failures ? 1 : 0);
