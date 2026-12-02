// test-main-init: main.js init + gameTick-оркестрация (v11.68).
// main_tickflash.js — только flash-функции; init (updateUI до interval, CONFIG.TICK_MS, tick-счётчик) не покрывался.
// Headless, eval js + main.js в одном scope (паттерн main_tickflash.js), setInterval интерцептится.
const fs = require('fs'), path = require('path');
const localStorage = { _d:{}, getItem(k){return this._d[k]||null}, setItem(k,v){this._d[k]=v} };

// DOM-моб (паттерн main_tickflash.js): classList add + querySelector-дети
const __els = {};
const __children = {};
function mkEl(id) {
    const rec = { id, added: [], removed: [], style: {}, textContent: '', offsetWidth: 0, addEventListener(){},
        value: '0', max: '1', valueAsNumber: 0, disabled: false, innerHTML: '',
        classList: { add(c) { rec.added.push(c); }, remove(c) { rec.removed.push(c); }, toggle(){} },
        querySelectorAll: () => { if (!__children[id]) __children[id] = [mkEl(id + ':r0'), mkEl(id + ':r1')]; return __children[id]; },
        querySelector: (sel) => { const k = id + sel; if (!__children[k]) __children[k] = mkEl(k); return __children[k]; } };
    return rec;
}
const document = {
    getElementById(id) { if (!__els[id]) __els[id] = mkEl(id); return __els[id]; },
    querySelector(sel) { if (!__els['$' + sel]) __els['$' + sel] = mkEl(sel); return __els['$' + sel]; }
};
// setInterval: ловим интервал и callback
let intervals = [];
global.setInterval = (fn, ms) => { intervals.push({ fn, ms }); return intervals.length; };
global.confirm = () => true;
const dir = path.join(__dirname, '..');
const files = ['config.js','state.js','actions.js','foodcap.js','territory.js','stick.js','game.js','prestige.js','progress.js','sliders.js','core.js','tickdelta.js','buttons.js','hint.js','ui.js','main.js'];
let js = files.map(f => fs.readFileSync(path.join(dir, f),'utf8')).join('\n');
const API = (new Function('localStorage','document','setInterval','__els',
  js + '\nreturn { state: () => state, tick: gameTick, tickMs: CONFIG.TICK_MS };'))(localStorage, document, global.setInterval, __els);

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

// main.js исполнен при eval (init в конце файла)
check('init: updateUI() до interval — #people заполнен (100)', __els['people'].textContent === 100);
check('init: setInterval — ровно 1 интервал', intervals.length === 1);
check('init: интервал = CONFIG.TICK_MS (1000)', intervals.length === 1 && intervals[0].ms === API.tickMs);
check('init: tick-счётчик на старте = 0', API.state().tick === 0);

// gameTick (тот же callback из setInterval): оркестрация — tick++, Δ-рендер
const tickFn = intervals[0].fn;
check('tick: callback gameTick — tick 0→1', (tickFn(), API.state().tick === 1));
check('tick: noTick=false — td-v-people = people после тика', __els['td-v-people'].textContent === String(API.state().people));
check('tick: tickFlash — #tick-panel pulse (tick-flash)', __els['tick-panel'].added.includes('tick-flash'));

if (failures > 0) { console.log(failures + ' FAIL'); process.exit(1); }
console.log('main_init: ALL PASS');
