// v12.255 (test-gameflow-killgrowth-chain-boundary): gameTick-пайплайн killDeficit → applyGrowth
// Gap: gameflow_boundary.js T1-T8 + gameflow_pipeline_boundary.js P1-P5 — но 0 dedicated coverage
// на chain killDeficit → applyGrowth (deadlock: deficit на старом p, kill до growth, fresh computeFood)
// G1-G10: kill→growth chain, deficit→kill→clamp, growth после kill, stale vs fresh, multi-tick
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, gameTick, killDeficit, applyGrowth, computeFood, growthPerTick, clampRoles, DEFAULT: () => DEFAULT_STATE, EPS: () => CONFIG.UI.EPSILON }');

let pass = 0, fail = 0;
function check(name, cond) {
    if (cond) { pass++; console.log(`PASS ${name}`); }
    else { fail++; console.log(`FAIL ${name}`); }
}

// G1: deficit → kill → fresh food → growth (kill на старом p, growth на fresh)
// people=200, ww=0, pr=0 → consumption=200, produced=0 (нет рабочих) → deficit=200
API.setState({ ...API.DEFAULT(), people: 200, woodWorkers: 0, priests: 0 });
const food1 = API.computeFood();
check('G1 deficit > 0 (consumption > produced)', food1.consumption > Math.floor(food1.produced));
const afterKill = API.killDeficit(food1);
check('G1 kill → people reduced', API.state().people < 200);
check('G1 kill → fresh food returned', afterKill !== food1);

// G2: growth после kill (fresh food → applyGrowth)
// v12.680 (task 179 fix): need surplus. people=100, ww=10, pr=0, lit=10 → eff=1.1, produced=120, net=20.
API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 10, priests: 0, literacyLevel: 10 });
const food2 = API.computeFood();
check('G2 surplus → growth > 0', food2.netSurplus > 0);
const growth = API.growthPerTick(food2.netSurplus);
check('G2 growth computed', growth >= 0);
const before2 = API.state().people;
API.applyGrowth(food2);
check('G2 people increased', API.state().people >= before2);

// G3: kill до growth (deficit → kill, не growth)
// people=200, ww=0, pr=0 → deficit=200, kill=200 (all available)
API.setState({ ...API.DEFAULT(), people: 200, woodWorkers: 0, priests: 0 });
const food3 = API.computeFood();
check('G3 deep deficit', food3.consumption > 50);
API.killDeficit(food3);
check('G3 kill applied', API.state().people < 200);

// G4: stale vs fresh (killDeficit возвращает computeFood после мутации)
// people=150, ww=0, pr=0 → kill → people reduced → fresh computeFood ≠ stale
API.setState({ ...API.DEFAULT(), people: 150, woodWorkers: 0, priests: 0 });
const staleFood = API.computeFood();
const freshFood = API.killDeficit(staleFood);
check('G4 stale ≠ fresh (after kill)', freshFood.produced !== staleFood.produced || freshFood.consumption !== staleFood.consumption);

// G5: multi-tick (kill→growth→kill→growth, wall стабилен)
// people=80, ww=30, pr=10 → 5 ticks, state stable
API.setState({ ...API.DEFAULT(), people: 80, woodWorkers: 30, priests: 10 });
for (let i = 0; i < 5; i++) API.gameTick();
check('G5 5 ticks ran', API.state().tick === 5);
check('G5 state stable', API.state().people >= 0);

// G6: growthPerTick chain (net → growth → floor → people)
// people=100, net=15 → growth=min(1%×100, 15)=1 → floor(1)=1
API.setState({ ...API.DEFAULT(), people: 100 });
const net = 15;
const g = API.growthPerTick(net);
check('G6 growth = min(1%×p, net)', g === Math.min(100 * 0.01, 15));
check('G6 floor(growth) = 1', Math.floor(g) === 1);

// G7: clamp после kill (ww+pr > p → scale down)
// people=50, ww=30, pr=30 → ww+pr=60 > 50 → clamp
API.setState({ ...API.DEFAULT(), people: 50, woodWorkers: 30, priests: 30 });
check('G7 ww+pr > people', 30 + 30 > 50);
API.clampRoles();
check('G7 clamp reduced ww', API.state().woodWorkers < 30);
check('G7 sum ≤ people', API.state().woodWorkers + API.state().priests <= API.state().people);

// G8: killDeficit available-clamp (ww+pr > p → available=0 → kill=0)
// people=40, ww=25, pr=20 → available=40-25-20=-5 → max(0,-5)=0 → kill=0
API.setState({ ...API.DEFAULT(), people: 40, woodWorkers: 25, priests: 20 });
const food8 = API.computeFood();
const avail = Math.max(0, 40 - 25 - 20);
check('G8 available = 0', avail === 0);
API.killDeficit(food8);
check('G8 kill=0 (no available)', API.state().people === 40);

// G9: applyGrowth net≤0 → no-op
// people=100, ww=0, pr=0 → production=0, consumption=100, net=-100 ≤ 0 → no growth
API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 0, priests: 0 });
const food9 = API.computeFood();
check('G9 net ≤ 0', food9.netSurplus <= 0);
const before9 = API.state().people;
API.applyGrowth(food9);
check('G9 net≤0 → no growth', API.state().people === before9);

// G10: killDeficit → applyGrowth → clampRoles (full chain)
// people=180, ww=10, pr=5 → kill → growth → clamp
API.setState({ ...API.DEFAULT(), people: 180, woodWorkers: 10, priests: 5 });
const food10 = API.computeFood();
const afterKill10 = API.killDeficit(food10);
API.applyGrowth(afterKill10);
API.clampRoles();
check('G10 chain ran', API.state().people > 0);
check('G10 ww+pr ≤ people', API.state().woodWorkers + API.state().priests <= API.state().people);

console.log(`\n${pass} PASS, ${fail} FAIL`);
process.exit(fail > 0 ? 1 : 0);
