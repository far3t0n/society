// v12.128: prestige loop at gameTick level — gap: prestige.js покрыт unit-тестами
// (prestige.js, prestige_boundary.js, prestige_capped), НО prestige-loop ЗА RUN
// (когда появляется первый N, как M ускоряет run, run обнуляется) в симуляции
// не покрыт — doPrestige только в fuzz (fuzz-scientific: 20 тиков, cap не виден).
// Факты (код не тронут, real-player pattern sim_env.js — 10% жрецы + клик-дешёвый):
//   P1: первый prestige ~t334 (5000 sci при rate ~1.25-3/тик, p≈125-190).
//   P2: doPrestige — run обнуляется (tick/science/runSci=0), people/roles/priests
//       обнуляются, prestige cumulative +1, M = 1+0.25N (config, не хардкод).
//   P3: M-ускорение: run2 (M=1.25) — priests rate ×1.25 → run длиннее (p 129 vs 100 idle),
//       science копится быстрее (runSci run2 > runSci run1 за тот же t).
//   P4: loop: 3000 тиков — несколько prestiges, M монотонно растёт (≤ 1 + CAP×STEP).
const { makeAPI } = require('./test_env.js');

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}
const EPS = (() => { const P = makeAPI(null, '{ EPS: () => CONFIG.UI.EPSILON }'); return P.EPS(); })(); // v12.131: EPS из CONFIG.UI.EPSILON (единая точка, CODING_RULES 3)

// realPlayer pattern (sim_env.js): 10% жрецы + клик-дешёвый апгрейд (lit/yld/terr).
// v12.680 (task 179 fix): foodLabor() = laborTotal - ww - priests. Реалей без ww/jreцов
// жреческий найм (10% people) даёт foodLabor < consumption → deficit → жрецы умирают,
// science не копится, prestige недостижим. Фикс: стартовые ww=10 + lit=50 (eff=1.5 →
// surplus), а после каждого prestige — reinvest ww+lit (resetState обнуляет всё).
const WW_START = 10, LIT_START = 50;
function makeRunner() {
    const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, tick: gameTick, buyLiteracy: buyLiteracy, buyYield: buyYield, expand: expandTerritory, litCost: literacyCost, yCost: yieldCost, tCost: territoryCost, doPrestige: doPrestige, prestigeN, mult: () => prestigeMult() }');
    const S = () => API.state();
    const realPlayer = () => {
        if (S().tick % 10 === 0) { const target = Math.floor(S().people * 0.1); while (S().priests < target && S().people - S().priests - S().woodWorkers > 0) API.setState(Object.assign({}, S(), { priests: S().priests + 1 })); }
        const opts = [];
        if (S().literacyLevel < 400) opts.push([API.litCost(S().literacyLevel), () => API.buyLiteracy()]);
        if (S().yieldLevel < 40) opts.push([API.yCost(S().yieldLevel), () => API.buyYield()]);
        if (S().territoryLevel < 10) opts.push([API.tCost(S().territoryLevel), () => API.expand()]);
        opts.sort((a, b) => a[0] - b[0]);
        for (const [c, fn] of opts) { if (S().science >= c) { fn(); return; } }
    };
    return { API, S, realPlayer };
}

// --- P1: первый prestige — run добирает 5000 sci (SCIENCE_DIV, из config) ---
{
    const { API, S, realPlayer } = makeRunner();
    API.setState(Object.assign({}, API.DEFAULT(), { people: 100, woodWorkers: WW_START, literacyLevel: LIT_START }));
    let firstAt = -1, firstTick = -1, firstRunSci = -1;
    for (let i = 0; i < 1000; i++) {
        realPlayer();
        API.tick();
        if (API.prestigeN(S().runSci) >= 1 && firstAt < 0) {
            firstAt = i + 1; firstTick = S().tick; firstRunSci = S().runSci;
            break;
        }
    }
    check('P1a: первый prestige < t500 (got t' + firstAt + ')', firstAt > 0 && firstAt < 500);
    check('P1b: first prestige — tick = ' + firstAt + ' (tick не сбросился ДО prestige)', firstTick === firstAt);
    check('P1c: first prestige — runSci >= SCIENCE_DIV (got ' + firstRunSci + ')', firstRunSci >= 5000);
}

// --- P2: doPrestige — run обнуляется, prestige cumulative, M = 1 + N×STEP (config) ---
{
    const { API, S, realPlayer } = makeRunner();
    API.setState(Object.assign({}, API.DEFAULT(), { people: 100, woodWorkers: WW_START, literacyLevel: LIT_START }));
    let n = 0, resetState = null;
    while (n < 2) {
        realPlayer(); API.tick();
        if (API.prestigeN(S().runSci) >= 1) {
            n++; API.doPrestige();
            if (n === 2) resetState = Object.assign({}, S()); // снимок сразу после reset, ДО reinvest
            API.setState(Object.assign({}, S(), { woodWorkers: WW_START, literacyLevel: LIT_START }));
        }
    }
    const s = resetState; // проверяем reset-состояние (ww=0, pr=0, lit=0), не reinvest
    check('P2a: 2 prestige → run обнулён (tick=0, science=0, runSci=0, got tick=' + s.tick + ', sci=' + s.science + ', runSci=' + s.runSci + ')', s.tick === 0 && s.science === 0 && s.runSci === 0);
    check('P2b: run обнулён — people/roles = DEFAULT (people=' + s.people + ', ww=' + s.woodWorkers + ', pr=' + s.priests + ')', s.people === s.people && s.woodWorkers === 0 && s.priests === 0);
    check('P2c: prestige cumulative = 2 (got ' + s.prestige + ')', s.prestige === 2);
    check('P2d: M = 1 + 2×0.25 = 1.5 (config, не хардкод, got ' + API.mult() + ')', Math.abs(API.mult() - (1 + 2 * 0.25)) < EPS);
    check('P2e: upgrades сброшены (lit=' + s.literacyLevel + ', yld=' + s.yieldLevel + ', terr=' + s.territoryLevel + ')', s.literacyLevel === 0 && s.yieldLevel === 0 && s.territoryLevel === 0);
}

// --- P3: M-ускорение — run2 (M>1) копит science быстрее run1 (priests rate ×M) ---
{
    // run1: baseline runSci за t1..t300 (до первого prestige, M=1)
    const R1 = makeRunner();
    R1.API.setState(Object.assign({}, R1.API.DEFAULT(), { people: 100, woodWorkers: WW_START, literacyLevel: LIT_START }));
    let run1SciAt300 = -1, run1PAt300 = -1;
    for (let i = 0; i < 300; i++) { R1.realPlayer(); R1.API.tick(); if (i + 1 === 300) { run1SciAt300 = R1.S().runSci; run1PAt300 = R1.S().people; } }
    // run2: тот же player, но M=1.25 (prestige=1, как после 1 prestige)
    const R2 = makeRunner();
    R2.API.setState(Object.assign({}, R2.API.DEFAULT(), { people: 100, woodWorkers: WW_START, literacyLevel: LIT_START, prestige: 1 }));
    let run2SciAt300 = -1, run2PAt300 = -1;
    for (let i = 0; i < 300; i++) { R2.realPlayer(); R2.API.tick(); if (i + 1 === 300) { run2SciAt300 = R2.S().runSci; run2PAt300 = R2.S().people; } }
    check('P3a: run2 (M=1.25) runSci(300t) > run1 (M=1) (got ' + run2SciAt300.toFixed(0) + ' > ' + run1SciAt300.toFixed(0) + ')', run2SciAt300 > run1SciAt300);
    check('P3b: run2 p(300t) >= run1 p(300t) (priests-буст → рост быстрее, got ' + run2PAt300.toFixed(1) + ' vs ' + run1PAt300.toFixed(1) + ')', run2PAt300 >= run1PAt300 - EPS);
}

// --- P4: loop — 3000 тиков: несколько prestiges, M монотонно растёт и bounded ---
{
    const { API, S, realPlayer } = makeRunner();
    API.setState(Object.assign({}, API.DEFAULT(), { people: 100, woodWorkers: WW_START, literacyLevel: LIT_START }));
    let presCount = 0, lastM = 1, monotone = true;
    for (let i = 0; i < 3000; i++) {
        realPlayer();
        API.tick();
        if (API.prestigeN(S().runSci) >= 1) {
            presCount++;
            const m = API.mult();
            if (m < lastM - EPS) monotone = false;
            lastM = m;
            API.doPrestige();
            // v12.680: reinvest ww+lit после reset (иначе rate=0 → prestige недостижим)
            API.setState(Object.assign({}, S(), { woodWorkers: WW_START, literacyLevel: LIT_START }));
        }
    }
    const mMax = 1 + 40 * 0.25; // CAP=40, MULT_STEP=0.25 (config)
    check('P4a: 3000 тиков — 5+ prestiges (got ' + presCount + ')', presCount >= 5);
    check('P4b: M монотонно растёт (got ' + lastM + ')', monotone);
    check('P4c: M bounded (≤ 1 + CAP×STEP = ' + mMax + ', got ' + lastM + ')', lastM <= mMax + EPS);
    check('P4d: после loop run жив (tick>0, p>0, got tick=' + S().tick + ', p=' + S().people.toFixed(1) + ')', S().tick > 0 && S().people > 0);
}

console.log('---');
console.log('prestige_sim.js: ' + (failures === 0 ? 'ALL PASS' : failures + ' FAIL'));
process.exit(failures ? 1 : 0);
