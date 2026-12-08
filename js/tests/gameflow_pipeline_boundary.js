// v12.224 (test-gameflow-pipeline-boundary): gameTick-пайплайн — прямые boundary-тесты P1-P5/K1-K4/S1/O1.
// gameflow_boundary.js T1-T8 = оркестрация тика; game_core.js = unit killDeficit/applyGrowth/clampRoles.
// Здесь — edge-случаи пайплайна: applyGrowth growth=1.0 ровно / дробный p / integer-контракт,
// killDeficit available=0 / deficit=0 / kill<ww / kill=ww, tickScience ×2, orchestration gameTick.
// Код game.js НЕ тронут — только тестовое покрытие.
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, CONFIG: () => CONFIG, EPS: () => CONFIG.UI.EPSILON, gameTick, applyGrowth, killDeficit, growthPerTick, tickScience, log: () => log }');

const EPS = API.EPS();
let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}
const food = (produced, consumption) => ({ produced, consumption, netSurplus: produced - consumption, cap: 0, eff: 1 });
const foodOf = (f) => ({ produced: f.produced, consumption: f.consumption, netSurplus: f.netSurplus, cap: f.cap, eff: f.eff });

// P1: applyGrowth growth=1.0 ровно — p=100, net=100: growth=min(1%×100, 100)=1 → floor(1.0)=1 → +1
{
    API.setState({ ...API.DEFAULT(), people: 100 });
    API.applyGrowth(food(200, 100)); // net=100
    const s = API.state();
    check('P1: growth=1.0 ровно → +1 (p=101)', Math.abs(s.people - 101) < EPS);
}

// P2: applyGrowth дробный p + growth<1 — p=100.5, net=0.7: growth=min(1.005, 0.7)=0.7 → floor=0 → no change
{
    API.setState({ ...API.DEFAULT(), people: 100.5 });
    API.applyGrowth(food(100.7, 100)); // net=0.7
    const s = API.state();
    check('P2: growth=0.7 <1 → no change (p=100.5)', Math.abs(s.people - 100.5) < EPS);
}

// P3: applyGrowth integer-контракт (v12.179) — p=100, net=150: growth=min(1, 150)=1 → +1 → p=101
{
    API.setState({ ...API.DEFAULT(), people: 100 });
    API.applyGrowth(food(250, 100)); // net=150
    const s = API.state();
    check('P3: integer-контракт — growth=1 → p=101 (целое)', Math.abs(s.people - 101) < EPS && Number.isInteger(s.people));
}

// P4: applyGrowth net=0 ровно — no-op, log не пишется
{
    API.setState({ ...API.DEFAULT(), people: 100 });
    API.applyGrowth(food(100, 100)); // net=0
    const s = API.state();
    check('P4: net=0 → no-op (p=100)', Math.abs(s.people - 100) < EPS);
}

// P5: applyGrowth net<0 — no-op (max(0,...) в growthPerTick)
{
    API.setState({ ...API.DEFAULT(), people: 100 });
    API.applyGrowth(food(90, 100)); // net=-10
    const s = API.state();
    check('P5: net<0 → no-op (p=100)', Math.abs(s.people - 100) < EPS);
}

// K1: killDeficit available=0 — ww+pr=p (все рабочие) → available=0 → kill=0 → food без пересчёта
{
    API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 50, priests: 50 });
    const f = food(50, 100); // deficit = 100 - 50 = 50, но available = 100-50-50 = 0
    const result = API.killDeficit(f);
    const s = API.state();
    check('K1: available=0 → kill=0, food без пересчёта (p=100)',
        Math.abs(s.people - 100) < EPS && result === f);
}

// K2: killDeficit deficit=0 — consumption=floor(produced) → no kill
{
    API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 0, priests: 0 });
    const f = food(100, 100); // consumption=100, floor(produced)=100 → deficit=0
    const result = API.killDeficit(f);
    const s = API.state();
    check('K2: deficit=0 → no kill (p=100)',
        Math.abs(s.people - 100) < EPS && result === f);
}

// K3: killDeficit kill<ww — малый deficit: дровосеки выживают частично
// p=122 terr0 ww=5: produced=min(120,cap)=120, consumption=122 → deficit=2, available=122 → kill=2 < ww=5
// killDeficit мутит state, но не мутит food (возвращает fresh computeFood)
{
    API.setState({ ...API.DEFAULT(), people: 122, woodWorkers: 5 });
    const f2 = food(120, 122); // produced=120 (cap), consumption=122 → deficit=2
    API.killDeficit(f2);
    const s = API.state();
    check('K3: kill=2 < ww=5 → ww=3, p=122 (people unchanged)', Math.abs(s.woodWorkers - 3) < EPS && Math.abs(s.people - 122) < EPS);
}

// K4: killDeficit kill=ww ровно — все дровосеки → 0, жрецы/люди не тронуты
// p=150 terr0 ww=30 pr=10: produced=120 (cap), consumption=150 → deficit=30, available=150 → kill=30=ww → ww=0, pr=10 unchanged
{
    API.setState({ ...API.DEFAULT(), people: 150, woodWorkers: 30, priests: 10 });
    const f = food(120, 150); // produced=120 (cap), consumption=150 → deficit=30
    API.killDeficit(f);
    const s = API.state();
    check('K4: kill=30=ww → ww=0, pr=10, p=150 (остальные не тронуты)',
        Math.abs(s.woodWorkers - 0) < EPS && Math.abs(s.priests - 10) < EPS && Math.abs(s.people - 150) < EPS);
}

// S1: tickScience ×2 — science = rate×2, runSci = rate×2 (накопление)
{
    API.setState({ ...API.DEFAULT(), people: 100, priests: 1 });
    API.tickScience();
    API.tickScience();
    const s = API.state();
    // v12.493: rate = priests×PRIEST_MULT×M(1) = 1
    check('S1: tickScience ×2 → science=2, runSci=2',
        Math.abs(s.science - 2) < EPS && Math.abs(s.runSci - 2) < EPS);
}

// O1: gameTick orchestration — tick+1, science вырос, clamp sum≤p за 1 вызов
{
    API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 60, priests: 50 }); // sum=110 > p
    API.gameTick();
    const s = API.state();
    check('O1: gameTick — tick=1, science>0, ww+pr≤p',
        s.tick === 1 && s.science > 0 && (s.woodWorkers + s.priests) <= s.people);
}

console.log('---');
console.log(failures === 0 ? 'ALL PASS' : failures + ' FAIL');
process.exit(failures);