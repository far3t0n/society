// test-pct-formatters-boundary: pct() in formatters.js — unit-покрытие (gap: только косвенно layout/sliders).
// pct = (v, max) => Math.max(0, Math.min(100, (v / max) * 100)) — clamp 0..100.
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ pct, DEFAULT: () => DEFAULT_STATE }');

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}
const EPS = 1e-9;
const close = (a, b) => Math.abs(a - b) < EPS;

// P1 арифметика
check('P1: pct(50,100) → 50', API.pct(50, 100) === 50);
check('P1: pct(1,4) → 25', API.pct(1, 4) === 25);
check('P1: pct(1,3) → 33.33... (дробный)', close(API.pct(1, 3), 100 / 3));
check('P1: pct(0,100) → 0', API.pct(0, 100) === 0);

// P2 clamp top
check('P2: pct(150,100) → 100 (clamp top)', API.pct(150, 100) === 100);
check('P2: pct(100,100) → 100 (exact boundary)', API.pct(100, 100) === 100);
check('P2: pct(99.9,100) → 99.9 (не clip до 100)', close(API.pct(99.9, 100), 99.9));

// P3 clamp bottom
check('P3: pct(-5,100) → 0 (clamp bottom)', API.pct(-5, 100) === 0);
check('P3: pct(-0.1,100) → 0 (отриц. дробный)', API.pct(-0.1, 100) === 0);
check('P3: pct(0,50) → 0', API.pct(0, 50) === 0);

// P4 edge: max=0 → 0/0=NaN → Math.min(100,NaN)=NaN → Math.max(0,NaN)=NaN (ФАКТ: guard-а нет по дизайну)
check('P4: pct(0,0) → NaN (0/0, guard-а нет — ФАКТ)', Number.isNaN(API.pct(0, 0)));
check('P4: pct(5,0) → Infinity? нет: 5/0=Inf, min(100,Inf)=100', API.pct(5, 0) === 100);
check('P4: pct(-5,0) → -5/0=-Inf, min(100,-Inf)=-Inf, max(0,-Inf)=0', API.pct(-5, 0) === 0);

// P5 monotonicity: v1<v2 → pct(v1)≤pct(v2)
check('P5: pct(10,100) ≤ pct(20,100) ≤ pct(30,100)', API.pct(10, 100) <= API.pct(20, 100) && API.pct(20, 100) <= API.pct(30, 100));
check('P5: clamp-зона — pct(120,100) = pct(150,100) = 100 (плоскость)', API.pct(120, 100) === API.pct(150, 100) && API.pct(150, 100) === 100);
check('P5: bottom-зона — pct(-30,100) = pct(-10,100) = 0 (плоскость)', API.pct(-30, 100) === 0 && API.pct(-10, 100) === 0);

// P6 fractional input (usage: tickdelta.js growthPerTick — дробный net)
check('P6: pct(17.5,100) → 17.5 (дробный v)', close(API.pct(17.5, 100), 17.5));
check('P6: pct(1.5,2) → 75 (дробный, точный)', close(API.pct(1.5, 2), 75));

if (failures > 0) { console.log(failures + ' FAIL'); process.exit(1); }
console.log('pct_formatters_boundary: ALL PASS');
