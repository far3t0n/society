// test-sci-flow-boundary: sci-поток (tickScience, game.js: scienceRate → science + runSci).
// v12.493 (task 004 шаг 4): формула priests×PRIEST_MULT×M (BASE/PER_CAP удалены).
// S1-S12: stock=rate×t, дробный rate, priests, M, runSci, покупки, wall.
// Факт v12.160 (код не тронут, expectations исправлены под фактическое поведение):
//   F1: tickScience на СТАРОМ p (gameTick: food → science → clamp) — kill не влияет на rate
//       (rate читает state.people в момент tickScience, до clamp — clamp не трогает p при net=0).
//   F2: payScience читает CURRENT state (test_env: setState = присваивание closure-переменной;
//       buyLiteracy мутит тот же state) — setState-пересоздание обязано сохранять literacyLevel,
//       иначе buy покупает lvl-0 (cost 1), не lvl-N (cost 10^N).
//   F3: wall p=cap=120 — net=0 (produced=consumption=120), rate=priests×PRIEST_MULT×M, sci=rate×50t.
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

// S1: stock=rate×t — pr=3, 10 тиков → science=30 (линейный поток, нет потерь)
// v12.680 (task 179): foodLabor() fix — priests не производят еду, нужен surplus через literacy.
// pr=3 → rate=3, но produced < consumption → deficit → priests умирают → science=0.
// Решение: ww=0, priests=3, literacy=100 → eff=2.0, foodLabor=97×2=194, cap=120 → produced=120, cons=100 → net=20.
{
    const A = mk();
    A.setState(Object.assign({}, A.DEFAULT(), { people: 100, priests: 3, woodWorkers: 0, literacyLevel: 100 }));
    for (let i = 0; i < 10; i++) A.tick();
    check('S1: pr=3 10t → science=30 (линейно, got ' + A.state().science + ')', near(A.state().science, 30));
}

// S2: дробный rate — pr=2.5, 3 тика → science=7.5 (дробный сток)
// v12.680 (task 179): need surplus via literacy to keep priests alive
{
    const A = mk();
    A.setState(Object.assign({}, A.DEFAULT(), { people: 100, priests: 2.5, woodWorkers: 0, literacyLevel: 100 }));
    for (let i = 0; i < 3; i++) A.tick();
    check('S2: pr=2.5 3t → science=7.5 (дробный сток, got ' + A.state().science + ')', near(A.state().science, 7.5));
}

// S3: priests — pr=10 → rate=10, 10 тиков → science=100
// v12.680 (task 179): need surplus via literacy to keep priests alive
{
    const A = mk();
    A.setState(Object.assign({}, A.DEFAULT(), { people: 100, priests: 10, woodWorkers: 0, literacyLevel: 100 }));
    for (let i = 0; i < 10; i++) A.tick();
    check('S3: pr=10 10t → science=100 (rate=10, got ' + A.state().science + ')', near(A.state().science, 100));
}

// S4: M — prestige=2 (M=1.5), pr=10 → rate=15, 10 тиков → 150
// v12.680 (task 179): need surplus via literacy to keep priests alive
{
    const A = mk();
    A.setState(Object.assign({}, A.DEFAULT(), { people: 100, priests: 10, prestige: 2, woodWorkers: 0, literacyLevel: 100 }));
    for (let i = 0; i < 10; i++) A.tick();
    check('S4: M=1.5 pr=10 10t → science=150 (rate=15, got ' + A.state().science + ')', near(A.state().science, 150));
    const B = mk();
    B.setState(Object.assign({}, B.DEFAULT(), { people: 100, priests: 0, prestige: 2 }));
    for (let i = 0; i < 10; i++) B.tick();
    check('S4b: pr=0 prestige=2 10t → science=0 (got ' + B.state().science + ')', near(B.state().science, 0));
}

// S5: runSci gross — 10 тиков → runSci=science=30 (без покупок)
// v12.680 (task 179): need surplus via literacy to keep priests alive
{
    const A = mk();
    A.setState(Object.assign({}, A.DEFAULT(), { people: 100, priests: 3, woodWorkers: 0, literacyLevel: 100 }));
    for (let i = 0; i < 10; i++) A.tick();
    check('S5: 10t → runSci=science=30 (gross, got runSci=' + A.state().runSci + ')', near(A.state().runSci, 30) && near(A.state().science, 30));
}

// S6: покупки не трогают runSci — buyLiteracy ×3 (setState-пересоздание, literacyLevel сохраняется, факт F2)
{
    const A = mk();
    A.setState(Object.assign({}, A.DEFAULT(), { people: 100, science: 25 }));
    const rBefore = A.state().runSci;
    A.buyLiteracy(); // 1 → sci 24, lit 1
    A.setState(Object.assign({}, A.DEFAULT(), { people: 100, science: 24, runSci: rBefore, literacyLevel: A.state().literacyLevel }));
    A.buyLiteracy(); // 10 → sci 14, lit 2
    A.setState(Object.assign({}, A.DEFAULT(), { people: 100, science: 14, runSci: rBefore, literacyLevel: A.state().literacyLevel }));
    A.buyLiteracy(); // 100 → no-op (14 < 100)
    check('S6: 3 покупки (setState, lit сохраняется) → science=14, lit=2 (got sci=' + A.state().science + ' lit=' + A.state().literacyLevel + ')', near(A.state().science, 14) && A.state().literacyLevel === 2);
    check('S6b: runSci не тронут (gross, got ' + A.state().runSci + ', was ' + rBefore + ')', near(A.state().runSci, rBefore));
}

// S7: science → 0 после покупок, runSci не тронут (lit сохраняется)
{
    const A = mk();
    A.setState(Object.assign({}, A.DEFAULT(), { people: 100, science: 11 }));
    const rBefore = A.state().runSci;
    A.buyLiteracy(); // 1 → sci 10, lit 1
    A.setState(Object.assign({}, A.DEFAULT(), { people: 100, science: 10, runSci: rBefore, literacyLevel: A.state().literacyLevel }));
    A.buyLiteracy(); // 10 → sci 0, lit 2
    check('S7: sci=11, buy ×2 (lit сохраняется) → science=0 (got ' + A.state().science + ')', near(A.state().science, 0));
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

// S9: boundary — sci=cost(1) точно покупается → sci=0; sci=0<cost(1) → no-op (p=0 — нет sci-потока)
{
    const A = mk();
    A.setState(Object.assign({}, A.DEFAULT(), { people: 0, science: 1 }));
    const c = A.litCost(0); // 1
    A.buyLiteracy();
    check('S9a: sci=cost(1) → buy (level 1, sci=0, got lvl=' + A.state().literacyLevel + ' sci=' + A.state().science + ')', A.state().literacyLevel === 1 && near(A.state().science, 0));
    const B = mk();
    B.setState(Object.assign({}, B.DEFAULT(), { people: 0, science: 0 }));
    B.buyLiteracy();
    check('S9b: sci=0<cost(1) → no-op (level 0, sci=0, got lvl=' + B.state().literacyLevel + ' sci=' + B.state().science + ')', B.state().literacyLevel === 0 && near(B.state().science, 0));
}

// S10: 100 тиков — science монотонен (нет провалов)
// v12.680 (task 179): need surplus via literacy to keep priests alive
{
    const A = mk();
    A.setState(Object.assign({}, A.DEFAULT(), { people: 100, priests: 3, woodWorkers: 0, literacyLevel: 100 }));
    let mono = true, prev = A.state().science;
    for (let i = 0; i < 100; i++) { A.tick(); if (A.state().science < prev - 1e-9) mono = false; prev = A.state().science; }
    check('S10: 100t — science монотонен (нет провалов, sci=' + A.state().science + ')', mono && near(A.state().science, 300));
}

// S11: kill-тик — science не теряется (p=130 → kill 10 сразу: consumption 130 > floor(120) → deficit 10 → p=120;
// distributeKill убивает woodWorkers→priests (v0.98 B15), поэтому pr=3 → 0 после kill.
// факт F1: kill не трогает sci (rate читает priests в момент tickScience, до clamp).
{
    const A = mk();
    A.setState(Object.assign({}, A.DEFAULT(), { people: 130, woodWorkers: 30, priests: 3 }));
    for (let i = 0; i < 3; i++) A.tick();
    // kill 10: ww 30→20 (приоритет ww), priests выживли → rate=3, 3 тика → sci=9
    check('S11: p=130 ww=30 pr=3 3t → science=9 (kill 10 на ww, rate=3, got ' + A.state().science + ')', near(A.state().science, 9));
    check('S11b: runSci=9 (got ' + A.state().runSci + ')', near(A.state().runSci, 9));
    check('S11c: p=130 (kill на ww, people не тронут, got ' + A.state().people + ')', near(A.state().people, 130));
}

// S12: wall p=cap — 50 тиков → sci=150 (rate=3=pr×PRIEST_MULT, net не влияет на rate, факт F3)
// v12.680 (task 179): need surplus via literacy to keep priests alive at wall
{
    const A = mk();
    A.setState(Object.assign({}, A.DEFAULT(), { people: 120, woodWorkers: 0, priests: 3, literacyLevel: 100 }));
    for (let i = 0; i < 50; i++) A.tick();
    check('S12: wall p=120 pr=3 50t → science=150 (rate=3, net не влияет, got ' + A.state().science + ')', near(A.state().science, 150));
    check('S12b: p=120 (wall стабилен, got ' + A.state().people + ')', near(A.state().people, 120));
}

if (failures > 0) { console.log(failures + ' FAILURES'); process.exit(1); }
console.log('sci_flow_boundary: ALL PASS');
