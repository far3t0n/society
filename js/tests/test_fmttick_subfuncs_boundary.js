// test-fmttick-subfuncs-direct: direct unit-тесты подфункций fmtTick (task 126)
// fmtTickFractional, fmtTickInteger, fmtTickIsFractional — сейчас только косвенно через fmtTick.
// P3. v12.548 refactor-fmttick-split: fmtTick разбит на 3 подфункции + оркестратор.
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ fmtTickFractional, fmtTickInteger, fmtTickIsFractional, fmtTick, EPS: () => CONFIG.UI.EPSILON }');

let pass = 0, fail = 0;
function check(name, cond, detail) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name + (detail !== undefined ? ' [' + detail + ']' : ''));
    if (cond) pass++; else fail++;
}

const frac = API.fmtTickFractional;
const int = API.fmtTickInteger;
const isp = API.fmtTickIsFractional;
const EPS = API.EPS();

// === fmtTickIsFractional (предикат: |n%1| > EPSILON) ===
// F1: true для дробных
check('F1: isp(17.5)=true', isp(17.5) === true, isp(17.5));
check('F1: isp(0.4)=true', isp(0.4) === true, isp(0.4));
check('F1: isp(-1.5)=true', isp(-1.5) === true, isp(-1.5));
// F2: false для целых
check('F2: isp(17)=false', isp(17) === false, isp(17));
check('F2: isp(0)=false', isp(0) === false, isp(0));
check('F2: isp(-0)=false', isp(-0) === false, isp(-0));
// F3: false для EPSILON-шума (|n%1| <= EPSILON → целое)
check('F3: isp(EPSILON)=false', isp(EPS) === false, isp(EPS));
check('F3: isp(EPSILON/2)=false', isp(EPS / 2) === false, isp(EPS / 2));
check('F3: isp(-EPSILON)=false', isp(-EPS) === false, isp(-EPS));
check('F3: isp(1e-15)=false', isp(1e-15) === false, isp(1e-15));
// F4: специальные значения — NaN и Infinity → false (NaN%1=NaN, NaN>EPS=false)
check('F4: isp(NaN)=false', isp(NaN) === false, isp(NaN));
check('F4: isp(Infinity)=false', isp(Infinity) === false, isp(Infinity));

// === fmtTickInteger (String(Math.floor(n))) ===
// F5: целые → без дробей
check('F5: int(17)="17"', int(17) === '17', int(17));
check('F5: int(0)="0"', int(0) === '0', int(0));
check('F5: int(-7)="-7"', int(-7) === '-7', int(-7));
// F6: дробные → floor (не round!)
check('F6: int(17.9)="17" (floor)', int(17.9) === '17', int(17.9));
check('F6: int(-1.5)="-2" (floor вниз)', int(-1.5) === '-2', int(-1.5));
check('F6: int(0.999)="0"', int(0.999) === '0', int(0.999));
// F7: специальные
check('F7: int(NaN)="NaN"', int(NaN) === 'NaN', int(NaN));
check('F7: int(Infinity)="Infinity"', int(Infinity) === 'Infinity', int(Infinity));
check('F7: int(-0)="0"', int(-0) === '0', int(-0));

// === fmtTickFractional (n.toFixed(DECIMALS_TICK=2)) ===
// F8: дробные → 2dp
check('F8: frac(17.5)="17.50"', frac(17.5) === '17.50', frac(17.5));
check('F8: frac(0.4)="0.40"', frac(0.4) === '0.40', frac(0.4));
check('F8: frac(-1.5)="-1.50"', frac(-1.5) === '-1.50', frac(-1.5));
// F9: целые → toFixed всё равно добавляет .00
check('F9: frac(10)="10.00"', frac(10) === '10.00', frac(10));
check('F9: frac(0)="0.00"', frac(0) === '0.00', frac(0));
check('F9: frac(-0)="0.00"', frac(-0) === '0.00', frac(-0));
// F10: специальные
check('F10: frac(NaN)="NaN"', frac(NaN) === 'NaN', frac(NaN));
check('F10: frac(Infinity)="Infinity"', frac(Infinity) === 'Infinity', frac(Infinity));

console.log('---');
console.log(pass + ' PASS, ' + fail + ' FAIL');
process.exit(fail > 0 ? 1 : 0);