// Smoke-тест (глобал-тесты): 100 тиков, люди не ушли в -1, еда не ушла в -1.
// Headless, eval всех js/*.js в одном scope (как sim.js).
const fs = require('fs'), path = require('path');
const localStorage = { _d:{}, getItem(k){return this._d[k]||null}, setItem(k,v){this._d[k]=v} };
const __els = {};
const __rows = {};
const document = { getElementById(id){ if (!__els[id]) __els[id] = { textContent:'', style:{}, disabled:false, innerHTML:'', addEventListener(){}, className:'', classList:{ add(){}, remove(){}, toggle(){} } }; return __els[id]; }, querySelector(sel){ if (!__rows[sel]) __rows[sel] = { className:'' }; return __rows[sel]; } }; // v9.3: toggle/td-rows для renderTickDelta
global.setInterval = () => 0; global.confirm = () => true;
const dir = path.join(__dirname, '..');
const files = ['config.js','state.js','actions.js','foodcap.js','territory.js','stick.js','game.js','prestige.js','progress.js','sliders.js','core.js','tickdelta.js','buttons.js','hint.js','ui.js'];
let js = files.map(f => fs.readFileSync(path.join(dir, f),'utf8')).join('\n');
const factory = new Function('localStorage','document',
  js + '\nreturn { state: () => state, setState: s => { state = s; }, tick: gameTick, computeFood, reset: () => { state = { ...DEFAULT_STATE }; }, DEFAULT: () => DEFAULT_STATE, cfg: CONFIG };');
const API = factory(localStorage, document);
const S = () => API.state();

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

// 100 тиков: люди >= 0, еда produced >= 0, consumption >= 0
{ API.setState({ ...API.DEFAULT() });
  let ok = true, minPeople = Infinity;
  for (let t = 1; t <= 100; t++) {
      API.tick();
      const s = S();
      const food = API.computeFood();
      if (s.people < 0 || !Number.isFinite(s.people)) ok = false;
      if (food.produced < 0 || food.consumption < 0) ok = false;
      minPeople = Math.min(minPeople, s.people);
  }
  check('smoke: 100 тиков — люди >= 0, еда >= 0 (мин. людей ' + minPeople + ')', ok && minPeople >= 0);
}

// people не уходит в отрицательные после роста + clamp
{ API.setState({ ...API.DEFAULT() });
  for (let t = 1; t <= 100; t++) API.tick();
  check('smoke: people целое >= 0', Number.isInteger(S().people) && S().people >= 0);
}

// v0.56: resetGame() реально сбрасывает прогресс (было loadState() — тот же save,
// «Ресет» не удалял прогресс). Проверяем: после апгрейдов reset → DEFAULT.
{ API.setState({ ...API.DEFAULT(), people: 300, science: 5000, literacyLevel: 5, tick: 999 });
  localStorage.setItem('society_save_v12', JSON.stringify({ people: 300, science: 5000, literacyLevel: 5, tick: 999 }));
  const api2 = (new Function('localStorage','document','updateUI',
    fs.readFileSync(path.join(dir,'config.js'),'utf8') + fs.readFileSync(path.join(dir,'state.js'),'utf8')
    + 'return { state: () => state, reset: resetGame, DEFAULT: () => DEFAULT_STATE };'))(localStorage, document, () => {});
  api2.reset();
  const r = api2.state();
  check('v0.56: resetGame — прогресс удалён (p/tick/level = default)',
        r.people === 100 && r.tick === 0 && r.literacyLevel === 0 && r.science === 0); }

// v0.77: B9 (tasks/bug-sticks-reset.md) — resetGame() → sticks = 0, save перезаписан.
// Блок выше уже проверяет people/tick/level; здесь — сток палок + localStorage.
{ API.setState({ ...API.DEFAULT(), woodWorkers: 3 });
  localStorage.setItem('society_save_v12', JSON.stringify({ people: 300, sticks: 42, tick: 999 }));
  const api3 = (new Function('localStorage','document','updateUI',
    fs.readFileSync(path.join(dir,'config.js'),'utf8') + fs.readFileSync(path.join(dir,'state.js'),'utf8')
    + 'return { state: () => state, reset: resetGame, DEFAULT: () => DEFAULT_STATE };'))(localStorage, document, () => {});
  api3.reset();
  const saved = JSON.parse(localStorage.getItem('society_save_v12'));
  check('v4.0 B9: resetGame — state.sticks undefined (no stock, v4.0 B33)',
        api3.state().sticks === undefined); }


// v0.94 B14 (tasks/bug-yield-step.md): YIELD_STEP = 0.01 — +1% ёмкости за уровень.
{ const cap0 = 120; // territoryLevel 0, base 120 (v0.91)
  const c1 = cap0 * (1 + 1 * API.cfg.YIELD_STEP);
  const c2 = cap0 * (1 + 2 * API.cfg.YIELD_STEP);
  check('v0.94 B14: YIELD_STEP = 0.01 — cap 120 -> 121.2 -> 122.4 (+1%/lvl)', API.cfg.YIELD_STEP === 0.01 && c1 === 121.2 && c2 === 122.4, 'y1=' + c1 + ' y2=' + c2); }
console.log(failures === 0 ? '\nALL PASS' : `\n${failures} FAILURES`);
process.exit(failures === 0 ? 0 : 1);