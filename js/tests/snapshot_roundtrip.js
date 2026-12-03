// test-snapshot-roundtrip: snapshot/freshLastTick roundtrip (state.js:149-155).
// snapshot_boundary.js покрывает shape; здесь — поведение вокруг gameTick:
// roundtrip (tick → lastTick обновлён → noTick дельта = 0), init-boundary (tick=0),
// дробный people (не round).
const { makeAPI } = require('./test_env.js');
function mk() {
    return makeAPI(null, '{ state: () => state, setState: s => { state = s; }, computeFood, DEFAULT: () => DEFAULT_STATE, tick: gameTick, lastTick: () => lastTick, snapshot, freshLastTick }');
}

let failures = 0;
function check(name, cond, detail='') { console.log((cond ? 'PASS' : 'FAIL') + '  ' + name + (detail ? ' [ ' + detail + ' ]' : '')); if (!cond) failures++; }

// S1: fresh() → snapshot(computeFood()).tick = 0 (init, тиков не было)
{ const A = mk();
  check('S1: snapshot.tick = 0 (init)', A.snapshot(A.computeFood()).tick === 0); }

// S2: fresh() → tick → snapshot.tick = 1, lastTick обновлён
{ const A = mk();
  A.tick();
  const s = A.snapshot(A.computeFood());
  check('S2: state.tick = 1', A.state().tick === 1);
  check('S2: snapshot.tick = 1', s.tick === 1);
  check('S2: lastTick.tick = 1 (обновлён после тика)', A.lastTick().tick === 1); }

// S3: noTick после tick без ре-рендер-цикла: snapshot == lastTick → дельта = 0
// (renderTickDeltaPanel: state.tick === lastTick.tick → noTick, Δ = 0)
{ const A = mk();
  A.tick();
  const s = A.snapshot(A.computeFood());
  check('S3: snapshot == lastTick (tick)', s.tick === A.lastTick().tick);
  check('S3: d.tick = 0 (noTick)', s.tick - A.lastTick().tick === 0);
  check('S3: d.science = 0', s.science - A.lastTick().science === 0);
  check('S3: d.people = 0', s.people - A.lastTick().people === 0); }

// S4: state.people дробный → snapshot.people = 100.5 (не round)
{ const A = mk();
  A.setState({ ...A.DEFAULT(), people: 100.5, tick: 3 });
  check('S4: snapshot.people = 100.5 (дробный)', A.snapshot(A.computeFood()).people === 100.5); }

// S5: freshLastTick().people = state.people (init-инвариант)
{ const A = mk();
  A.setState({ ...A.DEFAULT(), people: 42, tick: 7 });
  const f = A.freshLastTick();
  check('S5: freshLastTick().people = state.people', f.people === 42);
  check('S5: freshLastTick().tick = state.tick', f.tick === 7); }

process.exit(failures ? 1 : 0);
