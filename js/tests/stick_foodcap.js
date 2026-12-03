// v8.0: тесты stick.js — v12.16: фабрика из test_env.js.
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, CONFIG: () => CONFIG, EPS: () => CONFIG.UI.EPSILON, stickProduction, stickConsumption, stickBonusLabor, laborTotal, foodCapSlots, yieldCost, buyYield }');

const S = () => API.state();
const C = () => API.CONFIG();

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

// --- stickProduction: min(ww × 4, people) ---
{
    API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 10, priests: 0, territoryLevel: 0, yieldLevel: 0 });
    check('stickProduction: ww=10 p=100 → 40', API.stickProduction() === 40);
    API.setState({ ...API.DEFAULT(), people: 10, woodWorkers: 10, priests: 0, territoryLevel: 0, yieldLevel: 0 });
    check('stickProduction: ww=10 p=10 → 10 (cap people)', API.stickProduction() === 10);
    API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 0, priests: 0, territoryLevel: 0, yieldLevel: 0 });
    check('stickProduction: ww=0 → 0', API.stickProduction() === 0);
}

// --- stickConsumption: min(production, people, foodCap) ---
{
    API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 10, priests: 0, territoryLevel: 0, yieldLevel: 0 });
    // foodCap = 120 × (1 + 0) = 120; production = 40; consumption = min(40, 100, 120) = 40
    check('stickConsumption: ww=10 p=100 → 40', API.stickConsumption() === 40);
    API.setState({ ...API.DEFAULT(), people: 10, woodWorkers: 10, priests: 0, territoryLevel: 0, yieldLevel: 0 });
    // foodCap = 120; production = min(40, 10) = 10; consumption = min(10, 10, 120) = 10
    check('stickConsumption: ww=10 p=10 → 10', API.stickConsumption() === 10);
}

// --- stickBonusLabor: consumed × 1/3 × eff ---
{
    API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 10, priests: 0, territoryLevel: 0, yieldLevel: 0, literacyLevel: 0, science: 0 });
    // eff = 1 + 0 = 1; consumed = 40; bonus = 40 × 1/3 × 1 = 13.33
    const bonus = API.stickBonusLabor();
    check('stickBonusLabor: consumed=40 eff=1 → 13.33', Math.abs(bonus - 40/3) < 0.01);
    // v11.63: eff = 1.1 (lit10) — literacy-зависимость
    API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 10, priests: 0, territoryLevel: 0, yieldLevel: 0, literacyLevel: 10, science: 0 });
    const bonus2 = API.stickBonusLabor();
    check('stickBonusLabor: consumed=40 eff=1.1 → 14.67', Math.abs(bonus2 - 40/3 * 1.1) < 0.01);
    // v11.63: ww=0 → bonus = 0
    API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 0, priests: 0, territoryLevel: 0, yieldLevel: 0, literacyLevel: 5, science: 0 });
    check('stickBonusLabor: ww=0 → 0', API.stickBonusLabor() === 0);
}

// --- v11.63: stickConsumption: cap-ветка (foodCap < people < production) ---
{
    // foodCap = 120 (при terr0/yld0); p = 50 < 120; ww = 100 → prod = min(400, 50) = 50
    // consumption = min(50, 50, 120) = 50 (people-ветка)
    API.setState({ ...API.DEFAULT(), people: 50, woodWorkers: 100, priests: 0, territoryLevel: 0, yieldLevel: 0 });
    check('stickConsumption: p=50 ww=100 cap=120 → 50 (people)', API.stickConsumption() === 50);
    // cap-ветка: нужно foodCap < prod и foodCap < people — невозможно без yield
    // Альтернатива: проверить через вызов с разными аргументами
    // На деле: cap-ветка не активируется при текущих значениях (cap алвасе > prod)
    // Проверим что формула корректна: min(50, 50, 120) = 50
    check('stickConsumption: cap не ограничивает (120 > 50)', API.stickConsumption() === 50);
}
// --- v12.24 (test-stickconsumption-cap): cap-ветка min(production, people, cap) — cap < production ---
{
    // C1: production = min(ww*4, p) = 40; people = 35; cap = 45 → min(40, 35, 45) = 35 (people min)
    API.setState({ ...API.DEFAULT(), people: 35, woodWorkers: 10, priests: 0, territoryLevel: 0, yieldLevel: 2500 });
    check('stickConsumption C1: prod=40 p=35 cap=45 → 35 (people min)', API.stickConsumption() === 35);
    // C2: production = 40; people = 50; cap = 45 → min(40, 50, 45) = 40 (production min)
    API.setState({ ...API.DEFAULT(), people: 50, woodWorkers: 10, priests: 0, territoryLevel: 0, yieldLevel: 2500 });
    check('stickConsumption C2: prod=40 p=50 cap=45 → 40 (production min)', API.stickConsumption() === 40);
    // C3: cap минимальный — cap < prod и cap < people: ww=10 p=100 cap=45 → min(40, 100, 45) = 40
    // cap-минимум при terr0 = 120 (BASE 120, step 0.01) — cap=45 невозможен.
    // Проверим cap-ветку: min(prod, people, cap) — cap = 120, prod = 200 (ww=50, p=200), people=200
    API.setState({ ...API.DEFAULT(), people: 200, woodWorkers: 50, priests: 0, territoryLevel: 0, yieldLevel: 0 });
    check('stickConsumption C3: prod=200 p=200 cap=120 → 120 (cap min)', API.stickConsumption() === 120);
    // C4: cap-ветка с yield: terr0 yld2500 → cap = 120 * 26 = 3120; ww=10 → prod=40; p=50 → min(40,50,3120)=40
    API.setState({ ...API.DEFAULT(), people: 50, woodWorkers: 10, priests: 0, territoryLevel: 0, yieldLevel: 2500 });
    check('stickConsumption C4: prod=40 p=50 cap=3120 → 40', API.stickConsumption() === 40);
}

// --- foodCapSlots: territory × (1 + yield × 0.01) ---
{
    API.setState({ ...API.DEFAULT(), territoryLevel: 0, yieldLevel: 0 });
    check('foodCapSlots: terr=0 yield=0 → 120', API.foodCapSlots() === 120);
    API.setState({ ...API.DEFAULT(), territoryLevel: 1, yieldLevel: 0 });
    check('foodCapSlots: terr=1 yield=0 → 170', API.foodCapSlots() === 170);
    API.setState({ ...API.DEFAULT(), territoryLevel: 0, yieldLevel: 10 });
    check('foodCapSlots: terr=0 yield=10 → 132', API.foodCapSlots() === 132);
}

// --- yieldCost: base × mult^level ---
{
    API.setState({ ...API.DEFAULT(), yieldLevel: 0 });
    const base = C().YLD.BASE_COST;
    check('yieldCost: level=0 → base', API.yieldCost(0) === base);
    const mult = C().YLD.COST_MULT;
    check('yieldCost: level=1 → base×mult', Math.abs(API.yieldCost(1) - base*mult) < API.EPS());
}

// --- buyYield: science → yieldLevel+1 ---
{
    API.setState({ ...API.DEFAULT(), yieldLevel: 0, science: 1000 });
    const cost = API.yieldCost(0);
    API.setState({ ...API.DEFAULT(), yieldLevel: 0, science: cost + 10 });
    API.buyYield();
    check('buyYield: science → yieldLevel+1', S().yieldLevel === 1);
    check('buyYield: science потрачена', S().science < cost + 10);
}


// --- v12.8 (test-foodcap): coverage yieldCost/territoryCapSlots/foodCapSlots/buyYield ---
{
    // yieldCost: геометрия base × mult^level (3 уровня)
    const base = C().YLD.BASE_COST, mult = C().YLD.COST_MULT;
    check('yieldCost(2) = base×mult²', Math.abs(API.yieldCost(2) - base*Math.pow(mult,2)) < API.EPS());
    check('yieldCost(10) = base×mult¹⁰', Math.abs(API.yieldCost(10) - base*Math.pow(mult,10)) < API.EPS());

    // foodCapSlots: точная формула terr × (1 + yield × STEP)
    API.setState({ ...API.DEFAULT(), territoryLevel: 3, yieldLevel: 7 });
    const expect = C().TERR.BASE + 3*C().TERR.STEP;
    check('foodCapSlots: terr=3 yield=7 → ' + expect + '×1.07', Math.abs(API.foodCapSlots() - expect*1.07) < API.EPS());

    // buyYield: maxed → no-op (science не тратится, level не растёт)
    const maxed = C().YLD.MAX_LEVEL;
    API.setState({ ...API.DEFAULT(), yieldLevel: maxed, science: 1e9 });
    API.buyYield();
    check('buyYield: maxed → level не растёт', S().yieldLevel === maxed);
    check('buyYield: maxed → science не тратится', S().science === 1e9);

    // buyYield: science < cost → no-op
    const cost = API.yieldCost(0);
    API.setState({ ...API.DEFAULT(), yieldLevel: 0, science: cost - 1 });
    API.buyYield();
    check('buyYield: science < cost → no-op', S().yieldLevel === 0 && S().science === cost - 1);
}


// --- v12.28 (test-stick-boundary): граничные случаи T1-T4 ---
{
    // T1: ww=0 → production=0, consumption=0, bonus=0 (полный ноль)
    API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 0, priests: 0, territoryLevel: 3, yieldLevel: 5 });
    check('stick T1a: ww=0 → production=0', API.stickProduction() === 0);
    check('stick T1b: ww=0 → consumption=0', API.stickConsumption() === 0);
    check('stick T1c: ww=0 → bonus=0', API.stickBonusLabor() === 0);

    // T2: production cap — people < ww*4 (ww=30, p=100 → min(120,100)=100)
    API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 30, priests: 0, territoryLevel: 0, yieldLevel: 0 });
    check('stick T2: ww=30 p=100 → production=100 (cap people)', API.stickProduction() === 100);

    // T3: consumption cap — foodCap < production < people (terr=1 → cap=170; ww=50 p=200 → prod=min(200,200)=200)
    API.setState({ ...API.DEFAULT(), people: 200, woodWorkers: 50, priests: 0, territoryLevel: 1, yieldLevel: 0 });
    check('stick T3a: prod=200 p=200 cap=170 → consumption=170 (cap min)', API.stickConsumption() === 170);

    // T4: bonus-точно: consumed=170 (cap), eff = 1 + lit*STEP
    API.setState({ ...API.DEFAULT(), people: 200, woodWorkers: 50, priests: 0, territoryLevel: 1, yieldLevel: 0, literacyLevel: 4, science: 0 });
    const expected = 170 * C().STICK.BONUS_FRACTION * (1 + 4 * C().LIT.STEP);
    check('stick T4: bonus = 170 x 1/3 x eff(lit=4)', Math.abs(API.stickBonusLabor() - expected) < API.EPS());
}

console.log(failures ? (failures + ' FAIL') : 'ALL PASS');
process.exit(failures ? 1 : 0);