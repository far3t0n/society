// test-gametick-runsci-save-boundary (v12.468, P3 generated): gameTick → saveState() —
// saved.runSci НАКОПЛЕН (gross science за run, v0.72 prestige-валюта).
// Gap: test_gametick_save_boundary S1-S6 — tick/people/science, runSci НЕ проверяется;
// saveload_roundtrip R9 — roundTrip(), не реальный gameTick. Код prod НЕ тронут.
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, CONFIG: () => CONFIG, EPS: () => CONFIG.UI.EPSILON, gameTick, saveState, SAVE_KEY: () => CONFIG.SAVE_KEY(), scienceRate }');
const localStorage = API.localStorage;
const EPS = API.EPS();
let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}
const saved = () => JSON.parse(localStorage.getItem(API.SAVE_KEY()));

// R1: gameTick ×1 (runSci=0 старт) → saved.runSci === rate (накоплен, не 0)
// v12.680 (task 179 fix): foodLabor() = laborTotal - ww - priests. При pr=*** eff=1.0
// foodLabor=99 < consumption=100 → deficit → жрецы умирают до tickScience → runSci=0.
// Фикс: literacyLevel=50 → eff=1.5 → produced=min(cap=120, 99×1.5)=120 > cons=100 →
// жрецы выживают, science копится.
{
    localStorage._d = {};
    API.setState({ ...API.DEFAULT(), people: 100, priests: 1, tick: 0, runSci: 0, literacyLevel: 50 });
    const rate = API.scienceRate(); // v12.493: 1×PRIEST_MULT×M(1) = 1.0
    API.gameTick();
    check('R1a: precond rate=1.0', Math.abs(rate - 1.0) < EPS, String(rate));
    check('R1: saved.runSci === 1.0 после 1 тика', Math.abs(saved().runSci - 1.0) < EPS, String(saved().runSci));
}

// R2: gameTick ×3 → saved.runSci === 3 × rate (накопление, не reset каждый тик)
{
    localStorage._d = {};
    API.setState({ ...API.DEFAULT(), people: 100, priests: 1, tick: 0, runSci: 0, literacyLevel: 50 });
    for (let i = 0; i < 3; i++) API.gameTick();
    check('R2: saved.runSci === 3.0 после 3 тиков', Math.abs(saved().runSci - 3.0) < EPS, String(saved().runSci));
    check('R2b: saved.runSci === state.runSci', Math.abs(saved().runSci - API.state().runSci) < EPS);
}

// R3: runSci ≥ science (gross: runSci NEVER decreases в run; при старте с 0 → равны)
{
    localStorage._d = {};
    API.setState({ ...API.DEFAULT(), people: 100, priests: 1, tick: 0, science: 0, runSci: 0, literacyLevel: 50 });
    API.gameTick();
    const sv = saved();
    check('R3a: saved.runSci >= saved.science (gross >= net)', sv.runSci >= sv.science);
    check('R3b: runSci === science при старте с 0 (равны)', Math.abs(sv.runSci - sv.science) < EPS);
}

// R4: prestige=5 (M = 1 + 5×0.25 = 2.25) → priests-множитель ×M; saved.runSci === rate
{
    localStorage._d = {};
    API.setState({ ...API.DEFAULT(), people: 100, priests: 10, prestige: 5, tick: 0, runSci: 0, literacyLevel: 50 });
    // v12.493 (task 004): rate = priests×PRIEST_MULT×M = 10×1×2.25 = 22.5 (BASE/PER_CAP удалены)
    const rate = API.scienceRate();
    API.gameTick();
    check('R4a: precond rate=22.5 (prestige M на priests)', Math.abs(rate - 22.5) < EPS, String(rate));
    check('R4: saved.runSci === 22.5', Math.abs(saved().runSci - 22.5) < EPS, String(saved().runSci));
}

// R5: wall (p=cap=120, net=0) → runSci всё равно растёт (tickScience независим от еды)
{
    localStorage._d = {};
    API.setState({ ...API.DEFAULT(), people: 120, priests: 2, tick: 0, runSci: 0, literacyLevel: 50 });
    API.gameTick();
    const sv = saved();
    check('R5a: wall — people стабилен (120)', sv.people === 120, String(sv.people));
    check('R5b: wall — runSci растёт (2.0)', Math.abs(sv.runSci - 2.0) < EPS, String(sv.runSci));
    check('R5c: wall — saved.runSci === state.runSci', Math.abs(sv.runSci - API.state().runSci) < EPS);
}

// R6: save после тика — round-trip точный (state.runSci === saved.runSci при runSci=50000 до тика)
{
    localStorage._d = {};
    API.setState({ ...API.DEFAULT(), people: 100, priests: 1, tick: 100, runSci: 50000, science: 30000, literacyLevel: 50 });
    API.gameTick();
    const sv = saved();
    check('R6a: saved.runSci === 50001 (50000 + rate=1)', Math.abs(sv.runSci - 50001) < EPS, String(sv.runSci));
    check('R6b: saved.science === 30001', Math.abs(sv.science - 30001) < EPS, String(sv.science));
    check('R6c: saved.tick === 101', sv.tick === 101, String(sv.tick));
}

console.log('\n' + (failures === 0 ? 'ALL PASS' : 'FAILURES: ' + failures));
process.exitCode = failures > 0 ? 1 : 0;