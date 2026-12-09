// v10.2: тесты математических модулей — v12.16: фабрика из test_env.js.
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, CONFIG: () => CONFIG, scienceRate, getLaborEff, computeFood, clampPrestige, prestigeN, prestigeMult, nextTarget, territoryCost, PRESTIGE_CAP: () => CONFIG.PRESTIGE.CAP, EPS: () => CONFIG.UI.EPSILON }');

const S = () => API.state();
const EPS = API.EPS();
const C = () => API.CONFIG();

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

// --- scienceRate: priests×PRIEST_MULT×M (v12.493 task 004: BASE/PER_CAP удалены) ---
{
    API.setState({ ...API.DEFAULT(), people: 100, priests: 0, prestige: 0 });
    check('scienceRate: p=100 pr=0 M=1 → 0 (priests-only)', API.scienceRate() === 0);
    API.setState({ ...API.DEFAULT(), people: 100, priests: 5, prestige: 0 });
    check('scienceRate: p=100 pr=5 M=1 → 5', API.scienceRate() === 5);
    API.setState({ ...API.DEFAULT(), people: 100, priests: 5, prestige: 4 });
    // M = 1 + 4×0.25 = 2; priests×M = 10
    check('scienceRate: pr=5 M=2 → 10 (M на priests)', API.scienceRate() === 10);
    API.setState({ ...API.DEFAULT(), people: 0, priests: 0 });
    check('scienceRate: p=0 pr=0 → 0', API.scienceRate() === 0);
}

// v12.493 (task 004 шаг 4): M на priests, PRIEST_MULT из config
{
    // R6: M на priests — priests×PRIEST_MULT×M
    API.setState({ ...API.DEFAULT(), people: 100, priests: 5, prestige: 4 }); // M = 2
    check('scienceRate R6: pr=5 M=2 → 5×1×2 = 10',
          Math.abs(API.scienceRate() - 5 * C().SCI.PRIEST_MULT * 2) < EPS && Math.abs(API.scienceRate() - 10) < EPS);
    // R7: priests = 0 — M вообще не влияет
    API.setState({ ...API.DEFAULT(), people: 200, priests: 0, prestige: 4 });
    check('scienceRate R7: pr=0 M=2 → 0 (M не влияет без priests)', Math.abs(API.scienceRate() - 0) < EPS);
    // R8: PRIEST_MULT — точная формула из config
    API.setState({ ...API.DEFAULT(), people: 123, priests: 7, prestige: 0 });
    check('scienceRate R8: pr=7 → 7 × PRIEST_MULT', Math.abs(API.scienceRate() - 7 * C().SCI.PRIEST_MULT) < EPS);
    // R9: p=0, priests=3 → 3 (people не влияет)
    API.setState({ ...API.DEFAULT(), people: 0, priests: 3, prestige: 0 });
    check('scienceRate R9: p=0 pr=3 M=1 → 3 (people не влияет)', Math.abs(API.scienceRate() - 3) < EPS);
    // R10: M монотонен — prestige 0 < 4 < 8 (M = 1/2/3), pr=10
    API.setState({ ...API.DEFAULT(), people: 100, priests: 10, prestige: 0 });
    const r0 = API.scienceRate();
    API.setState({ ...API.DEFAULT(), people: 100, priests: 10, prestige: 4 });
    const r1 = API.scienceRate();
    API.setState({ ...API.DEFAULT(), people: 100, priests: 10, prestige: 8 });
    const r2 = API.scienceRate();
    check('scienceRate R10: M монотонен (M=1<2<3 → 10<20<30)', r0 < r1 && r1 < r2 && Math.abs(r1 - 20) < EPS);
}

// --- getLaborEff: 1 + lit×STEP (M не на literacy-eff — B10) ---
{
    API.setState({ ...API.DEFAULT(), literacyLevel: 0, prestige: 4 });
    check('getLaborEff: lit=0 → 1 (M не входит, B10)', API.getLaborEff() === 1);
    API.setState({ ...API.DEFAULT(), literacyLevel: 10, prestige: 0 });
    check('getLaborEff: lit=10 → 1.1', Math.abs(API.getLaborEff() - 1.1) < EPS);
    API.setState({ ...API.DEFAULT(), literacyLevel: 400, prestige: 0 });
    check('getLaborEff: lit=400 (max) → 5', Math.abs(API.getLaborEff() - 5) < EPS);
}

// --- computeFood: produced = min(cap, foodLabor×eff + bonus), cons = p×1, net = produced - cons ---
// v12.680 (task 179 fix): foodLabor = laborTotal - ww - priests. laborTotal = people × eff.
{
    API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 0, priests: 0, literacyLevel: 0, territoryLevel: 0, yieldLevel: 0 });
    // cap=120, foodLabor=100, raw=100×1=100, produced=100, cons=100, net=0
    const f1 = API.computeFood();
    check('computeFood: p=100 ww=0 → produced=100 net=0', f1.produced === 100 && f1.netSurplus === 0);
    check('computeFood: eff=1 cap=120', f1.eff === 1 && f1.cap === 120);
    API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 10, priests: 0, literacyLevel: 0, territoryLevel: 0, yieldLevel: 0 });
    // stick: foodLabor=90, prod=min(40,100)=40, cons=min(40,100,120)=40, bonus=40×1/3×1=13.33; raw=90+13.33=103.33 → produced=103.33
    const f2 = API.computeFood();
    check('computeFood: ww=10 → produced=103.33 (sticks bonus)', Math.abs(f2.produced - (90 + 40 / 3)) < EPS && f2.netSurplus > 3);
    API.setState({ ...API.DEFAULT(), people: 200, woodWorkers: 0, priests: 0, literacyLevel: 0, territoryLevel: 0, yieldLevel: 0 });
    // p > cap: produced = cap = 120, net = 120-200 = -80
    const f3 = API.computeFood();
    check('computeFood: p=200 > cap=120 → produced=120 net=-80 (wall)', f3.produced === 120 && f3.netSurplus === -80);
    API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 0, priests: 0, literacyLevel: 10, territoryLevel: 0, yieldLevel: 0 });
    // eff=1.1, foodLabor=110, raw=110×1.1=121 > cap=120 → produced=120, net=20
    const f4 = API.computeFood();
    check('computeFood: lit=10 eff=1.1 → produced=120 net=20 (wall)', Math.abs(f4.produced - 120) < EPS && Math.abs(f4.netSurplus - 20) < EPS);
}

// --- clampPrestige: min(n, CAP) ---
{
    check('clampPrestige: 10 < cap → 10', API.clampPrestige(10) === 10);
    check('clampPrestige: 40 = cap → 40', API.clampPrestige(40) === API.CONFIG().PRESTIGE.CAP);
    check('clampPrestige: 100 > cap → 40', API.clampPrestige(100) === 40);
}

// --- prestigeN: floor(runSci / 5000) ---
{
    check('prestigeN: 0 → 0', API.prestigeN(0) === 0);
    check('prestigeN: 4999 → 0', API.prestigeN(4999) === 0);
    check('prestigeN: 5000 → 1', API.prestigeN(5000) === 1);
    check('prestigeN: 49999 → 9', API.prestigeN(49999) === 9);
    check('prestigeN: undefined → 0', API.prestigeN() === 0);
}

// --- prestigeMult: 1 + N×0.25 (от state.prestige) ---
{
    API.setState({ ...API.DEFAULT(), prestige: 0 });
    check('prestigeMult: N=0 → 1 (поведение 1:1)', API.prestigeMult() === 1);
    API.setState({ ...API.DEFAULT(), prestige: 4 });
    check('prestigeMult: N=4 → 2', Math.abs(API.prestigeMult() - 2) < EPS);
    API.setState({ ...API.DEFAULT(), prestige: 40 });
    check('prestigeMult: N=40 (cap) → 11', Math.abs(API.prestigeMult() - 11) < EPS);
}

// --- territoryCost: base × mult^level ---
{
    const base = C().TERR.BASE_COST, mult = C().TERR.COST_MULT;
    check('territoryCost: 0 → base(500)', API.territoryCost(0) === base);
    check('territoryCost: 1 → base×mult', Math.abs(API.territoryCost(1) - base*mult) < EPS);
    check('territoryCost: 10 → base×mult^10', Math.abs(API.territoryCost(10) - base*Math.pow(mult,10)) < 1);
}

// --- nextTarget: ближайший science-sink по цене, null если все maxed ---
{
    API.setState({ ...API.DEFAULT(), science: 0, literacyLevel: 0, yieldLevel: 0, territoryLevel: 0 });
    // lit cost=1 (дешевле yield=100, terr=500)
    const n1 = API.nextTarget();
    check('nextTarget: старт → грамотность (cost 1)', n1 && n1.cost === 1 && n1.maxed === false);
    API.setState({ ...API.DEFAULT(), science: 0, literacyLevel: 400, yieldLevel: 0, territoryLevel: 0 });
    const n2 = API.nextTarget();
    check('nextTarget: lit maxed → урожайность (cost 100)', n2 && n2.cost === 100);
    API.setState({ ...API.DEFAULT(), science: 0, literacyLevel: 400, yieldLevel: 40, territoryLevel: 0 });
    const n3 = API.nextTarget();
    check('nextTarget: lit+yld maxed → территория (cost 500)', n3 && n3.cost === 500);
    API.setState({ ...API.DEFAULT(), science: 0, literacyLevel: 400, yieldLevel: 40, territoryLevel: 10 });
    check('nextTarget: все maxed → null', API.nextTarget() === null);
    // сортировка по цене: yield=100 дешевле terr=500
    API.setState({ ...API.DEFAULT(), science: 0, literacyLevel: 400, yieldLevel: 1, territoryLevel: 0 });
    const n5 = API.nextTarget();
    check('nextTarget: yld1 cost=120 vs terr 500 → yld', n5 && n5.cost === 120);
    // v11.15 (test-progress): buy-fn + сортировка на втором уровне yield
    check('nextTarget: buy = buyYield (fn)', typeof n5.buy === 'function');
    API.setState({ ...API.DEFAULT(), science: 0, literacyLevel: 400, yieldLevel: 2, territoryLevel: 0 });
    const n6 = API.nextTarget();
    const y2 = API.CONFIG().YLD.BASE_COST * Math.pow(API.CONFIG().YLD.COST_MULT, 2);
    check('nextTarget: yld2 cost=144 vs terr 500 → yld', n6 && n6.cost === y2 && typeof n6.buy === 'function');
}

console.log(failures ? (failures + ' FAIL') : 'ALL PASS');
process.exit(failures ? 1 : 0);