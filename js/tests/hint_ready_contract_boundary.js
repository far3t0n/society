// test-hint-ready-contract-boundary (v12.391): hintReady() contract edge cases H1-H10
// Gap: hint_functions_boundary B4-B7 проверяет только базовый happy-path (next={name:string}),
// hint_render_live R1-R4 — live-случаи из nextTarget() (всегда валидный объект).
// H1-H10: edge-входы hintReady() — null, undefined, {} (name=undefined), {name:''},
//         {name:null}, {name:0}, {name:NaN}, extra fields, idempotent с same ref, чистота.
// Код не тронут (только новый тест-файл). Фабрика test_env.js.

const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ hintReady }');

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

// H1: null → TypeError "Cannot read properties of null (reading 'name')"
{
    let threw = false;
    try { API.hintReady(null); } catch (e) { threw = /Cannot read properties of null/.test(e.message); }
    check('H1: null → throw TypeError', threw);
}

// H2: undefined → TypeError "Cannot read properties of undefined (reading 'name')"
{
    let threw = false;
    try { API.hintReady(undefined); } catch (e) { threw = /Cannot read properties of undefined/.test(e.message); }
    check('H2: undefined → throw TypeError', threw);
}

// H3: {} (no name) → textContent "💡 undefined готова к покупке" ( coercion to string)
{
    const result = API.hintReady({});
    check('H3: {} → "💡 undefined готова к покупке"', result === '💡 undefined готова к покупке');
}

// H4: {name: ''} → "💡  готова к покупке" (empty name)
{
    const result = API.hintReady({ name: '' });
    check('H4: {name:""} → empty string in output', /💡 \s+готова/.test(result));
}

// H5: {name: null} → "💡 null готова к покупке" (null → string)
{
    const result = API.hintReady({ name: null });
    check('H5: {name:null} → "null" в тексте', result.includes('null'));
}

// H6: {name: 0} → "💡 0 готова к покупке" (number coercion)
{
    const result = API.hintReady({ name: 0 });
    check('H6: {name:0} → "0" в тексте', result.includes('0'));
}

// H7: {name: NaN} → "💡 NaN готова к покупке" (NaN → string)
{
    const result = API.hintReady({ name: NaN });
    check('H7: {name:NaN} → "NaN" в тексте', result.includes('NaN'));
}

// H8: extra fields ignored → {name:'Test', extra:123} → "💡 Test готова к покупке"
{
    const result = API.hintReady({ name: 'Test', extra: 123 });
    check('H8: extra fields ignored', result === '💡 Test готова к покупке');
}

// H9: idempotent with same object ref → 2×call с тем же объектом → одинаковый результат
{
    const obj = { name: 'Repeat' };
    const r1 = API.hintReady(obj);
    const r2 = API.hintReady(obj);
    check('H9: idempotent same ref', r1 === r2);
}

// H10: purity — не мутирует входной объект
{
    const obj = { name: 'Pure', extra: 'field' };
    const before = JSON.stringify(obj);
    API.hintReady(obj);
    const after = JSON.stringify(obj);
    check('H10: purity — obj не мутирован', before === after);
}

console.log(`\n${failures === 0 ? 'ALL PASS (hint-ready-contract-boundary)' : failures + ' FAILURES'}`);
process.exit(failures > 0 ? 1 : 0);
