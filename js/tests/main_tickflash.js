// test-main-tickflash: flashTickPanel/flashExternals/flashTickBar/tickFlash — unit-тесты (v11.52).
// CODING_RULES 4: тест на каждую функцию. Headless, eval js в одном scope (паттерн game_core.js).
const fs = require('fs'), path = require('path');
const localStorage = { _d:{}, getItem(k){return this._d[k]||null}, setItem(k,v){this._d[k]=v} };

// DOM-моб: отслеживаем classList add (querySelector-дети — стабильные элементы)
const __els = {};
const __children = {};
function mkEl(id) {
    const rec = { id, added: [], removed: [], style: {}, textContent: '', offsetWidth: 0, addEventListener(){},
        classList: { add(c) { rec.added.push(c); }, remove(c) { rec.removed.push(c); }, toggle(){} },
        querySelectorAll: () => { if (!__children[id]) __children[id] = [mkEl(id + ':r0'), mkEl(id + ':r1')]; return __children[id]; },
        querySelector: (sel) => { const k = id + sel; if (!__children[k]) __children[k] = mkEl(k); return __children[k]; } };
    return rec;
}
const document = {
    getElementById(id) { if (!__els[id]) __els[id] = mkEl(id); return __els[id]; },
    querySelector(sel) { if (!__els['$' + sel]) __els['$' + sel] = mkEl(sel); return __els['$' + sel]; }
};
global.setInterval = () => 0; global.confirm = () => true;
const dir = path.join(__dirname, '..');
const files = ['config.js','state.js','actions.js','foodcap.js','territory.js','stick.js','game.js','prestige.js','progress.js','sliders.js','core.js','tickdelta.js','buttons.js','hint.js','ui.js','main.js'];
let js = files.map(f => fs.readFileSync(path.join(dir, f),'utf8')).join('\n');
const API = (new Function('localStorage','document',
  js + '\nreturn { pulse, flashTickPanel, flashExternals, flashTickBar, tickFlash };'))(localStorage, document);

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}
function threw(fn, msgPart) {
    try { fn(); return false; }
    catch (e) { return e.message.includes(msgPart); }
}

// flashTickPanel: pulse #tick-delta + 2× .td-row + 5 Δ-id
{ API.flashTickPanel();
  check('flashTickPanel: #tick-delta pulse tick-flash', __els['tick-delta'].added.includes('tick-flash'));
  check('flashTickPanel: .td-row ×2 pulse tick-pulse',
    __children['tick-delta'].every(r => r.added.includes('tick-pulse')));
  const ok5 = ['td-d-net','td-d-people','td-d-prod','td-d-cons','td-d-sci'].every(
    id => __children['tick-delta#' + id].added.includes('tick-pulse'));
  check('flashTickPanel: 5 Δ-узлов pulse tick-pulse', ok5); }

// flashExternals: pulse ×4 (tick/hex-home/people-d/balance)
{ API.flashExternals();
  check('flashExternals: #tick pulse', __els['tick'].added.includes('tick-pulse'));
  check('flashExternals: #hex-home pulse', __els['hex-home'].added.includes('tick-pulse'));
  check('flashExternals: #people-d pulse', __els['people-d'].added.includes('tick-pulse'));
  check('flashExternals: #balance bl-flash', __els['balance'].added.includes('bl-flash')); }

// flashTickBar: pulse ×2 (tick-pulse + tick-sync)
{ API.flashTickBar();
  const b = __els['$#tick-progress .tick-bar'];
  check('flashTickBar: .tick-bar tick-pulse + tick-sync', b.added.includes('tick-pulse') && b.added.includes('tick-sync')); }

// tickFlash: оркестратор — #tick-panel + все подфункции
{ API.tickFlash();
  check('tickFlash: #tick-panel pulse tick-flash', __els['tick-panel'].added.includes('tick-flash'));
  check('tickFlash: externals (#tick) pulse ×2', __els['tick'].added.filter(c => c === 'tick-pulse').length === 2); }

// throw-пути
{ const realGE = document.getElementById;
  document.getElementById = () => null;
  check('throw: flashTickPanel нет #tick-delta → throw', threw(() => API.flashTickPanel(), 'нет #tick-delta'));
  check('throw: flashExternals нет #tick → throw', threw(() => API.flashExternals(), 'нет #tick'));
  check('throw: tickFlash нет #tick-panel → throw', threw(() => API.tickFlash(), 'нет #tick-panel'));
  document.getElementById = realGE;
  const realQS = document.querySelector;
  document.querySelector = () => null;
  check('throw: flashTickBar нет .tick-bar → throw', threw(() => API.flashTickBar(), 'нет #tick-progress .tick-bar'));
  document.querySelector = realQS;
  check('throw: pulse null el → throw', threw(() => API.pulse(null, 'x'), 'нет el'));

// v12.14 (test-pulse-guard): pulse remove→reflow→add — прямой тест (acceptance 2)
{ const el = { _c: [], offsetWidth: 0,
    classList: { add(c){ el._c.push('add:'+c); }, remove(c){ el._c.push('remove:'+c); } } };
  API.pulse(el, 'tick-pulse');
  check('pulse: remove→reflow→add порядок', el._c[0] === 'remove:tick-pulse' && el._c[1] === 'add:tick-pulse' && el.offsetWidth === 0); }
  // v11.57 (test-main-flash-externals): audit flashExternals 4 throw-paths (bylo pokryto 1/4 — #tick)
  for (const missing of ['hex-home','people-d','balance']) {
    document.getElementById = (i) => (i === missing ? null : realGE(i));
    check('throw: flashExternals нет #' + missing + ' → throw', threw(() => API.flashExternals(), 'нет #' + missing));
  }
  document.getElementById = realGE; }

console.log('');
if (failures) { console.log(failures + ' FAIL'); process.exit(1); }
else console.log('ALL PASS');
