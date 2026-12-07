// test-tickdelta-bars-edge-boundary: renderTickDeltaBars — edge cases E1-E15.
// v12.308: gap analysis — tickdelta_bars_boundary.js B1-B13 покрывает happy-path + sci-ветку;
// этот файл добавляет boundary-кейсы: нулевые/отрицательные/дробные значения,
// guard-throw на разные id, независимость баров, idempotency.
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

// E1: produced=0, consumption>0 → prod-bar width=0%
{
    const food = makeFood(0, 50);
    const ctx = makeCtx(food);
    API.renderTickDeltaBars('prod', ctx);
    const bar = API.el('td-prod-fill');
    check('E1: prod=0, cons=50 → width=0%', bar.style.width === '0%');
}

// E2: consumption=0, produced>0 → cons-bar width=0%
{
    const food = makeFood(80, 0);
    const ctx = makeCtx(food);
    API.renderTickDeltaBars('cons', ctx);
    const bar = API.el('td-cons-fill');
    check('E2: cons=0, prod=80 → width=0%', bar.style.width === '0%');
}

// E3: produced=0, consumption=0 → все бары 0%
{
    const food = makeFood(0, 0);
    const ctx = makeCtx(food);
    API.renderTickDeltaBars('prod', ctx);
    API.renderTickDeltaBars('cons', ctx);
    API.renderTickDeltaBars('net', ctx);
    check('E3: prod=0, cons=0 → prod=0%', API.el('td-prod-fill').style.width === '0%');
    check('E3: prod=0, cons=0 → cons=0%', API.el('td-cons-fill').style.width === '0%');
    check('E3: prod=0, cons=0 → net=0%', API.el('td-net-fill').style.width === '0%');
}

// E4: very large produced (1e6) → flowShare=1e6, prod=100%
{
    const food = makeFood(1e6, 5e5);
    const ctx = makeCtx(food);
    API.renderTickDeltaBars('prod', ctx);
    check('E4: prod=1e6 > cons=5e5 → flowShare=1e6, prod=100%', API.el('td-prod-fill').style.width === '100%');
    API.renderTickDeltaBars('cons', ctx);
    check('E4: cons=5e5 / flowShare=1e6 → width=50%', API.el('td-cons-fill').style.width === '50%');
}

// E5: very small produced (0.1) → flowShare=max(0.1, 1)=1, width=10%
{
    const food = makeFood(0.1, 0.5);
    const ctx = makeCtx(food);
    API.renderTickDeltaBars('prod', ctx);
    const width = parseFloat(API.el('td-prod-fill').style.width);
    check('E5: prod=0.1, cons=0.5 → flowShare=1, width=10%', width > 9 && width < 11);
}

// E6: net > 0, large surplus → growth capped at 1%×p
{
    const food = makeFood(200, 50); // net = 150
    const ctx = makeCtx(food);
    API.renderTickDeltaBars('net', ctx);
    const width = parseFloat(API.el('td-net-fill').style.width);
    // growthPerTick(150) = min(1%×200, 150) = min(2, 150) = 2
    // share = max(2, EPS) = 2; pct(2, 2) = 100
    check('E6: net=150 (surplus) → growth capped at 1%×p=2, width=100%', width > 99 && width < 101);
}

// E7: net < 0 → width=0% (нет роста)
{
    const food = makeFood(30, 100); // net = -70
    const ctx = makeCtx(food);
    API.renderTickDeltaBars('net', ctx);
    check('E7: net=-70 → growth=0, width=0%', API.el('td-net-fill').style.width === '0%');
}

// E8: produced=100, consumption=100 → net=0, все бары стабильны
{
    const food = makeFood(100, 100);
    const ctx = makeCtx(food);
    API.renderTickDeltaBars('prod', ctx);
    API.renderTickDeltaBars('cons', ctx);
    API.renderTickDeltaBars('net', ctx);
    check('E8: prod=cons=100 → prod=100%', API.el('td-prod-fill').style.width === '100%');
    check('E8: prod=cons=100 → cons=100%', API.el('td-cons-fill').style.width === '100%');
    check('E8: prod=cons=100 → net=0% (net=0)', API.el('td-net-fill').style.width === '0%');
}

// E9: idempotent — повторный вызов не меняет width
{
    const food = makeFood(120, 80);
    const ctx = makeCtx(food);
    API.renderTickDeltaBars('prod', ctx);
    const width1 = API.el('td-prod-fill').style.width;
    API.renderTickDeltaBars('prod', ctx);
    const width2 = API.el('td-prod-fill').style.width;
    check('E9: idempotent ×2 → width стабилен', width1 === width2);
}

// E10: независимость баров — prod-bar не влияет на cons-bar
{
    const food = makeFood(150, 50);
    const ctx = makeCtx(food);
    API.renderTickDeltaBars('prod', ctx);
    const prodWidth = API.el('td-prod-fill').style.width;
    API.renderTickDeltaBars('cons', ctx);
    const consWidth = API.el('td-cons-fill').style.width;
    // flowShare = max(150, 50, 1) = 150; cons=50/150=33.33
    check('E10: prod=150 → prod=100%', prodWidth === '100%');
    check('E10: cons=50 → cons=33.3%', parseFloat(consWidth) > 32 && parseFloat(consWidth) < 34);
}

// E11: guard-throw на missing id
{
    const food = makeFood(100, 80);
    const ctx = makeCtx(food);
    let threw = false;
    try {
        API.renderTickDeltaBars('nonexistent', ctx);
    } catch (e) {
        threw = true;
    }
    check('E11: missing #td-nonexistent-fill → throw', threw);
}

// E12: sci-bar — независим от prod/cons (не мутируется при вызове prod/cons)
{
    const food = makeFood(100, 60);
    const ctx = makeCtx(food);
    const sciBar = API.el('td-sci-fill');
    const sciBefore = sciBar.style.width;
    API.renderTickDeltaBars('prod', ctx);
    API.renderTickDeltaBars('cons', ctx);
    check('E12: sci-bar не мутируется при вызове prod/cons', sciBar.style.width === sciBefore);
}

// E13: net-bar — growth capped, но > 0 при surplus
{
    const food = makeFood(500, 100); // net = 400
    const ctx = makeCtx(food);
    API.renderTickDeltaBars('net', ctx);
    const width = parseFloat(API.el('td-net-fill').style.width);
    // growthPerTick(400) = min(1%×500, 400) = min(5, 400) = 5
    // share = max(5, EPS) = 5; pct(5, 5) = 100
    check('E13: net=400 → growth=5, width=100%', width > 99 && width < 101);
}

// E14: fractional produced/consumption — width дробный
{
    const food = makeFood(45.5, 60.2);
    const ctx = makeCtx(food);
    API.renderTickDeltaBars('prod', ctx);
    const width = parseFloat(API.el('td-prod-fill').style.width);
    // flowShare = max(45.5, 60.2, 1) = 60.2; pct(45.5, 60.2) = 75.58...
    check('E14: fractional prod=45.5, cons=60.2 → width=75.6%', width > 74 && width < 76);
}

// E15: ctx.food — бары используют food из ctx, не state
{
    const food1 = makeFood(100, 50);
    const food2 = makeFood(80, 80);
    const ctx1 = makeCtx(food1);
    const ctx2 = makeCtx(food2);
    API.renderTickDeltaBars('prod', ctx1);
    const width1 = API.el('td-prod-fill').style.width;
    API.renderTickDeltaBars('prod', ctx2);
    const width2 = API.el('td-prod-fill').style.width;
    // ctx1: flowShare=100, prod=100 → 100%; ctx2: flowShare=80, prod=80 → 100%
    check('E15: ctx.food independence — оба 100% (разные food)', width1 === '100%' && width2 === '100%');
}

if (failures) { console.log(failures + ' FAIL'); process.exit(1); }
console.log('ALL PASS');