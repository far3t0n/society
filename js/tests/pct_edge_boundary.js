// test-pct-edge-boundary: pct() edge-случаи — очень маленькие/большие значения, IEEE754, субнормальные.
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ pct }');

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

const EPS = 1e-9;
const close = (a, b) => Math.abs(a - b) < EPS;

// E1: очень маленький v (0.0000001)
check('E1: pct(0.0000001, 100) → 0.0000001% (очень маленький v)', close(API.pct(0.0000001, 100), 0.0000001));

// E2: субнормальный v (1e-10)
check('E2: pct(1e-10, 100) → 1e-10% (субнормальный v)', close(API.pct(1e-10, 100), 1e-10));

// E3: очень маленький max (0.0000001)
check('E3: pct(1, 0.0000001) → 100 (clamp top, маленький max)', API.pct(1, 0.0000001) === 100);

// E4: очень большие v и max (1e10)
check('E4: pct(1e10, 1e10) → 100 (большие v и max)', API.pct(1e10, 1e10) === 100);

// E5: IEEE754 precision (0.1 + 0.2 = 0.30000000000000004)
check('E5: pct(0.30000000000000004, 0.3) → 100 (clamp top, IEEE754)', API.pct(0.1 + 0.2, 0.3) === 100);

// E6: boundary до 100 (99.999999)
check('E6: pct(99.999999, 100) → 99.999999% (не clip, близко к 100)', close(API.pct(99.999999, 100), 99.999999));

// E7: boundary после 100 (100.000001)
check('E7: pct(100.000001, 100) → 100 (clamp top, чуть больше 100)', API.pct(100.000001, 100) === 100);

// E8: отрицательный субнормальный (-1e-10)
check('E8: pct(-1e-10, 100) → 0 (clamp bottom, отриц. субнормальный)', API.pct(-1e-10, 100) === 0);

// E9: очень маленький положительный v с маленьким max
check('E9: pct(0.0000001, 0.0000002) → 50 (дробный, маленькие значения)', close(API.pct(0.0000001, 0.0000002), 50));

// E10: exponent notation (1e-323 — субнормальный минимум)
check('E10: pct(5e-324, 1e-323) → 50 (субнормальные, минимальные)', close(API.pct(5e-324, 1e-323), 50));

// E11: большие экспоненты (1e308 — близко к Infinity)
check('E11: pct(1e308, 1e308) → 100 (большие экспоненты)', API.pct(1e308, 1e308) === 100);

// E12: NaN edge (0/0 в промежуточном вычислении)
check('E12: pct(NaN, 100) → NaN (NaN v)', Number.isNaN(API.pct(NaN, 100)));

if (failures > 0) {
    console.log(failures + ' FAIL');
    process.exit(1);
}
console.log('pct_edge_boundary: ALL PASS');