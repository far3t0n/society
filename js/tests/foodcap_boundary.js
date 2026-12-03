// test-foodcap-boundary: territoryCapSlots/foodCapSlots boundary — v12.49.
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, territoryCapSlots, foodCapSlots, DEFAULT: () => DEFAULT_STATE, EPS: () => CONFIG.UI.EPSILON }');

const EPS = API.EPS();

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

// T1: territoryCapSlots(0) = TERR.BASE (lower boundary)
{ check('T1: territoryCapSlots(0) = 120 (BASE)', API.territoryCapSlots(0) === 120); }

// T2: territoryCapSlots(MAX_LEVEL) = BASE + MAX×STEP (upper boundary)
{ const max = API.territoryCapSlots(10); // CONFIG.TERR.MAX_LEVEL = 10
  check('T2: territoryCapSlots(10) = 120+10×50 = 620', max === 620); }

// T3: foodCapSlots при yield=0 = territoryCapSlots (множитель ×1)
{ API.setState({ ...API.DEFAULT(), territoryLevel: 7, yieldLevel: 0 });
  check('T3: yld 0 → foodCap = territoryCap (470)', API.foodCapSlots() === API.territoryCapSlots(7) && API.foodCapSlots() === 470); }

// T4: foodCapSlots при yield=MAX → ×(1+MAX×STEP) (upper boundary)
{ API.setState({ ...API.DEFAULT(), territoryLevel: 0, yieldLevel: 40 }); // YLD.MAX_LEVEL = 40
  check('T4: terr 0, yld 40 → 120×1.40 = 168', Math.abs(API.foodCapSlots() - 168) < EPS); }

// T5: взаимодействие — territory↑ + yield↑ → мультипликативный рост
{ const base = 120;
  const terr = 10, yld = 40;
  const expect = (base + terr * 50) * (1 + yld * 0.01); // 620 × 1.4 = 868
  API.setState({ ...API.DEFAULT(), territoryLevel: terr, yieldLevel: yld });
  check('T5a: terr 10 + yld 40 → 620×1.4 = 868', Math.abs(API.foodCapSlots() - expect) < EPS);
  // рост по одной оси — линейный, по обеим — мультипликативный (не аддитивный)
  const onlyTerr = API.territoryCapSlots(terr) - base;                    // +500
  const withBoth = API.foodCapSlots() - API.territoryCapSlots(0);
  check('T5b: combined > additive (868-120 > 500+48)', (withBoth - onlyTerr) > 48); }

// T6: монотонность — cap растёт по каждой оси (boundary-инвариант)
{ API.setState({ ...API.DEFAULT() });
  const c0 = API.foodCapSlots();
  API.setState({ ...API.DEFAULT(), territoryLevel: 1 });
  const cT = API.foodCapSlots();
  API.setState({ ...API.DEFAULT(), yieldLevel: 1 });
  const cY = API.foodCapSlots();
  check('T6: c0 < cT и c0 < cY (монотонность по обеим осям)', c0 < cT && c0 < cY); }

console.log('---');
console.log('foodcap_boundary.js: ' + (failures === 0 ? 'ALL PASS' : failures + ' FAIL'));
process.exit(failures ? 1 : 0);
