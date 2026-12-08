// test-growthpertick-identity: growthPerTick(net) (js/game.js:97) direct unit-coverage
// Formula: max(0, min(state.people * CONFIG.FOOD.GROWTH_RATE, net))
// v12.334 (test-growthpertick-identity): P3 generated task — 0 direct identity-тестов
// (covered indirectly via applygrowth_fractional_boundary, growthpertick_edge_boundary)

const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, CONFIG, growthPerTick }');

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

const EPS = API.CONFIG.UI.EPSILON;
const approx = (a, b) => Math.abs(a - b) < EPS;

// === G1: p=100, net=5 → min(100×0.01=1, 5) = 1.0 (capped by population) ===
{
    API.setState({ ...API.DEFAULT(), people: 100 });
    check('G1: p=100 net=5 → 1.0 (population cap)', approx(API.growthPerTick(5), 1.0));
}

// === G2: p=100, net=0.5 → min(1, 0.5) = 0.5 (below population cap) ===
{
    API.setState({ ...API.DEFAULT(), people: 100 });
    check('G2: p=100 net=0.5 → 0.5 (below cap)', approx(API.growthPerTick(0.5), 0.5));
}

// === G3: p=100, net=0 → min(1, 0) = 0.0 (zero net boundary) ===
{
    API.setState({ ...API.DEFAULT(), people: 100 });
    check('G3: p=100 net=0 → 0.0 (zero boundary)', API.growthPerTick(0) === 0);
}

// === G4: p=100, net=-5 → max(0, min(1, -5)) = 0 (negative net → 0) ===
{
    API.setState({ ...API.DEFAULT(), people: 100 });
    check('G4: p=100 net=-5 → 0.0 (negative clamped)', API.growthPerTick(-5) === 0);
}

// === G5: p=0, net=10 → max(0, min(0, 10)) = 0.0 (zero population) ===
{
    API.setState({ ...API.DEFAULT(), people: 0 });
    check('G5: p=0 net=10 → 0.0 (zero population)', API.growthPerTick(10) === 0);
}

// === G6: p=200, net=100 → min(2, 100) = 2.0 (high population) ===
{
    API.setState({ ...API.DEFAULT(), people: 200 });
    check('G6: p=200 net=100 → 2.0 (high p)', approx(API.growthPerTick(100), 2.0));
}

// === G7: p=1000, net=5 → min(10, 5) = 5.0 (population > net) ===
{
    API.setState({ ...API.DEFAULT(), people: 1000 });
    check('G7: p=1000 net=5 → 5.0 (net-limited)', approx(API.growthPerTick(5), 5.0));
}

// === G8: fractional p=100.5, net=1.005 → min(1.005, 1.005) = 1.005 (exact match) ===
{
    API.setState({ ...API.DEFAULT(), people: 100.5 });
    const expected = 100.5 * 0.01; // 1.005
    check('G8: p=100.5 net=1.005 → 1.005 (fractional)', approx(API.growthPerTick(1.005), expected));
}

// === G9: CONFIG.FOOD.GROWTH_RATE = 0.01 (constant relationship) ===
{
    check('G9: CONFIG.FOOD.GROWTH_RATE === 0.01', API.CONFIG.FOOD.GROWTH_RATE === 0.01);
}

// === G10: idempotent ×2 (same result for same input) ===
{
    API.setState({ ...API.DEFAULT(), people: 150 });
    const g1 = API.growthPerTick(1.5);
    const g2 = API.growthPerTick(1.5);
    check('G10: idempotent (same input → same output)', g1 === g2);
}

// === G11: pure function (state not mutated, return value stable) ===
{
    API.setState({ ...API.DEFAULT(), people: 120 });
    const before = JSON.stringify(API.state());
    API.growthPerTick(1.2);
    const after = JSON.stringify(API.state());
    check('G11: pure function (state unchanged)', before === after);
}

// === G12: monotonicity — net↑ → growth↑ (until cap), p↑ → cap↑ ===
{
    API.setState({ ...API.DEFAULT(), people: 100 });
    const g05 = API.growthPerTick(0.5);
    const g10 = API.growthPerTick(1.0);
    check('G12a: net 0.5 < 1.0 → growth 0.5 < 1.0', g05 < g10);

    API.setState({ ...API.DEFAULT(), people: 200 });
    const cap100 = API.growthPerTick(100);
    API.setState({ ...API.DEFAULT(), people: 300 });
    const cap200 = API.growthPerTick(100);
    check('G12b: p 200 < 300 → cap 2.0 < 3.0', cap100 < cap200);
}

console.log(`\n=== test-growthpertick-identity: ${12 - failures} PASS, ${failures} FAIL ===`);
process.exit(failures > 0 ? 1 : 0);