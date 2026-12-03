// v12.140: stick.js boundary — ДРОБНЫЙ cap (yield) в cap-limited branch stickConsumption.
// Глобал «Проблемы: cap, палки». stickConsumption = min(prod, p, cap): cap-limited (cap < prod, cap < p)
// с ЦЕЛЫМ cap покрыто stickfoodcap_boundary T3 (121.2 @yld1, people-limited branch).
// ДРОБНЫЙ cap в cap-limited branch (prod > cap, p > cap) — gap.
// Факт (код не тронут): consumption = cap (дробный, не floor/round), bonus = cap/3 (дробный),
// produced = min(cap, p×eff+bonus) = cap (wall), net = cap - p (deficit при p > cap). F1-F10.
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, CONFIG: () => CONFIG, EPS: () => CONFIG.UI.EPSILON, stickProduction, stickConsumption, stickBonusLabor, foodCapSlots, computeFood, getLaborEff }');

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}
const EPS = API.EPS(); // v12.131: EPS из CONFIG (единая точка)
const approx = (a, b) => Math.abs(a - b) < EPS;
// st(people, ww, terr, yld, extra) — cap-limited: cap < prod, cap < p
const st = (people, ww, terr, yld, extra = {}) => API.setState({ ...API.DEFAULT(), people, woodWorkers: ww, priests: 0, territoryLevel: terr, yieldLevel: yld, literacyLevel: 0, science: 0, ...extra });

// F1: cap-limited branch — дробный cap (yield): consumption = cap (дробный)
{
    st(300, 50, 0, 1); // cap=120×1.01=121.2, prod=min(200,300)=200, p=300 → cap < prod, cap < p → cap-limited
    check('F1a: cap terr0/yld1 = 121.2 (дробный)', approx(API.foodCapSlots(), 121.2));
    check('F1b: prod=200 > cap=121.2 (cap-limited)', API.stickProduction() === 200);
    check('F1c: consumption=121.2 (дробный cap, cap-limited)', approx(API.stickConsumption(), 121.2));
}

// F2: consumption ≠ floor(cap) (дробный, не floor/round)
{
    st(300, 50, 0, 1);
    check('F2a: consumption ≠ floor(121.2)=121', API.stickConsumption() !== 121);
    check('F2b: consumption ≠ round(121.2)=121', API.stickConsumption() !== 121);
}

// F3: consumption ≠ p и ≠ prod (cap-limited: min = cap)
{
    st(300, 50, 0, 1);
    check('F3a: consumption ≠ p=300 (cap < p)', API.stickConsumption() !== 300);
    check('F3b: consumption ≠ prod=200 (cap < prod)', API.stickConsumption() !== 200);
}

// F4: bonus — дробный (consumed × 1/3 × eff, eff=1): bonus = cap/3 (дробный)
{
    st(300, 50, 0, 1);
    check('F4a: bonus=121.2/3 (дробный cap-плато)', approx(API.stickBonusLabor(), 121.2 / 3));
    check('F4b: bonus ≠ floor(cap)/3=121/3', !approx(API.stickBonusLabor(), 121 / 3));
}

// F5: computeFood — wall (p > cap): produced = cap (дробный), net = cap - p (deficit)
{
    st(300, 50, 0, 1);
    const f = API.computeFood();
    check('F5a: produced=cap=121.2 (wall: p>cap → produced=cap, дробный)', approx(f.produced, 121.2));
    check('F5b: net=121.2-300=-178.8 (deficit: p>cap)', approx(f.netSurplus, 121.2 - 300));
    check('F5c: net < 0 (deficit при p>cap)', f.netSurplus < 0);
}

// F6: дробный cap + lit (eff>1): bonus = consumed × 1/3 × eff (дробный × eff), produced=cap (wall)
{
    st(300, 50, 0, 1, { literacyLevel: 10 }); // eff=1.1
    check('F6a: eff=1.1 (lit=10)', approx(API.getLaborEff(), 1.1));
    check('F6b: consumption=121.2 (cap не зависит от lit)', approx(API.stickConsumption(), 121.2));
    check('F6c: bonus=121.2/3×1.1 (дробный × eff)', approx(API.stickBonusLabor(), 121.2 / 3 * 1.1));
    const f = API.computeFood();
    check('F6d: produced=cap=121.2 (wall: p>cap, eff не пробивает cap)', approx(f.produced, 121.2));
}

// F7: monotonicity по yld — cap rising → consumption rising (cap-limited)
{
    const c0 = (y) => { st(300, 50, 0, y); return API.stickConsumption(); };
    const c0v = c0(1), c1v = c0(5), c2v = c0(10);
    check('F7a: monotonicity yld 1<5<10 → cons rising', c0v < c1v && c1v < c2v);
    check('F7b: cons(yld1)=121.2', approx(c0v, 121.2));
    check('F7c: cons(yld5)=126 (120×1.05)', approx(c1v, 126));
    check('F7d: cons(yld10)=132 (120×1.10)', approx(c2v, 132));
}

// F8: monotonicity по terr — cap rising → consumption rising (cap-limited)
{
    const c0 = (t) => { st(300, 80, t, 0); return API.stickConsumption(); }; // ww=80 → prod=320 > cap для terr1-3
    const c0v = c0(1), c1v = c0(2), c2v = c0(3);
    check('F8a: monotonicity terr 1<2<3 → cons rising', c0v < c1v && c1v < c2v);
    check('F8b: cons(terr1)=170 (120+50)', approx(c0v, 170));
    check('F8c: cons(terr2)=220 (120+100)', approx(c1v, 220));
    check('F8d: cons(terr3)=270 (120+150)', approx(c2v, 270));
}

// F9: cap-limited boundary — prod vs cap (boundary: prod < cap → prod-limited, prod > cap → cap-limited)
{
    st(200, 30, 0, 1); // cap=121.2, prod=min(120,200)=120, p=200 → prod < cap → prod-limited
    check('F9a: prod=120 < cap=121.2 (prod-limited, не cap-limited)', API.stickConsumption() === 120);
    st(200, 31, 0, 1); // cap=121.2, prod=min(124,200)=124, p=200 → cap < prod → cap-limited
    check('F9b: prod=124 > cap=121.2 (cap-limited)', approx(API.stickConsumption(), 121.2));
}

// F10: invariance — consumption ≤ cap (cap-limited: consumption = cap)
{
    let ok = true;
    for (const [p, ww, t, y] of [[300,50,0,1],[200,40,1,5],[500,60,2,10],[150,35,0,3]]) {
        st(p, ww, t, y);
        const cap = API.foodCapSlots();
        const cons = API.stickConsumption();
        if (cons > cap + EPS) ok = false;
    }
    check('F10: cons ≤ cap для 4 cap-limited states', ok);
}

console.log('stick_capfrac_boundary.js: ' + (failures === 0 ? 'ALL PASS' : failures + ' FAIL'));
process.exit(failures ? 1 : 0);
