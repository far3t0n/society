// test-costcurve-boundary (v12.46): boundary-тесты yieldCost + territoryCost.
// Экспоненциальный рост: BASE_COST × COST_MULT^level.
const { makeAPI } = require('./test_env.js');
const API = makeAPI(['foodcap.js','territory.js'], '{ state: () => state, setState: s => { state = s; }, yieldCost, territoryCost, literacyCost, foodCapSlots, territoryCapSlots, DEFAULT: () => DEFAULT_STATE, YLD: () => CONFIG.YLD, TERR: () => CONFIG.TERR, LIT: () => CONFIG.LIT, EPS: () => CONFIG.UI.EPSILON }');

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

// --- T1: yieldCost(0) = YLD.BASE_COST (старт) ---
{ check('T1: yieldCost(0) = YLD.BASE_COST', API.yieldCost(0) === API.YLD().BASE_COST); }

// --- T2: territoryCost(0) = TERR.BASE_COST (старт) ---
{ check('T2: territoryCost(0) = TERR.BASE_COST', API.territoryCost(0) === API.TERR().BASE_COST); }

// --- T3: экспоненциальный рост — cost(n+1)/cost(n) = COST_MULT ---
{ const r1 = API.yieldCost(1) / API.yieldCost(0);
  const r2 = API.yieldCost(5) / API.yieldCost(4);
  check('T3a: yieldCost ratio = YLD.COST_MULT (level 0→1)', Math.abs(r1 - API.YLD().COST_MULT) < API.EPS());
  check('T3b: yieldCost ratio = YLD.COST_MULT (level 4→5)', Math.abs(r2 - API.YLD().COST_MULT) < API.EPS());
  const rt1 = API.territoryCost(1) / API.territoryCost(0);
  const rt2 = API.territoryCost(3) / API.territoryCost(2);
  check('T3c: territoryCost ratio = TERR.COST_MULT (level 0→1)', Math.abs(rt1 - API.TERR().COST_MULT) < API.EPS());
  check('T3d: territoryCost ratio = TERR.COST_MULT (level 2→3)', Math.abs(rt2 - API.TERR().COST_MULT) < API.EPS()); }

// --- T4: MAX_LEVEL — cost на maxed уровне ---
{ const yldMax = API.yieldCost(API.YLD().MAX_LEVEL);
  check('T4a: yieldCost(MAX) = BASE × MULT^MAX', Math.abs(yldMax - API.YLD().BASE_COST * Math.pow(API.YLD().COST_MULT, API.YLD().MAX_LEVEL)) < API.EPS());
  const terrMax = API.territoryCost(API.TERR().MAX_LEVEL);
  check('T4b: territoryCost(MAX) = BASE × MULT^MAX', Math.abs(terrMax - API.TERR().BASE_COST * Math.pow(API.TERR().COST_MULT, API.TERR().MAX_LEVEL)) < API.EPS()); }

// --- T5: монотонный рост — cost(n+1) > cost(n) ---
{ let yldMono = true, terrMono = true;
  for (let i = 0; i < 10; i++) {
    if (API.yieldCost(i+1) <= API.yieldCost(i)) yldMono = false;
    if (API.territoryCost(i+1) <= API.territoryCost(i)) terrMono = false;
  }
  check('T5a: yieldCost монотонно растёт (0..10)', yldMono);
  check('T5b: territoryCost монотонно растёт (0..10)', terrMono); }

// --- T6: literacyCost(0) = LIT.BASE_COST (старт) ---
{ check('T6: literacyCost(0) = LIT.BASE_COST', API.literacyCost(0) === API.LIT().BASE_COST); }

// --- T7: literacyCost экспоненциальный рост ---
{ const r1 = API.literacyCost(1) / API.literacyCost(0);
  const r2 = API.literacyCost(3) / API.literacyCost(2);
  check('T7a: literacyCost ratio = LIT.COST_MULT (0→1)', Math.abs(r1 - API.LIT().COST_MULT) < API.EPS());
  check('T7b: literacyCost ratio = LIT.COST_MULT (2→3)', Math.abs(r2 - API.LIT().COST_MULT) < API.EPS()); }

// --- T8: literacyCost монотонный рост ---
{ let mono = true;
  for (let i = 0; i < 10; i++) {
    if (API.literacyCost(i+1) <= API.literacyCost(i)) mono = false;
  }
  check('T8: literacyCost монотонно растёт (0..10)', mono); }

process.exit(failures ? 1 : 0);
