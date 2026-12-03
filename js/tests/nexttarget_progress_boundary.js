// nexttarget_progress_boundary: nextTarget() в progress.js — unit-покрытие (gap: 0 прямого unit coverage).
// nextTarget() — ближайший science-sink (lit/yld/terr), отсортированный по цене, или null (все maxed).
const { makeAPI } = require('./test_env.js');

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

// Helper: makeAPI с модификацией state до return (full=true: код追加, не return(...))
function apiWithState(setupExpr, returnExpr) {
    return makeAPI(null, setupExpr + '\nreturn ' + returnExpr + ';', true);
}

// N1: все maxed → null
let API = apiWithState('state.literacyLevel=400;state.yieldLevel=40;state.territoryLevel=10;', '{ nextTarget }');
let t = API.nextTarget();
check('N1: все maxed → null', t === null);

// N2: default state → lit (cheapest: cost=1)
API = makeAPI(null, '{ nextTarget, literacyCost, yieldCost, territoryCost }');
t = API.nextTarget();
check('N2: default → lit (cheapest)', t !== null && t.name.includes('грамотность'));
check('N2: cost=1 (lit base)', t.cost === 1);
check('N2: maxed=false', t.maxed === false);
check('N2: buy — function', typeof t.buy === 'function');

// N3: yld+terr maxed → lit
API = apiWithState('state.yieldLevel=40;state.territoryLevel=10;', '{ nextTarget }');
t = API.nextTarget();
check('N3: yld+terr maxed → lit', t !== null && t.name.includes('грамотность'));

// N3b: lit maxed → yld (100 < 500)
API = apiWithState('state.literacyLevel=400;', '{ nextTarget }');
t = API.nextTarget();
check('N3b: lit maxed → yld (100<500)', t !== null && t.name.includes('урожайность'));
check('N3b: cost=100', t.cost === 100);

// N3c: lit+yld maxed → terr
API = apiWithState('state.literacyLevel=400;state.yieldLevel=40;', '{ nextTarget }');
t = API.nextTarget();
check('N3c: lit+yld maxed → terr', t !== null && t.name.includes('территория'));
check('N3c: cost=500', t.cost === 500);

// N4: cost при level>0 (yld1: 100×1.2=120, terr1: 500×1.5=750)
API = apiWithState('state.literacyLevel=400;state.yieldLevel=1;state.territoryLevel=10;', '{ nextTarget }');
t = API.nextTarget();
check('N4: yld1 → cost=120', t !== null && t.cost === 120);
API = apiWithState('state.literacyLevel=400;state.yieldLevel=40;state.territoryLevel=1;', '{ nextTarget }');
t = API.nextTarget();
check('N4b: terr1 → cost=750', t !== null && t.cost === 750);

// N5: cost > 0 всегда (BASE_COST: lit=1, yld=100, terr=500 — все >0)
API = makeAPI(null, '{ literacyCost, yieldCost, territoryCost }');
check('N5: litCost(0)>0', API.literacyCost(0) > 0);
check('N5: yldCost(0)>0', API.yieldCost(0) > 0);
check('N5: terrCost(0)>0', API.territoryCost(0) > 0);

// N6: монотонность cost по level
check('N6: lit монотонна 0<1<2', API.literacyCost(0) < API.literacyCost(1) && API.literacyCost(1) < API.literacyCost(2));
check('N6: yld монотонна 0<1<2', API.yieldCost(0) < API.yieldCost(1) && API.yieldCost(1) < API.yieldCost(2));
check('N6: terr монотонна 0<1<2', API.territoryCost(0) < API.territoryCost(1) && API.territoryCost(1) < API.territoryCost(2));

// N7: gameTick consistency — nextTarget стабилен после tick (sci < cheapest cost)
API = apiWithState('state.science=0;', '{ nextTarget, gameTick }');
let before = API.nextTarget();
API.gameTick();
let after = API.nextTarget();
check('N7: nextTarget стабилен после tick', before && after && before.name === after.name && before.cost === after.cost);

if (failures > 0) { console.log(failures + ' FAIL'); process.exit(1); }
console.log('nexttarget_progress_boundary: ALL PASS');
