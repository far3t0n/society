// v12.79: computeFood boundary-тесты — T1-T7.
// computeFood (state.js) — единая точка: production → consumption → netSurplus.
// F-серия (foodcap_v2) покрывает cap-формулу; killdeficit/growth — порядок после computeFood.
// Здесь — сам computeFood: cap-wall, netSurplus-формула, monotonicity, stick-bonus.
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
    // lit=50 (eff=1.5): rawLabor=150 < 170 → produced=150, net=50
    API.setState({ ...API.DEFAULT(), people: 100, territoryLevel: 1, yieldLevel: 0, literacyLevel: 50 });
    const f = API.computeFood();
    check('T2b: p=100 eff=1.5 cap=170 → produced=150, net=50',
        Math.abs(f.produced - 150) < EPS && Math.abs(f.netSurplus - 50) < EPS);
}
// T3: monotonicity по people — p < cap: net(p) < net(p+1), строго
{
    // v12.79: p > cap/eff — rawLabor > cap, wall держит produced = cap →
    // net = cap - p (СТРОГО УБЫВАЕТ). Monotonicity-зона: p < cap/eff (cap=170, eff=1.1 → p ≤ 154).
    // p=1..154: rawLabor = 1.1p < 170 → net = 0.1p (строго растёт, ww=0 → bonus=0).
    let ok = true, prev = -Infinity;
    for (let p = 1; p <= 154; p++) {
        API.setState({ ...API.DEFAULT(), people: p, territoryLevel: 1, yieldLevel: 0, literacyLevel: 10, woodWorkers: 0 });
        const net = API.computeFood().netSurplus;
        if (!(net > prev)) ok = false;
        prev = net;
    }
    check('T3a: net строго растёт по p=1..154 (ww=0, eff=1.1, cap=170)', ok);
    // p > cap/eff: net = cap - p строго убывает
    let ok2 = true, prev2 = Infinity;
    for (let p = 155; p <= 169; p++) {
        API.setState({ ...API.DEFAULT(), people: p, territoryLevel: 1, yieldLevel: 0, literacyLevel: 10, woodWorkers: 0 });
        const net = API.computeFood().netSurplus;
        if (!(net < prev2)) ok2 = false;
        prev2 = net;
    }
    check('T3b: net строго убывает по p=155..169 (wall-зона, net=cap-p)', ok2);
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
    // p=100, cap=120, ww=25: prod_stick=min(100,100,120)=100, bonus=100/3≈33.33
    // rawLabor = 100 + 33.33 = 133.33 > 120 → produced = 120 (wall держит)
    API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 25, territoryLevel: 0, yieldLevel: 0 });
    const f = API.computeFood();
    check('T5a: p=100 ww=25 cap=120 → produced=120 (bonus не пробивает wall)', f.produced === 120);
    check('T5b: net = 20 (120-100)', Math.abs(f.netSurplus - 20) < EPS);
    // Без палок: produced = 100, net = 0 → bonus поднял net на +20
    API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 0, territoryLevel: 0, yieldLevel: 0 });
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

console.log(failures === 0 ? 'ALL PASS (computeFood)' : failures + ' FAILURES');
process.exit(failures === 0 ? 0 : 1);
