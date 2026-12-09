// v12.101: gameflow boundary-тесты — T1-T7.
// gameTick/tickFood (game.js) — оркестратор тика: tick → food (kill→growth) → science → clamp → save/UI.
// computeFood/killDeficit/growthPerTick покрывают отдельные блоки; здесь — порядок и invariant вЕГО тика:
// kill+growth, fractional people, clamp-sum, wall-stability, science/runSci.
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, CONFIG: () => CONFIG, EPS: () => CONFIG.UI.EPSILON, gameTick, computeFood, growthPerTick, log: () => log }');

const EPS = API.EPS();
let failures = 0, checks = 0;
function check(name, cond) {
    checks++;
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

// T1: wall (p=cap) — net=0 → no kill, no growth, tick increments
{
    API.setState({ ...API.DEFAULT(), people: 120, woodWorkers: 0, priests: 0 });
    API.gameTick();
    const s = API.state();
    check('T1a: p=120=cap → net=0 → nobody killed, no growth (p=120)', s.people === 120);
    check('T1b: tick incremented (tick=1)', s.tick === 1);
}
// T2: p=cap+1 — deficit=1 → kill=1 (available=p-ww-pr), fresh net=-1 → no growth
{
    API.setState({ ...API.DEFAULT(), people: 121, woodWorkers: 0, priests: 0 });
    API.gameTick();
    const s = API.state();
    check('T2a: p=121 → deficit=1 → kill=1 (p=120)', s.people === 120);
    check('T2b: roles intact (ww=0, pr=0)', s.woodWorkers === 0 && s.priests === 0);
}
// T3: growth — p=130 terr1 lit10: net=13, growth=min(1%×130=1.3, 13)=1.3 → v12.179: только целая часть (floor) → p=131
{
    API.setState({ ...API.DEFAULT(), people: 130, territoryLevel: 1, literacyLevel: 10 });
    API.gameTick();
    const s = API.state();
    check('T3a: p=130 terr1 lit10 → net=13 → growth=1.3 → p=131 (v12.179: целые people, got ' + s.people + ')', Math.abs(s.people - 131) < EPS);
}
// T4: growthPerTick — min(1%×p, net), boundary: net > 1%×p / net < 1%×p / net ≤ 0
{
    API.setState({ ...API.DEFAULT(), people: 100 });
    check('T4a: growthPerTick: net=120 > 1%×p=1 → 1 (cap на 1%×p)', Math.abs(API.growthPerTick(120) - 1) < EPS);
    check('T4b: growthPerTick: net=0.4 < 1%×p=1 → 0.4 (min на net)', Math.abs(API.growthPerTick(0.4) - 0.4) < EPS);
    check('T4c: growthPerTick: net=0 → 0 (no growth)', API.growthPerTick(0) === 0);
    check('T4d: growthPerTick: net<0 → 0 (max(0,...))', API.growthPerTick(-5) === 0);
}
// T5: clamp — ww+pr > p → scale down proportionally, sum = p (после тика)
{
    API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 60, priests: 50 }); // sum=110 > 100
    API.gameTick();
    const s = API.state();
    check('T5a: clamp — ww+pr ≤ p после тика (got ' + s.woodWorkers + '+' + s.priests + ' ≤ ' + s.people + ')',
        s.woodWorkers + s.priests <= s.people);
    check('T5b: clamp — sum = p (scale down, got ' + (s.woodWorkers + s.priests) + ')', s.woodWorkers + s.priests === s.people);
}
// T6: wall stability — 10 тиков на p=cap: p constant (нет surplus, нет deficit)
{
    API.setState({ ...API.DEFAULT(), people: 120 });
    let min = Infinity, max = -Infinity;
    for (let t = 0; t < 10; t++) { API.gameTick(); min = Math.min(min, API.state().people); max = Math.max(max, API.state().people); }
    check('T6: wall 10 тиков — p constant (min=' + min + ', max=' + max + ')', min === 120 && max === 120);
}
// T7: science — +rate/тик (priests×PRIEST_MULT×M), runSci = gross
// v12.680 (task 179 fix): priests отнимают foodLabor. Чтобы жрецы выжили (не было deficit),
// нужен surplus: ww=20, terr=1 → cap=170, foodLabor = 100-20-10 = 70, stickCons=min(80,100,170)=80,
// rawLabor = 70 + 80/3 = 96.67 < 100 → produced=96.67, net=-3.33. Deficit! Нужно больше food workers.
// ww=10, terr=1: foodLabor = 80, stickCons=min(40,100,170)=40, rawLabor = 80+40/3=93.33. Всё ещё deficit.
// ww=5, terr=1: foodLabor = 85, stickCons=min(20,100,170)=20, rawLabor = 85+20/3=91.67. Deficit.
// lit=10 (eff=1.1): foodLabor = 70×1.1=77, stickCons=80, rawLabor = 77×1.1 + 80/3×1.1 = 84.7 + 29.33 = 114 > 100.
{
    API.setState({ ...API.DEFAULT(), people: 100, priests: 10, woodWorkers: 20, territoryLevel: 1, literacyLevel: 10 });
    API.gameTick();
    const s = API.state();
    check('T7a: science += rate (got ' + s.science + ', want 10)', Math.abs(s.science - 10) < EPS);
    check('T7b: runSci = rate (got ' + s.runSci + ')', Math.abs(s.runSci - 10) < EPS);
}
// T8: deficit-spiral — p=200 ww=30 terr0: deficit=80, kill=min(80, available=170)=80 →
// kill > ww=30: дровосеки 30 + люди 50 → ww=0, p=150 (B2/B3: порядок ролей)
{
    API.setState({ ...API.DEFAULT(), people: 200, woodWorkers: 30 });
    API.gameTick();
    const s = API.state();
    check('T8a: p=200 ww=30 → deficit=80 → kill=80: ww=0, p=150 (got p=' + s.people + ', ww=' + s.woodWorkers + ')',
        s.woodWorkers === 0 && Math.abs(s.people - 150) < EPS);
}

console.log('---');
console.log((failures === 0 ? 'PASS' : 'FAIL') + '  gameflow_boundary.js  (' + (checks - failures) + ' pass, ' + failures + ' fail)');
process.exit(failures ? 1 : 0);
