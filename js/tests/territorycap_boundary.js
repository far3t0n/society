// test-territorycap-boundary: territoryCapSlots() (js/foodcap.js:17) — прямые boundary-тесты.
// v12.283: сгенерированная P3-таска — gap: только 2 теста в actions.js (terr0, terr10),
// missing edge cases: negative, fractional, monotonicity, idempotent, integration.

const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, foodCapSlots, territoryCapSlots, DEFAULT: () => DEFAULT_STATE, CONFIG: () => CONFIG }');
const localStorage = API.localStorage;

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

const CONFIG = API.CONFIG();
const BASE = CONFIG.TERR.BASE;      // 120
const STEP = CONFIG.TERR.STEP;      // 50
const EPS = CONFIG.UI.EPSILON;

// --- B1-B4: basic formula ---
{ check('B1: territoryCapSlots(0) = 120 (TERR.BASE)', API.territoryCapSlots(0) === BASE);
  check('B2: territoryCapSlots(1) = 170 (120 + 50×1)', API.territoryCapSlots(1) === BASE + STEP);
  check('B3: territoryCapSlots(10) = 620 (120 + 50×10, max)', API.territoryCapSlots(10) === BASE + 10 * STEP);
  check('B4: territoryCapSlots(5) = 370 (120 + 50×5)', API.territoryCapSlots(5) === BASE + 5 * STEP); }

// --- B5: negative level (extrapolation) ---
{ check('B5: territoryCapSlots(-1) = 70 (120 + 50×(-1))', API.territoryCapSlots(-1) === BASE - STEP);
  check('B5b: territoryCapSlots(-10) = -380 (extrapolation)', API.territoryCapSlots(-10) === BASE - 10 * STEP); }

// --- B6: large level (beyond max) ---
{ check('B6: territoryCapSlots(100) = 5120 (120 + 50×100)', API.territoryCapSlots(100) === BASE + 100 * STEP);
  check('B6b: territoryCapSlots(1000) = 50120 (extrapolation)', API.territoryCapSlots(1000) === BASE + 1000 * STEP); }

// --- B7-B8: fractional level ---
{ check('B7: territoryCapSlots(0.5) = 145 (120 + 50×0.5)', Math.abs(API.territoryCapSlots(0.5) - 145) < EPS);
  check('B8: territoryCapSlots(0.1) = 125 (120 + 50×0.1)', Math.abs(API.territoryCapSlots(0.1) - 125) < EPS); }

// --- B9: monotonicity (level↑ → cap↑) ---
{ const terr1 = API.territoryCapSlots(1);
  const terr2 = API.territoryCapSlots(2);
  const terr3 = API.territoryCapSlots(3);
  const terr4 = API.territoryCapSlots(4);
  check('B9: monotonicity terr1 < terr2', terr1 < terr2);
  check('B9b: monotonicity terr2 < terr3', terr2 < terr3);
  check('B9c: monotonicity terr3 < terr4', terr3 < terr4);
  check('B9d: monotonicity consistent (step=50)', Math.abs((terr2 - terr1) - STEP) < EPS); }

// --- B10: idempotent ---
{ const val5a = API.territoryCapSlots(5);
  const val5b = API.territoryCapSlots(5);
  check('B10: idempotent territoryCapSlots(5) === territoryCapSlots(5)', val5a === val5b); }

// --- B11: pure function (does not mutate state) ---
{ API.setState({ ...API.DEFAULT(), territoryLevel: 3, yieldLevel: 2 });
  const beforeTerr = API.state().territoryLevel;
  const beforeYield = API.state().yieldLevel;
  API.territoryCapSlots(7);
  const afterTerr = API.state().territoryLevel;
  const afterYield = API.state().yieldLevel;
  check('B11: pure function — territoryLevel не мутирует', beforeTerr === afterTerr);
  check('B11b: pure function — yieldLevel не мутирует', beforeYield === afterYield); }

// --- B12: integration with foodCapSlots ---
{ API.setState({ ...API.DEFAULT(), territoryLevel: 2, yieldLevel: 5 });
  const terrCap = API.territoryCapSlots(2);  // 220
  const yieldMult = 1 + API.state().yieldLevel * CONFIG.YLD.STEP;  // 1 + 5×0.01 = 1.05
  const expectedCap = terrCap * yieldMult;  // 220 × 1.05 = 231
  const actualCap = API.foodCapSlots();
  check('B12: foodCapSlots() = territoryCapSlots() × (1 + yieldLevel × YLD.STEP)', 
        Math.abs(actualCap - expectedCap) < EPS);
  
  API.setState({ ...API.DEFAULT(), territoryLevel: 0, yieldLevel: 10 });
  const terrCap0 = API.territoryCapSlots(0);  // 120
  const yieldMult10 = 1 + 10 * CONFIG.YLD.STEP;  // 1.10
  const expectedCap0 = terrCap0 * yieldMult10;  // 132
  const actualCap0 = API.foodCapSlots();
  check('B12b: foodCapSlots(terr0/yld10) = 132 (120×1.10)', Math.abs(actualCap0 - 132) < EPS); }

// --- B13: CONFIG constants used ---
{ check('B13: CONFIG.TERR.BASE = 120', BASE === 120);
  check('B13b: CONFIG.TERR.STEP = 50', STEP === 50);
  check('B13c: territoryCapSlots uses CONFIG.TERR.BASE', API.territoryCapSlots(0) === BASE);
  check('B13d: territoryCapSlots uses CONFIG.TERR.STEP', API.territoryCapSlots(1) === BASE + STEP); }

process.exit(failures ? 1 : 0);