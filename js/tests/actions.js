// test-actions-payscience: payScience/buyLiteracy/buyYield/expandTerritory + cost-функции (v11.51).
// CODING_RULES 4: тест на каждую функцию. payScience — общая точка 4 science-покупок (v0.49).
const fs = require('fs'), path = require('path');
const localStorage = { _d:{}, getItem(k){return this._d[k]||null}, setItem(k,v){this._d[k]=v} };
const __els = {};
const document = { getElementById(id){ if (!__els[id]) __els[id] = { textContent:'', style:{}, disabled:false, innerHTML:'', addEventListener(){}, className:'', classList:{ add(){}, remove(){}, toggle(){} } }; return __els[id]; }, querySelector(){ return { className:'' }; } };
global.setInterval = () => 0; global.confirm = () => true;
const dir = path.join(__dirname, '..');
const files = ['config.js','state.js','actions.js','foodcap.js','territory.js','stick.js','game.js','prestige.js','progress.js','sliders.js','core.js','tickdelta.js','buttons.js','hint.js','ui.js'];
let js = files.map(f => fs.readFileSync(path.join(dir, f),'utf8')).join('\n');
const API = (new Function('localStorage','document',
  js + '\nreturn { state: () => state, setState: s => { state = s; }, payScience, buyLiteracy, buyYield, expandTerritory, yieldCost, territoryCost, foodCapSlots, territoryCapSlots, DEFAULT: () => DEFAULT_STATE, EPS: () => CONFIG.UI.EPSILON };'))(localStorage, document);
const EPS = API.EPS();

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

// --- payScience: sci < cost → ничего не трогает (не тратит, не apply, не save) ---
{ const before = JSON.stringify(localStorage._d);
  API.setState({ ...API.DEFAULT(), science: 5, literacyLevel: 0, literacyCost: 10 });
  let applied = false;
  API.payScience(10, false, () => { applied = true; });
  const s = API.state();
  check('payScience: sci 5 < cost 10 — не тратит', s.science === 5);
  check('payScience: sci < cost — apply не вызван', !applied);
  check('payScience: sci < cost — save не вызван', JSON.stringify(localStorage._d) === before); }

// --- payScience: sci >= cost → deduct + apply + save ---
{ const before = JSON.stringify(localStorage._d);
  API.setState({ ...API.DEFAULT(), science: 15, literacyLevel: 0, literacyCost: 10 });
  let applied = false;
  API.payScience(10, false, () => { applied = true; });
  const s = API.state();
  check('payScience: sci 15 >= cost 10 — deduct (15→5)', s.science === 5);
  check('payScience: sci >= cost — apply вызван', applied);
  check('payScience: sci >= cost — save вызван', JSON.stringify(localStorage._d) !== before); }

// --- payScience: maxed → всегда skip, даже при sci >= cost ---
{ API.setState({ ...API.DEFAULT(), science: 9999 });
  let applied = false;
  API.payScience(1, true, () => { applied = true; });
  check('payScience: maxed — не тратит (sci 9999 нетронуто)', API.state().science === 9999);
  check('payScience: maxed — apply не вызван', !applied); }

// --- buyLiteracy: покупка (sci 10, cost 1, level 0) ---
{ API.setState({ ...API.DEFAULT(), science: 10, literacyLevel: 0, literacyCost: 1 });
  API.buyLiteracy();
  const s = API.state();
  check('buyLiteracy: level 0→1', s.literacyLevel === 1);
  check('buyLiteracy: sci 10 → 9 (cost 1)', s.science === 9);
  check('buyLiteracy: cost 1 → 10 (×10)', s.literacyCost === 10); }

// --- buyLiteracy: не хватает науки ---
{ API.setState({ ...API.DEFAULT(), science: 0, literacyLevel: 0, literacyCost: 1 });
  API.buyLiteracy();
  const s = API.state();
  check('buyLiteracy: sci 0 < cost 1 — не покупает (level 0)', s.literacyLevel === 0);
  check('buyLiteracy: sci 0 — sci нетронуто', s.science === 0); }

// --- buyLiteracy: max level → не покупает ---
{ API.setState({ ...API.DEFAULT(), science: 1e9, literacyLevel: API.state().literacyLevel || 0, literacyCost: 1 });
  API.setState({ ...API.DEFAULT(), science: 1e9, literacyLevel: 400, literacyCost: 1 });
  API.buyLiteracy();
  const s = API.state();
  check('buyLiteracy: level = max (400) — не покупает', s.literacyLevel === 400);
  check('buyLiteracy: max — sci нетронуто', s.science === 1e9); }

// --- expandTerritory: покупка (sci 1000, level 0, cost 500) ---
{ API.setState({ ...API.DEFAULT(), science: 1000, territoryLevel: 0 });
  API.expandTerritory();
  const s = API.state();
  check('expandTerritory: level 0→1', s.territoryLevel === 1);
  check('expandTerritory: sci 1000 → 500 (cost 500)', s.science === 500); }

// --- expandTerritory: max level ---
{ API.setState({ ...API.DEFAULT(), science: 1e9, territoryLevel: 10 });
  API.expandTerritory();
  const s = API.state();
  check('expandTerritory: level = max (10) — не покупает', s.territoryLevel === 10);
  check('expandTerritory: max — sci нетронуто', s.science === 1e9); }

// --- expandTerritory: не хватает науки (level 0 cost 500) ---
{ API.setState({ ...API.DEFAULT(), science: 499, territoryLevel: 0 });
  API.expandTerritory();
  const s = API.state();
  check('expandTerritory: sci 499 < 500 — не покупает', s.territoryLevel === 0);
  check('expandTerritory: sci 499 нетронуто', s.science === 499); }

// --- buyYield: покупка (sci 200, level 0, cost 100) ---
{ API.setState({ ...API.DEFAULT(), science: 200, yieldLevel: 0 });
  API.buyYield();
  const s = API.state();
  check('buyYield: level 0→1', s.yieldLevel === 1);
  check('buyYield: sci 200 → 100 (cost 100)', s.science === 100); }

// --- buyYield: max level (40) ---
{ API.setState({ ...API.DEFAULT(), science: 1e9, yieldLevel: 40 });
  API.buyYield();
  const s = API.state();
  check('buyYield: level = max (40) — не покупает', s.yieldLevel === 40);
  check('buyYield: max — sci нетронуто', s.science === 1e9); }

// --- cost-функции: формулы (CONFIG: TERR 500×1.5^L, YLD 100×1.2^L) ---
{ check('territoryCost(0) = 500', API.territoryCost(0) === 500);
  check('territoryCost(2) = 1125 (500×1.5²)', API.territoryCost(2) === 1125);
  check('yieldCost(0) = 100', API.yieldCost(0) === 100);
  check('yieldCost(2) = 144 (100×1.2²)', Math.abs(API.yieldCost(2) - 144) < EPS);
  // foodCapSlots: 120 + 50×L, ×(1 + 0.01×yield)
  API.setState({ ...API.DEFAULT(), territoryLevel: 2, yieldLevel: 0 });
  check('foodCapSlots: terr2/yld0 = 220', API.foodCapSlots() === 220);
  API.setState({ ...API.DEFAULT(), territoryLevel: 0, yieldLevel: 10 });
  check('foodCapSlots: terr0/yld10 = 132 (120×1.10)', Math.abs(API.foodCapSlots() - 132) < EPS);
  // v11.63: territoryCapSlots — единая точка (120 + 50×L)
  check('territoryCapSlots(0) = 120', API.territoryCapSlots(0) === 120);
  check('territoryCapSlots(10) = 620 (max)', API.territoryCapSlots(10) === 620);
  API.setState({ ...API.DEFAULT(), territoryLevel: 1, yieldLevel: 5 });
  check('foodCapSlots = territoryCapSlots × yield: terr1/yld5 = 178.5 (125×1.05)', Math.abs(API.foodCapSlots() - 170 * 1.05) < EPS); }

process.exit(failures ? 1 : 0);

