// Task 114: config_validation_boundary.js — boundary-тесты для CONFIG валидации
// Цель: проверить что все константы валидны (не NaN, не undefined, правильные типы)
// T1-T4 из задачи

const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ CONFIG }');

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

// === T1: CONFIG.VERSION — string, формат vXX.XXX ===
console.log('=== T1: VERSION validation ===');
check('T1a: VERSION is string', typeof API.CONFIG.VERSION === 'string');
check('T1b: VERSION matches vXX.XXX format', /^v\d+\.\d+$/.test(API.CONFIG.VERSION));
check('T1c: VERSION not empty', API.CONFIG.VERSION.length > 0);

// === T2: CONFIG.TICK_MS — number > 0 ===
console.log('=== T2: TICK_MS validation ===');
check('T2a: TICK_MS is number', typeof API.CONFIG.TICK_MS === 'number');
check('T2b: TICK_MS > 0', API.CONFIG.TICK_MS > 0);
check('T2c: TICK_MS is finite', Number.isFinite(API.CONFIG.TICK_MS));
check('T2d: TICK_MS is not NaN', !Number.isNaN(API.CONFIG.TICK_MS));

// === T3: CONFIG.TICK_CYCLE.DASH_LEN — number > 0 ===
console.log('=== T3: TICK_CYCLE.DASH_LEN validation ===');
check('T3a: TICK_CYCLE exists', API.CONFIG.TICK_CYCLE !== undefined);
check('T3b: DASH_LEN is number', typeof API.CONFIG.TICK_CYCLE.DASH_LEN === 'number');
check('T3c: DASH_LEN > 0', API.CONFIG.TICK_CYCLE.DASH_LEN > 0);
check('T3d: DASH_LEN is finite', Number.isFinite(API.CONFIG.TICK_CYCLE.DASH_LEN));
check('T3e: DASH_LEN is not NaN', !Number.isNaN(API.CONFIG.TICK_CYCLE.DASH_LEN));

// === T4: CONFIG.UI — object с нужными ключами ===
console.log('=== T4: UI object validation ===');
check('T4a: UI exists', API.CONFIG.UI !== undefined);
check('T4b: UI is object', typeof API.CONFIG.UI === 'object');
check('T4c: UI has ALMOST_PCT', 'ALMOST_PCT' in API.CONFIG.UI);
check('T4d: UI has COLOR_ACCENT', 'COLOR_ACCENT' in API.CONFIG.UI);
check('T4e: UI has COLOR_DIM', 'COLOR_DIM' in API.CONFIG.UI);
check('T4f: UI has DECIMALS_MULT', 'DECIMALS_MULT' in API.CONFIG.UI);
check('T4g: UI has DECIMALS_TICK', 'DECIMALS_TICK' in API.CONFIG.UI);
check('T4h: UI has DECIMALS_NET', 'DECIMALS_NET' in API.CONFIG.UI);
check('T4i: UI has BALANCE_MULT', 'BALANCE_MULT' in API.CONFIG.UI);
check('T4j: UI has EPSILON', 'EPSILON' in API.CONFIG.UI);
check('T4k: UI has LOG_LIMIT', 'LOG_LIMIT' in API.CONFIG.UI);

// === T5: Additional numeric validation (no NaN, no undefined) ===
console.log('=== T5: Numeric constants validation ===');
const numericKeys = [
    ['FOOD.CONSUMPTION_PER', API.CONFIG.FOOD.CONSUMPTION_PER],
    ['FOOD.GROWTH_RATE', API.CONFIG.FOOD.GROWTH_RATE],
    ['SCI.PRIEST_MULT', API.CONFIG.SCI.PRIEST_MULT],
    ['LIT.BASE_COST', API.CONFIG.LIT.BASE_COST],
    ['LIT.COST_MULT', API.CONFIG.LIT.COST_MULT],
    ['LIT.STEP', API.CONFIG.LIT.STEP],
    ['LIT.MAX_LEVEL', API.CONFIG.LIT.MAX_LEVEL],
    ['TERR.MAX_LEVEL', API.CONFIG.TERR.MAX_LEVEL],
    ['TERR.BASE', API.CONFIG.TERR.BASE],
    ['TERR.STEP', API.CONFIG.TERR.STEP],
    ['TERR.BASE_COST', API.CONFIG.TERR.BASE_COST],
    ['TERR.COST_MULT', API.CONFIG.TERR.COST_MULT],
    ['YLD.MAX_LEVEL', API.CONFIG.YLD.MAX_LEVEL],
    ['YLD.STEP', API.CONFIG.YLD.STEP],
    ['YLD.BASE_COST', API.CONFIG.YLD.BASE_COST],
    ['YLD.COST_MULT', API.CONFIG.YLD.COST_MULT],
    ['STICK.PER_WORKER', API.CONFIG.STICK.PER_WORKER],
    ['STICK.BONUS_FRACTION', API.CONFIG.STICK.BONUS_FRACTION],
    ['SLIDER.MIN_MAX', API.CONFIG.SLIDER.MIN_MAX],
    ['SLIDER.SPLIT_FRACTION', API.CONFIG.SLIDER.SPLIT_FRACTION],
    ['SLIDER.WOOD_DIV', API.CONFIG.SLIDER.WOOD_DIV],
    ['PRESTIGE.CAP', API.CONFIG.PRESTIGE.CAP],
    ['PRESTIGE.SCIENCE_DIV', API.CONFIG.PRESTIGE.SCIENCE_DIV],
    ['PRESTIGE.MULT_STEP', API.CONFIG.PRESTIGE.MULT_STEP],
    ['UI.ALMOST_PCT', API.CONFIG.UI.ALMOST_PCT],
    ['UI.DECIMALS_MULT', API.CONFIG.UI.DECIMALS_MULT],
    ['UI.DECIMALS_TICK', API.CONFIG.UI.DECIMALS_TICK],
    ['UI.DECIMALS_NET', API.CONFIG.UI.DECIMALS_NET],
    ['UI.BALANCE_MULT', API.CONFIG.UI.BALANCE_MULT],
    ['UI.EPSILON', API.CONFIG.UI.EPSILON],
    ['UI.LOG_LIMIT', API.CONFIG.UI.LOG_LIMIT],
    ['START_PEOPLE', API.CONFIG.START_PEOPLE],
];

for (const [name, value] of numericKeys) {
    check('T5: ' + name + ' is number', typeof value === 'number');
    check('T5: ' + name + ' is not NaN', !Number.isNaN(value));
    check('T5: ' + name + ' is finite', Number.isFinite(value));
}

console.log('\n' + (failures === 0 ? 'ALL PASS' : failures + ' FAIL'));
process.exit(failures > 0 ? 1 : 0);