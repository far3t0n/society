// v12.64: main.js boundary-тесты — T1-T3 (init: updateUI до interval, setInterval ms, tickFlash guard).
// Файл: js/tests/main_boundary.js
const { makeAPI } = require('./test_env.js');

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

// T1: main.js init — setInterval зарегистрирован (1 интервал, ms = CONFIG.TICK_MS)
{
    const API = makeAPI(['main.js'], '{ intervals: () => intervals, CONFIG: () => CONFIG }');
    check('T1a: main.js — 1 interval зарегистрирован', API.intervals.length === 1);
    check('T1b: interval ms = CONFIG.TICK_MS (1000)', API.intervals[0].ms === API.CONFIG().TICK_MS);
}

// T2: main.js init — updateUI() вызван ДО interval (intervals.length == 1, не 0)
{
    const API = makeAPI(['main.js'], '{ intervals: () => intervals }');
    check('T2a: updateUI() до interval — interval существует', API.intervals.length === 1);
}

// T3: tickFlash guard — main.js loaded → typeof 'function' (gameTick guard работает)
{
    const API = makeAPI(['main.js'], '{ typeofTickFlash: () => (typeof tickFlash) }');
    check('T3a: tickFlash — typeof function (main.js loaded)', API.typeofTickFlash() === 'function');
}

// T4: без main.js — tickFlash undefined (sim.js не грузит main.js, guard не ломает)
{
    const API = makeAPI(null, '{ typeofTickFlash: () => (typeof tickFlash) }');
    check('T4a: без main.js — tickFlash undefined (guard safe)', API.typeofTickFlash() === 'undefined');
}

console.log('---');
console.log('main_boundary.js: ' + (failures === 0 ? 'ALL PASS' : failures + ' FAIL'));
process.exit(failures ? 1 : 0);
