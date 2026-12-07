// test-formatters-negative-boundary: fmtTick/fmtSigned/fmtMult — отрицательные, EPS-шум, IEEE754, большие.
// Gap: fmttick_boundary покрывает 0.4/0.6/EPS/-1.5/-0.4; fmtmult_boundary покрывает 2/-3/-1.5/1.005/EPS/1e6;
// formatters_signed_boundary покрывает +1/-2/0/EPS/2.5/-0.4/0.85/1.005/1e6.
// Здесь — доп. boundary: целые отрицательные, NaN, Infinity, -0.0, 0.1+0.2 (IEEE754), очень большие/малые.
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ fmtTick, fmtSigned, fmtMult, fmtNet, fmtFloor, EPS: () => CONFIG.UI.EPSILON, cfg: CONFIG }');

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

// N1: fmtTick — целые отрицательные (gap: fmttick_boundary не покрывает -100, -0.0)
check('N1: fmtTick(-100) → "-100"', API.fmtTick(-100) === '-100');
check('N1: fmtTick(-0.0) → "0" (floor(-0) = -0 → "-0"? но toFixed(-0) = "0")', API.fmtTick(-0.0) === '0');
check('N1: fmtTick(-1) → "-1"', API.fmtTick(-1) === '-1');

// N2: fmtTick — NaN/Infinity (не определено, но не должно крэшить)
check('N2: fmtTick(NaN) → не крэшится', (() => { try { API.fmtTick(NaN); return true; } catch(e) { return false; } })());
check('N2: fmtTick(Infinity) → не крэшится', (() => { try { API.fmtTick(Infinity); return true; } catch(e) { return false; } })());
check('N2: fmtTick(-Infinity) → не крэшится', (() => { try { API.fmtTick(-Infinity); return true; } catch(e) { return false; } })());

// N3: fmtSigned — отрицательные целые (gap: formatters_signed_boundary покрывает -2, но не -100, -1.0)
check('N3: fmtSigned(-100) → "-100"', API.fmtSigned(-100) === '-100');
check('N3: fmtSigned(-1.0) → "-1" (целое, без +)', API.fmtSigned(-1.0) === '-1');
check('N3: fmtSigned(-0.5) → "-0.50"', API.fmtSigned(-0.5) === '-0.50');

// N4: fmtMult — очень большие (gap: fmtmult_boundary покрывает 1e6, но не 1e10, 1e100)
check('N4: fmtMult(1e10) → "10000000000.00"', API.fmtMult(1e10) === '10000000000.00');
check('N4: fmtMult(1e100) → "1e+100" (toFixed экспоненциальное)', API.fmtMult(1e100) === '1e+100');
check('N4: fmtMult(-1e10) → "-10000000000.00"', API.fmtMult(-1e10) === '-10000000000.00');

// N5: fmtNet — отрицательные дробные (gap: fmt_ui покрывает -0.7, но не -100.5, -0.05)
check('N5: fmtNet(-100.5) → "-100.5"', API.fmtNet(-100.5) === '-100.5');
check('N5: fmtNet(-0.05) → "-0.1" (round 0.05 → 0.1)', API.fmtNet(-0.05) === '-0.1');
check('N5: fmtNet(-0.15) → "-0.1" (half-to-even: -0.15 → -0.1)', API.fmtNet(-0.15) === '-0.1');

// N6: fmtFloor — отрицательные дробные (gap: fmt_ui покрывает -5.1, но не -0.5, -100.99)
check('N6: fmtFloor(-0.5) → "-1" (floor(-0.5) = -1)', API.fmtFloor(-0.5) === '-1');
check('N6: fmtFloor(-100.99) → "-101" (floor(-100.99) = -101)', API.fmtFloor(-100.99) === '-101');
check('N6: fmtFloor(-1) → "-1"', API.fmtFloor(-1) === '-1');

// N7: IEEE754 — 0.1 + 0.2 = 0.30000000000000004 (классика)
check('N7: fmtTick(0.1 + 0.2) → "0.30" (float64 0.30000000000000004)', API.fmtTick(0.1 + 0.2) === '0.30');
check('N7: fmtMult(0.1 + 0.2) → "0.30"', API.fmtMult(0.1 + 0.2) === '0.30');
check('N7: fmtNet(0.1 + 0.2) → "0.3"', API.fmtNet(0.1 + 0.2) === '0.3');

// N8: очень малые значения (subnormal numbers)
check('N8: fmtTick(5e-324) → "0" (минимальный subnormal)', API.fmtTick(5e-324) === '0');
check('N8: fmtMult(5e-324) → "0.00"', API.fmtMult(5e-324) === '0.00');
check('N8: fmtNet(5e-324) → "0.0"', API.fmtNet(5e-324) === '0.0');

// N9: -0.0 (отрицательный ноль)
check('N9: fmtTick(-0.0) → "0" (floor(-0) = -0, но String(-0) = "0")', API.fmtTick(-0.0) === '0');
check('N9: fmtSigned(-0.0) → "0" (n > 0 false → fmtTick(-0.0) = "0")', API.fmtSigned(-0.0) === '0');
check('N9: fmtMult(-0.0) → "0.00" (toFixed(-0.0) = "0.00", не "-0.00")', API.fmtMult(-0.0) === '0.00');

// N10: большие отрицательные (gap: fmtmult_boundary покрывает -1e10, но не -1e100)
check('N10: fmtTick(-1e100) → "-1e+100" (экспоненциальное)', API.fmtTick(-1e100) === '-1e+100');
check('N10: fmtSigned(-1e100) → "-1e+100"', API.fmtSigned(-1e100) === '-1e+100');
check('N10: fmtFloor(-1e100) → "-1e+100" (floor(Infinity) = Infinity)', API.fmtFloor(-1e100) === '-1e+100');

if (failures) { console.log(failures + ' FAIL'); process.exit(1); }
console.log('ALL PASS');
