// test-growthpertext-boundary: growthPerTick() G1-G10 boundary-тесты.
// Formula: max(0, min(state.people * CONFIG.FOOD.GROWTH_RATE, net))
// P3 generated task — boundary-покрытие: 0 net, малый net, net<1%×p, net>1%×p,
// большие p, NaN, отрицательный net, idempotent, purity.
// v12.479 (test-growthpertext-boundary)

const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, CONFIG, growthPerTick }');

let pass = 0, fail = 0;
function check(name, cond, detail) {
    if (cond) { pass++; console.log('PASS ' + name); }
    else { fail++; console.log('FAIL ' + name + (detail !== undefined ? ' [' + detail + ']' : '')); }
}

const RATE = API.CONFIG.FOOD.GROWTH_RATE; // 0.01
const EPS = API.CONFIG.UI.EPSILON;
const approx = (a, b) => Math.abs(a - b) < EPS;

// === G1: net=0 → 0 (нулевой surplus, min(1%×p, 0)=0) ===
{
    API.setState({ ...API.DEFAULT(), people: 100 });
    check('G1: net=0 → 0', API.growthPerTick(0) === 0);
}

// === G2: малый net (0.001) → net (min(1, 0.001)=0.001, floor в applyGrowth даст 0) ===
{
    API.setState({ ...API.DEFAULT(), people: 100 });
    check('G2: net=0.001 → 0.001 (below cap)', approx(API.growthPerTick(0.001), 0.001));
}

// === G3: net < 1%×p (p=200, net=1.5 < 2) → min=1.5 (net-ветка) ===
{
    API.setState({ ...API.DEFAULT(), people: 200 });
    check('G3: p=200 net=1.5 → 1.5 (net<cap)', approx(API.growthPerTick(1.5), 1.5));
}

// === G4: net > 1%×p (p=100, net=5 > 1) → min=1 (cap-ветка, не 5) ===
{
    API.setState({ ...API.DEFAULT(), people: 100 });
    check('G4: p=100 net=5 → 1 (capped by 1%×p)', approx(API.growthPerTick(5), 1.0));
}

// === G5: большие p (p=1e6, net=50) → 50 (net-ветка при огромном p) ===
{
    API.setState({ ...API.DEFAULT(), people: 1e6 });
    check('G5: p=1e6 net=50 → 50', API.growthPerTick(50) === 50);
}

// === G6: большие p, net > cap (p=1e6, net=2e4 > 1e4) → 1e4 (cap-ветка) ===
{
    API.setState({ ...API.DEFAULT(), people: 1e6 });
    check('G6: p=1e6 net=2e4 → 1e4 (cap)', approx(API.growthPerTick(2e4), 1e4));
}

// === G7: NaN net → NaN (min/cap не ловят NaN; applyGrowth guard netSurplus<=0=false пропускает? → growth NaN < 1 false → state.people += NaN? Проверка контракта) ===
{
    API.setState({ ...API.DEFAULT(), people: 100 });
    const r = API.growthPerTick(NaN);
    check('G7: NaN net → NaN (no guard, contract)', Number.isNaN(r));
}

// === G8: отрицательный net (net=-10) → 0 (max clamp) ===
{
    API.setState({ ...API.DEFAULT(), people: 100 });
    check('G8: net=-10 → 0 (max clamp)', API.growthPerTick(-10) === 0);
}

// === G9: idempotent ×3 (один и тот же вход → один и тот же выход) ===
{
    API.setState({ ...API.DEFAULT(), people: 150 });
    const r1 = API.growthPerTick(1.5);
    const r2 = API.growthPerTick(1.5);
    const r3 = API.growthPerTick(1.5);
    check('G9: idempotent ×3', r1 === r2 && r2 === r3);
}

// === G10: purity — state не мутируется вызовом ===
{
    API.setState({ ...API.DEFAULT(), people: 123 });
    const before = JSON.stringify(API.state());
    API.growthPerTick(42);
    API.growthPerTick(-7);
    check('G10: purity (state unchanged)', JSON.stringify(API.state()) === before);
}

console.log(`\n${pass} passed, ${fail} failed`);
if (fail > 0) process.exit(1);