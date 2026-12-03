// v12.76 (test-sanitize-state-boundary-v2): sanitizeState — W1-W10 (whitelist, missing→DEFAULT,
// non-finite, тип-проверка, extra keys, два valid ключа).
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ sanitize: sanitizeState, DEFAULT: () => DEFAULT_STATE }');

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

// W1: partial — people=50, остальные = DEFAULT_STATE
{ const d = API.DEFAULT();
  const r = API.sanitize({ people: 50 });
  let ok = r.people === 50;
  for (const k of Object.keys(d)) if (k !== 'people' && r[k] !== d[k]) ok = false;
  check('W1: {people:50} — people=50, остальные = DEFAULT', ok); }

// W2: {} → точная копия DEFAULT_STATE
{ const r = API.sanitize({});
  check('W2: {} → точный DEFAULT_STATE', JSON.stringify(r) === JSON.stringify(API.DEFAULT())); }

// W3-W5: non-finite → 0
{ check('W3: people=NaN → 0', API.sanitize({ people: NaN }).people === 0);
  check('W4: people=Infinity → 0', API.sanitize({ people: Infinity }).people === 0);
  check('W5: people=-Infinity → 0', API.sanitize({ people: -Infinity }).people === 0); }

// W6-W8: non-number → 0
{ check('W6: people="100" (string) → 0', API.sanitize({ people: '100' }).people === 0);
  check('W7: people=true (boolean) → 0', API.sanitize({ people: true }).people === 0);
  check('W8: people=null → 0', API.sanitize({ people: null }).people === 0); }

// W9: extra key отброшен (whitelist)
{ const r = API.sanitize({ people: 50, unknownKey: 999 });
  check('W9: {people:50,unknownKey:999} → people=50, unknownKey нет',
        r.people === 50 && !('unknownKey' in r)); }

// W10: два valid ключа сохраняются
{ const r = API.sanitize({ prestige: 5, runSci: 100 });
  check('W10: {prestige:5,runSci:100} — оба сохраняются', r.prestige === 5 && r.runSci === 100); }

if (failures) { console.log(failures + ' FAIL'); process.exit(1); }
console.log('ALL PASS');
