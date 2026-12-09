// v12.256 (test-territory-cap-integration): territory → cap → food → growth chain
// Интеграционный тест: territoryCapSlots() → foodCapSlots() → computeFood() → wall → growth
// Gap: territory_actions.js T1-T6 (cost/buy), stick_v6_boundary.js (cap-wall), но pipeline
// territory→cap→food→growth не покрыт как единая цепочка.
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, CONFIG, foodCapSlots, territoryCapSlots, computeFood, gameTick, growthPerTick, killDeficit, clampRoles, saveState, updateUI }');

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

const EPS = API.CONFIG.UI.EPSILON;
const approx = (a, b) => Math.abs(a - b) < EPS;

// === TC1: Terr0, Yld0 — базовый cap 120, p=100 → produced=100, net=0 ===
{
    API.setState({ ...API.DEFAULT(), people: 100, territoryLevel: 0, yieldLevel: 0, woodWorkers: 0, priests: 0 });
    const cap = API.foodCapSlots();
    check('TC1a: cap terr0/yld0 = 120', cap === 120);

    const food = API.computeFood();
    check('TC1b: produced = 100 (p×eff)', food.produced === 100);
    check('TC1c: consumption = 100', food.consumption === 100);
    check('TC1d: netSurplus = 0', approx(food.netSurplus, 0));
}

// === TC2: Terr10, Yld40 — cap = 620 × 1.4 = 868, p=500 → produced=500 ===
{
    API.setState({ ...API.DEFAULT(), people: 500, territoryLevel: 10, yieldLevel: 40 });
    const cap = API.foodCapSlots();
    check('TC2a: cap terr10/yld40 = 868', cap === 868);

    const food = API.computeFood();
    check('TC2b: produced = 500 (p×eff < cap)', food.produced === 500);
    check('TC2c: cap in food = 868', food.cap === 868);
}

// === TC3: Terr5, Yld20 — cap = 370 × 1.2 = 444 ===
{
    API.setState({ ...API.DEFAULT(), people: 300, territoryLevel: 5, yieldLevel: 20 });
    const cap = API.foodCapSlots();
    check('TC3: cap terr5/yld20 = 444', cap === 444);
}

// === TC4: Cap-wall — p >= cap → net <= 0 ===
{
    API.setState({ ...API.DEFAULT(), people: 250, territoryLevel: 2, yieldLevel: 0 });
    const cap = API.foodCapSlots();
    check('TC4a: cap terr2 = 220', cap === 220);

    const food = API.computeFood();
    check('TC4b: produced = min(cap, p×eff) = 220', food.produced === 220);
    check('TC4c: net <= 0 at wall', food.netSurplus <= 0);
}

// === TC5: Growth with sticks bonus — ww>0 → bonus_labor > 0 ===
// v12.680 (task 179): foodLabor() fix — ww=50 → foodLabor=150, produced=216.67, net=16.67.
{
    API.setState({ ...API.DEFAULT(), people: 200, territoryLevel: 5, yieldLevel: 20, woodWorkers: 50, priests: 0 });
    const food = API.computeFood();
    // eff = 1.0, foodLabor = 200×1.0 - 50 - 0 = 150, stickBonus = 200×1/3×1.0 = 66.67
    // produced = min(444, 150 + 66.67) = 216.67
    // consumption = 200
    // net = 216.67 - 200 = 16.67 > 0
    check('TC5a: net > 0 with sticks', food.netSurplus > 0);
    check('TC5b: produced includes stick bonus', food.produced > 200);

    const growth = API.growthPerTick(food.netSurplus);
    check('TC5c: growth > 0 when net > 0', growth > 0);
}

// === TC6: Kill at deficit — consumption > floor(produced) ===
{
    API.setState({ ...API.DEFAULT(), people: 150, territoryLevel: 0, yieldLevel: 0, woodWorkers: 0, priests: 0 });
    const food = API.computeFood();
    // produced = min(120, 150) = 120
    // consumption = 150
    // deficit = 150 - floor(120) = 30 > 0 → kill
    check('TC6a: net < 0 at deficit', food.netSurplus < 0);

    const killed = API.killDeficit(food);
    check('TC6b: killDeficit returns food object', typeof killed === 'object');
    check('TC6c: people decreased after kill', API.state().people < 150);
}

// === TC7: Cap stability — p == cap → net = 0 ===
{
    API.setState({ ...API.DEFAULT(), people: 270, territoryLevel: 3, yieldLevel: 0 });
    const food = API.computeFood();
    check('TC7a: produced = cap at exact wall', food.produced === 270);
    check('TC7b: net = 0 at exact wall', approx(food.netSurplus, 0));
}

// === TC8: Clamp after kill — ww + pr <= people ===
{
    API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 60, priests: 50 });
    API.clampRoles();
    const sum = API.state().woodWorkers + API.state().priests;
    check('TC8: ww+pr <= people after clamp', sum <= API.state().people);
}

// === TC9: Full pipeline — gameTick 5 ticks, check stability ===
{
    API.setState({ ...API.DEFAULT(), people: 100, territoryLevel: 2, yieldLevel: 5, woodWorkers: 30, priests: 20 });
    let stable = true;
    for (let i = 0; i < 5; i++) {
        API.gameTick();
        const food = API.computeFood();
        if (food.netSurplus < -50) {
            stable = false;
            break;
        }
    }
    check('TC9a: pipeline stable over 5 ticks', stable);
    check('TC9b: tick = 5 after 5 ticks', API.state().tick === 5);
}

// === TC10: Territory increase → cap increase → growth acceleration ===
{
    API.setState({ ...API.DEFAULT(), people: 150, territoryLevel: 0, yieldLevel: 0, woodWorkers: 50, priests: 0 });
    const foodBefore = API.computeFood();
    const netBefore = foodBefore.netSurplus;

    API.setState({ ...API.DEFAULT(), people: 150, territoryLevel: 1, yieldLevel: 0, woodWorkers: 50, priests: 0 });
    const foodAfter = API.computeFood();
    const netAfter = foodAfter.netSurplus;

    check('TC10: cap increase allows higher production', foodAfter.produced >= foodBefore.produced);
}

// === TC11: Multi-tick wall stability — p >= cap, net <= 0 → no growth ===
{
    API.setState({ ...API.DEFAULT(), people: 220, territoryLevel: 2, yieldLevel: 0, woodWorkers: 0, priests: 0 });
    const tickStart = API.state().tick;

    for (let i = 0; i < 3; i++) {
        API.gameTick();
    }

    const food = API.computeFood();
    check('TC11a: at wall, net <= 0', food.netSurplus <= 0);
    check('TC11b: people unchanged at wall (no growth)', API.state().people === 220);
}

// === TC12: Efficiency from literacy — eff > 1 → produced > p ===
// v12.680 (task 179): foodLabor() fix — laborTotal=p×eff, foodLabor=laborTotal-ww-pr, produced=foodLabor×eff.
// p=100, ww=0, pr=0, lit=10 → eff=1.1, laborTotal=110, foodLabor=110, produced=min(370, 110×1.1)=121.
{
    API.setState({ ...API.DEFAULT(), people: 100, territoryLevel: 5, yieldLevel: 0, literacyLevel: 10, woodWorkers: 0, priests: 0 });
    const food = API.computeFood();
    // eff = 1.0 + 10×0.01 = 1.1, laborTotal = 100×1.1 = 110, foodLabor = 110, produced = min(370, 110×1.1) = 121
    // NOTE: float64 — 121.00000000000003 (IEEE754), use approx
    check('TC12: literacy eff boosts production', approx(food.produced, 121));
}

console.log(`\n=== test-territory-cap-integration: ${12 - failures} PASS, ${failures} FAIL ===`);
process.exit(failures > 0 ? 1 : 0);