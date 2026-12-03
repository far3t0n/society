// science_rate_boundary: scienceRate() state.js — dedicated unit-coverage (было: только A2 sim_adequacy
// p=100/pr=0/M=1 — базовый случай). F1-F6: формула BASE+p×PER_CAP+priests×PRIEST_MULT×M,
// M НЕ на base (B10 fact), дробный p, priests=0, M-буст на priests, monotonicity, gameTick consistency.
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

// --- F1: формула base: BASE=0 → scienceRate(100, pr=0, pres=0) = 1.0 (p×PER_CAP, из config не хардкод) ---
{ const A = mk(100, 0, 0);
  const r = A.scienceRate();
  check('F1: scienceRate(100,0,0)=1.0 (BASE+p*PER_CAP, got ' + r + ')', Math.abs(r - 100 * 0.01) < EPS); }

// --- F2: priests: scienceRate(100, 5, 0) = 1.0 + 5×1×1 = 6.0 (PRIEST_MULT=1, M=1) ---
{ const A = mk(100, 5, 0);
  const r = A.scienceRate();
  check('F2: scienceRate(100,5,0)=6.0 (priests*PRIEST_MULT*M, got ' + r + ')', Math.abs(r - 6.0) < EPS); }

// --- F3: priests=0 → specialists=0 (приоритет base): scienceRate(0, 0, 0) = 0 (BASE=0) ---
{ const A = mk(0, 0, 0);
  const r = A.scienceRate();
  check('F3: scienceRate(0,0,0)=0 (p=0, pr=0, BASE=0, got ' + r + ')', Math.abs(r - 0) < EPS); }

// --- F4: M на priests, НЕ на base (B10 fact): pres=8 → M=1+8×0.25=3; scienceRate(100, 5, 8) = 1.0+5×3=16.0,
//     НЕ 3.0+5×3=18.0 (M не на base 1%×p) ---
{ const A = mk(100, 5, 8);
  const M = A.prestigeMult();
  check('F4a: prestigeMult(8)=3.0 (1+8*0.25, got ' + M + ')', Math.abs(M - 3.0) < EPS);
  const r = A.scienceRate();
  check('F4: scienceRate(100,5,8)=16.0 (M НЕ на base: 1.0+5*3, got ' + r + ')', Math.abs(r - 16.0) < EPS);
  check('F4b: НЕ 18.0 (M на base было бы: 3.0+5*3, got ' + r + ')', Math.abs(r - 18.0) > 1); }

// --- F5: дробный p (v12.92): scienceRate(100.5, 0, 0) = 1.005 (дробный, не floor/round) ---
{ const A = mk(100.5, 0, 0);
  const r = A.scienceRate();
  check('F5: scienceRate(100.5,0,0)=1.005 (дробный p, got ' + r + ')', Math.abs(r - 1.005) < EPS); }

// --- F6: monotonicity: p↑ → rate↑; priests↑ → rate↑; pres↑ → rate↑ (priests>0) ---
{ const base = mk(100, 5, 2).scienceRate();
  const pUp = mk(110, 5, 2).scienceRate();
  const prUp = mk(100, 6, 2).scienceRate();
  const presUp = mk(100, 5, 3).scienceRate();
  check('F6a: monotonicity p (110>100 → ' + pUp + '> ' + base + ')', pUp > base);
  check('F6b: monotonicity priests (6>5 → ' + prUp + '> ' + base + ')', prUp > base);
  check('F6c: monotonicity pres (3>2, priests>0 → ' + presUp + '> ' + base + ')', presUp > base); }

// --- F7: gameTick consistency: science += rate за тик (p=100, pr=0 → sci=1.0 после 1 тика) ---
{ const A = mk(100, 0, 0);
  const before = A.scienceRate();
  A.gameTick();
  const s = A.getState();
  check('F7: tick → science = rate (1 тик, got ' + s.science + ', rate ' + before + ')', Math.abs(s.science - before) < EPS); }

console.log('---');
console.log(pass + ' PASS, ' + fail + ' FAIL');
process.exit(fail ? 1 : 0);
