// test-game-core: killDeficit/applyGrowth/clampRoles/foodWorkers — unit-тесты ядра тика (v11.50).
// CODING_RULES 4: тест на каждую функцию. Headless, eval js в одном scope (паттерн smoke.js).
const fs = require('fs'), path = require('path');
const localStorage = { _d:{}, getItem(k){return this._d[k]||null}, setItem(k,v){this._d[k]=v} };
const __els = {};
const document = { getElementById(id){ if (!__els[id]) __els[id] = { textContent:'', style:{}, disabled:false, innerHTML:'', addEventListener(){}, className:'', classList:{ add(){}, remove(){}, toggle(){} } }; return __els[id]; }, querySelector(){ return { className:'' }; } };
global.setInterval = () => 0; global.confirm = () => true;
const dir = path.join(__dirname, '..');
const files = ['config.js','state.js','actions.js','foodcap.js','territory.js','stick.js','game.js','prestige.js','progress.js','sliders.js','core.js','tickdelta.js','buttons.js','hint.js','ui.js'];
let js = files.map(f => fs.readFileSync(path.join(dir, f),'utf8')).join('\n');
const API = (new Function('localStorage','document',
  js + '\nreturn { state: () => state, setState: s => { state = s; }, killDeficit, applyGrowth, clampRoles, foodWorkers, computeFood, DEFAULT: () => DEFAULT_STATE, log: () => log };'))(localStorage, document);

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

const food = (produced, consumption) => ({ produced, consumption, netSurplus: produced - consumption, cap: 1e9, eff: 1 });

// killDeficit: deficit = max(0, cons - floor(prod))
{ API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 20, priests: 10 });
  API.killDeficit(food(90, 100)); // deficit = 100 - 90 = 10
  const s = API.state();
  check('killDeficit: deficit 10 — дровосеки первые (-10, 20→10)', s.woodWorkers === 10 && s.priests === 10 && s.people === 100); }

// killDeficit: порядок — дровосеки → жрецы → еда
{ API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 3, priests: 5 });
  API.killDeficit(food(80, 100)); // deficit = 20: ww 3 → priests 5 → food 12
  const s = API.state();
  check('killDeficit: порядок dровосеки→жрецы→еда (ww 3→0, pr 5→0, p 100→88)', s.woodWorkers === 0 && s.priests === 0 && s.people === 88); }

// killDeficit: deficit = 0 — ничего не меняет
{ API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 5, priests: 5 });
  API.killDeficit(food(100, 100)); // deficit = 0
  const s = API.state();
  check('killDeficit: deficit 0 — state не меняется', s.woodWorkers === 5 && s.priests === 5 && s.people === 100); }

// killDeficit: kill ≤ people (floor(cons) > p — перенаселение)
{ API.setState({ ...API.DEFAULT(), people: 30, woodWorkers: 0, priests: 0 });
  API.killDeficit(food(0, 100)); // deficit = 100, kill = min(100, 30) = 30
  const s = API.state();
  check('killDeficit: kill ≤ people (30→0, не -70)', s.people === 0 && s.woodWorkers === 0 && s.priests === 0); }

// applyGrowth: net ≤ 0 — не растёт
{ API.setState({ ...API.DEFAULT(), people: 100 });
  API.applyGrowth(food(100, 100)); // net = 0
  check('applyGrowth: net 0 — не растёт', API.state().people === 100); }
{ API.setState({ ...API.DEFAULT(), people: 100 });
  API.applyGrowth(food(90, 100)); // net = -10
  check('applyGrowth: net < 0 — не растёт', API.state().people === 100); }

// applyGrowth: growth < 1 — не растёт (floor)
{ API.setState({ ...API.DEFAULT(), people: 50 });
  API.applyGrowth(food(50.5, 50)); // net = 0.5, min(0.5, 0.5) = 0.5 → floor 0
  check('applyGrowth: growth 0.5 < 1 — не растёт (floor)', API.state().people === 50); }

// applyGrowth: рост = floor(min(1%×p, net))
{ API.setState({ ...API.DEFAULT(), people: 100 });
  API.applyGrowth(food(200, 100)); // net = 100, min(1, 100) = 1 → +1
  check('applyGrowth: min(1%×100, 100) = 1 → +1', API.state().people === 101); }
{ API.setState({ ...API.DEFAULT(), people: 1000 });
  API.applyGrowth(food(1100, 1000)); // net = 100, min(10, 100) = 10 → +10
  check('applyGrowth: p=1000, net=100 → +10 (1%×p лимит)', API.state().people === 1010); }
{ API.setState({ ...API.DEFAULT(), people: 1000 });
  API.applyGrowth(food(1005, 1000)); // net = 5, min(10, 5) = 5 → +5
  check('applyGrowth: p=1000, net=5 → +5 (net лимит)', API.state().people === 1005); }

// clampRoles: sum > people — пропорционально
{ API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 60, priests: 50 }); // sum 110
  API.clampRoles();
  const s = API.state();
  check('clampRoles: sum 110 > 100 → sum = people', s.woodWorkers + s.priests === 100 && s.woodWorkers <= 60 && s.priests <= 50); }

// clampRoles: sum ≤ people — ничего
{ API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 40, priests: 40 }); // sum 80
  API.clampRoles();
  const s = API.state();
  check('clampRoles: sum 80 ≤ 100 — не меняется', s.woodWorkers === 40 && s.priests === 40); }

// clampRoles: floor — priests добирает остаток
{ API.setState({ ...API.DEFAULT(), people: 101, woodWorkers: 67, priests: 67 }); // sum 134, scale = 101/134 = 0.7537 → ww = floor(67×0.7537) = 50, priests = 101-50 = 51
  API.clampRoles();
  const s = API.state();
  check('clampRoles: floor(ww×scale) + priests = people', s.woodWorkers === 50 && s.priests === 51 && s.woodWorkers + s.priests === 101); }

// foodWorkers: p - ww - priests, floor 0
{ API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 30, priests: 20 });
  check('foodWorkers: 100-30-20 = 50', API.foodWorkers() === 50); }
{ API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 60, priests: 50 });
  check('foodWorkers: 100-60-50 → 0 (floor)', API.foodWorkers() === 0); }

console.log(failures === 0 ? '\nALL PASS' : `\n${failures} FAILURES`);
process.exit(failures === 0 ? 0 : 1);
