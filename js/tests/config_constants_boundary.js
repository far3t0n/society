// v12.269 (test-config-constants-boundary): CONFIG constants — прямые boundary-тесты
// P3: сгенерированная таска — проверить значения и границы констант из js/config.js
// Покрытие: SLIDER.SPLIT_FRACTION, UI.ALMOST_PCT, SCI.BASE, SCI.PER_CAP, STICK.BONUS_FRACTION
// Все тесты быстрые (<1 сек), 0 FAIL

const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ CONFIG, splitRestLabor, scienceRate }');

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

// === SLIDER.SPLIT_FRACTION ===
// K1: значение константы = 0.5
check('K1: CONFIG.SLIDER.SPLIT_FRACTION = 0.5', API.CONFIG.SLIDER.SPLIT_FRACTION === 0.5);

// K2: splitRestLabor использует SPLIT_FRACTION (labor=100 → wood=50, priests=50)
{
    const result = API.splitRestLabor(100);
    check('K2: splitRestLabor(100) wood=50 (SPLIT_FRACTION×labor)', result.wood === 50);
    check('K2: splitRestLabor(100) priests=50 (ceil remainder)', result.priests === 50);
}

// K3: splitRestLabor(120) → wood=60
{
    const result = API.splitRestLabor(120);
    check('K3: splitRestLabor(120) wood=60 (SPLIT_FRACTION×labor)', result.wood === 60);
}

// K4: K5: SPLIT_FRACTION — float, не int
check('K4: CONFIG.SLIDER.SPLIT_FRACTION is number', typeof API.CONFIG.SLIDER.SPLIT_FRACTION === 'number');
check('K5: SPLIT_FRACTION = 0.5 (exact)', API.CONFIG.SLIDER.SPLIT_FRACTION === 0.5);

// K6: K7: splitRestLabor с дробным labor (v12.116: priests = ceil)
{
    const r101 = API.splitRestLabor(101);
    check('K6: splitRestLabor(101) wood=50 (floor)', r101.wood === 50);
    check('K6: splitRestLabor(101) priests=51 (ceil 101-50)', r101.priests === 51);
    
    const r105 = API.splitRestLabor(105);
    check('K7: splitRestLabor(105) wood=52 (floor)', r105.wood === 52);
    check('K7: splitRestLabor(105) priests=53 (ceil 105-52)', r105.priests === 53);
}

// === UI.ALMOST_PCT ===
// P1: значение константы = 90
check('P1: CONFIG.UI.ALMOST_PCT = 90', API.CONFIG.UI.ALMOST_PCT === 90);

// P2: ALMOST_PCT — целое число
check('P2: CONFIG.UI.ALMOST_PCT is integer', Number.isInteger(API.CONFIG.UI.ALMOST_PCT));

// P3: ALMOST_PCT в диапазоне [0, 100]
check('P3: ALMOST_PCT in [0, 100]', API.CONFIG.UI.ALMOST_PCT >= 0 && API.CONFIG.UI.ALMOST_PCT <= 100);

// === SCI.PRIEST_MULT (v12.493 task 004: BASE/PER_CAP удалены, наука = труд жрецов) ===
// S1: PRIEST_MULT = 1 (жрецы: +1 наука/тик каждый)
check('S1: CONFIG.SCI.PRIEST_MULT = 1', API.CONFIG.SCI.PRIEST_MULT === 1);

// S2: SCI.PRIEST_MULT — число (не undefined/null)
check('S2: CONFIG.SCI.PRIEST_MULT is number', typeof API.CONFIG.SCI.PRIEST_MULT === 'number');

// S3: scienceRate(default state p=100, pr=0) = 0 (priests-only, task 004)
{
    const rate = API.scienceRate();
    check('S3: scienceRate(default state p=100, pr=0) = 0', Math.abs(rate - 0) < 1e-9);
}

// S4: BASE/PER_CAP удалены (dead code, CODING_RULES 11)
check('S4: SCI.BASE undefined (удалён task 004)', API.CONFIG.SCI.BASE === undefined);
check('S4b: SCI.PER_CAP undefined (удалён task 004)', API.CONFIG.SCI.PER_CAP === undefined);

// === SCI.PRIEST_MULT (доп.) ===
// PC1: PRIEST_MULT > 0
check('PC1: CONFIG.SCI.PRIEST_MULT > 0', API.CONFIG.SCI.PRIEST_MULT > 0);

// PC2: PRIEST_MULT — integer
check('PC2: CONFIG.SCI.PRIEST_MULT is integer', Number.isInteger(API.CONFIG.SCI.PRIEST_MULT));

// PC3: PRIEST_MULT = 1 (жрец=+1, task 004 — точная формула покрыта в sci_rate_boundary C2)
check('PC3: PRIEST_MULT=1 (жрец=+1, task 004)', API.CONFIG.SCI.PRIEST_MULT === 1);

// PC4: SCI содержит только PRIEST_MULT (BASE/PER_CAP удалены)
check('PC4: SCI keys = [PRIEST_MULT] (BASE/PER_CAP удалены)',
    Object.keys(API.CONFIG.SCI).length === 1 && 'PRIEST_MULT' in API.CONFIG.SCI);

// === STICK.BONUS_FRACTION ===
// B1: значение константы = 1/3
check('B1: CONFIG.STICK.BONUS_FRACTION = 1/3', Math.abs(API.CONFIG.STICK.BONUS_FRACTION - 1/3) < 1e-9);

// B2: BONUS_FRACTION — float (не 0.33 или 0.34)
{
    const fraction = API.CONFIG.STICK.BONUS_FRACTION;
    check('B2: BONUS_FRACTION is 1/3 (not 0.33/0.34)', Math.abs(fraction - 1/3) < 1e-15);
}

// B3: BONUS_FRACTION < 1 (доля, не множитель)
check('B3: BONUS_FRACTION < 1 (fraction, not multiplier)', API.CONFIG.STICK.BONUS_FRACTION < 1);

// B4: BONUS_FRACTION > 0
check('B4: BONUS_FRACTION > 0', API.CONFIG.STICK.BONUS_FRACTION > 0);

console.log(failures ? (failures + ' FAIL') : 'ALL PASS');
process.exit(failures ? 1 : 0);
