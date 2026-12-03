// test-foodcap-boundary-v2: foodCapSlots cap-wall interaction — v12.78.
// F1-F7: base/max wall, only-terr/only-yld, monotonicity, multiplicative formula.
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, foodCapSlots, territoryCapSlots, DEFAULT: () => DEFAULT_STATE, EPS: () => CONFIG.UI.EPSILON, TERR: () => CONFIG.TERR, YLD: () => CONFIG.YLD }');

const EPS = API.EPS();
let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

// F1: base — terr=0, yld=0 → TERR.BASE
{ const T = API.TERR();
  API.setState({ ...API.DEFAULT(), territoryLevel: 0, yieldLevel: 0 });
  check('F1: terr 0, yld 0 → ' + T.BASE + ' (BASE)', API.foodCapSlots() === T.BASE); }

// F2: max wall — terr=MAX, yld=MAX → (BASE + MAX_T×STEP_T) × (1 + MAX_Y×STEP_Y)
{ const T = API.TERR(), Y = API.YLD();
  const expect = (T.BASE + T.MAX_LEVEL * T.STEP) * (1 + Y.MAX_LEVEL * Y.STEP);
  API.setState({ ...API.DEFAULT(), territoryLevel: T.MAX_LEVEL, yieldLevel: Y.MAX_LEVEL });
  check('F2: max wall terr' + T.MAX_LEVEL + '/yld' + Y.MAX_LEVEL + ' → ' + expect, Math.abs(API.foodCapSlots() - expect) < EPS); }

// F3: только terr — yld=0 → territoryCapSlots
{ const T = API.TERR();
  API.setState({ ...API.DEFAULT(), territoryLevel: 5, yieldLevel: 0 });
  check('F3: terr 5, yld 0 → ' + (T.BASE + 5 * T.STEP) + ' (только terr)', API.foodCapSlots() === T.BASE + 5 * T.STEP); }

// F4: только yld — terr=0 → BASE × (1 + yld×STEP)
{ const T = API.TERR(), Y = API.YLD();
  const expect = T.BASE * (1 + 10 * Y.STEP);
  API.setState({ ...API.DEFAULT(), territoryLevel: 0, yieldLevel: 10 });
  check('F4: terr 0, yld 10 → ' + expect + ' (только yld)', Math.abs(API.foodCapSlots() - expect) < EPS); }

// F5: monotonicity по terr — cap(l) < cap(l+1), yld фикс
{ const T = API.TERR();
  let ok = true, prev = -Infinity;
  for (let l = 0; l <= T.MAX_LEVEL; l++) {
      API.setState({ ...API.DEFAULT(), territoryLevel: l, yieldLevel: 5 });
      if (API.foodCapSlots() <= prev) ok = false;
      prev = API.foodCapSlots();
  }
  check('F5: monotonicity terr l=0..' + T.MAX_LEVEL + ' (yld 5)', ok); }

// F6: monotonicity по yld — cap(l) < cap(l+1), terr фикс
{ const Y = API.YLD();
  let ok = true, prev = -Infinity;
  for (let l = 0; l <= Y.MAX_LEVEL; l++) {
      API.setState({ ...API.DEFAULT(), territoryLevel: 3, yieldLevel: l });
      if (API.foodCapSlots() <= prev) ok = false;
      prev = API.foodCapSlots();
  }
  check('F6: monotonicity yld l=0..' + Y.MAX_LEVEL + ' (terr 3)', ok); }

// F7: точная multiplicative формула — 5 комбинаций (нет additive-ошибки)
{ const T = API.TERR(), Y = API.YLD();
  const combos = [[0, 0], [3, 7], [10, 0], [0, 40], [10, 40]];
  let ok = true;
  for (const [tt, yy] of combos) {
      const expect = (T.BASE + tt * T.STEP) * (1 + yy * Y.STEP);
      API.setState({ ...API.DEFAULT(), territoryLevel: tt, yieldLevel: yy });
      if (Math.abs(API.foodCapSlots() - expect) >= EPS) ok = false;
  }
  check('F7: formula (BASE+terr×STEP_T)×(1+yld×STEP_Y) — 5 комбинаций', ok); }

console.log('---');
console.log('foodcap_boundary_v2.js: ' + (failures === 0 ? 'ALL PASS' : failures + ' FAIL'));
process.exit(failures ? 1 : 0);
