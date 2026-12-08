// Config Structure Boundary Tests (v12.281)
// CONFIG object structure validation — прямые boundary-тесты
// P3: сгенерированная таска — CONFIG структура и типы ключевых констант
// Покрытие: VERSION, FOOD, SCI, LIT, TERR, YLD, PRESTIGE, UI, SAVE_KEY
// Все тесты быстрые (<1 сек), 0 FAIL

const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ CONFIG }');

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

// === B1: CONFIG object exists ===
check('B1: CONFIG object exists', API.CONFIG !== null && API.CONFIG !== undefined && typeof API.CONFIG === 'object');

// === B2: VERSION string format ===
check('B2: CONFIG.VERSION is string', typeof API.CONFIG.VERSION === 'string');
check('B2: CONFIG.VERSION starts with v', API.CONFIG.VERSION.startsWith('v'));
check('B2: CONFIG.VERSION contains digits', /\d/.test(API.CONFIG.VERSION));

// === B3: FOOD.CONSUMPTION_PER ===
check('B3: FOOD.CONSUMPTION_PER is number', typeof API.CONFIG.FOOD.CONSUMPTION_PER === 'number');
check('B3: FOOD.CONSUMPTION_PER > 0', API.CONFIG.FOOD.CONSUMPTION_PER > 0);

// === B4: FOOD.GROWTH_RATE ===
check('B4: FOOD.GROWTH_RATE is number', typeof API.CONFIG.FOOD.GROWTH_RATE === 'number');
check('B4: FOOD.GROWTH_RATE > 0', API.CONFIG.FOOD.GROWTH_RATE > 0);
check('B4: FOOD.GROWTH_RATE < 1', API.CONFIG.FOOD.GROWTH_RATE < 1);

// === B5: SCI.PRIEST_MULT (v12.493 task 004: BASE/PER_CAP удалены) ===
check('B5: SCI.PRIEST_MULT is number', typeof API.CONFIG.SCI.PRIEST_MULT === 'number');
check('B5: SCI.PRIEST_MULT > 0', API.CONFIG.SCI.PRIEST_MULT > 0);
check('B5b: SCI.BASE undefined (удалён)', API.CONFIG.SCI.BASE === undefined);
check('B5c: SCI.PER_CAP undefined (удалён)', API.CONFIG.SCI.PER_CAP === undefined);

// === B6: SCI structure ===
check('B6: SCI keys count = 1 (только PRIEST_MULT)', Object.keys(API.CONFIG.SCI).length === 1);

// === B7: SCI.PRIEST_MULT ===
check('B7: SCI.PRIEST_MULT is number', typeof API.CONFIG.SCI.PRIEST_MULT === 'number');
check('B7: SCI.PRIEST_MULT >= 1', API.CONFIG.SCI.PRIEST_MULT >= 1);

// === B8: LIT.MAX_LEVEL ===
check('B8: LIT.MAX_LEVEL is number', typeof API.CONFIG.LIT.MAX_LEVEL === 'number');
check('B8: LIT.MAX_LEVEL is integer', Number.isInteger(API.CONFIG.LIT.MAX_LEVEL));
check('B8: LIT.MAX_LEVEL > 0', API.CONFIG.LIT.MAX_LEVEL > 0);

// === B9: TERR.MAX_LEVEL ===
check('B9: TERR.MAX_LEVEL is number', typeof API.CONFIG.TERR.MAX_LEVEL === 'number');
check('B9: TERR.MAX_LEVEL is integer', Number.isInteger(API.CONFIG.TERR.MAX_LEVEL));
check('B9: TERR.MAX_LEVEL > 0', API.CONFIG.TERR.MAX_LEVEL > 0);

// === B10: YLD.MAX_LEVEL ===
check('B10: YLD.MAX_LEVEL is number', typeof API.CONFIG.YLD.MAX_LEVEL === 'number');
check('B10: YLD.MAX_LEVEL is integer', Number.isInteger(API.CONFIG.YLD.MAX_LEVEL));
check('B10: YLD.MAX_LEVEL > 0', API.CONFIG.YLD.MAX_LEVEL > 0);

// === B11: PRESTIGE structure ===
check('B11: PRESTIGE.CAP is number', typeof API.CONFIG.PRESTIGE.CAP === 'number');
check('B11: PRESTIGE.CAP > 0', API.CONFIG.PRESTIGE.CAP > 0);
check('B11: PRESTIGE.MULT_STEP is number', typeof API.CONFIG.PRESTIGE.MULT_STEP === 'number');

// === B12: UI constants ===
check('B12: UI.ALMOST_PCT is number', typeof API.CONFIG.UI.ALMOST_PCT === 'number');
check('B12: UI.EPSILON is number', typeof API.CONFIG.UI.EPSILON === 'number');
check('B12: UI.LOG_LIMIT is integer', Number.isInteger(API.CONFIG.UI.LOG_LIMIT));

// === B13: TICK_MS and START_PEOPLE ===
check('B13: TICK_MS is number', typeof API.CONFIG.TICK_MS === 'number');
check('B13: TICK_MS > 0', API.CONFIG.TICK_MS > 0);
check('B13: START_PEOPLE is number', typeof API.CONFIG.START_PEOPLE === 'number');
check('B13: START_PEOPLE > 0', API.CONFIG.START_PEOPLE > 0);

// === B14: SAVE_KEY function ===
check('B14: SAVE_KEY is function', typeof API.CONFIG.SAVE_KEY === 'function');
check('B14: SAVE_KEY() returns string', typeof API.CONFIG.SAVE_KEY() === 'string');
check('B14: SAVE_KEY() contains society_save', API.CONFIG.SAVE_KEY().includes('society_save'));

console.log('\n' + (failures === 0 ? 'ALL PASS' : failures + ' FAIL'));
process.exit(failures > 0 ? 1 : 0);