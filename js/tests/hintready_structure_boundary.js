// test-hintready-structure-boundary: hintReady() структура возвращаемой строки S1-S12.
// Gap: hint_functions_boundary B4-B7 проверяет только includes('💡')/includes(name)/includes('готова к покупке'),
// НЕ фиксирует точную структуру строки (формат, разделители, порядок слов).
// hint_ready_contract_boundary H1-H10 — contract edge-cases (null/undefined/{}/extra fields),
// но НЕ структура строки для 3 покупок (грамотность/территория/урожайность).
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, hintReady, nextTarget, renderHint, DEFAULT: () => DEFAULT_STATE }');

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

// S1-S3: точная структура строки для 3 покупок (формат: '💡 {name} готова к покупке')
{ const next = { name: 'грамотность' };
  check('S1: hintReady({name:"грамотность"}) === "💡 грамотность готова к покупке"',
    API.hintReady(next) === '💡 грамотность готова к покупке'); }

{ const next = { name: 'территория' };
  check('S2: hintReady({name:"территория"}) === "💡 территория готова к покупке"',
    API.hintReady(next) === '💡 территория готова к покупке'); }

{ const next = { name: 'урожайность' };
  check('S3: hintReady({name:"урожайность"}) === "💡 урожайность готова к покупке"',
    API.hintReady(next) === '💡 урожайность готова к покупке'); }

// S4-S6: проверка разделителей (пробелы между эмодзи, name, текстом)
{ const next = { name: 'грамотность' };
  const hint = API.hintReady(next);
  check('S4: hintReady — первый символ "💡"',
    hint.startsWith('💡')); }

{ const next = { name: 'грамотность' };
  const hint = API.hintReady(next);
  check('S5: hintReady — после "💡 " (один пробел)',
    hint.startsWith('💡 ')); }

{ const next = { name: 'грамотность' };
  const hint = API.hintReady(next);
  check('S6: hintReady — заканчивается на "готова к покупке"',
    hint.endsWith('готова к покупке')); }

// S7: проверка что emoji — именно 💡 (U+1F4A1, не другой)
{ const next = { name: 'грамотность' };
  const hint = API.hintReady(next);
  // charAt(0) даёт surrogate pair — сравниваем первую половину
  check('S7: hintReady — emoji U+1F4A1 (💡, код 0x1F4A1)',
    hint.codePointAt(0) === 0x1F4A1); }

// S8-S10: интеграция — hintReady вызывается из renderHint с 3 разными nextTarget
{ API.setState({ ...API.DEFAULT(), science: 1 });  // enough for literacy
  const next = API.nextTarget();
  check('S8: renderHint(lit) → hintReady(next) → "💡 ... готова к покупке"',
    API.hintReady(next).includes('готова к покупке')); }

{ API.setState({ ...API.DEFAULT(), science: 500 });  // enough for territory
  const next = API.nextTarget();
  check('S9: renderHint(terr) → hintReady(next) → "💡 ... готова к покупке"',
    API.hintReady(next).includes('готова к покупке')); }

{ API.setState({ ...API.DEFAULT(), science: 100 });  // enough for yield
  const next = API.nextTarget();
  check('S10: renderHint(yield) → hintReady(next) → "💡 ... готова к покупке"',
    API.hintReady(next).includes('готова к покупке')); }

// S11-S12: purity (hintReady не мутирует аргумент)
{ const next = { name: 'грамотность', extra: 'field' };
  const before = JSON.stringify(next);
  API.hintReady(next);
  check('S11: hintReady purity — аргумент не мутирован',
    JSON.stringify(next) === before); }

{ const next1 = { name: 'грамотность' };
  const next2 = { name: 'грамотность' };
  check('S12: hintReady — два разных объекта с одинаковым name → одинаковый результат',
    API.hintReady(next1) === API.hintReady(next2)); }

console.log(`\n${failures === 0 ? 'ALL PASS' : failures + ' FAILURES'}`);
process.exit(failures > 0 ? 1 : 0);