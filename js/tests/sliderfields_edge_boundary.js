// v12.289 (test-sliderfields-edge-boundary): sliderFields() edge-случаи E1-E12.
// Gap: sliderfields_boundary.js — 4 теста (wood/sci/symmetry/unknown).
// Не покрыто: edge-значения which (food/''/null/undefined/123/[]/{}/'WOOD'/idempotent/purity).
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ sliderFields }');

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

// E1: which='food' → else-ветка (ФАКТ: ternary without default → sci-структура)
{
    const r = API.sliderFields('food');
    check('E1: food → else (sci-структура)', r.mine === 'priests' && r.other === 'woodWorkers');
}

// E2: which='' (пустая строка) → else-ветка
{
    const r = API.sliderFields('');
    check('E2: empty string → else (sci-структура)', r.mine === 'priests' && r.other === 'woodWorkers');
}

// E3: which=null → else-ветка
{
    const r = API.sliderFields(null);
    check('E3: null → else (sci-структура)', r.mine === 'priests' && r.other === 'woodWorkers');
}

// E4: which=undefined → else-ветка
{
    const r = API.sliderFields(undefined);
    check('E4: undefined → else (sci-структура)', r.mine === 'priests' && r.other === 'woodWorkers');
}

// E5: which=123 (number) → else-ветка
{
    const r = API.sliderFields(123);
    check('E5: number 123 → else (sci-структура)', r.mine === 'priests' && r.other === 'woodWorkers');
}

// E6: which=[] (empty array) → else-ветка
{
    const r = API.sliderFields([]);
    check('E6: empty array → else (sci-структура)', r.mine === 'priests' && r.other === 'woodWorkers');
}

// E7: which={} (empty object) → else-ветка
{
    const r = API.sliderFields({});
    check('E7: empty object → else (sci-структура)', r.mine === 'priests' && r.other === 'woodWorkers');
}

// E8: which='WOOD' (uppercase) → else-ветка (ФАКТ: strict === 'wood')
{
    const r = API.sliderFields('WOOD');
    check('E8: uppercase WOOD → else (strict ===, не wood)', r.mine === 'priests' && r.other === 'woodWorkers');
}

// E9: idempotent ×2 — 2 вызова с одним which → равные объекты
{
    const r1 = API.sliderFields('wood');
    const r2 = API.sliderFields('wood');
    check('E9: idempotent ×2 (wood)', r1.mine === r2.mine && r1.other === r2.other);
}

// E10: idempotent ×2 — else-ветка
{
    const r1 = API.sliderFields('unknown');
    const r2 = API.sliderFields('unknown');
    check('E10: idempotent ×2 (unknown → else)', r1.mine === r2.mine && r1.other === r2.other);
}

// E11: чистая функция — state не мутирует (нет state в scope, но проверяем что返回новый объект)
{
    const r1 = API.sliderFields('wood');
    const r2 = API.sliderFields('wood');
    check('E11: каждый вызов → новый объект (не ref-equal)', r1 !== r2);
}

// E12: wood/sci симметрия — else-ветка = sci-структура (FAКТ: нет default, ternary)
{
    const wood = API.sliderFields('wood');
    const sci = API.sliderFields('sci');
    const other = API.sliderFields('other');
    check('E12: else-ветка = sci-структура (mine=priests other=woodWorkers)', other.mine === sci.mine && other.other === sci.other);
}

console.log(failures === 0 ? '\nsliderfields_edge_boundary: ALL PASS' : '\n' + failures + ' FAILURES');
process.exit(failures > 0 ? 1 : 0);