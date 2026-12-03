// test-main-init: main.js init + gameTick — v12.16: фабрика из test_env.js.
const { makeAPI } = require('./test_env.js');
const API = makeAPI(['main.js'], '{ state: () => state, tick: gameTick, tickMs: CONFIG.TICK_MS, fmtTick }');
const localStorage = API.localStorage;
const __els = API.__els;
const intervals = API.intervals;


let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

// main.js исполнен при eval (init в конце файла)
check('init: updateUI() до interval — #people заполнен ("100", v12.92: fmtTick)', __els['people'].textContent === API.fmtTick(100));
check('init: setInterval — ровно 1 интервал', intervals.length === 1);
check('init: интервал = CONFIG.TICK_MS (1000)', intervals.length === 1 && intervals[0].ms === API.tickMs);
check('init: tick-счётчик на старте = 0', API.state().tick === 0);

// gameTick (тот же callback из setInterval): оркестрация — tick++, Δ-рендер
const tickFn = intervals[0].fn;
check('tick: callback gameTick — tick 0→1', (tickFn(), API.state().tick === 1));
check('tick: noTick=false — td-v-people = fmtTick(people) после тика (v12.92)', __els['td-v-people'].textContent === API.fmtTick(API.state().people));
check('tick: tickFlash — #tick-panel pulse (tick-flash)', __els['tick-panel'].added.includes('tick-flash'));

if (failures > 0) { console.log(failures + ' FAIL'); process.exit(1); }
console.log('main_init: ALL PASS');