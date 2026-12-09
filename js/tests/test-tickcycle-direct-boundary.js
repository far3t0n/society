// test-tickcycle-direct-boundary: tick-cycle.js — прямые unit-тесты всех функций.
// Task 271: getCycleEl, invalidateTickCycleCache, initTickCycle, resetTickCycle,
// resetCycleAnim, resetCycleStyle, CYCLE_MS, DASH_LEN.
// Gap: optimize_tickcycle_dom_cache_boundary.js (B1-B5/C1-C4/D1-D4/I1-I4) покрывает кэш.
// test_resetCycle_helpers.js (A1-A6/S1-S6/I1-I2) покрывает resetCycleAnim/resetCycleStyle.
// tickcycle_functions_boundary.js (T1-T16) покрывает init/reset через DOM-фабрику.
// Этот файл: прямые вызовы всех экспортированных функций + throw-кейсы.
const { makeAPI } = require('./test_env.js');
const API = makeAPI(['tick-cycle.js'], '{ state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, initTickCycle, resetTickCycle, getCycleEl, invalidateTickCycleCache, cycleDomCache, CYCLE_MS, DASH_LEN, resetCycleAnim, resetCycleStyle }');

let failures = 0;
function check(name, cond, detail) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name + (detail ? ' [' + detail + ']' : ''));
    if (!cond) failures++;
}
function threw(fn, msgPart) {
    try { fn(); return false; }
    catch (e) { return e.message.includes(msgPart); }
}

API.setState({ ...API.DEFAULT(), people: 100 });

// --- TC1: CYCLE_MS === CONFIG.TICK_MS (единая точка) ---
{
    check('TC1: CYCLE_MS — число', typeof API.CYCLE_MS === 'number');
    check('TC1: CYCLE_MS > 0', API.CYCLE_MS > 0);
    // Динамически: CYCLE_MS = CONFIG.TICK_MS, значит при people=100 значение должно быть 1000
    check('TC1: CYCLE_MS = 1000 (CONFIG.TICK_MS)', API.CYCLE_MS === 1000, 'CYCLE_MS=' + API.CYCLE_MS);
}

// --- TC2: DASH_LEN — строка из CONFIG ---
{
    check('TC2: DASH_LEN — string', typeof API.DASH_LEN === 'string');
    check('TC2: DASH_LEN = "565"', API.DASH_LEN === '565', 'DASH_LEN=' + API.DASH_LEN);
}

// --- TC3: getCycleEl — первый вызов заполняет кэш ---
{
    API.invalidateTickCycleCache();
    const el = API.getCycleEl('tick-cycle-paint');
    check('TC3: getCycleEl → элемент', el !== null && el !== undefined);
    check('TC3: getCycleEl → __els содержит ключ', 'tick-cycle-paint' in API.__els);
}

// --- TC4: getCycleEl — cache hit, getElementById НЕ вызывается ---
{
    API.invalidateTickCycleCache();
    API.getCycleEl('tick-cycle-paint'); // заполняем
    let calls = 0;
    const realGE = API.document.getElementById;
    API.document.getElementById = (id) => { calls++; return realGE(id); };
    API.getCycleEl('tick-cycle-paint'); // cache hit
    API.document.getElementById = realGE;
    check('TC4: cache hit → 0 getElementById вызовов', calls === 0);
}

// --- TC5: getCycleEl — missing id → null ---
{
    API.invalidateTickCycleCache();
    const el = API.getCycleEl('tick-cycle-nonexistent');
    check('TC5: missing id → null', el === null);
}

// --- TC6: getCycleEl — два разных id → разные узлы ---
{
    API.invalidateTickCycleCache();
    const paint = API.getCycleEl('tick-cycle-paint');
    const hand = API.getCycleEl('tick-cycle-hand');
    check('TC6: paint !== hand', paint !== hand);
    check('TC6: оба не null', paint !== null && hand !== null);
}

// --- TC7: invalidateTickCycleCache — очистка ---
{
    API.getCycleEl('tick-cycle-paint');
    API.getCycleEl('tick-cycle-hand');
    API.invalidateTickCycleCache();
    check('TC7: invalidate → 0 ключей', Object.keys(API.cycleDomCache).length === 0);
}

// --- TC8: invalidateTickCycleCache — idempotent ×2 ---
{
    API.getCycleEl('tick-cycle-paint');
    API.invalidateTickCycleCache();
    API.invalidateTickCycleCache();
    check('TC8: invalidate ×2 → 0 ключей', Object.keys(API.cycleDomCache).length === 0);
}

// --- TC9: initTickCycle — happy-path ---
{
    API.invalidateTickCycleCache();
    let ok = true;
    try { API.initTickCycle(); } catch (e) { ok = false; }
    check('TC9: initTickCycle() → безthrow', ok);
    check('TC9: кэш содержит 2 ключа', Object.keys(API.cycleDomCache).length === 2);
}

// --- TC10: initTickCycle — throw при missing #tick-cycle-paint ---
{
    API.invalidateTickCycleCache();
    const r = API.document.getElementById;
    API.document.getElementById = (id) => id === 'tick-cycle-paint' ? null : r(id);
    check('TC10: missing paint → throw', threw(() => API.initTickCycle(), 'нет #tick-cycle-paint'));
    API.document.getElementById = r;
}

// --- TC11: initTickCycle — throw при missing #tick-cycle-hand ---
{
    API.invalidateTickCycleCache();
    const r = API.document.getElementById;
    API.document.getElementById = (id) => id === 'tick-cycle-hand' ? null : r(id);
    check('TC11: missing hand → throw', threw(() => API.initTickCycle(), 'нет #tick-cycle-hand'));
    API.document.getElementById = r;
}

// --- TC12: resetTickCycle — happy-path ---
{
    API.invalidateTickCycleCache();
    API.initTickCycle();
    let ok = true;
    try { API.resetTickCycle(); } catch (e) { ok = false; }
    check('TC12: resetTickCycle() → безthrow', ok);
    const paint = API.getCycleEl('tick-cycle-paint');
    check('TC12: strokeDashoffset сброшен', paint.style.strokeDashoffset === API.DASH_LEN);
    const hand = API.getCycleEl('tick-cycle-hand');
    check('TC12: transform сброшен', hand.style.transform === 'rotate(0deg)');
}

// --- TC13: resetTickCycle — throw при missing paint ---
{
    API.invalidateTickCycleCache();
    const r = API.document.getElementById;
    API.document.getElementById = (id) => id === 'tick-cycle-paint' ? null : r(id);
    check('TC13: missing paint → throw', threw(() => API.resetTickCycle(), 'нет #tick-cycle-paint'));
    API.document.getElementById = r;
}

// --- TC14: resetTickCycle — throw при missing hand ---
{
    API.invalidateTickCycleCache();
    const r = API.document.getElementById;
    API.document.getElementById = (id) => id === 'tick-cycle-hand' ? null : r(id);
    check('TC14: missing hand → throw', threw(() => API.resetTickCycle(), 'нет #tick-cycle-hand'));
    API.document.getElementById = r;
}

// --- TC15: init → reset → init → reset — полный цикл ×2 ---
{
    API.invalidateTickCycleCache();
    let ok = true;
    try {
        API.initTickCycle();
        API.resetTickCycle();
        API.initTickCycle();
        API.resetTickCycle();
    } catch (e) { ok = false; }
    check('TC15: init×2 reset×2 → безthrow', ok);
    check('TC15: кэш жив после цикла', Object.keys(API.cycleDomCache).length === 2);
}

// --- TC16: getCycleEl после init → те же объекты что в кэше ---
{
    API.invalidateTickCycleCache();
    API.initTickCycle();
    const cachedPaint = API.cycleDomCache['tick-cycle-paint'];
    const queriedPaint = API.getCycleEl('tick-cycle-paint');
    check('TC16: getCycleEl === cycleDomCache[paint]', cachedPaint === queriedPaint);
}

console.log(failures === 0 ? '\nALL PASS' : '\n' + failures + ' FAILURES');
process.exit(failures === 0 ? 0 : 1);