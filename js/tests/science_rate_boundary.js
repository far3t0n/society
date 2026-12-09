// science_rate_boundary: scienceRate() state.js — dedicated unit-coverage.
// v12.493 (task 004 шаг 4): формула priests×PRIEST_MULT×M (BASE/PER_CAP удалены).
// F1-F7: priests-only, M на priests, дробный priests, monotonicity, gameTick consistency.
const { makeAPI } = require('./test_env.js');
const E = makeAPI(null, '{ EPS: () => CONFIG.UI.EPSILON }');
const EPS = E.EPS();

let pass = 0, fail = 0;
function check(name, cond) {
    if (cond) { pass++; console.log('PASS ' + name); }
    else { fail++; console.log('FAIL ' + name); }
}

function mk(p, pr, pres) {
    const A = makeAPI(null, '{ setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, scienceRate, prestigeMult, gameTick, getState: () => state }');
    A.setState({ ...A.DEFAULT(), people: p, priests: pr, prestige: pres, woodWorkers: 0, runSci: 0 });
    return A;
}

// --- F1: priests=0 → rate=0 (люди не дают науку, task 004) ---
{ const A = mk(100, 0, 0);
  const r = A.scienceRate();
  check('F1: scienceRate(p=100, pr=0)=0 (priests-only, got ' + r + ')', Math.abs(r - 0) < EPS); }

// --- F2: priests=5, M=1 → rate=5 (PRIEST_MULT=1) ---
{ const A = mk(100, 5, 0);
  const r = A.scienceRate();
  check('F2: scienceRate(pr=5, M=1)=5 (priests×PRIEST_MULT, got ' + r + ')', Math.abs(r - 5.0) < EPS); }

// --- F3: priests=0, prestige=8 → rate=0 (M не влияет без priests) ---
{ const A = mk(0, 0, 8);
  const r = A.scienceRate();
  check('F3: scienceRate(pr=0, pres=8)=0 (M не влияет без priests, got ' + r + ')', Math.abs(r - 0) < EPS); }

// --- F4: M на priests: pres=8 → M=3; pr=5 → rate=15 (5×1×3) ---
{ const A = mk(100, 5, 8);
  const M = A.prestigeMult();
  check('F4a: prestigeMult(8)=3.0 (1+8*0.25, got ' + M + ')', Math.abs(M - 3.0) < EPS);
  const r = A.scienceRate();
  check('F4: scienceRate(pr=5, M=3)=15 (5×1×3, got ' + r + ')', Math.abs(r - 15.0) < EPS); }

// --- F5: дробный priests: pr=5.5, M=1 → rate=5.5 ---
{ const A = mk(100, 5.5, 0);
  const r = A.scienceRate();
  check('F5: scienceRate(pr=5.5, M=1)=5.5 (дробный priests, got ' + r + ')', Math.abs(r - 5.5) < EPS); }

// --- F6: monotonicity: priests↑ → rate↑; pres↑ → rate↑ (priests>0) ---
{ const base = mk(100, 5, 2).scienceRate();
  const prUp = mk(100, 6, 2).scienceRate();
  const presUp = mk(100, 5, 3).scienceRate();
  check('F6a: monotonicity priests (6>5 → ' + prUp + '> ' + base + ')', prUp > base);
  check('F6b: monotonicity pres (3>2, priests>0 → ' + presUp + '> ' + base + ')', presUp > base); }

// --- F7: gameTick consistency: science += rate за тик (p=100, pr=3, lit=50 → sci=3 после 1 тика) ---
// v12.680 (task 179 fix): foodLabor() = laborTotal - ww - priests. При pr=3, eff=1.0
// foodLabor=97 < consumption=100 → deficit → жрецы умирают до tickScience → science=0.
// Фикс: literacyLevel=50 → eff=1.5 → foodLabor=97×1.5=145.5 > cap=120 → produced=120,
// consumption=100 → net=+20 → жрецы выживают, science копится.
{ const A = mk(100, 3, 0);
  A.setState({ ...A.getState(), literacyLevel: 50 });
  const before = A.scienceRate();
  A.gameTick();
  const s = A.getState();
  check('F7: tick → science = rate (1 тик, got ' + s.science + ', rate ' + before + ')', Math.abs(s.science - before) < EPS); }

console.log('---');
console.log(pass + ' PASS, ' + fail + ' FAIL');
process.exit(fail ? 1 : 0);
