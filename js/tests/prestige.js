// v11.31: prestige + resetGame — v12.16: фабрика из test_env.js.
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, tick: gameTick, DEFAULT: () => DEFAULT_STATE, CONFIG: () => CONFIG, EPS: () => CONFIG.UI.EPSILON, doPrestige, prestigeN, prestigeMult, clampPrestige, prestigeInfo, askPrestige, resetGame, saveState }');

const EPS = API.EPS();

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

// ─── Unit tests ────────────────────────────────────────────────────────────

// 1. doPrestige: runSci → N очков, prestige += N, run обнуляется
{
    const def = API.DEFAULT();
    API.setState({ ...def, runSci: 10000, prestige: 0 });
    const nExpected = API.prestigeN(10000); // floor(10000/5000) = 2
    API.doPrestige();
    const s = API.state();
    check('v11.31: doPrestige — prestige = N (runSci=10000, N=' + nExpected + ')', s.prestige === nExpected);
    check('v11.31: doPrestige — run обнулён (people=100, tick=0, science=0)', s.people === 100 && s.tick === 0 && s.science === 0);
    check('v11.31: doPrestige — prestigeMult = 1 + N*step', Math.abs(API.prestigeMult() - (1 + nExpected * API.CONFIG().PRESTIGE.MULT_STEP)) < EPS);
}

// 2. doPrestige с runSci=0 → ничего не меняется
{
    const def = API.DEFAULT();
    const before = { ...API.state() };
    API.setState({ ...def, runSci: 0, prestige: 5 });
    API.doPrestige();
    const s = API.state();
    check('v11.31: doPrestige(runSci=0) — prestige не меняется (stays 5)', s.prestige === 5);
    check('v11.31: doPrestige(runSci=0) — state = DEFAULT (n<1 → early return, state не трогается)',
        s.people === 100 && s.tick === 0 && s.science === 0 && s.runSci === 0);
}

// 3. resetGame — полный сброс включая prestige
{
    API.setState({ ...API.DEFAULT(), people: 500, tick: 500, science: 99999, prestige: 10, runSci: 8888 });
    API.resetGame();
    const s = API.state();
    check('v11.31: resetGame — prestige = 0 (полный сброс)', s.prestige === 0);
    check('v11.31: resetGame — все поля = DEFAULT', s.people === 100 && s.tick === 0 && s.science === 0 && s.runSci === 0 && s.literacyLevel === 0);
}

// ─── v12.9: clampPrestige / prestigeN / prestigeInfo (CAP-ветки, v0.75) ──────
{
    const CAP = API.CONFIG().PRESTIGE.CAP;       // 40
    const DIV = API.CONFIG().PRESTIGE.SCIENCE_DIV; // 5000
    // clampPrestige: min(n, CAP)
    check('v12.9: clampPrestige(0) = 0', API.clampPrestige(0) === 0);
    check('v12.9: clampPrestige(40) = 40 (граница)', API.clampPrestige(CAP) === CAP);
    check('v12.9: clampPrestige(41) = 40 (clamp)', API.clampPrestige(CAP + 1) === CAP);
    // prestigeN: floor(runSci / DIV)
    check('v12.9: prestigeN(0) = 0', API.prestigeN(0) === 0);
    check('v12.9: prestigeN(' + (DIV-1) + ') = 0 (< DIV)', API.prestigeN(DIV - 1) === 0);
    check('v12.9: prestigeN(' + DIV + ') = 1 (граница)', API.prestigeN(DIV) === 1);
    check('v12.9: prestigeN(10000) = 2', API.prestigeN(10000) === 2);
    // prestigeInfo: n=0 → canPrestige=false, nextMult = currentMult
    API.setState({ ...API.DEFAULT(), prestige: 0, runSci: 0 });
    const info0 = API.prestigeInfo();
    check('v12.9: prestigeInfo(n=0) — canPrestige=false', info0.canPrestige === false);
    check('v12.9: prestigeInfo(n=0) — nextMult = currentMult (1)', info0.nextMult === 1 && info0.currentMult === 1);
    // prestigeInfo: total > CAP → capped=true, nextMult = M_max = 11
    API.setState({ ...API.DEFAULT(), prestige: 39, runSci: DIV * 5 }); // n=5, total=44 > 40
    const infoC = API.prestigeInfo();
    check('v12.9: prestigeInfo(total=44>40) — capped=true', infoC.capped === true);
    check('v12.9: prestigeInfo — nextMult = M_max (11)', infoC.nextMult === 1 + CAP * API.CONFIG().PRESTIGE.MULT_STEP);
}

// ─── Fuzz: prestige в fuzz-цикле ──────────────────────────────────────────
// 200 seeds × 10 тиков, действия: tick / prestige / reset
// Invariant: после prestige — people=100, tick=0, prestige >= 0, science=0

class Rng {
    constructor(seed) { this.seed = seed; }
    next() { this.seed = (this.seed * 1103515245 + 12345) & 0x7fffffff; return this.seed / 0x7fffffff; }
    int(min, max) { return min + Math.floor(this.next() * (max - min + 1)); }
    pick(arr) { return arr[this.int(0, arr.length - 1)]; }
}

let fuzzViolations = 0;
const NUM_FUZZ_SEEDS = 200;
const FUZZ_TICKS = 10;

for (let seed = 1; seed <= NUM_FUZZ_SEEDS; seed++) {
    const rng = new Rng(seed);
    const def = API.DEFAULT();
    API.setState({ ...def, prestige: rng.int(0, 40), runSci: rng.int(0, 50000) });

    for (let t = 0; t < FUZZ_TICKS; t++) {
        const action = rng.pick(['tick', 'prestige', 'reset', 'tick', 'tick']);
        if (action === 'tick') {
            API.tick();
        } else if (action === 'prestige') {
            // Убедимся что runSci >= SCIENCE_DIV для допустимого prestige
            const s = API.state();
            if (s.runSci < API.CONFIG().PRESTIGE.SCIENCE_DIV) {
                API.setState({ ...s, runSci: API.CONFIG().PRESTIGE.SCIENCE_DIV * 2 });
            }
            API.doPrestige();
        } else if (action === 'reset') {
            API.resetGame();
        }

        const s = API.state();
        // Invariants:
        if (s.people < 0 || s.prestige < 0 || s.science < 0 || s.tick < 0) {
            fuzzViolations++;
            if (fuzzViolations <= 3) console.log('  fuzz violation: seed=' + seed + ' t=' + t + ' action=' + action + ' p=' + s.people + ' prest=' + s.prestige + ' sci=' + s.science + ' tick=' + s.tick);
        }
        if (!isFinite(s.people) || !isFinite(s.prestige) || !isFinite(s.science)) {
            fuzzViolations++;
            if (fuzzViolations <= 3) console.log('  fuzz NaN/Inf: seed=' + seed + ' t=' + t);
        }
        // После prestige: run обнулён
        if (action === 'prestige') {
            if (s.people !== 100 || s.tick !== 0 || s.science !== 0) {
                fuzzViolations++;
                if (fuzzViolations <= 3) console.log('  fuzz post-prestige: seed=' + seed + ' t=' + t + ' p=' + s.people + ' tick=' + s.tick + ' sci=' + s.science);
            }
        }
        // После reset: prestige = 0
        if (action === 'reset') {
            if (s.prestige !== 0) {
                fuzzViolations++;
                if (fuzzViolations <= 3) console.log('  fuzz post-reset prestige!=0: seed=' + seed + ' t=' + t + ' prest=' + s.prestige);
            }
        }
    }
}

check('v11.31: fuzz 200×10 (tick/prestige/reset) — 0 violations', fuzzViolations === 0);


// v12.20 (test-askprestige-branches): askPrestige — 3 ветки (единственная без покрытия)
{
    const def = API.DEFAULT();
    // A1: canPrestige=false (runSci=0) → no-op, state нетронут
    API.setState({ ...def, runSci: 0, prestige: 5, people: 123 });
    API.__setConfirm(true);
    API.askPrestige();
    let s = API.state();
    check('A1: askPrestige(runSci=0) — no-op (prestige=5, people=123, runSci=0)', s.prestige === 5 && s.people === 123 && s.runSci === 0);
    // A2: N=2, confirm=false → doPrestige не вызывается
    API.setState({ ...def, runSci: 10000, prestige: 0 });
    API.__setConfirm(false);
    API.askPrestige();
    s = API.state();
    check('A2: askPrestige(confirm=false) — prestige=0 (doPrestige не вызван)', s.prestige === 0 && s.runSci === 10000);
    // A3: N=2, confirm=true → doPrestige: prestige += N, run обнулён
    API.setState({ ...def, runSci: 10000, prestige: 1 });
    API.__setConfirm(true);
    API.askPrestige();
    s = API.state();
    check('A3: askPrestige(confirm=true) — prestige=1+2=3, run обнулён (p=100, tick=0, science=0)',
        s.prestige === 3 && s.people === 100 && s.tick === 0 && s.science === 0);
}

console.log('');
if (failures === 0) {
    console.log('ALL PASS');
    process.exit(0);
} else {
    console.log(failures + ' FAILURES');
    process.exit(1);
}
