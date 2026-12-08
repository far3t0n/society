// test-growth-boundary: growthPerTick/applyGrowth (B12: min(1%×p, net); B5: нет +1/тик вечно).
// CODING_RULES 4: тест на функцию. Фабрика из test_env.js.
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, growthPerTick, applyGrowth, log: () => log, CONFIG: CONFIG }');

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

const rate = API.CONFIG.FOOD.GROWTH_RATE; // 0.01

// --- growthPerTick: min(rate×p, net), max(0, ...) ---
{
    check('growthPerTick T1: net=0 → 0', API.growthPerTick(0) === 0);
}
{
    check('growthPerTick T2: net<0 → 0', API.growthPerTick(-5) === 0);
}
{
    API.setState({ ...API.DEFAULT(), people: 100 });
    // 1%×100 = 1 > 0.5 → min берёт net
    check('growthPerTick T3: net=0.5 < 1%×p=1 → 0.5', API.growthPerTick(0.5) === 0.5);
}
{
    API.setState({ ...API.DEFAULT(), people: 100 });
    // 1%×100 = 1 < 5 → min берёт rate
    check('growthPerTick T4: net=5 > 1%×p=1 → 1', API.growthPerTick(5) === 1);
}
{
    API.setState({ ...API.DEFAULT(), people: 0 });
    check('growthPerTick T5: p=0 → 0 (1%×0=0)', API.growthPerTick(50) === 0);
}

// --- applyGrowth: net<=0 / growth<1 (B12) / growth>=1 ---
{
    API.setState({ ...API.DEFAULT(), people: 100 });
    const before = API.log().length;
    API.applyGrowth({ netSurplus: 0 });
    check('applyGrowth T1: net=0 → p=100, без log', API.state().people === 100 && API.log().length === before);
}
{
    API.setState({ ...API.DEFAULT(), people: 100 });
    const before = API.log().length;
    API.applyGrowth({ netSurplus: -3 });
    check('applyGrowth T1b: net<0 → p=100, без log', API.state().people === 100 && API.log().length === before);
}
{
    API.setState({ ...API.DEFAULT(), people: 100 });
    const before = API.log().length;
    // growth = min(1, 0.5) = 0.5 < 1 → не растёт (B12: floor убивает малые net)
    API.applyGrowth({ netSurplus: 0.5 });
    check('applyGrowth T2: net=0.5 → growth=0.5<1 → p=100, без log (B12)', API.state().people === 100 && API.log().length === before);
}
{
    API.setState({ ...API.DEFAULT(), people: 100 });
    const before = API.log().length;
    // growth = min(1, 5) = 1 ≥ 1 → +1
    API.applyGrowth({ netSurplus: 5 });
    check('applyGrowth T3: net=5 → growth=1 → p=101, log', API.state().people === 101 && API.log().length === before + 1);
}
{
    API.setState({ ...API.DEFAULT(), people: 100 });
    // growth = min(1, 100) = 1 (capped 1%×p) → +1, не +100 (B5: нет +N/тик)
    API.applyGrowth({ netSurplus: 100 });
    check('applyGrowth T4: net=100 → capped 1%×p=1 → p=101', API.state().people === 101);
}
{
    API.setState({ ...API.DEFAULT(), people: 200, territoryLevel: 10, yieldLevel: 0 }); // cap=620, p=200 < cap
    // 1%×200 = 2; net=1.9 > 0 → growth=1.9 → v12.179: только целая часть (floor) → +1 → 201
    API.applyGrowth({ netSurplus: 1.9 });
    check('applyGrowth T5: growth=1.9 → п=201 (v12.179: целые people, floor)', API.state().people === 201);
}

console.log(failures === 0 ? '\nALL PASS' : `\n${failures} FAILURES`);
process.exit(failures === 0 ? 0 : 1);
