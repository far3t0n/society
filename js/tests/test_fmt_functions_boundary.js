// v12.414 (test-formatters-functions-boundary): fmtTick/fmtSigned/fmtMult/fmtNet/fmtFloor — единый edge-набор (F1-F12/S1-S8/M1-M8/N1-N7/FL1-FL9)
// Загружаем через makeAPI паттерн (как в остальных тестах)
const { makeAPI } = require('./test_helpers.js');

const API = makeAPI(null, '{ fmtTick, fmtSigned, fmtMult, fmtNet, fmtFloor }');

let pass = 0, fail = 0;
function check(cond, msg) {
    if (cond) { pass++; console.log('PASS: ' + msg); }
    else { fail++; console.log('FAIL: ' + msg); }
}

const { fmtTick, fmtSigned, fmtMult, fmtNet, fmtFloor } = API;

// === fmtTick edge cases ===
console.log('\n=== fmtTick ===');

// F1: базовый integer
assert(fmtTick(10) === '10', 'F1: integer 10 → "10"');

// F2: integer с EPSILON (0.999999)
assert(fmtTick(0.999999) === '0', 'F2: 0.999999 → "0" (Math.floor)');

// F3: integer + 1
assert(fmtTick(1.0) === '1', 'F3: 1.0 → "1"');

// F4: дробный 0.5
assert(fmtTick(0.5) === '0.50', 'F4: 0.5 → "0.50" (toFixed DECIMALS_TICK=2)');

// F5: дробный 17.5
assert(fmtTick(17.5) === '17.50', 'F5: 17.5 → "17.50"');

// F6: отрицательный -3.7
assert(fmtTick(-3.7) === '-3.70', 'F6: -3.7 → "-3.70"');

// F7: 0
assert(fmtTick(0) === '0', 'F7: 0 → "0"');

// F8: -0
assert(fmtTick(-0) === '0', 'F8: -0 → "0"');

// F9: NaN
assert(fmtTick(NaN) === 'NaN', 'F9: NaN → "NaN"');

// F10: Infinity
assert(fmtTick(Infinity) === 'Infinity', 'F10: Infinity → "Infinity"');

// F11: -Infinity
assert(fmtTick(-Infinity) === '-Infinity', 'F11: -Infinity → "-Infinity"');

// F12: idempotent
assert(fmtTick(fmtTick(123)) === '123', 'F12: idempotent ×2');

// === fmtSigned edge cases ===
console.log('\n=== fmtSigned ===');

// S1: положительный +5
assert(fmtSigned(5) === '+5', 'S1: +5 → "+5"');

// S2: отрицательный -5
assert(fmtSigned(-5) === '-5', 'S2: -5 → "-5"');

// S3: 0 (без знака)
assert(fmtSigned(0) === '0', 'S3: 0 → "0"');

// S4: -0 (формат)
assert(fmtSigned(-0) === '0', 'S4: -0 → "0"');

// S5: дробный +2.5
assert(fmtSigned(2.5) === '+2.50', 'S5: +2.5 → "+2.50"');

// S6: дробный -2.5
assert(fmtSigned(-2.5) === '-2.50', 'S6: -2.5 → "-2.50"');

// S7: NaN
assert(fmtSigned(NaN) === 'NaN', 'S7: NaN → "NaN"');

// S8: idempotent
assert(fmtSigned(fmtSigned(10)) === '+10', 'S8: idempotent ×2');

// === fmtMult edge cases ===
console.log('\n=== fmtMult ===');

// M1: 1
assert(fmtMult(1) === '1.0', 'M1: 1 → "1.0" (DECIMALS_MULT=1)');

// M2: 0
assert(fmtMult(0) === '0.0', 'M2: 0 → "0.0"');

// M3: 1.5
assert(fmtMult(1.5) === '1.5', 'M3: 1.5 → "1.5"');

// M4: 2.7
assert(fmtMult(2.7) === '2.7', 'M4: 2.7 → "2.7"');

// M5: 0.5
assert(fmtMult(0.5) === '0.5', 'M5: 0.5 → "0.5"');

// M6: отрицательный -1.2
assert(fmtMult(-1.2) === '-1.2', 'M6: -1.2 → "-1.2"');

// M7: NaN
assert(fmtMult(NaN) === 'NaN', 'M7: NaN → "NaN"');

// M8: idempotent
assert(fmtMult(fmtMult(3.3)) === '3.3', 'M8: idempotent ×2');

// === fmtNet edge cases ===
console.log('\n=== fmtNet ===');

// N1: 0
assert(fmtNet(0) === '0.0', 'N1: 0 → "0.0" (DECIMALS_NET=1)');

// N2: 1
assert(fmtNet(1) === '1.0', 'N2: 1 → "1.0"');

// N3: -1
assert(fmtNet(-1) === '-1.0', 'N3: -1 → "-1.0"');

// N4: дробный 2.5
assert(fmtNet(2.5) === '2.5', 'N4: 2.5 → "2.5"');

// N5: 0.9
assert(fmtNet(0.9) === '0.9', 'N5: 0.9 → "0.9"');

// N6: NaN
assert(fmtNet(NaN) === 'NaN', 'N6: NaN → "NaN"');

// N7: idempotent
assert(fmtNet(fmtNet(5.5)) === '5.5', 'N7: idempotent ×2');

// === fmtFloor edge cases ===
console.log('\n=== fmtFloor ===');

// FL1: 10.9 → 10
assert(fmtFloor(10.9) === '10', 'FL1: 10.9 → "10"');

// FL2: -0.5 → -1
assert(fmtFloor(-0.5) === '-1', 'FL2: -0.5 → "-1"');

// FL3: 0.9 → 0
assert(fmtFloor(0.9) === '0', 'FL3: 0.9 → "0"');

// FL4: -0.9 → -1
assert(fmtFloor(-0.9) === '-1', 'FL4: -0.9 → "-1"');

// FL5: 0
assert(fmtFloor(0) === '0', 'FL5: 0 → "0"');

// FL6: -0
assert(fmtFloor(-0) === '0', 'FL6: -0 → "0"');

// FL7: NaN
assert(fmtFloor(NaN) === 'NaN', 'FL7: NaN → "NaN"');

// FL8: Infinity
assert(fmtFloor(Infinity) === 'Infinity', 'FL8: Infinity → "Infinity"');

// FL9: idempotent
assert(fmtFloor(fmtFloor(42.7)) === '42', 'FL9: idempotent ×2');

console.log('\n---');
console.log(pass + ' PASS, ' + fail + ' FAIL');
process.exit(fail > 0 ? 1 : 0);