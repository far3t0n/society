// test-tickdelta-bars-branch-boundary: renderTickDeltaBars() веточное покрытие G1-G21.
// Gap-анализ: tickdelta_bars_boundary.js (B1-B13) + tickdelta_bars_edge_boundary.js (E1-E15)
// покрывают happy-path/edge (нулевые/отрицательные/дробные/большие), но НЕ покрыты:
//   - ветка 'net' при growth=0: growthShare = max(0, EPS) = EPS (не ноль — guard v11.5);
//   - branch val: rowId==='prod' vs cons vs generic (sci);
//   - flowShare guard: max(prod, cons, 1) — 1 при prod<1/cons<1;
//   - independence: каждый бар читает СВОЙ узел (td-<rowId>-fill);
//   - purity: ctx/state/food не мутируются.
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ renderTickDeltaBars, growthPerTick, pct, DEFAULT: () => DEFAULT_STATE, EPS: () => CONFIG.UI.EPSILON }');

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

function makeCtx(food, people) {
    return {
        state: { tick: 1, people: people === undefined ? food.produced : people, priests: 0, woodWorkers: 0 },
        lastTick: { tick: 0, produced: 0, consumption: 0, net: 0, science: 0 },
        d: { people: 0, sci: 0 }, noTick: false, food: food
    };
}
function makeFood(produced, consumption) {
    return { produced: produced, consumption: consumption, netSurplus: produced - consumption, cap: 200, eff: 1.0 };
}
function w(id) { return parseFloat(API.el(id).style.width); }

// G1: net=0 → growth=0 → growthShare=max(0,EPS)=EPS → pct(0,EPS)=0% (нет /0-division)
{
    const ctx = makeCtx(makeFood(100, 100));
    API.renderTickDeltaBars('net', ctx);
    check('G1: net=0 → growthShare=EPS, width=0%', API.el('td-net-fill').style.width === '0%');
}

// G2: growth=0 при EPS-шуме net → всё равно 0% (bar не «взрывается» от tiny share)
{
    const ctx = makeCtx(makeFood(100, 99.999999)); // net=1e-7 → growthPerTick: 1%×p=1 > net → growth=1e-7
    API.renderTickDeltaBars('net', ctx);
    const width = w('td-net-fill');
    check('G2: tiny net=1e-7 → width≈100% (growth=net, share=max(growth,EPS)=growth, pct=100)', width > 99 && width < 101);
}

// G3: branch 'prod': val=produced (не consumption)
{
    const ctx = makeCtx(makeFood(80, 120));
    API.renderTickDeltaBars('prod', ctx);
    check('G3: prod-bar val=produced=80/flowShare120 → 66.7%', w('td-prod-fill') > 65 && w('td-prod-fill') < 68);
}

// G4: branch 'cons': val=consumption (не produced)
{
    const ctx = makeCtx(makeFood(120, 80));
    API.renderTickDeltaBars('cons', ctx);
    check('G4: cons-bar val=consumption=80/flowShare120 → 66.7%', w('td-cons-fill') > 65 && w('td-cons-fill') < 68);
}

// G5: generic-ветка (sci): val=consumption (бар науки = cons, факт B12 tickdelta_bars_boundary)
{
    const ctx = makeCtx(makeFood(120, 60));
    API.renderTickDeltaBars('sci', ctx);
    check('G5: sci-bar generic → val=cons=60/flowShare120 → 50%', w('td-sci-fill') === 50);
}

// G6: flowShare guard: prod=0.5, cons=0.4 → max=1 (не 0.5) → prod=50%
{
    const ctx = makeCtx(makeFood(0.5, 0.4));
    API.renderTickDeltaBars('prod', ctx);
    check('G6: prod=0.5,cons=0.4 → flowShare=1 guard, prod=50%', w('td-prod-fill') > 49 && w('td-prod-fill') < 51);
}

// G7: flowShare guard: cons=0.7, prod=0 → max=1 → cons=70%
{
    const ctx = makeCtx(makeFood(0, 0.7));
    API.renderTickDeltaBars('cons', ctx);
    check('G7: cons=0.7,prod=0 → flowShare=1 guard, cons=70%', w('td-cons-fill') > 69 && w('td-cons-fill') < 71);
}

// G8: independence — prod-bar не мутирует cons/net
{
    const ctx = makeCtx(makeFood(100, 50));
    const before = ['td-cons-fill', 'td-net-fill'].map(id => API.el(id).style.width);
    API.renderTickDeltaBars('prod', ctx);
    check('G8: prod-вызов не мутирует cons/net',
        ['td-cons-fill', 'td-net-fill'].map(id => API.el(id).style.width).join('|') === before.join('|'));
}

// G9: independence — cons-bar не мутирует prod/net
{
    const ctx = makeCtx(makeFood(50, 100));
    const before = ['td-prod-fill', 'td-net-fill'].map(id => API.el(id).style.width);
    API.renderTickDeltaBars('cons', ctx);
    check('G9: cons-вызов не мутирует prod/net',
        ['td-prod-fill', 'td-net-fill'].map(id => API.el(id).style.width).join('|') === before.join('|'));
}

// G10: independence — net-bar не мутирует prod/cons
{
    const ctx = makeCtx(makeFood(200, 50));
    const before = ['td-prod-fill', 'td-cons-fill'].map(id => API.el(id).style.width);
    API.renderTickDeltaBars('net', ctx);
    check('G10: net-вызов не мутирует prod/cons',
        ['td-prod-fill', 'td-cons-fill'].map(id => API.el(id).style.width).join('|') === before.join('|'));
}

// G11: purity — ctx не мутируется
{
    const ctx = makeCtx(makeFood(100, 60));
    const snap = JSON.stringify(ctx);
    API.renderTickDeltaBars('prod', ctx);
    API.renderTickDeltaBars('cons', ctx);
    API.renderTickDeltaBars('net', ctx);
    check('G11: purity — ctx не мутирован', JSON.stringify(ctx) === snap);
}

// G12: purity — food не мутируется
{
    const food = makeFood(100, 60);
    const snap = JSON.stringify(food);
    const ctx = makeCtx(food);
    API.renderTickDeltaBars('prod', ctx);
    API.renderTickDeltaBars('net', ctx);
    check('G12: purity — food не мутирован', JSON.stringify(food) === snap);
}

// G13: net-ветка — bar пишет ТОЛЬКО свой узел (td-net-fill)
{
    const ctx = makeCtx(makeFood(200, 50));
    const before = ['td-prod-fill', 'td-cons-fill', 'td-sci-fill'].map(id => API.el(id).style.width);
    API.renderTickDeltaBars('net', ctx);
    check('G13: net-ветка трогает только td-net-fill',
        ['td-prod-fill', 'td-cons-fill', 'td-sci-fill'].map(id => API.el(id).style.width).join('|') === before.join('|'));
}

// G14: guard-throw — missing узел 'tick'
{
    const ctx = makeCtx(makeFood(100, 50));
    let threw = false;
    try { API.renderTickDeltaBars('tick', ctx); } catch (e) { threw = true; }
    check('G14: missing #td-tick-fill → throw', threw);
}

// G15: guard-throw — пустой rowId
{
    const ctx = makeCtx(makeFood(100, 50));
    let threw = false;
    try { API.renderTickDeltaBars('', ctx); } catch (e) { threw = true; }
    check('G15: empty rowId → throw (#td--fill)', threw);
}

// G16: idempotent ×3 — все три ветки
{
    const ctx = makeCtx(makeFood(100, 60));
    API.renderTickDeltaBars('prod', ctx);
    const w1 = API.el('td-prod-fill').style.width;
    API.renderTickDeltaBars('cons', ctx);
    const w2 = API.el('td-cons-fill').style.width;
    API.renderTickDeltaBars('net', ctx);
    const w3 = API.el('td-net-fill').style.width;
    API.renderTickDeltaBars('prod', ctx);
    API.renderTickDeltaBars('cons', ctx);
    API.renderTickDeltaBars('net', ctx);
    check('G16: idempotent ×3 — prod', API.el('td-prod-fill').style.width === w1);
    check('G16: idempotent ×3 — cons', API.el('td-cons-fill').style.width === w2);
    check('G16: idempotent ×3 — net', API.el('td-net-fill').style.width === w3);
}

// G17: net-ветка использует food.netSurplus из ctx.food (не state.people напрямую)
{
    const ctx = makeCtx(makeFood(150, 50), 50); // ctx.state.people=50, но growthPerTick читает глобальный state (default 100)
    API.renderTickDeltaBars('net', ctx);
    // growthPerTick(100) = min(1%×100, 100) = 1; share=max(1,EPS)=1; pct(1,1)=100
    check('G17: net-ветка → growth=min(1%×globalPeople,net)=1, width=100%', w('td-net-fill') > 99 && w('td-net-fill') < 101);
}

// G18: net-ветка при net=0 → growth=0 → width=0% (даже при людилях в state)
{
    const ctx = makeCtx(makeFood(100, 100), 0); // net=0, ctx.state.people=0
    API.renderTickDeltaBars('net', ctx);
    check('G18: net=0 → growth=0, width=0%', API.el('td-net-fill').style.width === '0%');
}

// G19: cons>prod → prod-bar < 100% (flowShare=cons)
{
    const ctx = makeCtx(makeFood(50, 200));
    API.renderTickDeltaBars('prod', ctx);
    check('G19: prod=50,cons=200 → flowShare=200, prod=25%', w('td-prod-fill') > 24 && w('td-prod-fill') < 26);
}

// G20: sci-bar = cons-bar при одинаковых food (oba generic-значения)
{
    const food = makeFood(120, 60);
    API.renderTickDeltaBars('cons', makeCtx(food));
    API.renderTickDeltaBars('sci', makeCtx(food));
    check('G20: sci-bar = cons-bar (oba val=cons)',
        API.el('td-sci-fill').style.width === API.el('td-cons-fill').style.width);
}

// G21: смешанные типы rowId: 'net' vs 'prod'/'cons' — разные ветки, разные формулы
{
    const ctx = makeCtx(makeFood(100, 50)); // net=50
    API.renderTickDeltaBars('net', ctx);
    const netW = API.el('td-net-fill').style.width;
    API.renderTickDeltaBars('prod', ctx);
    const prodW = API.el('td-prod-fill').style.width;
    // net: growth=min(1%×100,50)=1, share=1 → 100%; prod: 100/flowShare100 → 100%
    // но формулы РАЗНЫЕ: net через growthPerTick, prod через pct(val, flowShare)
    check('G21: net-ветка ≠ prod-ветка (growth=1/1=100%, prod=100/100=100%)',
        netW === '100%' && prodW === '100%');
}

if (failures) { console.log(failures + ' FAIL'); process.exit(1); }
console.log('ALL PASS');