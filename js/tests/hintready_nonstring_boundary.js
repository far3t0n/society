// v12.467 (test-hintready-nonstring-boundary): hintReady() не-объектные аргументы N1-N15.
// Gap: hint_functions B4-B7 / hintready_structure S1-S12 / hint_ready_contract H1-H10 —
// только объекты со строковым name / null-контракт, но НЕ: число, boolean, {} (undefined.name),
// строка, extra fields, idempotent ×3, purity при разных типах, два объекта одинакового name.
// ФАКТ: hintReady(next) читает next.name — не-объекты (число/boolean/строка) → .name === undefined
// → '💡 undefined готова к покупке' (не throw, template literal коэрсит undefined).
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ hintReady }');

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

// N1-N5: не-объектные аргументы → .name === undefined → '💡 undefined ...' (fact, не throw)
{ check('N1: hintReady(0) → "💡 undefined готова к покупке" (fact: (0).name === undefined)',
    API.hintReady(0) === '💡 undefined готова к покупке'); }
{ check('N2: hintReady(42) → "💡 undefined готова к покупке"',
    API.hintReady(42) === '💡 undefined готова к покупке'); }
{ check('N3: hintReady(3.14) → "💡 undefined готова к покупке"',
    API.hintReady(3.14) === '💡 undefined готова к покупке'); }
{ check('N4: hintReady(true) → "💡 undefined готова к покупке"',
    API.hintReady(true) === '💡 undefined готова к покупке'); }
{ check('N5: hintReady(1e21) → "💡 undefined готова к покупке" (не throw)',
    API.hintReady(1e21) === '💡 undefined готова к покупке'); }

// N6-N10: строка / пустой объект
{ check('N6: hintReady("тест") → "💡 undefined готова к покупке" ("тест".name === undefined)',
    API.hintReady('тест') === '💡 undefined готова к покупке'); }
{ check('N7: hintReady("") → "💡 undefined готова к покупке"',
    API.hintReady('') === '💡 undefined готова к покупке'); }
{ check('N8: hintReady(null) → throw (null.name)',
    (() => { try { API.hintReady(null); return false; } catch(e) { return e.message.includes('Cannot read properties of null'); } })()); }
{ check('N9: hintReady(undefined) → throw (undefined.name)',
    (() => { try { API.hintReady(undefined); return false; } catch(e) { return true; } })()); }
{ check('N10: hintReady({}) → "💡 undefined готова к покупке" (fact: .name === undefined)',
    API.hintReady({}) === '💡 undefined готова к покупке'); }

// N11-N13: объект с name / extra fields / одинаковый name
{ check('N11: hintReady({name:"x", extra:1}) → "💡 x готова к покупке" (extra игнор)',
    API.hintReady({ name: 'x', extra: 1 }) === '💡 x готова к покупке'); }
{ check('N12: hintReady({name:0}) → "💡 0 готова к покупке" (числовой name коэрсит)',
    API.hintReady({ name: 0 }) === '💡 0 готова к покупке'); }
{ check('N13: два объекта одинакового name → одинаковый результат',
    API.hintReady({ name: 'тест' }) === API.hintReady({ name: 'тест' })); }

// N14-N15: idempotent ×3 + purity аргумента
{ const r1 = API.hintReady({ name: 'abc' });
  const r2 = API.hintReady({ name: 'abc' });
  const r3 = API.hintReady({ name: 'abc' });
  check('N14: idempotent ×3 → одна строка', r1 === r2 && r2 === r3); }
{ const obj = { name: 'purity', extra: { deep: 1 } };
  const before = JSON.stringify(obj);
  API.hintReady(obj);
  check('N15: purity — аргумент не мутирован', JSON.stringify(obj) === before); }

console.log('\n' + (failures === 0 ? 'ALL PASS' : failures + ' FAILURES'));
process.exit(failures ? 1 : 0);
