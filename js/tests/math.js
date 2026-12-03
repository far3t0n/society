// v10.2: тесты математических модулей — state.js (scienceRate/getLaborEff/computeFood),
// prestige.js (clampPrestige/prestigeN/prestigeMult), progress.js (nextTarget),
// territory.js (territoryCost). stick/foodcap уже покрыты stick_foodcap.js.
const fs = require('fs'), path = require('path');
const localStorage = { _d:{}, getItem(k){return this._d[k]||null}, setItem(k,v){this._d[k]=v} };
const __els = {};
const __rows = {};
const document = {
    getElementById(id){ if (!__els[id]) __els[id] = { textContent:'', style:{}, disabled:false, innerHTML:'', addEventListener(){}, value:0, max:1, className:'', classList:{ add(){}, remove(){}, toggle(){} } }; return __els[id]; },
    querySelector(sel){ if (!__rows[sel]) __rows[sel] = { className:'' }; return __rows[sel]; }
};
global.setInterval = () => 0; global.confirm = () => true;
const dir = path.join(__dirname, '..');
const files = ['config.js','state.js','actions.js','foodcap.js','territory.js','stick.js','game.js','prestige.js','progress.js','sliders.js','core.js','tickdelta.js','buttons.js','hint.js','ui.js'];
let js = files.map(f => fs.readFileSync(path.join(dir, f),'utf8')).join('\n');
const factory = new Function('localStorage','document',
    js + '\nreturn { state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, CONFIG: () => CONFIG, '
    + 'scienceRate, getLaborEff, computeFood, clampPrestige, prestigeN, prestigeMult, nextTarget, territoryCost, PRESTIGE_CAP: () => CONFIG.PRESTIGE.CAP, EPS: () => CONFIG.UI.EPSILON };');
const API = factory(localStorage, document);
const S = () => API.state();
const EPS = API.EPS();
const C = () => API.CONFIG();

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

// --- scienceRate: base 1%×p + priests×1×M (M не на base — B10) ---
{
    API.setState({ ...API.DEFAULT(), people: 100, priests: 0, prestige: 0 });
    check('scienceRate: p=100 pr=0 M=1 → 1', API.scienceRate() === 1);
    API.setState({ ...API.DEFAULT(), people: 100, priests: 5, prestige: 0 });
    check('scienceRate: p=100 pr=5 M=1 → 6', API.scienceRate() === 6);
    API.setState({ ...API.DEFAULT(), people: 100, priests: 5, prestige: 4 });
    // M = 1 + 4×0.25 = 2; priests×M = 10; base 1 не множится (B10)
    check('scienceRate: pr=5 M=2 → 1 + 10 = 11 (M не на base)', API.scienceRate() === 11);
    API.setState({ ...API.DEFAULT(), people: 0, priests: 0 });
    check('scienceRate: p=0 pr=0 → 0', API.scienceRate() === 0);
}

// v12.5 (test-science-rate R6-R10): M НЕ на base-per-cap, BASE=0, PER_CAP из config
{
    // R6: M на priests, НЕ на 1%×p — base(p) без M, base(p)×1 + priests×M
    API.setState({ ...API.DEFAULT(), people: 100, priests: 5, prestige: 4 }); // M = 2
    const base100 = 100 * C().SCI.PER_CAP; // 1
    check('scienceRate R6: p=100 pr=5 M=2 → base + 5×2 = 11 (M не на p-часть)',
          Math.abs(API.scienceRate() - (base100 + 5 * C().SCI.PRIEST_MULT * 2)) < EPS && Math.abs(API.scienceRate() - 11) < EPS);
    // R7: priests = 0 — M вообще не влияет (нет specialists)
    API.setState({ ...API.DEFAULT(), people: 200, priests: 0, prestige: 4 });
    check('scienceRate R7: pr=0 M=2 → 2 (M не влияет без priests)', Math.abs(API.scienceRate() - 2) < EPS);
    // R8: PER_CAP — точная формула из config (регрессия на хардкод 0.01)
    API.setState({ ...API.DEFAULT(), people: 123, priests: 0, prestige: 0 });
    check('scienceRate R8: p=123 → 1.23 (= p × PER_CAP)', Math.abs(API.scienceRate() - 123 * C().SCI.PER_CAP) < EPS);
    // R9: BASE = 0 (v0.74 B6) — p=0 → ровно 0, не BASE
    API.setState({ ...API.DEFAULT(), people: 0, priests: 3, prestige: 0 });
    check('scienceRate R9: p=0 pr=3 M=1 → 3 (BASE=0, v0.74)', Math.abs(API.scienceRate() - 3) < EPS);
    // R10: M монотонен — prestige 0 < 4 < 8 (M = 1/2/3)
    API.setState({ ...API.DEFAULT(), people: 100, priests: 10, prestige: 0 });
    const r0 = API.scienceRate();
    API.setState({ ...API.DEFAULT(), people: 100, priests: 10, prestige: 4 });
    const r1 = API.scienceRate();
    API.setState({ ...API.DEFAULT(), people: 100, priests: 10, prestige: 8 });
    const r2 = API.scienceRate();
    check('scienceRate R10: M монотонен (M=1<2<3 → 11<21<31)', r0 < r1 && r1 < r2 && Math.abs(r1 - 21) < EPS);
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

// --- computeFood: produced = min(cap, p×eff + bonus), cons = p×1, net = produced - cons ---
{
    API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 0, literacyLevel: 0, territoryLevel: 0, yieldLevel: 0 });
    // cap=120, raw=100×1=100, produced=100, cons=100, net=0
    const f1 = API.computeFood();
    check('computeFood: p=100 ww=0 → produced=100 net=0', f1.produced === 100 && f1.netSurplus === 0);
    check('computeFood: eff=1 cap=120', f1.eff === 1 && f1.cap === 120);
    API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 10, literacyLevel: 0, territoryLevel: 0, yieldLevel: 0 });
    // stick: prod=min(40,100)=40, cons=min(40,100,120)=40, bonus=40×1/3×1=13.33; raw=113.33 → produced=113.33
    const f2 = API.computeFood();
    check('computeFood: ww=10 → produced=113.33 (sticks bonus)', Math.abs(f2.produced - 113.3333333) < 0.001 && f2.netSurplus > 13);
    API.setState({ ...API.DEFAULT(), people: 200, woodWorkers: 0, literacyLevel: 0, territoryLevel: 0, yieldLevel: 0 });
    // p > cap: produced = cap = 120, net = 120-200 = -80
    const f3 = API.computeFood();
    check('computeFood: p=200 > cap=120 → produced=120 net=-80 (wall)', f3.produced === 120 && f3.netSurplus === -80);
    API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 0, literacyLevel: 10, territoryLevel: 0, yieldLevel: 0 });
    // eff=1.1, raw=110 < cap=120 → produced=110, net=10
    const f4 = API.computeFood();
    check('computeFood: lit=10 eff=1.1 → produced=110 net=10', Math.abs(f4.produced - 110) < EPS && Math.abs(f4.netSurplus - 10) < EPS);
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
    check('territoryCost: 1 → base×mult', Math.abs(API.territoryCost(1) - base*mult) < 0.001);
    check('territoryCost: 10 → base×mult^10', Math.abs(API.territoryCost(10) - base*Math.pow(mult,10)) < 1);
}

// --- nextTarget: ближайший science-sink по цене, null если все maxed ---
{
    API.setState({ ...API.DEFAULT(), science: 0, literacyLevel: 0, yieldLevel: 0, territoryLevel: 0, literacyCost: 1 });
    // lit cost=1 (дешевле yield=100, terr=500)
    const n1 = API.nextTarget();
    check('nextTarget: старт → грамотность (cost 1)', n1 && n1.cost === 1 && n1.maxed === false);
    API.setState({ ...API.DEFAULT(), science: 0, literacyLevel: 400, yieldLevel: 0, territoryLevel: 0, literacyCost: 1 });
    const n2 = API.nextTarget();
    check('nextTarget: lit maxed → урожайность (cost 100)', n2 && n2.cost === 100);
    API.setState({ ...API.DEFAULT(), science: 0, literacyLevel: 400, yieldLevel: 40, territoryLevel: 0, literacyCost: 1 });
    const n3 = API.nextTarget();
    check('nextTarget: lit+yld maxed → территория (cost 500)', n3 && n3.cost === 500);
    API.setState({ ...API.DEFAULT(), science: 0, literacyLevel: 400, yieldLevel: 40, territoryLevel: 10, literacyCost: 1 });
    check('nextTarget: все maxed → null', API.nextTarget() === null);
    // сортировка по цене: yield=100 дешевле terr=500
    API.setState({ ...API.DEFAULT(), science: 0, literacyLevel: 400, yieldLevel: 1, territoryLevel: 0, literacyCost: 1 });
    const n5 = API.nextTarget();
    check('nextTarget: yld1 cost=120 vs terr 500 → yld', n5 && n5.cost === 120);
    // v11.15 (test-progress): buy-fn + сортировка на втором уровне yield
    check('nextTarget: buy = buyYield (fn)', typeof n5.buy === 'function');
    API.setState({ ...API.DEFAULT(), science: 0, literacyLevel: 400, yieldLevel: 2, territoryLevel: 0, literacyCost: 1 });
    const n6 = API.nextTarget();
    const y2 = API.CONFIG().YLD.BASE_COST * Math.pow(API.CONFIG().YLD.COST_MULT, 2);
    check('nextTarget: yld2 cost=144 vs terr 500 → yld', n6 && n6.cost === y2 && typeof n6.buy === 'function');
}

console.log(failures ? (failures + ' FAIL') : 'ALL PASS');
process.exit(failures ? 1 : 0);
