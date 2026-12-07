// test-formatters-edge-boundary: formatters.js — edge-случаи (очень малые, subnormal, boundary)
// Gap: formatters_negative_boundary покрывает отрицательные/NaN/Infinity,
// здесь — очень малые значения, subnormal, точные границы DECIMALS_*
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ fmtTick, fmtSigned, fmtMult, fmtNet, fmtFloor, EPS: () => CONFIG.UI.EPSILON, cfg: CONFIG }');

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

const EPS = API.EPS();

// E1: fmtTick — очень малые отрицательные (floor → -1 для -0.00)
check('E1: fmtTick(-1e-15) → "-1"', API.fmtTick(-1e-15) === '-1');
check('E1: fmtTick(-0.0000001) → "-0.00" (abs(n%1) > EPS → toFixed)', API.fmtTick(-0.0000001) === '-0.00');
check('E1: fmtTick(-1e-300) → "-1"', API.fmtTick(-1e-300) === '-1');

// E2: fmtTick — очень малые положительные (< EPS → floor = 0)
check('E2: fmtTick(1e-15) → "0"', API.fmtTick(1e-15) === '0');
check('E2: fmtTick(0.0000001) → "0.00"', API.fmtTick(0.0000001) === '0.00');
check('E2: fmtTick(EPS) → "0" (EPS не > EPS)', API.fmtTick(EPS) === '0');

// E3: fmtSigned — малые значения (n > 0 проверка до fmtTick)
check('E3: fmtSigned(-1e-15) → "-1"', API.fmtSigned(-1e-15) === '-1');
check('E3: fmtSigned(0.0000001) → "+0.00"', API.fmtSigned(0.0000001) === '+0.00');
check('E3: fmtSigned(EPS) → "+0" (EPS > 0, fmtTick(EPS) = "0")', API.fmtSigned(EPS) === '+0');

// E4: fmtMult — subnormal numbers (минимальные float64)
check('E4: fmtMult(5e-324) → "0.00"', API.fmtMult(5e-324) === '0.00');
check('E4: fmtMult(-5e-324) → "-0.00"', API.fmtMult(-5e-324) === '-0.00');
check('E4: fmtMult(1e-300) → "0.00"', API.fmtMult(1e-300) === '0.00');

// E5: fmtNet — граничные значения для DEC_NET=1 (round half-to-even)
check('E5: fmtNet(0.05) → "0.1"', API.fmtNet(0.05) === '0.1');
check('E5: fmtNet(0.15) → "0.1" (half-to-even)', API.fmtNet(0.15) === '0.1');
check('E5: fmtNet(0.25) → "0.3" (half-to-even)', API.fmtNet(0.25) === '0.3');
check('E5: fmtNet(0.95) → "0.9" (half-to-even)', API.fmtNet(0.95) === '0.9');
check('E5: fmtNet(0.1) → "0.1"', API.fmtNet(0.1) === '0.1');
check('E5: fmtNet(1) → "1.0"', API.fmtNet(1) === '1.0');
check('E5: fmtNet(0.9) → "0.9"', API.fmtNet(0.9) === '0.9');

// E6: fmtFloor — отрицательные около нуля
check('E6: fmtFloor(-0.1) → "-1"', API.fmtFloor(-0.1) === '-1');
check('E6: fmtFloor(-0.9) → "-1"', API.fmtFloor(-0.9) === '-1');
check('E6: fmtFloor(-0.999) → "-1"', API.fmtFloor(-0.999) === '-1');
check('E6: fmtFloor(-1e-15) → "-1" (floor(-1e-15) = -1)', API.fmtFloor(-1e-15) === '-1');

// E7: fmtTick — boundary values для DEC_TICK=2
check('E7: fmtTick(0.01) → "0.01"', API.fmtTick(0.01) === '0.01');
check('E7: fmtTick(0.1) → "0.10"', API.fmtTick(0.1) === '0.10');
check('E7: fmtTick(0.99) → "0.99"', API.fmtTick(0.99) === '0.99');
check('E7: fmtTick(1.0) → "1" (целое)', API.fmtTick(1.0) === '1');

// E8: fmtMult — boundary values для DEC_MULT=2
check('E8: fmtMult(0.01) → "0.01"', API.fmtMult(0.01) === '0.01');
check('E8: fmtMult(0.1) → "0.10"', API.fmtMult(0.1) === '0.10');
check('E8: fmtMult(0.99) → "0.99"', API.fmtMult(0.99) === '0.99');
check('E8: fmtMult(1.0) → "1.00"', API.fmtMult(1.0) === '1.00');

// E9: fmtNet — boundary values для DEC_NET=1
check('E9: fmtNet(0.1) → "0.1"', API.fmtNet(0.1) === '0.1');
check('E9: fmtNet(0.9) → "0.9"', API.fmtNet(0.9) === '0.9');
check('E9: fmtNet(1.0) → "1.0"', API.fmtNet(1.0) === '1.0');
check('E9: fmtNet(9.9) → "9.9"', API.fmtNet(9.9) === '9.9');

// E10: fmtTick — большие экспоненциальные
check('E10: fmtTick(1e21) → "1e+21"', API.fmtTick(1e21) === '1e+21');
check('E10: fmtTick(-1e21) → "-1e+21"', API.fmtTick(-1e21) === '-1e+21');
check('E10: fmtTick(1e-7) → "0.00" (< EPS, но toFixed)', API.fmtTick(1e-7) === '0.00');

// E11: fmtSigned — большие экспоненциальные
check('E11: fmtSigned(1e21) → "+1e+21"', API.fmtSigned(1e21) === '+1e+21');
check('E11: fmtSigned(1e10) → "+10000000000"', API.fmtSigned(1e10) === '+10000000000');
check('E11: fmtSigned(0.5) → "+0.50"', API.fmtSigned(0.5) === '+0.50');

// E12: fmtMult — большие экспоненциальные
check('E12: fmtMult(1e21) → "1e+21"', API.fmtMult(1e21) === '1e+21');
check('E12: fmtMult(-1e21) → "-1e+21"', API.fmtMult(-1e21) === '-1e+21');
check('E12: fmtMult(1e-7) → "0.00"', API.fmtMult(1e-7) === '0.00');

// E13: fmtNet — большие экспоненциальные
check('E13: fmtNet(1e21) → "1e+21"', API.fmtNet(1e21) === '1e+21');
check('E13: fmtNet(-1e21) → "-1e+21"', API.fmtNet(-1e21) === '-1e+21');
check('E13: fmtNet(1e-7) → "0.0"', API.fmtNet(1e-7) === '0.0');

// E14: fmtFloor — большие экспоненциальные
check('E14: fmtFloor(1e21) → "1e+21"', API.fmtFloor(1e21) === '1e+21');
check('E14: fmtFloor(-1e21) → "-1e+21"', API.fmtFloor(-1e21) === '-1e+21');
check('E14: fmtFloor(0.999) → "0"', API.fmtFloor(0.999) === '0');

// E15: fmtTick — IEEE754 (0.1 + 0.2 = 0.30000000000000004)
check('E15: fmtTick(0.1 + 0.2) → "0.30"', API.fmtTick(0.1 + 0.2) === '0.30');
check('E15: fmtTick(0.30000000000000004) → "0.30"', API.fmtTick(0.30000000000000004) === '0.30');
check('E15: fmtTick(0.29999999999999999) → "0.30"', API.fmtTick(0.29999999999999999) === '0.30');

// E16: fmtTick — очень малые положительные (subnormal zone)
check('E16: fmtTick(1e-323) → "0" (около subnormal)', API.fmtTick(1e-323) === '0');
check('E16: fmtTick(-1e-323) → "-1"', API.fmtTick(-1e-323) === '-1');
check('E16: fmtTick(5e-324) → "0" (минимальный subnormal)', API.fmtTick(5e-324) === '0');

// E17: fmtSigned — очень малые (subnormal zone)
check('E17: fmtSigned(5e-324) → "+0"', API.fmtSigned(5e-324) === '+0');
check('E17: fmtSigned(-5e-324) → "-1"', API.fmtSigned(-5e-324) === '-1');
check('E17: fmtSigned(1e-300) → "+0"', API.fmtSigned(1e-300) === '+0');

// E18: fmtMult — очень малые (subnormal zone)
check('E18: fmtMult(1e-323) → "0.00"', API.fmtMult(1e-323) === '0.00');
check('E18: fmtMult(-1e-323) → "-0.00"', API.fmtMult(-1e-323) === '-0.00');
check('E18: fmtMult(1e-300) → "0.00"', API.fmtMult(1e-300) === '0.00');

// E19: fmtNet — очень малые (subnormal zone)
check('E19: fmtNet(5e-324) → "0.0"', API.fmtNet(5e-324) === '0.0');
check('E19: fmtNet(-5e-324) → "-0.0" (toFixed(-0.0) = "-0.0")', API.fmtNet(-5e-324) === '-0.0');
check('E19: fmtNet(1e-300) → "0.0"', API.fmtNet(1e-300) === '0.0');

// E20: fmtFloor — очень малые (subnormal zone)
check('E20: fmtFloor(5e-324) → "0"', API.fmtFloor(5e-324) === '0');
check('E20: fmtFloor(-5e-324) → "-1" (floor(-5e-324) = -1)', API.fmtFloor(-5e-324) === '-1');
check('E20: fmtFloor(1e-300) → "0"', API.fmtFloor(1e-300) === '0');

if (failures) { console.log(failures + ' FAIL'); process.exit(1); }
console.log('ALL PASS');