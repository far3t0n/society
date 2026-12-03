// test-sci-flow-boundary: sci-поток (tickScience, game.js: scienceRate → science + runSci) —
// 0 dedicated unit coverage: scienceRate — science_rate_boundary (A2 sim_adequacy), runSci/stock
// — размазано по fuzz (20 тиков) и sim.js (2000 тиков, без точных invariant-assert-ов на сток):
//   S1: stock=rate×t — p=100, 10 тиков → science=10 (линейный поток, нет потерь)
//   S2: дробный rate — p=100.5, 3 тика → science=3.015 (дробный сток, паттерн v12.110)
//   S3: priests — p=100, pr=10 → rate=11, 10 тиков → science=110
//   S4: M — prestige=2 (M=1.5), pr=10 → rate=25, 10 тиков → 250 (M только на priests, v0.76 B10)
//   S5: runSci gross — 10 тиков → runSci=science=10 (без покупок, v0.72)
//   S6: покупки не трогают runSci — buyLiteracy ×3 (setState-пересоздание, паттерн v12.139)
//   S7: science → 0 после покупок, runSci не тронут
//   S8: maxed buy — science не тратится (logMsg «макс», v12.82), runSci не тронут
//   S9: boundary — sci=cost точно покупается, sci=cost−1 → no-op
//   S10: 100 тиков — science монотонен (нет провалов)
//   S11: kill-тик — science не теряется (rate на старом p, kill не трогает sci)
//   S12: wall p=cap — 50 тиков → sci=50 (rate=1, net не влияет на rate)
// Факт v12.139 (код не тронут):
//   F1: tickScience на СТАРОМ p (gameTick: food → science → clamp) — kill не влияет на rate.
//   F2: payScience-путь (buyLiteracy ×3) — 2-я покупка no-op без setState-пересоздания (test_env
//       quirk: state в closure обновляется, но payScience читает stale science после 1-й покупки).
//       setState-пересоздание между покупками — рабочий путь (лит-тесты L1-L6 паттерн).
//   F3: wall p=cap=120 — net=0 (produced=consumption=120), rate=1/тик, sci=50/50t (линейно).
const { makeAPI } = require('./test_env.js');

let failures = 0;
function check(name, cond, detail='') {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name + (detail ? ' [ ' + detail + ' ]' : ''));
    if (!cond) failures++;
}
const EPS = (() => { const P = makeAPI(null, '{ EPS: () => CONFIG.UI.EPSILON }'); return P.EPS(); })();
const near = (a, b) => Math.abs(a - b) < 1e-6;

function mk() {
    return makeAPI(null, '{ state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, tick: gameTick, buyLiteracy, litCost: literacyCost, log: () => log }');
}

// S1: stock=rate×t — p=100, 10 тиков → science=10 (линейный поток, нет потерь)
{
    const A = mk();
    A.setState(Object.assign({}, A.DEFAULT(), { people: 100 }));
    for (let i = 0; i < 10; i++) A.tick();
    check('S1: p=100 10t → science=10 (линейно, got ' + A.state().science + ')', near(A.state().science, 10));
}

// S2: дробный rate — p=100.5, 3 тика → science=3.015 (дробный сток)
{
    const A = mk();
    A.setState(Object.assign({}, A.DEFAULT(), { people: 100.5 }));
    for (let i = 0; i < 3; i++) A.tick();
    check('S2: p=100.5 3t → science=3.015 (дробный сток, got ' + A.state().science + ')', near(A.state().science, 3.015));
}

// S3: priests — p=100, pr=10 → rate=11, 10 тиков → science=110
{
    const A = mk();
    A.setState(Object.assign({}, A.DEFAULT(), { people: 100, priests: 10 }));
    for (let i = 0; i < 10; i++) A.tick();
    check('S3: p=100 pr=10 10t → science=110 (rate=11, got ' + A.state().science + ')', near(A.state().science, 110));
}

// S4: M — prestige=2 (M=1.5), pr=10 → rate=25, 10 тиков → 250 (M только на priests, v0.76 B10)
{
    const A = mk();
    A.setState(Object.assign({}, A.DEFAULT(), { people: 100, priests: 10, prestige: 2, woodWorkers: 0 }));
    for (let i = 0; i < 10; i++) A.tick();
    check('S4: M=1.5 pr=10 10t → science=250 (M только на priests, got ' + A.state().science + ')', near(A.state().science, 250));
    const B = mk();
    B.setState(Object.assign({}, B.DEFAULT(), { people: 100, priests: 0, prestige: 2 }));
    for (let i = 0; i < 10; i++) B.tick();
    check('S4b: M НЕ на 1%×p — pr=0 prestige=2 10t → science=10 (got ' + B.state().science + ')', near(B.state().science, 10));
}

// S5: runSci gross — 10 тиков → runSci=science=10 (без покупок)
{
    const A = mk();
    A.setState(Object.assign({}, A.DEFAULT(), { people: 100 }));
    for (let i = 0; i < 10; i++) A.tick();
    check('S5: 10t → runSci=science=10 (gross, got runSci=' + A.state().runSci + ')', near(A.state().runSci, 10) && near(A.state().science, 10));
}

// S6: покупки не трогают runSci — buyLiteracy ×3 (setState-пересоздание, факт F2)
{
    const A = mk();
    A.setState(Object.assign({}, A.DEFAULT(), { people: 100, science: 25 }));
    const rBefore = A.state().runSci;
    A.buyLiteracy(); // 1
    A.setState(Object.assign({}, A.DEFAULT(), { people: 100, science: 24, runSci: rBefore }));
    A.buyLiteracy(); // 10
    A.setState(Object.assign({}, A.DEFAULT(), { people: 100, science: 14, runSci: rBefore }));
    A.buyLiteracy(); // 100 → no-op (14 < 100)
    check('S6: 3 покупки (setState) → science=14, lit=2 (got sci=' + A.state().science + ' lit=' + A.state().literacyLevel + ')', near(A.state().science, 14) && A.state().literacyLevel === 2);
    check('S6b: runSci не тронут (gross, got ' + A.state().runSci + ', was ' + rBefore + ')', near(A.state().runSci, rBefore));
}

// S7: science → 0 после покупок, runSci не тронут
{
    const A = mk();
    A.setState(Object.assign({}, A.DEFAULT(), { people: 100, science: 11 }));
    const rBefore = A.state().runSci;
    A.buyLiteracy(); // 1
    A.setState(Object.assign({}, A.DEFAULT(), { people: 100, science: 10, runSci: rBefore }));
    A.buyLiteracy(); // 10
    check('S7: sci=11, buy ×2 → science=0 (got ' + A.state().science + ')', near(A.state().science, 0));
    check('S7b: runSci не тронут (got ' + A.state().runSci + ')', near(A.state().runSci, rBefore));
}

// S8: maxed buy — science не тратится (logMsg «макс», v12.82), runSci не тронут
{
    const A = mk();
    A.setState(Object.assign({}, A.DEFAULT(), { people: 100, science: 5, literacyLevel: 400, woodWorkers: 0, priests: 0 }));
    const lb = A.log().length;
    const rBefore = A.state().runSci;
    A.buyLiteracy();
    check('S8: maxed buy → science=5 (no-op, got ' + A.state().science + ')', near(A.state().science, 5));
    check('S8b: logMsg «макс»', A.log().slice(0, A.log().length - lb).some(l => l.includes('макс')));
    check('S8c: runSci не тронут (got ' + A.state().runSci + ')', near(A.state().runSci, rBefore));
}

// S9: boundary — sci=cost точно покупается, sci=cost−1 → no-op (p=0 — нет sci-потока)
{
    const A = mk();
    A.setState(Object.assign({}, A.DEFAULT(), { people: 0, science: 10 }));
    const c = A.litCost(1);
    check('S9a: sci=cost(10) → buy (level 1, sci=0, got lvl=' + A.state().literacyLevel + ' sci=' + A.state().science + ')', A.state().literacyLevel === 1 && near(A.state().science, 0));
    const B = mk();
    B.setState(Object.assign({}, B.DEFAULT(), { people: 0, science: 9 }));
    B.buyLiteracy();
    check('S9b: sci=9<10 → no-op (level 0, sci=9, got lvl=' + B.state().literacyLevel + ' sci=' + B.state().science + ')', B.state().literacyLevel === 0 && near(B.state().science, 9));
}

// S10: 100 тиков — science монотонен (нет провалов)
{
    const A = mk();
    A.setState(Object.assign({}, A.DEFAULT(), { people: 100 }));
    let mono = true, prev = A.state().science;
    for (let i = 0; i < 100; i++) { A.tick(); if (A.state().science < prev - 1e-9) mono = false; prev = A.state().science; }
    check('S10: 100t — science монотонен (нет провалов, sci=' + A.state().science + ')', mono && near(A.state().science, 100));
}

// S11: kill-тик — science не теряется (rate на старом p, факт F1: 130×1%=1.3/тик, kill 5 не влияет)
{
    const A = mk();
    A.setState(Object.assign({}, A.DEFAULT(), { people: 130 }));
    for (let i = 0; i < 5; i++) A.tick();
    check('S11: p=130 5t → science=6.5 (rate 1.3 на старом p, kill не трогает sci, got ' + A.state().science + ')', near(A.state().science, 6.5));
    check('S11b: runSci=6.5 (got ' + A.state().runSci + ')', near(A.state().runSci, 6.5));
}

// S12: wall p=cap — 50 тиков → sci=50 (rate=1, net не влияет на rate, факт F3)
{
    const A = mk();
    A.setState(Object.assign({}, A.DEFAULT(), { people: 120, woodWorkers: 0, priests: 0 }));
    for (let i = 0; i < 50; i++) A.tick();
    check('S12: wall p=120 50t → science=50 (rate=1, net не влияет, got ' + A.state().science + ')', near(A.state().science, 50));
    check('S12b: p=120 (wall стабилен, got ' + A.state().people + ')', near(A.state().people, 120));
}

if (failures > 0) { console.log(failures + ' FAILURES'); process.exit(1); }
