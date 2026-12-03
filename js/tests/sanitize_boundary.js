// v12.47 (test-sanitize-state-boundary): sanitizeState — boundary T1-T7.
// T1/T2 (unknown keys, non-finite) покрыты U1/U5 в state_save.js; здесь — глубже:
// partial overrides, mixed, object/null/boolean, undefined vs missing, round-trip.
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ sanitize: sanitizeState, DEFAULT: () => DEFAULT_STATE, SAVE_KEY: () => CONFIG.SAVE_KEY() }');

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

// T1: unknown key — удалён, ключи result = ровно ключи DEFAULT_STATE
{ const d = API.DEFAULT();
  const r = API.sanitize({ ...d, extraJunk: 42, __proto__: null });
  check('T1: unknown key не в result', r.extraJunk === undefined && !('extraJunk' in r));
  check('T1: ключи result = ровно ключи DEFAULT (порядок+набор)',
        JSON.stringify(Object.keys(r)) === JSON.stringify(Object.keys(d))); }

// T2: non-finite → 0 (Infinity/-Infinity/NaN во всех slots)
{ const d = API.DEFAULT();
  for (const k of Object.keys(d)) {
      const r = API.sanitize({ [k]: Infinity });
      if (r[k] !== 0) { check('T2: ' + k + '=Infinity → 0', false); break; }
      const r2 = API.sanitize({ [k]: -Infinity });
      if (r2[k] !== 0) { check('T2: ' + k + '=-Infinity → 0', false); break; }
      const r3 = API.sanitize({ [k]: NaN });
      if (r3[k] !== 0) { check('T2: ' + k + '=NaN → 0', false); break; }
  }
  check('T2: все 13 ключей Infinity/-Infinity/NaN → 0', true); }

// T3: missing key → значение DEFAULT_STATE (не 0!)
{ const r = API.sanitize({});
  check('T3: пустой parsed → ровно DEFAULT_STATE', JSON.stringify(r) === JSON.stringify(API.DEFAULT()));
  const partial = API.sanitize({ people: 77 });
  check('T3: partial — люди override, остальное = DEFAULT',
        partial.people === 77 && partial.prestige === API.DEFAULT().prestige &&
        partial.woodWorkers === API.DEFAULT().woodWorkers && partial.tick === API.DEFAULT().tick); }

// T4: non-number types → 0 (string/boolean/null/object/array)
{ const r = API.sanitize({ people: '100', science: true, tick: null, priests: { n: 5 }, woodWorkers: [1] });
  check('T4: string/bool/null/object/array → 0',
        r.people === 0 && r.science === 0 && r.tick === 0 && r.priests === 0 && r.woodWorkers === 0); }

// T5: mixed — finite сохранены, мусор → 0, unknown отброшен
{ const r = API.sanitize({ people: 100, science: 2.5, tick: Infinity, junk: 9, runSci: -3 });
  check('T5: mixed — finite нетронуты (100/2.5/-3), Infinity → 0',
        r.people === 100 && r.science === 2.5 && r.runSci === -3 && r.tick === 0 && r.junk === undefined); }

// T6: undefined явный (ключ есть, value undefined) → DEFAULT (не 0)
// (parsed[k] !== undefined ? v : DEFAULT — undefined treated as missing)
{ const r = API.sanitize({ people: undefined, science: 8 });
  check('T6: undefined value → DEFAULT (people), finite (science) нетронуто',
        r.people === API.DEFAULT().people && r.science === 8); }

// T7: round-trip — sanitize(sanitize(x)) === sanitize(x) (идемпотентность)
{ const x = { people: 42, tick: Infinity, junk: 1, science: 1.5 };
  const once = API.sanitize(x);
  const twice = API.sanitize(once);
  check('T7: sanitize идемпотентен (double = single)', JSON.stringify(once) === JSON.stringify(twice)); }

if (failures) { console.log(failures + ' FAIL'); process.exit(1); }
console.log('ALL PASS');
