// v12.414 (test-formatters-functions-boundary): fmtTick/fmtSigned/fmtMult/fmtNet/fmtFloor — единый edge-набор
// Форматтеры в formatters.js. Покрываем: 0/±0/NaN/±Infinity/дробные/большие/EPSILON-граница/idempotent/purity.
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ fmtTick, fmtSigned, fmtMult, fmtNet, fmtFloor, cfg: CONFIG }');

let pass = 0, fail = 0;
function check(name, cond, detail) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name + (detail !== undefined ? ' [' + detail + ']' : ''));
    if (cond) pass++; else fail++;
}

const { fmtTick, fmtSigned, fmtMult, fmtNet, fmtFloor, cfg } = API;
const INF = Infinity, NAN = NaN;

// === fmtTick (v0.89: дробные vs целое; порог |n%1|>EPSILON) ===
// F1: целое → String(Math.floor)
check('F1: fmtTick(10)="10"', fmtTick(10) === '10', fmtTick(10));
check('F1: fmtTick(0)="0"', fmtTick(0) === '0', fmtTick(0));
check('F1: fmtTick(-7)="-7"', fmtTick(-7) === '-7', fmtTick(-7));
// F2: EPSILON-порог (n%1)
check('F2: fmtTick(0.999999)="1.00" (>=EPSILON, toFixed)', fmtTick(0.999999) === '1.00', fmtTick(0.999999));
check('F2: fmtTick(1e-15)="0" (<EPSILON → floor)', fmtTick(1e-15) === '0', fmtTick(1e-15));
// F3: дробные → toFixed(DECIMALS_TICK=2)
check('F3: fmtTick(0.5)="0.50"', fmtTick(0.5) === '0.50', fmtTick(0.5));
check('F3: fmtTick(17.5)="17.50"', fmtTick(17.5) === '17.50', fmtTick(17.5));
check('F3: fmtTick(-3.7)="-3.70"', fmtTick(-3.7) === '-3.70', fmtTick(-3.7));
check('F3: fmtTick(2.5)="2.50"', fmtTick(2.5) === '2.50', fmtTick(2.5));
// F4: специальные значения
check('F4: fmtTick(NaN)="NaN"', fmtTick(NaN) === 'NaN', fmtTick(NaN));
check('F4: fmtTick(Infinity)="Infinity"', fmtTick(INF) === 'Infinity', fmtTick(INF));
check('F4: fmtTick(-Infinity)="-Infinity"', fmtTick(-INF) === '-Infinity', fmtTick(-INF));
// F5: большие значения
check('F5: fmtTick(1e6)="1000000"', fmtTick(1e6) === '1000000', fmtTick(1e6));
check('F5: fmtTick(1e6+0.25)="1000000.25"', fmtTick(1e6 + 0.25) === '1000000.25', fmtTick(1e6 + 0.25));
// F6: -0
check('F6: fmtTick(-0)="0"', fmtTick(-0) === '0', fmtTick(-0));
// F7: idempotent
check('F7: fmtTick(fmtTick(123))="123"', fmtTick(fmtTick(123)) === '123', fmtTick(fmtTick(123)));

// === fmtSigned (v11.30: '+' для n>0, fmtTick для числа) ===
check('S1: fmtSigned(5)="+5"', fmtSigned(5) === '+5', fmtSigned(5));
check('S1: fmtSigned(-5)="-5"', fmtSigned(-5) === '-5', fmtSigned(-5));
check('S1: fmtSigned(0)="0" (без +)', fmtSigned(0) === '0', fmtSigned(0));
check('S2: fmtSigned(-0)="0"', fmtSigned(-0) === '0', fmtSigned(-0));
check('S3: fmtSigned(2.5)="+2.50"', fmtSigned(2.5) === '+2.50', fmtSigned(2.5));
check('S3: fmtSigned(-2.5)="-2.50"', fmtSigned(-2.5) === '-2.50', fmtSigned(-2.5));
check('S4: fmtSigned(NaN)="NaN"', fmtSigned(NaN) === 'NaN', fmtSigned(NaN));
check('S5: fmtSigned(0.5)="+0.50"', fmtSigned(0.5) === '+0.50', fmtSigned(0.5));
check('S6: idempotent fmtSigned(fmtSigned(10))="+10"', fmtSigned(fmtSigned(10)) === '+10', fmtSigned(fmtSigned(10)));

// === fmtMult (v11.64: toFixed(DECIMALS_MULT)) ===
// ФАКТ: DECIMALS_MULT=2 (formatters_config_boundary G2)
check('M1: DEF DECIMALS_MULT=2', cfg.UI.DECIMALS_MULT === 2, cfg.UI.DECIMALS_MULT);
check('M1: fmtMult(1)="1.00"', fmtMult(1) === '1.00', fmtMult(1));
check('M2: fmtMult(0)="0.00"', fmtMult(0) === '0.00', fmtMult(0));
check('M3: fmtMult(1.5)="1.50"', fmtMult(1.5) === '1.50', fmtMult(1.5));
check('M4: fmtMult(2.7)="2.70"', fmtMult(2.7) === '2.70', fmtMult(2.7));
check('M5: fmtMult(0.5)="0.50"', fmtMult(0.5) === '0.50', fmtMult(0.5));
check('M6: fmtMult(-1.2)="-1.20"', fmtMult(-1.2) === '-1.20', fmtMult(-1.2));
check('M7: fmtMult(NaN)="NaN"', fmtMult(NaN) === 'NaN', fmtMult(NaN));
check('M8: fmtMult(INF)="Infinity"', fmtMult(INF) === 'Infinity', fmtMult(INF));
check('M9: fmtMult(-0)="0.00" (toFixed)', fmtMult(-0) === '0.00', fmtMult(-0));

// === fmtNet (v12.40: toFixed(DECIMALS_NET)) ===
// ФАКТ: DECIMALS_NET=1 (formatters_config_boundary G3)
check('N1: DEF DECIMALS_NET=1', cfg.UI.DECIMALS_NET === 1, cfg.UI.DECIMALS_NET);
check('N2: fmtNet(0)="0.0"', fmtNet(0) === '0.0', fmtNet(0));
check('N3: fmtNet(1)="1.0"', fmtNet(1) === '1.0', fmtNet(1));
check('N4: fmtNet(-1)="-1.0"', fmtNet(-1) === '-1.0', fmtNet(-1));
check('N5: fmtNet(2.5)="2.5"', fmtNet(2.5) === '2.5', fmtNet(2.5));
check('N6: fmtNet(0.9)="0.9"', fmtNet(0.9) === '0.9', fmtNet(0.9));
check('N7: fmtNet(NaN)="NaN"', fmtNet(NaN) === 'NaN', fmtNet(NaN));
check('N8: fmtNet(INF)="Infinity"', fmtNet(INF) === 'Infinity', fmtNet(INF));
check('N9: fmtNet(-0)="0.0"', fmtNet(-0) === '0.0', fmtNet(-0));

// === fmtFloor (v12.44: String(Math.floor)) ===
check('FL1: fmtFloor(10.9)="10"', fmtFloor(10.9) === '10', fmtFloor(10.9));
check('FL2: fmtFloor(-0.5)="-1"', fmtFloor(-0.5) === '-1', fmtFloor(-0.5));
check('FL3: fmtFloor(0.9)="0"', fmtFloor(0.9) === '0', fmtFloor(0.9));
check('FL4: fmtFloor(-0.9)="-1"', fmtFloor(-0.9) === '-1', fmtFloor(-0.9));
check('FL5: fmtFloor(0)="0"', fmtFloor(0) === '0', fmtFloor(0));
check('FL6: fmtFloor(-0)="0"', fmtFloor(-0) === '0', fmtFloor(-0));
check('FL7: fmtFloor(NaN)="NaN"', fmtFloor(NaN) === 'NaN', fmtFloor(NaN));
check('FL8: fmtFloor(INF)="Infinity"', fmtFloor(INF) === 'Infinity', fmtFloor(INF));
check('FL9: fmtFloor(1e15)="1000000000000000"', fmtFloor(1e15) === '1000000000000000', fmtFloor(1e15));
check('FL10: idempotent fmtFloor(fmtFloor(42.7))="42"', fmtFloor(fmtFloor(42.7)) === '42', fmtFloor(fmtFloor(42.7)));

console.log('---');
console.log(pass + ' PASS, ' + fail + ' FAIL');
process.exit(fail > 0 ? 1 : 0);
