// v12.253 (test-loadstate-boundary): loadState() прямое unit-покрытие edge-случаев.
// L1-L10: empty / valid JSON / corrupted / partial / extra / NaN+Infinity / null / negative / idempotent / round-trip.
// Gap: sanitizestate_boundary (unit sanitizeState), savekey_usage (SAVE_KEY-контракт), state_save (merge/corrupt) — но
// loadState-пайплайн (JSON.parse → sanitize → DEFAULT) с граничными значениями не покрыт напрямую.

const { makeAPI } = require('./test_env.js');
function mk() {
    return makeAPI(null, '{ loadState, saveState, state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, SAVE_KEY: () => CONFIG.SAVE_KEY() }');
}

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

// L1: пустой localStorage → DEFAULT_STATE (1:1, не мутация DEFAULT)
{ const A = mk();
  A.localStorage._d = {};
  const s = A.loadState();
  check('L1a: empty localStorage → DEFAULT', JSON.stringify(s) === JSON.stringify(A.DEFAULT()));
  check('L1b: результат — новый объект (не ссылка на DEFAULT)', s !== A.DEFAULT());
  check('L1c: DEFAULT не мутирован loadState', A.DEFAULT().people === 100); }

// L2: валидный JSON в SAVE_KEY → sanitize-проход, значения сохранены
{ const A = mk();
  A.localStorage._d = {};
  A.localStorage.setItem(A.SAVE_KEY(), JSON.stringify({ people: 150, science: 88, tick: 42 }));
  const s = A.loadState();
  check('L2a: people=150 из save', s.people === 150);
  check('L2b: science=88 из save', s.science === 88);
  check('L2c: tick=42 из save', s.tick === 42);
  check('L2d: missing keys = DEFAULT', s.prestige === A.DEFAULT().prestige); }

// L3: corrupted JSON → catch-ветка → DEFAULT (console.warn не бросает)
{ const A = mk();
  A.localStorage._d = {};
  A.localStorage.setItem(A.SAVE_KEY(), '{не json');
  const s = A.loadState();
  check('L3a: corrupted → DEFAULT', JSON.stringify(s) === JSON.stringify(A.DEFAULT()));
  // L3b: не-obj JSON (массив/число) — parse ок, sanitize → whitelist-ключи
  A.localStorage.setItem(A.SAVE_KEY(), '[1,2,3]');
  const s2 = A.loadState();
  check('L3b: массив → sanitize whitelist (keys=DEFAULT)', JSON.stringify(Object.keys(s2)) === JSON.stringify(Object.keys(A.DEFAULT())));
  A.localStorage.setItem(A.SAVE_KEY(), '42');
  const s3 = A.loadState();
  check('L3c: число → sanitize whitelist', JSON.stringify(Object.keys(s3)) === JSON.stringify(Object.keys(A.DEFAULT()))); }

// L4: partial save — только часть ключей, остальные из DEFAULT
{ const A = mk();
  A.localStorage._d = {};
  A.localStorage.setItem(A.SAVE_KEY(), JSON.stringify({ people: 7, tick: 3 }));
  const s = A.loadState();
  check('L4a: partial override people=7', s.people === 7);
  check('L4b: partial override tick=3', s.tick === 3);
  check('L4c: rest = DEFAULT', s.science === A.DEFAULT().science && s.runSci === A.DEFAULT().runSci);
  check('L4d: ровно ключи DEFAULT', JSON.stringify(Object.keys(s)) === JSON.stringify(Object.keys(A.DEFAULT()))); }

// L5: extra keys в save → отброшены (whitelist DEFAULT_STATE)
{ const A = mk();
  A.localStorage._d = {};
  A.localStorage.setItem(A.SAVE_KEY(), JSON.stringify({ people: 10, evilKey: 1, __proto__: 2 }));
  const s = A.loadState();
  check('L5a: extra keys отброшены', !('evilKey' in s));
  check('L5b: whitelist-ключи сохранены', s.people === 10);
  check('L5c: proto pollution не прошёл', JSON.stringify(Object.keys(s)) === JSON.stringify(Object.keys(A.DEFAULT()))); }

// L6: NaN/Infinity через JSON → null → sanitize → 0
{ const A = mk();
  A.localStorage._d = {};
  // JSON.stringify(NaN) = null, JSON.stringify(Infinity) = null — через serialize
  A.localStorage.setItem(A.SAVE_KEY(), JSON.stringify({ people: NaN, science: Infinity, tick: -Infinity }));
  const s = A.loadState();
  check('L6a: NaN → null в JSON → sanitize 0', s.people === 0);
  check('L6b: Infinity → null в JSON → sanitize 0', s.science === 0);
  check('L6c: -Infinity → null в JSON → sanitize 0', s.tick === 0); }

// L7: null в save → sanitize → 0
{ const A = mk();
  A.localStorage._d = {};
  A.localStorage.setItem(A.SAVE_KEY(), '{"people":null,"tick":null,"science":5}');
  const s = A.loadState();
  check('L7a: people=null → 0', s.people === 0);
  check('L7b: tick=null → 0', s.tick === 0);
  check('L7c: science=5 сохранён', s.science === 5); }

// L8: отрицательные значения — finite, sanitize НЕ клампит (ФАКТ: guard только isFinite)
{ const A = mk();
  A.localStorage._d = {};
  A.localStorage.setItem(A.SAVE_KEY(), JSON.stringify({ people: -50, science: -2.5, tick: -1 }));
  const s = A.loadState();
  check('L8a: people=-50 сохранён (не клампится)', s.people === -50);
  check('L8b: science=-2.5 сохранён', s.science === -2.5);
  check('L8c: tick=-1 сохранён', s.tick === -1); }

// L9: идемпотент — loadState × 2 (localStorage не менялся) → идентично
{ const A = mk();
  A.localStorage._d = {};
  A.localStorage.setItem(A.SAVE_KEY(), JSON.stringify({ people: 99, tick: 8 }));
  const s1 = A.loadState();
  const s2 = A.loadState();
  check('L9a: loadState × 2 идентичны', JSON.stringify(s1) === JSON.stringify(s2));
  check('L9b: localStorage не мутирован loadState', A.localStorage.getItem(A.SAVE_KEY()) !== null); }

// L10: saveState → loadState round-trip — все значения 1:1 (finite)
{ const A = mk();
  A.localStorage._d = {};
  A.setState({ ...A.DEFAULT(), people: 123.456, science: 77, tick: 9, priests: 4, woodWorkers: 6, runSci: 500, prestige: 2 });
  A.saveState();
  const s = A.loadState();
  check('L10a: people 1:1', s.people === 123.456);
  check('L10b: science 1:1', s.science === 77);
  check('L10c: tick 1:1', s.tick === 9);
  check('L10d: priests 1:1', s.priests === 4);
  check('L10e: runSci 1:1', s.runSci === 500);
  check('L10f: prestige 1:1', s.prestige === 2);
  check('L10g: round-trip полный 1:1', JSON.stringify(s) === JSON.stringify(A.state())); }

console.log('---');
console.log('loadstate_boundary.js: ' + (failures === 0 ? 'ALL PASS' : failures + ' FAIL'));
process.exit(failures > 0 ? 1 : 0);
