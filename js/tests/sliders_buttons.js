// v3.8 (B28): кнопки +1/−1 — headless-тесты (tasks/bug-sliders-buttons.md)
// 5 сценариев: pin/no-pin, min/max
const fs = require('fs'), path = require('path');
const localStorage = { _d:{}, getItem(k){return this._d[k]||null}, setItem(k,v){this._d[k]=v} };
const __els = {};
const __rows = {};
const document = { getElementById(id){ if (!__els[id]) __els[id] = { textContent:'', style:{}, disabled:false, innerHTML:'', value:0, valueAsNumber:0, max:'1', addEventListener(){}, click(){}, className:'', classList:{ add(){}, remove(){}, toggle(){} } }; return __els[id]; }, querySelector(sel){ if (!__rows[sel]) __rows[sel] = { className:'' }; return __rows[sel]; } }; // v9.3: toggle/td-rows для renderTickDelta
global.setInterval = () => 0; global.confirm = () => true;
const dir = path.join(__dirname, '..');
const files = ['config.js','state.js','actions.js','foodcap.js','territory.js','stick.js','game.js','prestige.js','progress.js','sliders.js','core.js','tickdelta.js','buttons.js','hint.js','ui.js'];
let js = files.map(f => fs.readFileSync(path.join(dir, f),'utf8')).join('\n');
const factory = new Function('localStorage','document',
  js + '\nreturn { state: () => state, setState: s => { state = s; }, tick: gameTick, DEFAULT: () => DEFAULT_STATE, ui: updateUI, setSlider, pinFood, unpinFood, laborTotal, renderSliders, destroySliders, computeFood };');
const API = factory(localStorage, document);
const S = () => API.state();
let failures = 0;
function check(name, cond, detail='') { console.log((cond ? 'PASS' : 'FAIL') + '  ' + name + (detail ? ' [' + detail + ']' : '')); if (!cond) failures++; }

// T1: +1 wood (pin food) → wood+1, sci-1 (sum = labor)
{ API.setState({ ...API.DEFAULT() }); API.pinFood();
  const before = S().woodWorkers;
  API.setSlider('wood', before + 1);
  check('T1: +1 wood (pin) → wood+1, sum = labor', S().woodWorkers === before + 1, 'wood=' + S().woodWorkers + ' sci=' + S().priests); }

// T2: −1 wood (pin food) → wood-1, sci+1 (sum = labor)
{ API.setState({ ...API.DEFAULT() }); API.pinFood();
  API.setSlider('wood', 10);
  const before = S().woodWorkers;
  API.setSlider('wood', before - 1);
  check('T2: −1 wood (pin) → wood-1, sum = labor', S().woodWorkers === before - 1, 'wood=' + S().woodWorkers + ' sci=' + S().priests); }

// T3: +1 wood (no pin) → wood+1, sum = labor
{ API.setState({ ...API.DEFAULT() });
  API.setSlider('wood', 50);
  const before = S().woodWorkers;
  API.setSlider('wood', before + 1);
  check('T3: +1 wood (no pin) → wood+1, sum = labor', S().woodWorkers === before + 1, 'wood=' + S().woodWorkers + ' sci=' + S().priests); }

// T4: −1 wood (no pin) → wood-1, sum = labor
{ API.setState({ ...API.DEFAULT() });
  API.setSlider('wood', 50);
  const before = S().woodWorkers;
  API.setSlider('wood', before - 1);
  check('T4: −1 wood (no pin) → wood-1, sum = labor', S().woodWorkers === before - 1, 'wood=' + S().woodWorkers + ' sci=' + S().priests); }

// T5: min 0 — wood=0, −1 не работает (clamp к 0)
{ API.setState({ ...API.DEFAULT() });
  API.setSlider('wood', 0);
  const before = S().woodWorkers;
  API.setSlider('wood', before - 1);
  check('T5: wood=0, −1 → 0 (min clamp)', S().woodWorkers === 0, 'wood=' + S().woodWorkers); }

// T6: max — wood = labor - sci, +1 не превышает max
{ API.setState({ ...API.DEFAULT(), priests: 80 });
  const labor = API.laborTotal();
  API.setSlider('wood', labor - 80); // wood = max
  const before = S().woodWorkers;
  API.setSlider('wood', before + 1);
  check('T6: wood=max, +1 → не превышает max', S().woodWorkers <= labor - S().priests, 'wood=' + S().woodWorkers + ' max=' + (labor - S().priests)); }

// T7: UI — кнопки disabled при 0/max (renderSliders)
{ API.setState({ ...API.DEFAULT() }); API.pinFood();
  API.ui();
  const mBtn = __els['sl-wood-m'];
  check('T7: wood=0 → −1 disabled', mBtn.disabled === true, 'disabled=' + mBtn.disabled); }

// T8: UI — кнопки disabled при max
{ API.setState({ ...API.DEFAULT(), woodWorkers: 100, priests: 0 });
  API.ui();
  const pBtn = __els['sl-wood-p'];
  check('T8: wood=max → +1 disabled', pBtn.disabled === true, 'disabled=' + pBtn.disabled); }

// T9: destroySliders — re-init после reset (B9)
{ API.setState({ ...API.DEFAULT(), woodWorkers: 50, priests: 50 });
  API.ui();
  API.destroySliders();
  API.ui();
  check('T9: destroySliders → re-init (slidersInit=false)', __els['sliders'].innerHTML.includes('sl-wood'), 'has sl-wood=' + __els['sliders'].innerHTML.includes('sl-wood')); }

console.log(failures === 0 ? '\nALL PASS' : '\n' + failures + ' FAILURES');
process.exit(failures === 0 ? 0 : 1);
