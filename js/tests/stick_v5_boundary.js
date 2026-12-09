// v12.78: stick.js v4.0 boundary-тесты — T1-T6.
// Файл: js/tests/stick_v5_boundary.js
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, CONFIG: () => CONFIG, EPS: () => CONFIG.UI.EPSILON, stickProduction, stickConsumption, stickBonusLabor, foodCapSlots, computeFood, getLaborEff }');

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}
const EPS = API.EPS(); // v12.131: EPS из CONFIG (единая точка)

// T1: stickProduction — wall по people (min-ветка)
// ww×PER_WORKER == people (ровно wall) и ww×PER_WORKER > people (wall-ветка)
{
    // ww=25 p=100: 25×4=100 == p → ровно wall
    API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 25, priests: 0, territoryLevel: 0, yieldLevel: 0 });
    check('T1a: stickProduction ww=25 p=100 → 100 (ровно wall)', API.stickProduction() === 100);

    // ww=26 p=100: 26×4=104 > 100 → wall по people
    API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 26, priests: 0, territoryLevel: 0, yieldLevel: 0 });
    check('T1b: stickProduction ww=26 p=100 → 100 (wall p)', API.stickProduction() === 100);

    // ww=24 p=100: 24×4=96 < 100 → PER_WORKER-ветка
    API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 24, priests: 0, territoryLevel: 0, yieldLevel: 0 });
    check('T1c: stickProduction ww=24 p=100 → 96 (PER_WORKER)', API.stickProduction() === 96);
}

// T2: stickConsumption — wall по foodCap (cap < prod, cap < p)
// cap = 120 (terr0/yld0). Нужно prod > 120 и p > 120 → ww > 30, p > 120
{
    // ww=40 p=200: prod=min(160,200)=160, cap=120 → consumption=min(160,200,120)=120
    API.setState({ ...API.DEFAULT(), people: 200, woodWorkers: 40, priests: 0, territoryLevel: 0, yieldLevel: 0 });
    check('T2a: stickConsumption ww=40 p=200 → 120 (cap-wall)', API.stickConsumption() === 120);

    // ww=31 p=200: prod=min(124,200)=124 > 120 → cap-wall
    API.setState({ ...API.DEFAULT(), people: 200, woodWorkers: 31, priests: 0, territoryLevel: 0, yieldLevel: 0 });
    check('T2b: stickConsumption ww=31 p=200 → 120 (cap-wall, prod=124)', API.stickConsumption() === 120);

    // ww=30 p=200: prod=min(120,200)=120 == cap → ровно boundary
    API.setState({ ...API.DEFAULT(), people: 200, woodWorkers: 30, priests: 0, territoryLevel: 0, yieldLevel: 0 });
    check('T2c: stickConsumption ww=30 p=200 → 120 (ровно cap)', API.stickConsumption() === 120);

    // yld=1 → cap=120×1.01=121.2: ww=30 p=200 → prod=120 < 121.2 → prod-ветка
    API.setState({ ...API.DEFAULT(), people: 200, woodWorkers: 30, priests: 0, territoryLevel: 0, yieldLevel: 1 });
    const capY1 = API.foodCapSlots();
    check('T2d: foodCapSlots yld=1 → 121.2', Math.abs(capY1 - 121.2) < EPS);
    check('T2e: stickConsumption yld=1 ww=30 p=200 → 120 (prod < cap)', API.stickConsumption() === 120);
}

// T3: stickBonusLabor — монотонность по ww (при p и cap больших)
// consumed растёт с ww → bonus растёт. p=500, cap=120 (terr0): consumed=min(ww×4, 500, 120)
// ww=0→12→30: bonus 0→16→40 (линейно пока cap не бьёт)
{
    API.setState({ ...API.DEFAULT(), people: 500, woodWorkers: 0, priests: 0, territoryLevel: 0, yieldLevel: 0, literacyLevel: 0, science: 0 });
    const b0 = API.stickBonusLabor();
    check('T3a: stickBonusLabor ww=0 → 0', b0 === 0);

    API.setState({ ...API.DEFAULT(), people: 500, woodWorkers: 12, priests: 0, territoryLevel: 0, yieldLevel: 0, literacyLevel: 0, science: 0 });
    const b12 = API.stickBonusLabor();
    // consumed=min(48,500,120)=48; bonus=48/3=16
    check('T3b: stickBonusLabor ww=12 → 16', Math.abs(b12 - 16) < EPS);

    API.setState({ ...API.DEFAULT(), people: 500, woodWorkers: 30, priests: 0, territoryLevel: 0, yieldLevel: 0, literacyLevel: 0, science: 0 });
    const b30 = API.stickBonusLabor();
    // consumed=min(120,500,120)=120; bonus=120/3=40
    check('T3c: stickBonusLabor ww=30 → 40 (cap)', Math.abs(b30 - 40) < EPS);

    API.setState({ ...API.DEFAULT(), people: 500, woodWorkers: 40, priests: 0, territoryLevel: 0, yieldLevel: 0, literacyLevel: 0, science: 0 });
    const b40 = API.stickBonusLabor();
    // consumed=min(160,500,120)=120; bonus=40 (cap-плато)
    check('T3d: stickBonusLabor ww=40 → 40 (cap-плато)', Math.abs(b40 - 40) < EPS);

    check('T3e: монотонность 0≤12≤30≤40', b0 <= b12 && b12 <= b30 && b30 <= b40);
}

// T4: stickBonusLabor — монотонность по people (ww фикс, cap большой)
// p=10→50→200: consumed=min(4,p,120) → 4,4,4 (ww=1: prod=4 < p всегда)
// Нужно ww=10: prod=40. p=30→40→50: consumed=min(40,p,120) → 30,40,40
{
    API.setState({ ...API.DEFAULT(), people: 30, woodWorkers: 10, priests: 0, territoryLevel: 0, yieldLevel: 0, literacyLevel: 0, science: 0 });
    const b30 = API.stickBonusLabor();
    // consumed=min(40,30,120)=30; bonus=30/3=10
    check('T4a: stickBonusLabor p=30 ww=10 → 10 (p-wall)', Math.abs(b30 - 10) < EPS);

    API.setState({ ...API.DEFAULT(), people: 40, woodWorkers: 10, priests: 0, territoryLevel: 0, yieldLevel: 0, literacyLevel: 0, science: 0 });
    const b40 = API.stickBonusLabor();
    // consumed=min(40,40,120)=40; bonus=40/3≈13.33
    check('T4b: stickBonusLabor p=40 ww=10 → 40/3 (ровно prod=p)', Math.abs(b40 - 40/3) < EPS);

    API.setState({ ...API.DEFAULT(), people: 50, woodWorkers: 10, priests: 0, territoryLevel: 0, yieldLevel: 0, literacyLevel: 0, science: 0 });
    const b50 = API.stickBonusLabor();
    // consumed=min(40,50,120)=40; bonus=40/3
    check('T4c: stickBonusLabor p=50 ww=10 → 40/3 (prod-плато)', Math.abs(b50 - 40/3) < EPS);

    check('T4d: монотонность 30≤40≤50', b30 <= b40 && b40 <= b50);
}

// T5: stickBonusLabor — eff-зависимость (literacy)
// consumed=40, lit=0→eff=1: bonus=40/3. lit=10→eff=1.1: bonus=40/3×1.1. lit=400→eff=5: bonus=40/3×5
{
    API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 10, priests: 0, territoryLevel: 0, yieldLevel: 0, literacyLevel: 0, science: 0 });
    const b0 = API.stickBonusLabor();
    check('T5a: stickBonusLabor lit=0 eff=1 → 40/3', Math.abs(b0 - 40/3) < EPS);

    API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 10, priests: 0, territoryLevel: 0, yieldLevel: 0, literacyLevel: 10, science: 0 });
    const b10 = API.stickBonusLabor();
    check('T5b: stickBonusLabor lit=10 eff=1.1 → 40/3×1.1', Math.abs(b10 - 40/3*1.1) < EPS);

    API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 10, priests: 0, territoryLevel: 0, yieldLevel: 0, literacyLevel: 400, science: 0 });
    const b400 = API.stickBonusLabor();
    check('T5c: stickBonusLabor lit=400 eff=5 → 40/3×5', Math.abs(b400 - 40/3*5) < EPS);

    check('T5d: монотонность eff 0<10<400', b0 < b10 && b10 < b400);
}

// T6: computeFood — stick-bonus не убивает net (bonus > 0 при surplus)
// v12.680 (task 179 fix): produced = min(cap, foodLabor × eff + stickCons × 1/3 × eff).
// p=100, ww=10: foodLabor = laborTotal - ww - priests = 100 - 10 - 0 = 90.
// stickCons = min(40, 100, 120) = 40, bonus = 40/3 ≈ 13.33.
// rawLabor = 90 + 13.33 = 103.33 < 120 → produced = 103.33, cons = 100, net = 3.33 > 0.
// Без стиков: foodLabor = 100, rawLabor = 100, net = 0. Bonus даёт surplus.
{
    // Без стиков: ww=0 → bonus=0
    API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 0, priests: 0, territoryLevel: 0, yieldLevel: 0, literacyLevel: 0, science: 0 });
    const f0 = API.computeFood();
    check('T6a: computeFood ww=0 → produced=100 net=0', Math.abs(f0.produced - 100) < EPS && Math.abs(f0.netSurplus) < EPS);

    // С палками: ww=10 → foodLabor=90, bonus=40/3≈13.33, rawLabor=103.33
    API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 10, priests: 0, territoryLevel: 0, yieldLevel: 0, literacyLevel: 0, science: 0 });
    const f10 = API.computeFood();
    check('T6b: computeFood ww=10 → produced=103.33', Math.abs(f10.produced - (90 + 40/3)) < EPS);
    check('T6c: computeFood ww=10 → netSurplus=3.33 > 0', f10.netSurplus > 3);
    check('T6d: bonus не убивает: net(ww=10) > net(ww=0)', f10.netSurplus > f0.netSurplus);

    // Cap-wall: p=120, ww=10 → foodLabor=110, rawLabor=110+13.33=123.33 > cap=120 → produced=120, net=0
    API.setState({ ...API.DEFAULT(), people: 120, woodWorkers: 10, priests: 0, territoryLevel: 0, yieldLevel: 0, literacyLevel: 0, science: 0 });
    const fcap = API.computeFood();
    check('T6e: computeFood p=cap=120 ww=10 → produced=120 (cap-wall)', Math.abs(fcap.produced - 120) < EPS);
    check('T6f: computeFood p=cap=120 → net=0 (bonus сгорает)', Math.abs(fcap.netSurplus) < EPS);
}

console.log('---');
console.log('stick_v5_boundary.js: ' + (failures === 0 ? 'ALL PASS' : failures + ' FAIL'));
process.exit(failures ? 1 : 0);
