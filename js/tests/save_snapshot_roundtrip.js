// test-save-snapshot-roundtrip (v12.108): save→tick→load→snapshot — end-to-end roundtrip.
// state_save.js покрывает save/load в изоляции; snapshot_roundtrip.js — snapshot без персистентности.
// Здесь — pipeline: state → saveState → loadState → ticks → snapshot — на границах:
//   R1: save → load → snapshot — state идентичен, snapshot.people = state.people
//   R2: load → 3 ticks → snapshot.tick = 3 (gameTick на загруженном state)
//   R3: дробный people (100.5) — JSON roundtrip 1:1, snapshot не round
//   R4: save→load idempotent: save(state) → load → save → load → идентично
//   R5: non-finite в state → JSON null → load → 0 (sanitize) → snapshot.people = 0
const { makeAPI } = require('./test_env.js');
function mk() {
    return makeAPI(null, '{ state: () => state, setState: s => { state = s; }, saveState, loadState, computeFood, snapshot, tick: gameTick, DEFAULT: () => DEFAULT_STATE, SAVE_KEY: () => CONFIG.SAVE_KEY() }');
}

let failures = 0;
function check(name, cond, detail='') { console.log((cond ? 'PASS' : 'FAIL') + '  ' + name + (detail ? ' [ ' + detail + ' ]' : '')); if (!cond) failures++; }

// R1: save → load → snapshot: state идентичен, snapshot.people = state.people
{ const A = mk();
  A.setState({ ...A.DEFAULT(), people: 100, science: 42, tick: 7 });
  A.saveState();
  const s = A.loadState();
  check('R1: load — state идентичен (people=100 sci=42 tick=7)', s.people === 100 && s.science === 42 && s.tick === 7);
  const snap = A.snapshot(A.computeFood());
  check('R1: snapshot.people = state.people (100)', snap.people === 100);
  check('R1: snapshot.tick = state.tick (7)', snap.tick === 7);
  check('R1: snapshot.science = state.science (42)', snap.science === 42); }

// R2: load → 3 ticks → snapshot.tick = 3 (gameTick работает на загруженном state)
{ const A = mk();
  A.setState({ ...A.DEFAULT(), people: 100, tick: 0 });
  A.saveState();
  A.loadState();
  A.tick(); A.tick(); A.tick();
  check('R2: 3 ticks → state.tick = 3', A.state().tick === 3);
  const snap = A.snapshot(A.computeFood());
  check('R2: snapshot.tick = 3', snap.tick === 3); }

// R3: дробный people — JSON roundtrip 1:1, snapshot не round
{ const A = mk();
  A.setState({ ...A.DEFAULT(), people: 100.5, tick: 1 });
  A.saveState();
  const s = A.loadState();
  check('R3: people=100.5 — JSON roundtrip 1:1', s.people === 100.5);
  const snap = A.snapshot(A.computeFood());
  check('R3: snapshot.people = 100.5 (дробный, не round)', snap.people === 100.5); }

// R4: save→load idempotent: save(state) → load → save → load → идентично
{ const A = mk();
  A.setState({ ...A.DEFAULT(), people: 88, science: 33, tick: 4, priests: 5, woodWorkers: 3 });
  A.saveState();
  const first = A.loadState();
  A.saveState();
  const second = A.loadState();
  check('R4: save→load→save→load идентично', JSON.stringify(first) === JSON.stringify(second));
  check('R4: fields сохранены (people=88 sci=33 tick=4 ww=3 pr=5)',
        second.people === 88 && second.science === 33 && second.tick === 4 && second.woodWorkers === 3 && second.priests === 5); }

// R5: non-finite в state → JSON null → load → 0 (sanitize) → snapshot.people = 0
{ const A = mk();
  A.setState({ ...A.DEFAULT(), people: Infinity, science: NaN, tick: 5 });
  A.saveState();
  const s = A.loadState();
  check('R5: Infinity/NaN → 0 (JSON null → sanitize)', s.people === 0 && s.science === 0);
  check('R5: tick=5 (finite) — нетронуто', s.tick === 5);
  A.setState(s); // loadState -> state (kak pri init)
  const snap = A.snapshot(A.computeFood());
  check('R5: snapshot.people = 0 (post-sanitize)', snap.people === 0); }

console.log('---');
console.log(failures === 0 ? 'ALL PASS (save_snapshot_roundtrip)' : failures + ' FAILED');
process.exit(failures ? 1 : 0);
