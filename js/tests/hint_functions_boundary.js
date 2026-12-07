// test-hint-functions-boundary: hintCapReached/hintReady/hintMaxedAll direct unit-coverage.
// v12.221: P3 — функции 0 direct-покрытия (только transitively через renderHint).
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, hintCapReached, hintReady, hintMaxedAll, fmtFloor, fmtTick, DEFAULT: () => DEFAULT_STATE, EPS: () => CONFIG.UI.EPSILON }');

const EPS = API.EPS();

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

// B1-B3: hintMaxedAll — текст, не зависит от state
{ check('B1: hintMaxedAll — содержит "✅"', API.hintMaxedAll().includes('✅')); }
{ check('B2: hintMaxedAll — содержит "Все апгрейды максимальны"', API.hintMaxedAll().includes('Все апгрейды максимальны')); }
{ check('B3: hintMaxedAll — идемпотент', API.hintMaxedAll() === API.hintMaxedAll()); }

// B4-B7: hintReady — формат "💡 {name} готова к покупке"
{ const next = { name: 'Грамотность' };
  check('B4: hintReady — содержит "💡"', API.hintReady(next).includes('💡')); }
{ const next = { name: 'Грамотность' };
  check('B5: hintReady — содержит name', API.hintReady(next).includes('Грамотность')); }
{ const next = { name: 'Урожайность' };
  check('B6: hintReady — содержит "готова к покупке"', API.hintReady(next).includes('готова к покупке')); }
{ const next1 = { name: 'Территория' }, next2 = { name: 'Территория' };
  check('B7: hintReady — идемпотент', API.hintReady(next1) === API.hintReady(next2)); }

// B8-B10: hintCapReached — формат "🧱 Деревня у упора: {people}/{cap} — расширь территорию ↑"
{ API.setState({ ...API.DEFAULT(), people: 125, territoryLevel: 2 });
  const cap = API.territoryCapSlots ? API.territoryCapSlots(2) : 220;
  const hint = API.hintCapReached(cap);
  check('B8: hintCapReached — содержит "🧱"', hint.includes('🧱')); }
{ API.setState({ ...API.DEFAULT(), people: 125, territoryLevel: 2 });
  const cap = 220;
  const hint = API.hintCapReached(cap);
  check('B9: hintCapReached — содержит people (fmtFloor)', hint.includes('125')); }
{ API.setState({ ...API.DEFAULT(), people: 125, territoryLevel: 2 });
  const cap = 220;
  const hint = API.hintCapReached(cap);
  check('B10: hintCapReached — содержит "расширь территорию ↑"', hint.includes('расширь территорию ↑')); }

console.log(`\n${failures === 0 ? 'ALL PASS' : failures + ' FAILURES'}`);
process.exit(failures > 0 ? 1 : 0);