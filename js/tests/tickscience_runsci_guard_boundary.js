// tickscience_runsci_guard_boundary.js
// L1-L6: tickScience() guard (state.runSci || 0) — legacy state (save до v0.72 без runSci).
// v12.376
const { makeAPI } = require('./test_env.js');

let pass = 0, fail = 0;
function check(name, cond, detail) {
  if (cond) { pass++; console.log('PASS ' + name); }
  else { fail++; console.log('FAIL ' + name + (detail !== undefined ? ' [' + detail + ']' : '')); }
}

function mk(runSci) {
  const A = makeAPI(null, '{ setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, tickScience, scienceRate, getState: () => state }');
  // v12.493 (task 004): priests=1 → rate = 1×PRIEST_MULT×M(1) = 1.0 (BASE/PER_CAP удалены)
  A.setState({ ...A.DEFAULT(), people: 100, priests: 1, prestige: 0, woodWorkers: 0, science: 0 });
  if (runSci !== undefined) A.getState().runSci = runSci;
  else delete A.getState().runSci; // legacy state: поле отсутствует
  return A;
}

// L1: state.runSci = undefined → tickScience() → runSci = rate (guard || 0 срабатывает)
{
  const A = mk(undefined);
  check('L1a: precond — runSci отсутствует (undefined)', A.getState().runSci === undefined);
  A.tickScience();
  const s = A.getState();
  check('L1b: runSci = 1.0 после tickScience (guard → 0 + rate)', Math.abs(s.runSci - 1.0) < 1e-9, s.runSci);
  check('L1c: science = 1.0 (не зависит от runSci)', Math.abs(s.science - 1.0) < 1e-9, s.science);
}

// L2: state.runSci = null → tickScience() → runSci = rate (guard || 0 срабатывает: null falsy)
{
  const A = mk(null);
  check('L2a: precond — runSci = null', A.getState().runSci === null);
  A.tickScience();
  const s = A.getState();
  check('L2b: runSci = 1.0 после tickScience (null → 0 + rate)', Math.abs(s.runSci - 1.0) < 1e-9, s.runSci);
}

// L3: state.runSci = NaN → tickScience() → runSci = rate (ФАКТ: NaN falsy → guard || 0 срабатывает)
{
  const A = mk(NaN);
  check('L3a: precond — runSci = NaN', Number.isNaN(A.getState().runSci));
  A.tickScience();
  const s = A.getState();
  check('L3b: runSci = 1.0 (NaN falsy → guard || 0 → 0 + rate)', Math.abs(s.runSci - 1.0) < 1e-9, s.runSci);
  check('L3c: science = 1.0 (не тронут)', Math.abs(s.science - 1.0) < 1e-9, s.science);
}

// L4: state.runSci = undefined → tickScience() × 3 → runSci = 3 × rate (накопление после guard)
{
  const A = mk(undefined);
  A.tickScience();
  A.tickScience();
  A.tickScience();
  const s = A.getState();
  check('L4: runSci = 3.0 после ×3 (1-й тик: guard→0, затем накопление)', Math.abs(s.runSci - 3.0) < 1e-9, s.runSci);
}

// L5: state.runSci = -5 → tickScience() → runSci = -5 + rate (отрицательный: guard НЕ срабатывает, -5 truthy)
{
  const A = mk(-5);
  A.tickScience();
  const s = A.getState();
  check('L5: runSci = -4.0 после tickScience (-5 + 1.0, guard не срабатывает)', Math.abs(s.runSci - (-4.0)) < 1e-9, s.runSci);
}

// L6: state.runSci = undefined → science += rate (science накапливается независимо)
{
  const A = mk(undefined);
  A.tickScience();
  A.tickScience();
  const s = A.getState();
  check('L6: science = 2.0 после ×2 (независимо от runSci)', Math.abs(s.science - 2.0) < 1e-9, s.science);
  check('L6b: runSci = science = 2.0 (синхронны)', Math.abs(s.runSci - s.science) < 1e-9);
}

console.log('\n=== tickscience_runsci_guard_boundary: ' + pass + ' PASS, ' + fail + ' FAIL ===');
process.exit(fail > 0 ? 1 : 0);
