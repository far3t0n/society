// v12.272 (test-gameflow-functions-boundary): прямые boundary-тесты game flow функций.
// P3: tickFood, tickScience, clampRoles, killDeficit, distributeKill, growthPerTick, applyGrowth.
const { makeAPI } = require('./test_env');
const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, tickFood, tickScience, clampRoles, killDeficit, distributeKill, growthPerTick, applyGrowth, computeFood, scienceRate, CONFIG: () => CONFIG, log: () => log, setLog: l => { log = l; }, EPS: () => CONFIG.UI.EPSILON }');

function check(label, cond, extra) {
    console.log((cond ? 'PASS: ' : 'FAIL: ') + label + (extra ? ' (' + extra + ')' : ''));
    if (!cond) process.exitCode = 1;
}

function reset() {
    API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 0, priests: 0, science: 0, runSci: 0, tick: 0 });
    API.setLog([]);
}

// === tickFood ===
console.log('=== tickFood ===');
reset();
API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 20, priests: 10 });
// people=100, ww=20, priests=10 → foodLabor=70, cap=120, produced=min(120, 70)=70
// consumption=100 → net=-30 → deficit → death (not growth)
// To get net>0: need foodLabor > consumption. ww=10, priests=0 → foodLabor=90, produced=90 < 100 → still deficit.
// Correct: ww=0, priests=0 → foodLabor=100, produced=100 = consumption → net=0 (no growth, no death)
// For growth: people=50, ww=10, priests=5 → foodLabor=35, produced=35 < 50 → deficit.
// Best: ww=0, priests=0, people=50 → foodLabor=50, produced=50, consumption=50 → net=0
// To get net>0: use territory cap. people=100, ww=0, priests=0, terr=2 → cap=200, produced=100, cons=100 → net=0
// Actually: produced = min(cap, foodLabor×eff + stickBonus). With ww=0, priests=0, eff=1 → produced=100.
// For net>0: need foodLabor > consumption. So ww=0, priests=0, but add stick bonus?
// Stick bonus: woodcutters produce sticks. ww=20 → sticks, but foodLabor=70 < 100.
// Solution: ww=0, priests=0, people=100 → produced=100, cons=100 → net=0 (balanced, no growth)
// For growth: people=100, ww=0, priests=0, yieldLevel=50 → cap increases, but produced still = foodLabor=100.
// The cap only limits, doesn't boost. So net=0 is the max with ww=0, priests=0, eff=1.
// To get net>0: need eff>1. Set literacyLevel=50 → eff=1.5. foodLabor=100×1.5=150, cap=120 → produced=120, cons=100 → net=20.
API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 0, priests: 0, literacyLevel: 50 });
const food0 = API.computeFood();
check('tickFood: precond net>0', food0.netSurplus > 0, `net=${food0.netSurplus}`);
API.tickFood();
check('tickFood: positive net → growth', API.state().people === 101, `people=${API.state().people}`);
check('tickFood: growth logged', API.log().length > 0 && API.log()[0].includes('👶'));

reset();
API.setState({ ...API.DEFAULT(), people: 100 });
// produced=100, consumption=100 → net=0 → no growth (stick bonus doesn't apply when no sticks)
API.tickFood();
check('tickFood: net=0 → no growth', API.state().people === 100);

reset();
API.setState({ ...API.DEFAULT(), people: 50, woodWorkers: 10, priests: 5, literacyLevel: 50 });
// cap=120, foodLabor=(50-10-5)×1.5=52.5, produced=min(120, 52.5)=52.5, consumption=50 → net=2.5 → no death
const food1 = API.computeFood();
check('tickFood: precond net>0', food1.netSurplus > 0, `net=${food1.netSurplus}`);
API.tickFood();
check('tickFood: positive net → no death', API.state().woodWorkers === 10, `ww=${API.state().woodWorkers}`);

reset();
API.setState({ ...API.DEFAULT(), people: 50, woodWorkers: 30, priests: 15 });
// force deficit: set territoryLevel=0 but yieldLevel=0 → cap=120; to get net<0 we need cons>prod
// people=50, ww=40, priests=10 → produced=50, consumption=50 → net=0. Need people>prod.
// Actually: cap=120, produced=min(120, people)=50, consumption=50 → net=0.
// For deficit: set people=200 → produced=min(120, 200)=120, consumption=200 → net=-80
API.setState({ ...API.DEFAULT(), people: 200, woodWorkers: 50, priests: 20 });
const food2 = API.computeFood();
check('tickFood: precond net<0', food2.netSurplus < 0, `net=${food2.netSurplus}`);
API.tickFood();
check('tickFood: deficit → death', API.state().people < 200, `people=${API.state().people}`);
check('tickFood: death logged', API.log().length > 0 && API.log()[0].includes('💀'));

// === tickScience ===
console.log('=== tickScience ===');
reset();
API.setState({ ...API.DEFAULT(), priests: 1, science: 0, runSci: 0 });
// v12.493 (task 004): priests=1 → rate = 1×PRIEST_MULT×M(1) = 1
const rate0 = API.scienceRate();
check('tickScience: precond rate=1', Math.abs(rate0 - 1) < API.EPS(), `rate=${rate0}`);
API.tickScience();
check('tickScience: rate=1 → science += 1', Math.abs(API.state().science - 1) < API.EPS(), `sci=${API.state().science}`);
check('tickScience: rate=1 → runSci += 1', Math.abs(API.state().runSci - 1) < API.EPS());

reset();
API.setState({ ...API.DEFAULT(), people: 100, priests: 10, science: 50, runSci: 50 });
// v12.493: priests=10 → rate = 10×PRIEST_MULT×M(1) = 10
const rate1 = API.scienceRate();
check('tickScience: precond rate=10', Math.abs(rate1 - 10) < API.EPS(), `rate=${rate1}`);
API.tickScience();
check('tickScience: priests=10 → science += 10', Math.abs(API.state().science - 60) < API.EPS(), `sci=${API.state().science}`);
check('tickScience: priests=10 → runSci += 10', Math.abs(API.state().runSci - 60) < API.EPS());

reset();
API.setState({ ...API.DEFAULT(), people: 100, priests: 10, literacyLevel: 5 });
// v12.493: literacy doesn't affect scienceRate (only eff for food); priests=10 → rate=10
const rate2 = API.scienceRate();
check('tickScience: literacy → no effect on rate', Math.abs(rate2 - 10) < API.EPS(), `rate=${rate2}`);

// === clampRoles ===
console.log('=== clampRoles ===');
reset();
API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 80, priests: 30 });
// ww=80, priests=30, sum=110 > people=100 → scale=100/110=0.909 → ww=round(80*0.909)=73, priests=100-73=27
API.clampRoles();
check('clampRoles: overflow → scale down ww', API.state().woodWorkers === 73, `ww=${API.state().woodWorkers}`);
check('clampRoles: overflow → sum = people', API.state().woodWorkers + API.state().priests === 100);

reset();
API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 50, priests: 20 });
// sum=70 < people=100 → no clamp
API.clampRoles();
check('clampRoles: sum < people → no change', API.state().woodWorkers === 50 && API.state().priests === 20);

reset();
API.setState({ ...API.DEFAULT(), people: 0, woodWorkers: 10, priests: 5 });
// edge: people=0, ww=10, priests=5 → scale=0/15=0 → ww=0, priests=0
API.clampRoles();
check('clampRoles: people=0 → ww=0, priests=0', API.state().woodWorkers === 0 && API.state().priests === 0);

// === killDeficit ===
console.log('=== killDeficit ===');
reset();
API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 0, priests: 0 });
const foodK1 = { produced: 50, consumption: 80, netSurplus: -30 };
// deficit=30, available=100, kill=30 → distributeKill(30) → people-=30 → people=70
const result1 = API.killDeficit(foodK1);
check('killDeficit: deficit=30 → people=70', API.state().people === 70, `people=${API.state().people}`);
check('killDeficit: returns fresh food (recomputed)', result1 !== foodK1);

reset();
API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 0, priests: 0 });
const foodK2 = { produced: 80, consumption: 50, netSurplus: 30 };
// deficit=0 → return food unchanged
const result2 = API.killDeficit(foodK2);
check('killDeficit: deficit=0 → return same food', result2 === foodK2);

reset();
API.setState({ ...API.DEFAULT(), people: 10, woodWorkers: 8, priests: 2 });
const foodK3 = { produced: 0, consumption: 100, netSurplus: -100 };
// deficit=100, available=0 (10-8-2=0), kill=min(100, 0)=0 → return food unchanged
const result3 = API.killDeficit(foodK3);
check('killDeficit: available=0 → return same food', result3 === foodK3);

// === distributeKill ===
console.log('=== distributeKill ===');
reset();
API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 30, priests: 20 });
// kill=25: wood=min(30,25)=25, remaining=0, priests=0, people=0
const dist1 = API.distributeKill(25);
check('distributeKill: kill=25, ww=30 → all from ww', dist1.wood === 25 && dist1.priests === 0 && dist1.people === 0);
check('distributeKill: ww mutated', API.state().woodWorkers === 5);

reset();
API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 10, priests: 5 });
// kill=20: wood=min(10,20)=10, remaining=10, priests=min(5,10)=5, people=10-5=5
const dist2 = API.distributeKill(20);
check('distributeKill: kill=20, ww=10, priests=5 → ww=10, priests=5, people=5',
    dist2.wood === 10 && dist2.priests === 5 && dist2.people === 5);
check('distributeKill: all roles mutated', API.state().woodWorkers === 0 && API.state().priests === 0);

reset();
API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 0, priests: 0 });
// kill=10: wood=0, priests=0, people=10
const dist3 = API.distributeKill(10);
check('distributeKill: kill=10, ww=0, priests=0 → all from people',
    dist3.wood === 0 && dist3.priests === 0 && dist3.people === 10);
check('distributeKill: people not mutated by distributeKill (caller does)', API.state().people === 100);

// === growthPerTick ===
console.log('=== growthPerTick ===');
reset();
API.setState({ ...API.DEFAULT(), people: 100 });
// GROWTH_RATE = 0.01, people=100 → max=1, net=50 → min(1, 50)=1
check('growthPerTick: people=100, net=50 → 1', API.growthPerTick(50) === 1);

reset();
API.setState({ ...API.DEFAULT(), people: 100 });
check('growthPerTick: people=100, net=0.5 → 0.5', API.growthPerTick(0.5) === 0.5);

reset();
API.setState({ ...API.DEFAULT(), people: 100 });
check('growthPerTick: net=-10 → 0 (max(0,...))', API.growthPerTick(-10) === 0);

reset();
API.setState({ ...API.DEFAULT(), people: 1000 });
// max=10, net=5 → min(10, 5)=5
check('growthPerTick: people=1000, net=5 → 5', API.growthPerTick(5) === 5);

reset();
API.setState({ ...API.DEFAULT(), people: 1000 });
// max=10, net=20 → min(10, 20)=10
check('growthPerTick: people=1000, net=20 → 10 (clamped)', API.growthPerTick(20) === 10);

// === applyGrowth ===
console.log('=== applyGrowth ===');
reset();
API.setState({ ...API.DEFAULT(), people: 100 });
// net=100 → growth=min(1, 100)=1 → floor(1)=1 → people=101
API.applyGrowth({ netSurplus: 100 });
check('applyGrowth: net=100 → +1 people', API.state().people === 101);
check('applyGrowth: logged', API.log().length > 0 && API.log()[0].includes('👶'));

reset();
API.setState({ ...API.DEFAULT(), people: 100 });
// net=50 → growth=min(1, 50)=1 → floor(1)=1 → people=101 (growth>=1, so applies)
API.applyGrowth({ netSurplus: 50 });
check('applyGrowth: net=50 → growth=1 → +1 people', API.state().people === 101);

reset();
API.setState({ ...API.DEFAULT(), people: 100 });
// net=0 → return early (no growth)
API.applyGrowth({ netSurplus: 0 });
check('applyGrowth: net=0 → no change', API.state().people === 100);

reset();
API.setState({ ...API.DEFAULT(), people: 100 });
// net=-10 → return early (no growth)
API.applyGrowth({ netSurplus: -10 });
check('applyGrowth: net<0 → no change', API.state().people === 100);

reset();
API.setState({ ...API.DEFAULT(), people: 1000, territoryLevel: 10 }); // cap=620, p=1000 > cap
// net=20 → growth=min(10, 20)=10 → cap-wall → no-op
API.applyGrowth({ netSurplus: 20 });
check('applyGrowth: p=1000 cap=620 net=20 → no-op (cap-wall)', API.state().people === 1000);

reset();
API.setState({ ...API.DEFAULT(), people: 100 });
// net=0.5 → growth=min(1, 0.5)=0.5 → floor(0.5)=0 → no change (growth<1)
API.applyGrowth({ netSurplus: 0.5 });
check('applyGrowth: net=0.5 → growth<1 → no change', API.state().people === 100);

console.log('\n=== DONE ===');