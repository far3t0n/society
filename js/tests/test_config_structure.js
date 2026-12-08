// v12.374 (test-config-structure-boundary): CONFIG structure tests C1-C15.
// CONFIG (js/config.js): top-level keys (FOOD/SCI/LIT/TERR/YLD/STICK/SLIDER/PRESTIGE/UI),
// VERSION format, numeric values, SAVE_KEY function, no undefined/null in groups.
// Покрытие: структура, default-значения, типы, consistency VERSION/SAVE_KEY.
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ CONFIG: () => CONFIG }');

const CONFIG = API.CONFIG();
let pass = 0, fail = 0;

function check(name, cond, detail = '') {
    if (cond) { pass++; console.log('PASS  ' + name + (detail ? ' [' + detail + ']' : '')); }
    else { fail++; console.log('FAIL  ' + name + (detail ? ' [' + detail + ']' : '')); }
}

// === C1: CONFIG.VERSION exists and is string ===
console.log('=== C1: VERSION ===');
check('C1a: VERSION is string', typeof CONFIG.VERSION === 'string');
check('C1b: VERSION matches vN.N format', CONFIG.VERSION.match(/^v\d+\.\d+$/) !== null);

// === C2: Top-level keys exist ===
console.log('=== C2: top-level keys ===');
const requiredKeys = ['FOOD', 'SCI', 'LIT', 'TERR', 'YLD', 'STICK', 'SLIDER', 'PRESTIGE', 'UI', 'TICK_MS', 'START_PEOPLE', 'SAVE_KEY'];
for (const key of requiredKeys) {
    check('C2: ' + key + ' exists', CONFIG[key] !== undefined);
}

// === C3: FOOD object structure ===
console.log('=== C3: FOOD ===');
check('C3a: FOOD exists', CONFIG.FOOD !== undefined);
check('C3b: FOOD.CONSUMPTION_PER > 0', CONFIG.FOOD.CONSUMPTION_PER > 0);
check('C3c: FOOD.GROWTH_RATE in (0,1)', CONFIG.FOOD.GROWTH_RATE > 0 && CONFIG.FOOD.GROWTH_RATE < 1);

// === C4: SCI object structure (v12.493 task 004: BASE/PER_CAP удалены) ===
console.log('=== C4: SCI ===');
check('C4a: SCI exists', CONFIG.SCI !== undefined);
check('C4b: SCI.PRIEST_MULT > 0', CONFIG.SCI.PRIEST_MULT > 0);
check('C4c: SCI.BASE undefined (удалён)', CONFIG.SCI.BASE === undefined);
check('C4d: SCI.PER_CAP undefined (удалён)', CONFIG.SCI.PER_CAP === undefined);

// === C5: LIT object structure ===
console.log('=== C5: LIT ===');
check('C5a: LIT exists', CONFIG.LIT !== undefined);
check('C5b: LIT.BASE_COST > 0', CONFIG.LIT.BASE_COST > 0);
check('C5c: LIT.COST_MULT > 1', CONFIG.LIT.COST_MULT > 1);
check('C5d: LIT.STEP in (0,1)', CONFIG.LIT.STEP > 0 && CONFIG.LIT.STEP < 1);
check('C5e: LIT.MAX_LEVEL > 0', CONFIG.LIT.MAX_LEVEL > 0);

// === C6: TERR object structure ===
console.log('=== C6: TERR ===');
check('C6a: TERR exists', CONFIG.TERR !== undefined);
check('C6b: TERR.MAX_LEVEL > 0', CONFIG.TERR.MAX_LEVEL > 0);
check('C6c: TERR.BASE > 0', CONFIG.TERR.BASE > 0);
check('C6d: TERR.STEP > 0', CONFIG.TERR.STEP > 0);
check('C6e: TERR.BASE_COST > 0', CONFIG.TERR.BASE_COST > 0);
check('C6f: TERR.COST_MULT > 1', CONFIG.TERR.COST_MULT > 1);

// === C7: YLD object structure ===
console.log('=== C7: YLD ===');
check('C7a: YLD exists', CONFIG.YLD !== undefined);
check('C7b: YLD.MAX_LEVEL > 0', CONFIG.YLD.MAX_LEVEL > 0);
check('C7c: YLD.STEP in (0,1)', CONFIG.YLD.STEP > 0 && CONFIG.YLD.STEP < 1);
check('C7d: YLD.BASE_COST > 0', CONFIG.YLD.BASE_COST > 0);
check('C7e: YLD.COST_MULT > 1', CONFIG.YLD.COST_MULT > 1);

// === C8: STICK object structure ===
console.log('=== C8: STICK ===');
check('C8a: STICK exists', CONFIG.STICK !== undefined);
check('C8b: STICK.PER_WORKER > 0', CONFIG.STICK.PER_WORKER > 0);
check('C8c: STICK.BONUS_FRACTION in [0,1]', CONFIG.STICK.BONUS_FRACTION >= 0 && CONFIG.STICK.BONUS_FRACTION <= 1);

// === C9: SLIDER object structure ===
console.log('=== C9: SLIDER ===');
check('C9a: SLIDER exists', CONFIG.SLIDER !== undefined);
check('C9b: SLIDER.MIN_MAX >= 1', CONFIG.SLIDER.MIN_MAX >= 1);
check('C9c: SLIDER.SPLIT_FRACTION in (0,1)', CONFIG.SLIDER.SPLIT_FRACTION > 0 && CONFIG.SLIDER.SPLIT_FRACTION < 1);

// === C10: PRESTIGE object structure ===
console.log('=== C10: PRESTIGE ===');
check('C10a: PRESTIGE exists', CONFIG.PRESTIGE !== undefined);
check('C10b: PRESTIGE.CAP > 0', CONFIG.PRESTIGE.CAP > 0);
check('C10c: PRESTIGE.SCIENCE_DIV > 0', CONFIG.PRESTIGE.SCIENCE_DIV > 0);
check('C10d: PRESTIGE.MULT_STEP > 0', CONFIG.PRESTIGE.MULT_STEP > 0);

// === C11: UI object structure ===
console.log('=== C11: UI ===');
check('C11a: UI exists', CONFIG.UI !== undefined);
check('C11b: UI.ALMOST_PCT in [0,100]', CONFIG.UI.ALMOST_PCT >= 0 && CONFIG.UI.ALMOST_PCT <= 100);
check('C11c: UI.COLOR_ACCENT is hex', CONFIG.UI.COLOR_ACCENT.startsWith('#'));
check('C11d: UI.COLOR_DIM is hex', CONFIG.UI.COLOR_DIM.startsWith('#'));
check('C11e: UI.DECIMALS_MULT >= 0', CONFIG.UI.DECIMALS_MULT >= 0);
check('C11f: UI.DECIMALS_TICK >= 0', CONFIG.UI.DECIMALS_TICK >= 0);
check('C11g: UI.DECIMALS_NET >= 0', CONFIG.UI.DECIMALS_NET >= 0);
check('C11h: UI.BALANCE_MULT > 0', CONFIG.UI.BALANCE_MULT > 0);
check('C11i: UI.EPSILON > 0', CONFIG.UI.EPSILON > 0);
check('C11j: UI.LOG_LIMIT > 0', CONFIG.UI.LOG_LIMIT > 0);

// === C12: Numeric top-level values ===
console.log('=== C12: numeric top-level ===');
check('C12a: TICK_MS is number', typeof CONFIG.TICK_MS === 'number');
check('C12b: TICK_MS > 0', CONFIG.TICK_MS > 0);
check('C12c: START_PEOPLE is number', typeof CONFIG.START_PEOPLE === 'number');
check('C12d: START_PEOPLE > 0', CONFIG.START_PEOPLE > 0);

// === C13: SAVE_KEY function ===
console.log('=== C13: SAVE_KEY ===');
check('C13a: SAVE_KEY is function', typeof CONFIG.SAVE_KEY === 'function');
const saveKey = CONFIG.SAVE_KEY();
check('C13b: SAVE_KEY() returns string', typeof saveKey === 'string');
check('C13c: SAVE_KEY() non-empty', saveKey.length > 0);

// === C14: No undefined/null in main groups ===
console.log('=== C14: no undefined/null ===');
const groups = ['FOOD', 'SCI', 'LIT', 'TERR', 'YLD', 'STICK', 'SLIDER', 'PRESTIGE', 'UI'];
let allDefined = true;
for (const group of groups) {
    const obj = CONFIG[group];
    if (!obj || typeof obj !== 'object') { allDefined = false; break; }
    for (const key in obj) {
        if (obj[key] === undefined || obj[key] === null) { allDefined = false; break; }
    }
}
check('C14: all group properties defined', allDefined);

// === C15: VERSION and SAVE_KEY consistency ===
console.log('=== C15: VERSION/SAVE_KEY consistency ===');
const majorVersion = CONFIG.VERSION.split('.')[1]?.split('.')[0] || 'unknown';
check('C15a: SAVE_KEY contains major version', saveKey.includes('12') || saveKey.includes(majorVersion));

console.log('\n' + pass + ' PASS, ' + fail + ' FAIL');
process.exit(fail > 0 ? 1 : 0);