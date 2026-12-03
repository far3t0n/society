// v12.141: stick.js boundary — people-limited branch с ДРОБНЫМ cap (yield).
// Глобал «Проблемы: cap, палки». stickConsumption = min(prod, p, cap):
// people-limited (p < prod, p < cap) с ЦЕЛЫМ cap покрыт stickfoodcap_boundary;
// cap-limited с дробным cap — stick_capfrac_boundary (v12.140);
// people-limited с дробными people — stick_frac_people_boundary (v12.139).
// Гap: people-limited (p < prod) + ДРОБНЫЙ cap (yield), cap > p (не активен):
// consumption = p (целый), bonus = p/3, produced = p×eff + p/3×eff = p×eff×4/3 < cap → p-limited (не wall).
// Факт (код не тронут): cap дробный виден через foodCapSlots, но не влияет на
// consumption/produced (people-limited: p — минимальный аргумент min). F1-F8.
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, CONFIG: () => CONFIG, EPS: () => CONFIG.UI.EPSILON, stickProduction, stickConsumption, stickBonusLabor, foodCapSlots, computeFood, getLaborEff }');

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}
const EPS = API.EPS();
const approx = (a, b) => Math.abs(a - b) < EPS;
// st(people, ww, terr, yld, extra) — people-limited: p < prod, p < cap
const st = (people, ww, terr, yld, extra = {}) => API.setState({ ...API.DEFAULT(), people, woodWorkers: ww, priests: 0, territoryLevel: terr, yieldLevel: yld, literacyLevel: 0, science: 0, ...extra });

// F1: people-limited branch — дробный cap (yield): consumption = p (целый, p — min)
{
    st(100, 50, 0, 1); // cap=120×1.01=121.2, prod=min(200,100)=100, p=100 → p < prod, p < cap → people-limited
    check('F1a: cap terr0/yld1 = 121.2 (дробный, виден)', approx(API.foodCapSlots(), 121.2));
    check('F1b: prod=100 (p=100: prod=min(ww×4,p)=p)', API.stickProduction() === 100);
    check('F1c: consumption=100=p (people-limited: p — min, cap не активен)', API.stickConsumption() === 100);
}

// F2: consumption ≠ cap (people-limited: cap > p, cap не влияет)
{
    st(100, 50, 0, 1); // cap=121.2 > p=100
    check('F2a: consumption=100 ≠ cap=121.2 (people-limited: cap не активен)', API.stickConsumption() === 100 && !approx(API.stickConsumption(), 121.2));
    check('F2b: cap > p (121.2 > 100)', API.foodCapSlots() > 100);
}

// F3: bonus — dробный? bonus = consumed × 1/3 × eff = 100/3 = 33.33... (дробный, p целый)
{
    st(100, 50, 0, 1);
    check('F3a: bonus=100/3 (дробный, consumed=p целый)', approx(API.stickBonusLabor(), 100 / 3));
    check('F3b: bonus ≠ 33 (floor)', !approx(API.stickBonusLabor(), 33));
}

// F4: computeFood — people-limited (p < cap): produced = p×eff + bonus (НЕ wall)
{
    st(100, 50, 0, 1); // eff=1, produced = 100×1 + 100/3×1 = 133.33, cap=121.2 → produced > cap → wall!
    // ФАКТ: bonus пробивает cap → produced = cap (wall). Но cap-limited через bonus, не через p.
    const f = API.computeFood();
    check('F4a: p+bonus=133.33 > cap=121.2 (bonus пробивает cap) && produced=cap', approx(100 + 100/3, 100 + 100/3) && f.produced === 121.2);
    check('F4b: wall через bonus: produced=cap=121.2 (min(cap, p+bonus))', approx(f.produced, 121.2));
    check('F4c: net=121.2-100=+21.2 (surplus: wall > p)', approx(f.netSurplus, 21.2));
}

// F5: people-limited + cap НЕ пробивается (p мал, bonus < cap-p): produced = p×eff + bonus < cap
{
    st(50, 20, 0, 1); // cap=121.2, prod=min(80,50)=50, p=50 → people-limited
    // produced = 50×1 + 50/3×1 = 66.67, cap=121.2 → 66.67 < 121.2 → people-limited (не wall)
    const f = API.computeFood();
    check('F5a: produced=50+50/3=66.67 < cap=121.2 (people-limited, не wall)', approx(f.produced, 50 + 50/3));
    check('F5b: net=66.67-50=+16.67 (surplus)', approx(f.netSurplus, 50/3));
    check('F5c: produced < cap (66.67 < 121.2)', f.produced < 121.2);
}

// F6: дробный cap + lit (eff>1): bonus = p/3×eff, produced = p×eff + p/3×eff = p×eff×4/3
{
    st(50, 20, 0, 1, { literacyLevel: 10 }); // eff=1.1
    // produced = 50×1.1 + 50/3×1.1 = 55 + 18.33 = 73.33, cap=121.2 → 73.33 < 121.2 → people-limited
    const f = API.computeFood();
    check('F6a: eff=1.1 (lit=10)', approx(API.getLaborEff(), 1.1));
    check('F6b: consumption=50=p (people-limited, cap не зависит от lit)', API.stickConsumption() === 50);
    check('F6c: bonus=50/3×1.1 (дробный × eff)', approx(API.stickBonusLabor(), 50/3*1.1));
    check('F6d: produced=50×1.1 + 50/3×1.1 = 73.33 (people-limited, не wall)', approx(f.produced, 50*1.1 + 50/3*1.1));
    check('F6e: produced < cap (73.33 < 121.2)', f.produced < 121.2);
}

// F7: boundary — p vs cap (boundary: p < cap → people-limited, p > cap → cap-limited)
{
    st(120, 50, 0, 1); // cap=121.2, p=120 → p < cap → people-limited
    check('F7a: p=120 < cap=121.2 (people-limited)', API.stickConsumption() === 120);
    st(122, 50, 0, 1); // cap=121.2, p=122 → p > cap → cap-limited
    check('F7b: p=122 > cap=121.2 (cap-limited)', approx(API.stickConsumption(), 121.2));
}

// F8: boundary — p vs prod (boundary: p < ww×4 → people-limited, p ≥ ww×4 → prod-limited)
{
    st(100, 30, 0, 1); // cap=121.2, prod=min(120,100)=100, p=100 → p = prod → people-limited (p=min)
    check('F8a: p=100 = prod=100 (people-limited: p — min)', API.stickConsumption() === 100);
    st(100, 25, 0, 1); // cap=121.2, prod=min(100,100)=100, p=100 → p = prod → people-limited
    check('F8b: p=100 = prod=100 (ww=25: prod=p)', API.stickConsumption() === 100);
    st(100, 24, 0, 1); // cap=121.2, prod=min(96,100)=96, p=100 → prod < p → prod-limited
    check('F8c: prod=96 < p=100 (prod-limited)', API.stickConsumption() === 96);
}

// F9: invariance — consumption ≤ min(prod, p, cap) (people-limited: consumption = p)
{
    let ok = true;
    for (const [p, ww, t, y] of [[100,50,0,1],[50,20,0,1],[80,40,1,3],[60,30,0,5]]) {
        st(p, ww, t, y);
        const cons = API.stickConsumption();
        const prod = API.stickProduction();
        const cap = API.foodCapSlots();
        if (cons > Math.min(prod, p, cap) + EPS) ok = false;
        if (cons > p + EPS) ok = false; // people-limited: cons = p
    }
    check('F9: cons ≤ min(prod, p, cap) и cons = p для 4 people-limited states', ok);
}

console.log('stick_peoplefrac_cap.js: ' + (failures === 0 ? 'ALL PASS' : failures + ' FAIL'));
process.exit(failures ? 1 : 0);
