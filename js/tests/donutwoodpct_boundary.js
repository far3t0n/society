// test-donutwoodpct-boundary: donutWoodPct() (js/ui.js:105) — прямые boundary-тесты.
// v12.309 (test-donutwoodpct-boundary): сгенерированная P3-таска — gap: donutWoodPct не имел
// прямых unit-тестов (только косвенно через donutGradient в computefood_capwall_boundary.js).
// Контракт: min(100 - foodPercent, (stickConsumption() / max(1, people)) * 100).

const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, donutWoodPct, donutGradient, stickConsumption, stickProduction, CONFIG: () => CONFIG, EPS: () => CONFIG.UI.EPSILON }');

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

const EPS = API.EPS();
function near(a, b) { return Math.abs(a - b) < EPS; }

// --- W1: базовый — p=100 ww=10 → prod=40, cons=min(40,100,120)=40, fp=50 → min(50, 40) = 40 ---
{
    API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 10 });
    const cons = API.stickConsumption();
    check('W1a: precond — stickConsumption() = 40 (min(40,100,120))', cons === 40);
    const wp = API.donutWoodPct(50);
    check('W1: donutWoodPct(50) @cons=40/p=100 → 40 (cons%, < 50 cap)', near(wp, 40), wp);
}

// --- W2: clamp-верх — cons=100 > fp=50 → woodPct = 50 (cap 100-fp) ---
{
    API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 25 });
    const cons = API.stickConsumption();
    check('W2a: precond — stickConsumption() = 100 (min(100,100,120))', cons === 100);
    const wp = API.donutWoodPct(50);
    check('W2: donutWoodPct(50) @cons=100/p=100 → 50 (clamp 100-fp)', near(wp, 50), wp);
}

// --- W3: cons < cap — p=50 ww=5 → prod=20, cons=20, fp=20 → min(80, 40) = 40 ---
{
    API.setState({ ...API.DEFAULT(), people: 50, woodWorkers: 5 });
    const cons = API.stickConsumption();
    check('W3a: precond — stickConsumption() = 20 (min(20,50,120))', cons === 20);
    const wp = API.donutWoodPct(20);
    check('W3: donutWoodPct(20) @cons=20/p=50 → 40 (cons%, < 80 cap)', near(wp, 40), wp);
}

// --- W4: fp=100 → woodPct = 0 (нет места) ---
{
    API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 10 });
    const wp = API.donutWoodPct(100);
    check('W4: donutWoodPct(100) → 0 (100-fp=0, clamp)', wp === 0, wp);
}

// --- W5: fp=0 → cons% без upper-clamp ---
{
    API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 10 });
    const wp = API.donutWoodPct(0);
    check('W5: donutWoodPct(0) @cons=40/p=100 → 40 (cap=100)', near(wp, 40), wp);
}

// --- W6: ww=0 → cons=0 → woodPct = 0 ---
{
    API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 0 });
    const cons = API.stickConsumption();
    check('W6a: precond — stickConsumption() = 0', cons === 0);
    const wp = API.donutWoodPct(50);
    check('W6: donutWoodPct(50) @cons=0 → 0', wp === 0, wp);
}

// --- W7: people=0 → guard max(1,0)=1, cons=0 → woodPct = 0 (нет /0) ---
{
    API.setState({ ...API.DEFAULT(), people: 0, woodWorkers: 10 });
    const wp = API.donutWoodPct(50);
    check('W7: donutWoodPct(50) @p=0 → 0 (guard max(1,people), cons=0)', wp === 0, wp);
}

// --- W8: люди дробные p=0.4 ww=1 → prod=min(4,0.4)=0.4, cons=0.4, fp=50 → min(50, 40) = 40 ---
{
    API.setState({ ...API.DEFAULT(), people: 0.4, woodWorkers: 1 });
    const cons = API.stickConsumption();
    check('W8a: precond — stickConsumption() = 0.4 (дробный)', near(cons, 0.4));
    const wp = API.donutWoodPct(50);
    check('W8: donutWoodPct(50) @p=0.4/cons=0.4 → 40 (cons/max(1,p)=40%, < 50 cap)', near(wp, 40), wp);
}

// --- W9: integration с donutGradient — wood-сегмент = woodPct ---
{
    API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 10 });
    const fp = 50;
    const wp = API.donutWoodPct(fp);
    const g = API.donutGradient(fp, wp);
    check('W9: gradient содержит wood-сегмент 50%→90%', g.includes('50% 90%'), g);
}

// --- W10: fp=100 → gradient wood-сегмент 0% ---
{
    API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 25 });
    const fp = 100;
    const wp = API.donutWoodPct(fp);
    const g = API.donutGradient(fp, wp);
    check('W10: donutGradient(100, 0) → wood-сегмент 100%→100% (нулевой)', g.includes('100% 100%'), g);
}

// --- W11: monotonicity — cons↑ при фиксированном fp → woodPct↑ до cap ---
{
    API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 5 });
    const wp1 = API.donutWoodPct(50); // cons=20 → 20
    API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 10 });
    const wp2 = API.donutWoodPct(50); // cons=40 → 40
    API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 25 });
    const wp3 = API.donutWoodPct(50); // cons=100 → 50 (cap)
    check('W11: monotonicity ww 5<10<25 → wp 20<40<50 (cap)', wp1 < wp2 && wp2 < wp3, [wp1, wp2, wp3]);
}

// --- W12: чистая функция — idempotent ×2, state не мутирует ---
{
    API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 10 });
    const s1 = JSON.stringify(API.state());
    const wp1 = API.donutWoodPct(50);
    const s2 = JSON.stringify(API.state());
    const wp2 = API.donutWoodPct(50);
    check('W12: idempotent ×2 + state не мутирует', wp1 === wp2 && s1 === s2);
}

console.log(failures === 0 ? 'ALL PASS (donutwoodpct_boundary)' : 'FAILURES: ' + failures);
process.exit(failures === 0 ? 0 : 1);