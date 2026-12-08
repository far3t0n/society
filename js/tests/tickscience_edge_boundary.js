// v12.493 (task 004 шаг 4): scienceRate() = priests×PRIEST_MULT×M (BASE/PER_CAP удалены).
// T1-T8: накопление, дробный rate, priests, prestige M, overflow, runSci.
const { makeAPI } = require('./test_env.js');
const E = makeAPI(null, '{ EPS: () => CONFIG.UI.EPSILON }');
const EPS = E.EPS();

let pass = 0, fail = 0;
function check(name, cond, detail) {
    if (cond) { pass++; console.log('PASS ' + name); }
    else { fail++; console.log('FAIL ' + name + (detail !== undefined ? ' [' + detail + ']' : '')); }
}

function mk(p, pr, pres, runSci) {
    const A = makeAPI(null, '{ setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, tickScience, scienceRate, prestigeMult, getState: () => state }');
    A.setState({ ...A.DEFAULT(), people: p, priests: pr, prestige: pres, woodWorkers: 0, science: 0, runSci: runSci || 0 });
    return A;
}

// --- T1: tickScience() × 10 → science = 10 × rate (накопление) ---
{ const A = mk(100, 3, 0);
  const rate = A.scienceRate(); // 3.0
  for (let i = 0; i < 10; i++) A.tickScience();
  const s = A.getState();
  check('T1: tickScience × 10 → science = 10 × rate', Math.abs(s.science - 10 * rate) < EPS, s.science);
  check('T1b: runSci = science после ×10', Math.abs(s.runSci - s.science) < EPS, s.runSci); }

// --- T2: tickScience() при rate=0 (priests=0) → science += 0 ---
{ const A = mk(100, 0, 0);
  const rate = A.scienceRate(); // 0
  check('T2a: scienceRate(p=100, pr=0)=0 (priests-only)', Math.abs(rate - 0) < EPS, rate);
  A.tickScience();
  const s = A.getState();
  check('T2: tickScience → science = 0 (priests=0)', Math.abs(s.science - 0) < EPS, s.science);
  A.tickScience();
  check('T2b: tickScience × 2 → science = 0', Math.abs(A.getState().science - 0) < EPS, A.getState().science); }

// --- T3: tickScience() при priests=10 → science += 10 ---
{ const A = mk(100, 10, 0);
  const rate = A.scienceRate(); // 10.0
  check('T3a: scienceRate(pr=10)=10', Math.abs(rate - 10.0) < EPS, rate);
  A.tickScience();
  check('T3: tickScience → science = 10', Math.abs(A.getState().science - 10) < EPS, A.getState().science); }

// --- T4: tickScience() при prestige=5 (M=2.25), priests=10 → rate=22.5 ---
{ const A = mk(100, 10, 5);
  const M = A.prestigeMult(); // 2.25
  check('T4a: prestigeMult(5)=2.25', Math.abs(M - 2.25) < EPS, M);
  const rate = A.scienceRate(); // 10×1×2.25=22.5
  check('T4b: scienceRate(pr=10, M=2.25)=22.5', Math.abs(rate - 22.5) < EPS, rate);
  A.tickScience();
  check('T4: tickScience → science = 22.5', Math.abs(A.getState().science - 22.5) < EPS, A.getState().science); }

// --- T5: tickScience() при priests=0 → science += 0 (люди не дают науку) ---
{ const A = mk(100, 0, 0);
  A.tickScience();
  check('T5: priests=0 → science = 0 (priests-only)', Math.abs(A.getState().science - 0) < EPS, A.getState().science); }

// --- T6: tickScience() × 1000 при priests=10 → science = 10000 (нет overflow) ---
{ const A = mk(100, 10, 0);
  for (let i = 0; i < 1000; i++) A.tickScience();
  const s = A.getState();
  check('T6: tickScience × 1000 → science < 1e6', s.science < 1e6, s.science);
  check('T6b: science = 10000 (rate=10 × 1000)', Math.abs(s.science - 10000) < EPS, s.science); }

// --- T7: tickScience() при runSci=0 → runSci = science (инициализация) ---
{ const A = mk(100, 3, 0, 0);
  check('T7a: runSci=0 до tickScience', A.getState().runSci === 0);
  A.tickScience();
  const s = A.getState();
  check('T7: runSci = science после 1 тика', Math.abs(s.runSci - s.science) < EPS, s.runSci); }

// --- T8: tickScience() × 2 при runSci=50 → runSci = 50 + 2 × rate (накопление) ---
{ const A = mk(100, 3, 0, 50);
  check('T8a: runSci=50 до tickScience', A.getState().runSci === 50);
  A.tickScience();
  A.tickScience();
  const s = A.getState();
  check('T8: runSci = 50 + 2 × rate (56)', Math.abs(s.runSci - 56) < EPS, s.runSci); }

console.log('\n=== tickscience_edge_boundary: ' + pass + ' PASS, ' + fail + ' FAIL ===');
process.exit(fail > 0 ? 1 : 0);