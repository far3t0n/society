// sanitize_minuszero_boundary.js
// T1-T5: sanitizeState() и save/load round-trip с -0 (минус ноль)
// v12.362
const { makeAPI } = require('./test_env.js');

let pass = 0, fail = 0;

function check(name, cond) {
  if (cond) { console.log('PASS:', name); pass++; }
  else { console.log('FAIL:', name); fail++; }
}

function mk(init) {
  return makeAPI(null, init);
}

// T1: sanitizeState({ people: -0 }) → сохраняет -0
{
  const API = mk('{ sanitize: sanitizeState }');
  const s = API.sanitize({ people: -0 });
  check('T1a: sanitize(-0) → people = -0', Object.is(s.people, -0));
  check('T1b: -0 !== 0 при сравнении ==', -0 == 0); // false-positive guard
}

// T2: sanitizeState({ tick: -0, science: -0 }) → все сохраняют -0
{
  const API = mk('{ sanitize: sanitizeState }');
  const s = API.sanitize({ tick: -0, science: -0 });
  check('T2a: tick = -0', Object.is(s.tick, -0));
  check('T2b: science = -0', Object.is(s.science, -0));
}

// T3: saveState() с people=-0 → JSON содержит "0" (знак потерян)
{
  const API = mk('{ saveState, state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, SAVE_KEY: () => CONFIG.SAVE_KEY(), localStorage }');
  API.setState({ ...API.DEFAULT(), people: -0 });
  API.saveState();
  const raw = API.localStorage.getItem(API.SAVE_KEY());
  const parsed = JSON.parse(raw);
  check('T3a: JSON.stringify(-0) → "0"', !Object.is(parsed.people, -0));
  check('T3b: parsed.people === 0', parsed.people === 0);
}

// T4: loadState() round-trip: people=-0 → save → load → people=0 (не -0)
{
  const API = mk('{ saveState, loadState, state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, SAVE_KEY: () => CONFIG.SAVE_KEY(), localStorage }');
  API.setState({ ...API.DEFAULT(), people: -0 });
  API.saveState();
  const loaded = API.loadState();
  check('T4a: round-trip → people = 0 (не -0)', !Object.is(loaded.people, -0));
  check('T4b: loaded.people === 0', loaded.people === 0);
}

// T5: sanitizeState после round-trip → normalize -0 → 0
{
  const API = mk('{ sanitize: sanitizeState, DEFAULT: () => DEFAULT_STATE }');
  // simulate: save loses -0, load gets 0, sanitize(0) → 0
  const s = API.sanitize({ people: 0 });
  check('T5a: sanitize(0) → people = 0', !Object.is(s.people, -0));
  check('T5b: people === 0', s.people === 0);
}

console.log('---');
console.log('sanitize_minuszero_boundary.js:', pass, 'PASS,', fail, 'FAIL');
process.exit(fail ? 1 : 0);