// v12.344 (test-payscience-boundary P3): payScience() edge/boundary cases.
// Gap: actions.js покрывает happy-path (sci<cost → no-op, sci>=cost → deduct+apply+save).
// Здесь: boundary (равно/чуть меньше/чуть больше), edge cost-значения, apply-callback side-effects, idempotent.
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, payScience, DEFAULT: () => DEFAULT_STATE, EPS: () => CONFIG.UI.EPSILON }');
const localStorage = API.localStorage;

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}
function threw(fn) {
    try { fn(); return false; } catch(e) { return true; }
}

// --- B1-B5: boundary sci vs cost ---
// B1: sci === cost → deduct, apply, save
{ const before = JSON.stringify(localStorage._d);
  API.setState({ ...API.DEFAULT(), science: 100 });
  let applied = false;
  API.payScience(100, () => { applied = true; });
  const s = API.state();
  check('B1: sci=cost=100 → science=0', s.science === 0);
  check('B1: sci=cost=100 → apply вызван', applied);
  check('B1: sci=cost=100 → save вызван', JSON.stringify(localStorage._d) !== before); }

// B2: sci slightly less than cost (99.9 < 100) → no-op
{ const before = JSON.stringify(localStorage._d);
  API.setState({ ...API.DEFAULT(), science: 99.9 });
  let applied = false;
  API.payScience(100, () => { applied = true; });
  const s = API.state();
  check('B2: sci=99.9 < cost=100 → science=99.9', s.science === 99.9);
  check('B2: sci=99.9 → apply не вызван', !applied);
  check('B2: sci=99.9 → save не вызван', JSON.stringify(localStorage._d) === before); }

// B3: sci slightly more than cost (100.1 > 100) → deduct
{ const before = JSON.stringify(localStorage._d);
  API.setState({ ...API.DEFAULT(), science: 100.1 });
  let applied = false;
  API.payScience(100, () => { applied = true; });
  const s = API.state();
  check('B3: sci=100.1 > cost=100 → science=0.1', Math.abs(s.science - 0.1) < 0.0001);
  check('B3: sci=100.1 → apply вызван', applied);
  check('B3: sci=100.1 → save вызван', JSON.stringify(localStorage._d) !== before); }

// B4: sci=0, cost=0 → deduct (0-0=0), apply, save
{ const before = JSON.stringify(localStorage._d);
  API.setState({ ...API.DEFAULT(), science: 0 });
  let applied = false;
  API.payScience(0, () => { applied = true; });
  const s = API.state();
  check('B4: sci=0 cost=0 → science=0', s.science === 0);
  check('B4: sci=0 cost=0 → apply вызван (sci>=cost)', applied);
  check('B4: sci=0 cost=0 → save вызван', JSON.stringify(localStorage._d) !== before); }

// B5: sci=0, cost=1 → no-op (0 < 1)
{ const before = JSON.stringify(localStorage._d);
  API.setState({ ...API.DEFAULT(), science: 0 });
  let applied = false;
  API.payScience(1, () => { applied = true; });
  const s = API.state();
  check('B5: sci=0 < cost=1 → science=0', s.science === 0);
  check('B5: sci=0 < cost=1 → apply не вызван', !applied);
  check('B5: sci=0 < cost=1 → save не вызван', JSON.stringify(localStorage._d) === before); }

// --- B6-B10: edge cost values ---
// B6: cost=0, sci=5 → deduct 0, apply, save
{ API.setState({ ...API.DEFAULT(), science: 5 });
  let applied = false;
  API.payScience(0, () => { applied = true; });
  const s = API.state();
  check('B6: cost=0 sci=5 → science=5 (deduct 0)', s.science === 5);
  check('B6: cost=0 → apply вызван', applied); }

// B7: cost negative (−10), sci=5 → sci >= cost → deduct (5-(-10)=15)
{ API.setState({ ...API.DEFAULT(), science: 5 });
  let applied = false;
  API.payScience(-10, () => { applied = true; });
  const s = API.state();
  check('B7: cost=-10 sci=5 → science=15 (5-(-10))', s.science === 15);
  check('B7: cost=-10 → apply вызван', applied); }

// B8: cost fractional (10.5), sci=10 → no-op (10 < 10.5)
{ API.setState({ ...API.DEFAULT(), science: 10 });
  let applied = false;
  API.payScience(10.5, () => { applied = true; });
  const s = API.state();
  check('B8: cost=10.5 sci=10 → science=10 (no-op)', s.science === 10);
  check('B8: cost=10.5 sci=10 → apply не вызван', !applied); }

// B9: cost Infinity, sci=1e9 → no-op (1e9 < Infinity)
{ API.setState({ ...API.DEFAULT(), science: 1e9 });
  let applied = false;
  API.payScience(Infinity, () => { applied = true; });
  const s = API.state();
  check('B9: cost=Inf sci=1e9 → science=1e9 (no-op)', s.science === 1e9);
  check('B9: cost=Inf → apply не вызван', !applied); }

// B10: cost NaN, sci=5 → FACT: 5 < NaN = false → does NOT early-return → deducts → science = 5 - NaN = NaN
{ API.setState({ ...API.DEFAULT(), science: 5 });
  let applied = false;
  API.payScience(NaN, () => { applied = true; });
  const s = API.state();
  // Fact: NaN comparison → false → payScience proceeds (not early-return), deduct makes science NaN
  check('B10: cost=NaN sci=5 → science=NaN (no early-return on NaN)', isNaN(s.science));
  check('B10: cost=NaN → apply вызван (no early-return)', applied); }

// --- B11-B15: apply-callback side-effects ---
// B11: apply mutates state (science deduction + custom mutation)
{ API.setState({ ...API.DEFAULT(), science: 100, literacyLevel: 0 });
  API.payScience(50, () => { API.state().literacyLevel = 1; });
  const s = API.state();
  check('B11: apply mutates state → literacyLevel=1', s.literacyLevel === 1);
  check('B11: apply mutates state → science=50', s.science === 50); }

// B12: apply throws → science still deducted (apply runs after deduct)
{ API.setState({ ...API.DEFAULT(), science: 100 });
  let caught = false;
  try { API.payScience(50, () => { throw new Error('apply error'); }); } catch(e) { caught = true; }
  const s = API.state();
  check('B12: apply throws → caught', caught);
  // Fact: deduct happens before apply → science already deducted
  check('B12: apply throws → science=50 (deduct before apply)', s.science === 50); }

// B13: apply returns value (ignored by payScience)
{ API.setState({ ...API.DEFAULT(), science: 100 });
  const result = API.payScience(50, () => 'return value');
  check('B13: apply return ignored (payScience returns undefined)', result === undefined); }

// B14: apply is null → payScience throws (calling null)
{ API.setState({ ...API.DEFAULT(), science: 100 });
  check('B14: apply=null → throws', threw(() => API.payScience(50, null))); }

// B15: apply is undefined → payScience throws
{ API.setState({ ...API.DEFAULT(), science: 100 });
  check('B15: apply=undefined → throws', threw(() => API.payScience(50, undefined))); }

// --- B16-B18: saveState/updateUI side-effects ---
// B16: happy-path (sci >= cost) → save called, updateUI called (indirect: no throw)
{ API.setState({ ...API.DEFAULT(), science: 100 });
  // payScience calls saveState() + updateUI() — we just verify no throw
  let threw_ = false;
  try { API.payScience(50, () => {}); } catch(e) { threw_ = true; }
  check('B16: happy-path → no throw (save+updateUI called)', !threw_); }

// B17: no-op path (sci < cost) → save NOT called (indirect: localStorage unchanged)
{ const before = JSON.stringify(localStorage._d);
  API.setState({ ...API.DEFAULT(), science: 10 });
  API.payScience(100, () => {});
  check('B17: no-op → save не вызван', JSON.stringify(localStorage._d) === before); }

// B18: save round-trip — after payScience, state is persisted
{ API.setState({ ...API.DEFAULT(), science: 100 });
  API.payScience(50, () => {});
  // saveState writes to localStorage — verify science value is in saved state
  const saved = JSON.parse(localStorage._d['society_save_v12']);
  check('B18: save round-trip → saved science=50', saved.science === 50); }

// --- B19-B20: idempotent + purity ---
// B19: payScience × 2 with same cost → second call also deducts (if sci allows)
{ API.setState({ ...API.DEFAULT(), science: 100 });
  API.payScience(30, () => {});
  API.payScience(30, () => {});
  const s = API.state();
  check('B19: × 2 cost=30 → science=40', s.science === 40); }

// B20: state object not replaced (mutation in-place)
{ API.setState({ ...API.DEFAULT(), science: 100 });
  const stateBefore = API.state();
  API.payScience(50, () => {});
  const stateAfter = API.state();
  check('B20: state object identity preserved (mutation in-place)', stateBefore === stateAfter);
  check('B20: science mutated 100→50', stateAfter.science === 50); }

// Summary
console.log('\n' + (failures === 0 ? 'PASS' : 'FAIL') + ': ' + failures + ' failures');
process.exit(failures);
