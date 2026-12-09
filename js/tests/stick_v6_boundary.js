// v12.125: stick.js boundary v6 — cap-ветка stickConsumption через territory/yield.
// Gap v12.124: cap-ветка T2 (stick_v5_boundary) — только cap=120 (terr0/yld0 base).
// Не покрыты: territoryCapSlots (120+50×terr), дробный cap через yield (120×1.01×(1+50t×0.01)).
// Механика не тронута — только тесты (глобал «Проблемы: cap, палки»).
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, stickConsumption, stickBonusLabor, foodCapSlots, territoryCapSlots, computeFood }');

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}
const EPS = (() => { const P = makeAPI(null, '{ EPS: () => CONFIG.UI.EPSILON }'); return P.EPS(); })(); // v12.131: EPS из CONFIG (единая точка; v12.125: 1e-6 float64 drift)
const approx = (a, b) => Math.abs(a - b) < EPS;

// T1: territoryCapSlots — 120 + 50×terr (120, 170, 220, 600 @terr10)
{
    API.setState({ ...API.DEFAULT(), territoryLevel: 0 });
    check('T1a: territoryCapSlots terr0 → 120', API.territoryCapSlots(0) === 120);
    check('T1b: territoryCapSlots terr1 → 170', API.territoryCapSlots(1) === 170);
    check('T1c: territoryCapSlots terr10 → 620 (120+50×10)', API.territoryCapSlots(10) === 620);
}

// T2: stickConsumption — cap-ветка при cap=170 (terr1)
{
    // terr1: cap=170. ww=50 p=300: prod=min(200,300)=200 > 170 → cap-wall 170
    API.setState({ ...API.DEFAULT(), people: 300, woodWorkers: 50, territoryLevel: 1, yieldLevel: 0 });
    check('T2a: cap terr1 = 170', API.foodCapSlots() === 170);
    check('T2b: consumption ww=50 p=300 terr1 → 170 (cap-wall)', API.stickConsumption() === 170);
    // ровно boundary: ww=42 → prod=168 < 170 → prod-ветка (не cap)
    API.setState({ ...API.state(), woodWorkers: 42 });
    check('T2c: ww=42 → 168 (prod < cap, не cap-wall)', API.stickConsumption() === 168);
    // ww=43 → prod=172 > 170 → cap-wall (минимальный ww для cap)
    API.setState({ ...API.state(), woodWorkers: 43 });
    check('T2d: ww=43 → 170 (cap-wall, prod=172)', API.stickConsumption() === 170);
}

// T3: stickConsumption — дробный cap через yield (120 × 1.01 = 121.2 @terr0/yld1)
{
    API.setState({ ...API.DEFAULT(), people: 300, woodWorkers: 40, territoryLevel: 0, yieldLevel: 1 });
    check('T3a: cap terr0/yld1 = 121.2 (дробный)', approx(API.foodCapSlots(), 121.2));
    // prod=160 > 121.2 → cap-wall, consumption = 121.2 (дробный)
    check('T3b: consumption ww=40 p=300 yld1 → 121.2 (дробный cap)', approx(API.stickConsumption(), 121.2));
    // bonus = 121.2 × 1/3 × 1.0 (eff=1, lit=0)
    check('T3c: bonus = 121.2/3 (дробный cap-плато)', approx(API.stickBonusLabor(), 121.2 / 3));
    // yld10: cap=120×1.1=132
    API.setState({ ...API.state(), yieldLevel: 10 });
    check('T3d: cap yld10 = 132', approx(API.foodCapSlots(), 132));
    check('T3e: consumption yld10 → 132 (cap-wall)', API.stickConsumption() === 132);
}

// T4: computeFood — stick-bonus (consumed=ww×4) vs cap (terr0=120 vs terr1=170)
// v12.680 (task 179 fix): produced = min(cap, foodLabor × eff + stickCons × 1/3 × eff).
// foodLabor = laborTotal - ww - priests. laborTotal = people × eff (eff=1 при lit=0).
{
    // p=120 ww=10 terr0: foodLabor=110, stickCons=min(40,120,120)=40, bonus=13.33 → rawLabor=123.33 > cap=120 → produced=120, net=0
    API.setState({ ...API.DEFAULT(), people: 120, woodWorkers: 10, priests: 0, territoryLevel: 0, yieldLevel: 0 });
    let f = API.computeFood();
    check('T4a: terr0 p=120 ww=10 → produced=120 (cap-wall)', approx(f.produced, 120));
    check('T4b: terr0 → net=0 (bonus сгорает)', approx(f.netSurplus, 0));
    // terr1: cap=170. p=120 ww=10: foodLabor=110, stickCons=40, bonus=13.33 → rawLabor=123.33 < 170 → produced=123.33, net=+3.33
    API.setState({ ...API.state(), territoryLevel: 1 });
    f = API.computeFood();
    check('T4c: terr1 p=120 ww=10 → produced=123.33 (bonus под cap 170)', approx(f.produced, 110 + 40/3));
    check('T4d: terr1 → net=+3.33', approx(f.netSurplus, 110 + 40/3 - 120));
    // p=170 terr1 ww=10: foodLabor=160, stickCons=min(40,170,170)=40, bonus=13.33 → rawLabor=173.33 > 170 → produced=170, net=0
    API.setState({ ...API.state(), people: 170 });
    f = API.computeFood();
    check('T4e: terr1 p=170 ww=10 → produced=170 (cap-wall)', approx(f.produced, 170));
    check('T4f: terr1 p=170 → net=0', approx(f.netSurplus, 0));
}

process.exit(failures === 0 ? 0 : 1);
