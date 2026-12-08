// test-hint-subfunctions-boundary: hintMaxedAll/hintCapReached edge cases.
// v12.439: P3 — gap в hint_functions_boundary B1-B10: только happy-path, нет edge (0/fractional/large).
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, hintCapReached, hintReady, hintMaxedAll, fmtFloor, DEFAULT: () => DEFAULT_STATE }');

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

// H1-H4: hintMaxedAll — текст, чистота, idempotent
{ check('H1: hintMaxedAll — строка', typeof API.hintMaxedAll() === 'string'); }
{ check('H2: hintMaxedAll — содержит "✅"', API.hintMaxedAll().includes('✅')); }
{ check('H3: hintMaxedAll — идемпотент ×2', API.hintMaxedAll() === API.hintMaxedAll()); }
{ const s1 = JSON.stringify(API.state()); API.hintMaxedAll(); check('H4: hintMaxedAll — purity (state не мут)', JSON.stringify(API.state()) === s1); }

// H5-H8: hintCapReached — fmtFloor edge cases
{ API.setState({ ...API.DEFAULT(), people: 100.5 });
  const h = API.hintCapReached(120.7);
  check('H5: hintCapReached fractional — fmtFloor(100.5)=100, fmtFloor(120.7)=120', h.includes('100') && h.includes('120') && !h.includes('100.5') && !h.includes('120.7')); }
{ API.setState({ ...API.DEFAULT(), people: 0 });
  const h = API.hintCapReached(0);
  check('H6: hintCapReached people=0 cap=0 — "0/0"', h.includes('0/0')); }
{ API.setState({ ...API.DEFAULT(), people: 50.25 });
  const h = API.hintCapReached(75.75);
  check('H7: hintCapReached 50.25/75.75 — fmtFloor 50/75', h.includes('50') && h.includes('75') && !h.includes('50.25') && !h.includes('75.75')); }

// H9-H12: hintCapReached — большие числа, idempotent
{ API.setState({ ...API.DEFAULT(), people: 1e6 });
  const h = API.hintCapReached(1e6);
  check('H8: hintCapReached 1e6 — "1000000/1000000"', h.includes('1000000') && h.includes('1000000')); }
{ API.setState({ ...API.DEFAULT(), people: 999999 });
  const h1 = API.hintCapReached(999999);
  check('H9: hintCapReached идемпотент ×2', h1 === API.hintCapReached(999999)); }
{ API.setState({ ...API.DEFAULT(), people: 123 });
  const s1 = JSON.stringify(API.state());
  API.hintCapReached(456);
  check('H10: hintCapReached purity (state не мут)', JSON.stringify(API.state()) === s1); }

// H11-H15: Интеграция
{ check('H11: hintCapReached(120) — строка', typeof API.hintCapReached(120) === 'string'); }
{ check('H12: hintMaxedAll() — строка', typeof API.hintMaxedAll() === 'string'); }
{ const h1 = API.hintCapReached(100); const h2 = API.hintCapReached(200); check('H13: hintCapReached разные cap — разные строки', h1 !== h2); }
{ const h = API.hintCapReached(120); check('H14: hintCapReached — содержит "🧱"', h.includes('🧱')); }
{ const h = API.hintCapReached(120); check('H15: hintCapReached — содержит "расширь территорию ↑"', h.includes('расширь территорию ↑')); }

console.log(`\n${failures === 0 ? 'ALL PASS' : failures + ' FAILURES'}`);
process.exit(failures > 0 ? 1 : 0);
