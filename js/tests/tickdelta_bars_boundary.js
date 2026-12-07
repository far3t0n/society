// test-tickdelta-bars-boundary: renderTickDeltaBars — B1-B10.
// v12.129: bars вынесены из renderTickDeltaFood → renderTickDeltaBars(rowId, ctx).
// flowShare = max(produced, consumption, 1) — бары prod/cons; net = growthShare.
// guard-throw на missing #td-*-fill (CODING_RULES 12).
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ renderTickDeltaBars, growthPerTick, pct, DEFAULT: () => DEFAULT_STATE, EPS: () => CONFIG.UI.EPSILON }');

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

function makeCtx(food) {
    return { state: { tick: 1, people: food.produced, priests: 0, woodWorkers: 0 }, lastTick: { tick: 0, produced: 0, consumption: 0, net: 0, science: 0 }, d: { people: 0, sci: 0 }, noTick: false, food: food };
}

function makeFood(produced, consumption) {
    return { produced: produced, consumption: consumption, netSurplus: produced - consumption, cap: 200, eff: 1.0 };
}

// B1: rowId='produced' → bar width = pct(food.produced, flowShare)
{
    const food = makeFood(100, 60);
    const ctx = makeCtx(food);
    API.renderTickDeltaBars('prod', ctx); // barId из TD_ROWS, не id
    const bar = API.el('td-prod-fill');
    // flowShare = max(100, 60, 1) = 100; pct(100, 100) = 100
    check('B1: produced=100, cons=60 → width=100%', bar.style.width === '100%');
}

// B2: rowId='consumption' → bar width = pct(food.consumption, flowShare)
{
    const food = makeFood(80, 120);
    const ctx = makeCtx(food);
    API.renderTickDeltaBars('cons', ctx); // barId
    const bar = API.el('td-cons-fill');
    // flowShare = max(80, 120, 1) = 120; pct(120, 120) = 100
    check('B2: produced=80, cons=120 → width=100%', bar.style.width === '100%');
}

// B3: rowId='net' → bar width = pct(growthPerTick(net), growthShare)
{
    const food = makeFood(100, 80); // net = 20
    const ctx = makeCtx(food);
    API.renderTickDeltaBars('net', ctx);
    const bar = API.el('td-net-fill');
    // flowShare = max(100, 80, 1) = 100; growthPerTick(20) = min(1%×p, 20); bar = pct(growth, growthShare)
    // growthShare = max(growth, EPS); если growth > 0 → bar > 0
    check('B3: net=20 (surplus) → width > 0%', bar.style.width !== '0%');
}

// B4: net <= 0 → bar width 0% (нет surplus → нет роста)
{
    const food = makeFood(60, 80); // net = -20
    const ctx = makeCtx(food);
    API.renderTickDeltaBars('net', ctx);
    const bar = API.el('td-net-fill');
    // growthPerTick(-20) = max(0, ...) = 0 → width = 0%
    check('B4: net=-20 (deficit) → width=0%', bar.style.width === '0%');
}

// B5: flowShare = max(produced, consumption, 1) — produced > consumption
{
    const food = makeFood(150, 50);
    const ctx = makeCtx(food);
    API.renderTickDeltaBars('prod', ctx);
    const bar = API.el('td-prod-fill');
    // flowShare = max(150, 50, 1) = 150; pct(150, 150) = 100
    check('B5: produced=150 > cons=50 → flowShare=150, width=100%', bar.style.width === '100%');
}

// B6: consumption > produced → flowShare = consumption
{
    const food = makeFood(30, 110);
    const ctx = makeCtx(food);
    API.renderTickDeltaBars('cons', ctx);
    const bar = API.el('td-cons-fill');
    // flowShare = max(30, 110, 1) = 110; pct(110, 110) = 100
    check('B6: cons=110 > prod=30 → flowShare=110, width=100%', bar.style.width === '100%');
}

// B7: produced=0, consumption=0 → flowShare=1 (не 0)
{
    const food = makeFood(0, 0);
    const ctx = makeCtx(food);
    API.renderTickDeltaBars('prod', ctx);
    const bar = API.el('td-prod-fill');
    // flowShare = max(0, 0, 1) = 1; pct(0, 1) = 0
    check('B7: prod=0, cons=0 → flowShare=1, width=0%', bar.style.width === '0%');
}

// B8: produced < consumption, оба > 0 → flowShare = consumption
{
    const food = makeFood(40, 90);
    const ctx = makeCtx(food);
    API.renderTickDeltaBars('prod', ctx);
    const bar = API.el('td-prod-fill');
    // flowShare = max(40, 90, 1) = 90; pct(40, 90) = 44.44...
    const width = parseFloat(bar.style.width);
    check('B8: prod=40 < cons=90 → flowShare=90, width=44.4%', width > 44 && width < 45);
}

// B9: guard-throw — missing #td-bad-fill
{
    const food = makeFood(100, 80);
    const ctx = makeCtx(food);
    let threw = false;
    try {
        API.renderTickDeltaBars('bad', ctx);
    } catch (e) {
        threw = true;
    }
    check('B9: missing #td-bad-fill → throw', threw);
}

// B10: net=0 → growthPerTick(0) = 0 → bar width 0%
{
    const food = makeFood(100, 100); // net = 0
    const ctx = makeCtx(food);
    API.renderTickDeltaBars('net', ctx);
    const bar = API.el('td-net-fill');
    // growthPerTick(0) = max(0, min(1%×p, 0)) = 0 → width = 0%
    check('B10: net=0 → width=0%', bar.style.width === '0%');
}

if (failures) { console.log(failures + ' FAIL'); process.exit(1); }
console.log('ALL PASS');
