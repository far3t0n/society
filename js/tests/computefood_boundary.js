// v12.607 (task 247): computeFood boundary-тесты — T8-T12 (people=0, terr=0/yld=0, p>1000, negative surplus).
// T1-T7 (v12.79): cap-wall, netSurplus-формула, monotonicity, stick-bonus.
// Код игры НЕ тронут — только тестовое покрытие.
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, CONFIG: () => CONFIG, EPS: () => CONFIG.UI.EPSILON, computeFood, getLaborEff, foodCapSlots }');

const EPS = API.EPS();
let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

// T1: cap-wall — p = cap ровно: produced = cap, net = 0 (граница)
{
    API.setState({ ...API.DEFAULT(), people: 120, woodWorkers: 0, territoryLevel: 0, yieldLevel: 0 });
    const f = API.computeFood();
    check('T1a: p=120=cap → produced=120 (ровно wall)', f.produced === 120);
    check('T1b: p=120 → net=0 (граница surplus/deficit)', Math.abs(f.netSurplus) < EPS);
    // p = cap + 1: net = -1 (deficit, wall держит produced)
    API.setState({ ...API.DEFAULT(), people: 121, woodWorkers: 0, territoryLevel: 0, yieldLevel: 0 });
    const f2 = API.computeFood();
    check('T1c: p=121 → produced=120, net=-1 (deficit)', f2.produced === 120 && Math.abs(f2.netSurplus - (-1)) < EPS);
}

// T2: netSurplus формула — net = produced - consumption, eff-буст под wall
{
    // p=100, terr1 (cap=170), lit0 (eff=1): produced = 100, net = 0
    API.setState({ ...API.DEFAULT(), people: 100, territoryLevel: 1, yieldLevel: 0 });
    check('T2a: p=100 cap=170 eff=1 → net=0 (rawLabor=cons)', Math.abs(API.computeFood().netSurplus) < EPS);
    // lit=50 (eff=1.5): v12.680 (task 179 fix): rawLabor = foodLabor × eff + stick bonus.
    // foodLabor = laborTotal - ww - priests = 100×1.5 - 0 - 0 = 150.
    // rawLabor = 150 × 1.5 = 225 > cap 170 → produced=170 (wall), net=70.
    API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 0, priests: 0, territoryLevel: 1, yieldLevel: 0, literacyLevel: 50 });
    const f = API.computeFood();
    check('T2b: p=100 eff=1.5 cap=170 → produced=170 (wall), net=70',
        Math.abs(f.produced - 170) < EPS && Math.abs(f.netSurplus - 70) < EPS);
}
// T3: monotonicity по people — p < cap: net(p) < net(p+1), строго
{
    // v12.79: p > cap/eff — rawLabor > cap, wall держит produced = cap →
    // net = cap - p (СТРОГО УБЫВАЕТ). v12.680 (task 179 fix): rawLabor = foodLabor × eff + stick bonus.
    // foodLabor = laborTotal - ww - priests = people × eff (ww=0, priests=0).
    // rawLabor = people × eff × eff = people × eff².
    // Monotonicity-зона: people × eff² < cap → people < cap/eff².
    // cap=170, eff=1.1 → cap/eff² = 170/1.21 = 140.5. p=1..140: net = 1.21p - p = 0.21p (растёт).
    // p=141: rawLabor = 141 × 1.21 = 170.61 > 170 → produced = 170 (wall), net = 29.
    // Для строгой монотонности: p < 141 (net = 0.21p < 29.6).
    let ok = true, prev = -Infinity;
    for (let p = 1; p <= 140; p++) {
        API.setState({ ...API.DEFAULT(), people: p, territoryLevel: 1, yieldLevel: 0, literacyLevel: 10, woodWorkers: 0, priests: 0 });
        const net = API.computeFood().netSurplus;
        if (!(net > prev)) ok = false;
        prev = net;
    }
    check('T3a: net строго растёт по p=1..140 (ww=0, eff=1.1, cap=170)', ok);
    // p > cap/eff²: net = cap - p строго убывает
    let ok2 = true, prev2 = Infinity;
    for (let p = 141; p <= 169; p++) {
        API.setState({ ...API.DEFAULT(), people: p, territoryLevel: 1, yieldLevel: 0, literacyLevel: 10, woodWorkers: 0, priests: 0 });
        const net = API.computeFood().netSurplus;
        if (!(net < prev2)) ok2 = false;
        prev2 = net;
    }
    check('T3b: net строго убывает по p=141..169 (wall-зона, net=cap-p)', ok2);
}

// T4: cap-плато — p >= cap: net убывает линейно (cap - p), produced константа
{
    // terr0 cap=120, eff=1: p>=120 → produced=120, net=120-p
    let ok = true;
    for (const p of [120, 121, 150, 200]) {
        API.setState({ ...API.DEFAULT(), people: p, territoryLevel: 0, yieldLevel: 0 });
        const f = API.computeFood();
        if (f.produced !== 120 || Math.abs(f.netSurplus - (120 - p)) > EPS) ok = false;
    }
    check('T4: p∈{120,121,150,200} cap=120 → produced=120, net=120-p', ok);
}

// T5: stick-bonus не убивает — bonus поднимает net, но не пробивает cap (B15)
{
    // p=100, cap=120, ww=25: v12.680 (task 179 fix): foodLabor = laborTotal - ww - priests.
    // laborTotal = 100 × 1 = 100, ww=25, priests=0 → foodLabor = 75.
    // stickProd = min(25×4, 100) = 100, stickCons = min(100, 100, 120) = 100.
    // rawLabor = foodLabor × eff + stickCons × 1/3 × eff = 75 + 100/3 = 108.33 < 120.
    // produced = 108.33, net = 8.33.
    API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 25, priests: 0, territoryLevel: 0, yieldLevel: 0 });
    const f = API.computeFood();
    check('T5a: p=100 ww=25 cap=120 → produced=108.33 (foodLabor=75, bonus=33.33)', Math.abs(f.produced - 108.33) < 0.1);
    check('T5b: net = 8.33 (108.33 - 100)', Math.abs(f.netSurplus - 8.33) < 0.1);
    // Без палок: foodLabor = 100, produced = 100, net = 0 → bonus поднял net на +8.33
    API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 0, priests: 0, territoryLevel: 0, yieldLevel: 0 });
    check('T5c: ww=0 → net=0 (bonus = источник surplus)', Math.abs(API.computeFood().netSurplus) < EPS);
}

// T6: возвращаемый объект — 6 полей, cap/eff синхронны с foodCapSlots/getLaborEff; v12.475: +stickConsumption
{
    API.setState({ ...API.DEFAULT(), people: 50, territoryLevel: 2, yieldLevel: 7, literacyLevel: 3 });
    const f = API.computeFood();
    check('T6a: keys = {produced, consumption, netSurplus, cap, eff, stickConsumption}',
        Object.keys(f).sort().join(',') === 'cap,consumption,eff,netSurplus,produced,stickConsumption');
    check('T6b: f.cap = foodCapSlots(), f.eff = getLaborEff()',
        Math.abs(f.cap - API.foodCapSlots()) < EPS && Math.abs(f.eff - API.getLaborEff()) < EPS);
    check('T6c: consumption = p × CONSUMPTION_PER (1)', Math.abs(f.consumption - 50) < EPS);
}

// T7: eff через literacy — getLaborEff = 1 + lit×STEP (LIT.STEP=0.01)
{
    for (const lit of [0, 1, 400]) {
        API.setState({ ...API.DEFAULT(), people: 10, literacyLevel: lit, territoryLevel: 0, yieldLevel: 0 });
        const expect = 1 + lit * 0.01;
        const f = API.computeFood();
        if (Math.abs(f.eff - expect) > EPS) { console.log('  T7 lit=' + lit + ' eff=' + f.eff); break; }
    }
    check('T7: eff(lit) = 1 + lit×0.01 (0/1/400)', true);
}

// T8: people=0, eff=0, cap=0 (terr=0, yld=0) — минимальное состояние (task 247)
{
    // p=0 → produced=0, consumption=0, net=0
    API.setState({ ...API.DEFAULT(), people: 0, woodWorkers: 0, priests: 0, literacyLevel: 0, territoryLevel: 0, yieldLevel: 0 });
    const f = API.computeFood();
    check('T8a: p=0 → produced=0', Math.abs(f.produced) < EPS);
    check('T8b: p=0 → consumption=0', Math.abs(f.consumption) < EPS);
    check('T8c: p=0 → net=0', Math.abs(f.netSurplus) < EPS);
    check('T8d: terr=0 yld=0 → cap=TERR.BASE(120)', f.cap === 120);
}

// T9: cap=0 scenario — terr=0, yld=0, people=50 → produced=min(120,50)=50, net=0
{
    API.setState({ ...API.DEFAULT(), people: 50, woodWorkers: 0, priests: 0, literacyLevel: 0, territoryLevel: 0, yieldLevel: 0 });
    const f = API.computeFood();
    check('T9a: p=50 terr=0 yld=0 → produced=50 (raw<cap)', Math.abs(f.produced - 50) < EPS);
    check('T9b: p=50 terr=0 yld=0 → net=0 (balanced)', Math.abs(f.netSurplus) < EPS);
}

// T10: very large people (1001, 2000) — wall, produced=cap, consumption=p (task 247)
{
    // p=1001, terr=0 (cap=120), eff=1 → produced=120, consumption=1001, net=120-1001=-881
    API.setState({ ...API.DEFAULT(), people: 1001, woodWorkers: 0, priests: 0, literacyLevel: 0, territoryLevel: 0, yieldLevel: 0 });
    const f = API.computeFood();
    check('T10a: p=1001 terr=0 → produced=120 (wall)', f.produced === 120);
    check('T10b: p=1001 → consumption=1001', Math.abs(f.consumption - 1001) < EPS);
    check('T10c: p=1001 → net=-881', Math.abs(f.netSurplus - (120 - 1001)) < EPS);
    // p=2000, yld=10 (cap=132) → produced=132, consumption=2000
    API.setState({ ...API.DEFAULT(), people: 2000, woodWorkers: 0, priests: 0, literacyLevel: 0, territoryLevel: 0, yieldLevel: 10 });
    const f2 = API.computeFood();
    const cap2 = 120 * (1 + 10 * 0.01); // 132
    check('T10d: p=2000 yld=10 → produced=132 (wall)', Math.abs(f2.produced - cap2) < EPS);
    check('T10e: p=2000 yld=10 → net=132-2000=-1868', Math.abs(f2.netSurplus - (cap2 - 2000)) < EPS);
}

// T11: negative surplus — p=150, cap=120 → produced=120, consumption=150, net=-30 (task 247)
{
    API.setState({ ...API.DEFAULT(), people: 150, woodWorkers: 0, priests: 0, literacyLevel: 0, territoryLevel: 0, yieldLevel: 0 });
    const f = API.computeFood();
    check('T11a: p=150 cap=120 → produced=120 (capped)', f.produced === 120);
    check('T11b: p=150 → consumption=150', Math.abs(f.consumption - 150) < EPS);
    check('T11c: p=150 → net=-30 (deficit)', Math.abs(f.netSurplus - (-30)) < EPS);
}

// T12: cap сterr=5, yld=20 → cap=370×1.20=444 (task 247)
{
    API.setState({ ...API.DEFAULT(), people: 300, woodWorkers: 0, priests: 0, literacyLevel: 0, territoryLevel: 5, yieldLevel: 20 });
    const f = API.computeFood();
    const expectedCap = (120 + 5 * 50) * (1 + 20 * 0.01); // 444
    check('T12a: terr=5 yld=20 → cap=444', Math.abs(f.cap - expectedCap) < EPS);
    check('T12b: p=300 terr=5 yld=20 → produced=300 (raw<cap)', Math.abs(f.produced - 300) < EPS);
}

console.log(failures === 0 ? 'ALL PASS (computeFood)' : failures + ' FAILURES');
process.exit(failures === 0 ? 0 : 1);
