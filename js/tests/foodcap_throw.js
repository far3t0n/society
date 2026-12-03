// test-foodcap: foodcap.js — throw-пути: 0 throw (guards = early-return). Тесты на фактическое поведение.
const fs = require('fs'), path = require('path');
const localStorage = { _d:{}, getItem(k){return this._d[k]||null}, setItem(k,v){this._d[k]=v} };
const __els = {};
const document = { getElementById(id){ if (!__els[id]) __els[id] = { textContent:'', style:{}, disabled:false, innerHTML:'', addEventListener(){}, className:'', classList:{ add(){}, remove(){}, toggle(){} } }; return __els[id]; }, querySelector(){ return { className:'' }; } };
global.setInterval = () => 0; global.confirm = () => true;
const dir = path.join(__dirname, '..');
const files = ['config.js','state.js','actions.js','foodcap.js','territory.js','stick.js','game.js','prestige.js','progress.js','sliders.js','core.js','tickdelta.js','buttons.js','hint.js','ui.js'];
let js = files.map(f => fs.readFileSync(path.join(dir, f),'utf8')).join('\n');
const API = (new Function('localStorage','document',
  js + '\nreturn { state: () => state, setState: s => { state = s; }, foodCapSlots, yieldCost, buyYield, DEFAULT: () => DEFAULT_STATE, EPS: () => CONFIG.UI.EPSILON };'))(localStorage, document);
const EPS = API.EPS();

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

const S = () => API.state();

// yieldCost: base × mult^level (CONFIG: 100 × 1.2^level)
{ check('yieldCost: level 0 → 100', API.yieldCost(0) === 100); }
{ check('yieldCost: level 1 → 120', API.yieldCost(1) === 120); }
{ check('yieldCost: level 5 → 100×1.2^5 (≈248.832)', Math.abs(API.yieldCost(5) - 100 * Math.pow(1.2, 5)) < EPS); }
{ check('yieldCost: монотонно растёт', API.yieldCost(10) > API.yieldCost(5) && API.yieldCost(5) > API.yieldCost(0)); }

// foodCapSlots: (TERRITORY_BASE + terr×STEP) × (1 + yld×STEP)
{ API.setState({ ...API.DEFAULT() });
  check('foodCapSlots: terr 0, yld 0 → 120', API.foodCapSlots() === 120); }
{ API.setState({ ...API.DEFAULT(), territoryLevel: 10 });
  check('foodCapSlots: terr 10, yld 0 → 120+10×50 = 620', API.foodCapSlots() === 620); }
{ API.setState({ ...API.DEFAULT(), yieldLevel: 10 });
  check('foodCapSlots: terr 0, yld 10 → 120×1.1 = 132', API.foodCapSlots() === 132); }
{ API.setState({ ...API.DEFAULT(), territoryLevel: 10, yieldLevel: 40 });
  check('foodCapSlots: terr 10, yld 40 → 620×1.4 = 868', API.foodCapSlots() === 868); }
{ API.setState({ ...API.DEFAULT(), territoryLevel: 1, yieldLevel: 3 });
  check('foodCapSlots: terr 1, yld 3 → 170×1.03 = 175.1', Math.abs(API.foodCapSlots() - 175.1) < EPS); }

// buyYield: maxed — early-return (guard), state не меняется
{ API.setState({ ...API.DEFAULT(), yieldLevel: 40, science: 1e9 });
  API.buyYield();
  check('buyYield: maxed (yld 40) — early-return, science не тратится', S().yieldLevel === 40 && S().science === 1e9); }

// buyYield: insufficient science — payScience early-return
{ API.setState({ ...API.DEFAULT(), yieldLevel: 5, science: 10 });
  API.buyYield(); // cost = 100×1.2^5 ≈ 248.8 > 10
  check('buyYield: sci < cost — early-return (yld 5, sci 10)', S().yieldLevel === 5 && S().science === 10); }

// buyYield: normal — sci -= cost, yld += 1
{ API.setState({ ...API.DEFAULT(), yieldLevel: 1, science: 200 });
  API.buyYield(); // cost 120
  check('buyYield: sci 200→80, yld 1→2', S().yieldLevel === 2 && S().science === 80); }

// buyYield: sci = cost ровно — покупается (payScience: sci < cost — строго)
{ API.setState({ ...API.DEFAULT(), yieldLevel: 0, science: 100 });
  API.buyYield();
  check('buyYield: sci = cost (100) — покупается (yld 1, sci 0)', S().yieldLevel === 1 && S().science === 0); }

// buyYield: cap растёт после покупки
{ API.setState({ ...API.DEFAULT(), yieldLevel: 0, science: 1e9 });
  const c0 = API.foodCapSlots();
  API.buyYield();
  check('buyYield: cap растёт (120→121.2)', c0 === 120 && Math.abs(API.foodCapSlots() - 121.2) < EPS); }

console.log('---');
console.log('foodcap_throw.js: ' + (failures === 0 ? 'ALL PASS' : failures + ' FAIL'));
process.exit(failures ? 1 : 0);
