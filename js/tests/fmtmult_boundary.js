// test-fmtmult-boundary: fmtMult() unit-boundary — gap: только 3 базовых теста (fmt_ui.js: 1.01/2.75/1)
// fmtMult(n) = n.toFixed(DECIMALS_MULT=2) — padding, целые, отрицательные, IEEE754, EPS-шум, big.
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ fmtMult, fmtTick, EPS: () => CONFIG.UI.EPSILON }');

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

// B1: целые → pad до 2dp
check('B1: fmtMult(2) → "2.00"', API.fmtMult(2) === '2.00');
check('B1: fmtMult(0) → "0.00"', API.fmtMult(0) === '0.00');
check('B1: fmtMult(-3) → "-3.00"', API.fmtMult(-3) === '-3.00');

// B2: отрицательные дробные → знак + 2dp
check('B2: fmtMult(-1.5) → "-1.50"', API.fmtMult(-1.5) === '-1.50');
check('B2: fmtMult(-0.25) → "-0.25"', API.fmtMult(-0.25) === '-0.25');

// B3: IEEE754 round — half-to-even / float64 representation
check('B3: fmtMult(1.005) → "1.00" (1.005=1.00499... in float64)', API.fmtMult(1.005) === '1.00');
check('B3: fmtMult(2.675) → "2.67" (2.675=2.67499... in float64)', API.fmtMult(2.675) === '2.67');
check('B3: fmtMult(1.555) → "1.55" (1.555=1.55499... in float64, round down)', API.fmtMult(1.555) === '1.55');

// B4: EPS-шум — < EPSILON → 0.00
check('B4: fmtMult(EPSILON/2) → "0.00"', API.fmtMult(API.EPS() / 2) === '0.00');
check('B4: fmtMult(-EPSILON/2) → "-0.00" (toFixed не скрывает -0)', API.fmtMult(-API.EPS() / 2) === '-0.00');

// B5: большие значения
check('B5: fmtMult(1e6) → "1000000.00"', API.fmtMult(1e6) === '1000000.00');
check('B5: fmtMult(999.999) → "1000.00" (round to 2dp)', API.fmtMult(999.999) === '1000.00');

// B6: fmtTick — gap: только базовые (0.4/0.6/EPS/-1.5/-0.4 в fmttick_boundary)
// Целое + дробная часть = 0 → Integer format (не 2dp)
check('B6: fmtTick(3.0) → "3" (целое, не "3.00")', API.fmtTick(3.0) === '3');
check('B6: fmtTick(-5.0) → "-5" (отрицательное целое)', API.fmtTick(-5.0) === '-5');

// B7: fmtTick — малые дробные (< 0.01) → 2dp с padding
check('B7: fmtTick(0.001) → "0.00"', API.fmtTick(0.001) === '0.00');
check('B7: fmtTick(-0.001) → "-0.00"', API.fmtTick(-0.001) === '-0.00');

if (failures > 0) {
    console.log(failures + ' FAIL');
    process.exit(1);
}
console.log('fmtmult_boundary: ALL PASS');