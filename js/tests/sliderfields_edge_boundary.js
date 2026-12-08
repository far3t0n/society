// v12.289 (test-sliderfields-edge-boundary): sliderFields() edge-случаи E1-E12.
// Gap: sliderfields_boundary.js — 4 теста (wood/sci/symmetry/unknown).
// Не покрыто: edge-значения which (food/''/null/undefined/123/[]/{}/'WOOD'/idempotent/purity).
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ sliderFields, state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, setRoleSlider }');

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

// G1: which со special-символами (HTML/escape-последовательности) → else-ветка
// v12.409 (test-sliderfields-edge-boundary-extensions): gap E-серии — special-символы не покрыты
{
    const r1 = API.sliderFields('food<script>');
    const r2 = API.sliderFields('wood\n');
    check('G1: special chars → else (sci-структура)',
        r1.mine === 'priests' && r1.other === 'woodWorkers' &&
        r2.mine === 'priests' && r2.other === 'woodWorkers');
}

// G2: which с пробелами ('  wood  ') → else-ветка (ФАКТ: trim НЕ вызывается, strict === 'wood')
{
    const r = API.sliderFields('  wood  ');
    check('G2: whitespace-padded wood → else (trim не вызывается)',
        r.mine === 'priests' && r.other === 'woodWorkers');
}

// G3: which = Symbol() → else-ветка (typeof 'symbol', strict === 'wood' = false)
{
    const r = API.sliderFields(Symbol('wood'));
    check('G3: Symbol → else (strict === false для symbol)',
        r.mine === 'priests' && r.other === 'woodWorkers');
}

// G4: which = function → else-ветка (typeof 'function', strict === 'wood' = false)
{
    const r = API.sliderFields(function wood() {});
    check('G4: function → else (strict === false для function)',
        r.mine === 'priests' && r.other === 'woodWorkers');
}

// G5: структура返回值 — ровно 2 поля {mine, other} для wood и else-ветки
{
    const wood = API.sliderFields('wood');
    const sci = API.sliderFields('sci');
    check('G5: структура = ровно {mine, other}, 2 поля',
        Object.keys(wood).length === 2 && Object.keys(sci).length === 2 &&
        wood.mine === 'woodWorkers' && wood.other === 'priests' &&
        sci.mine === 'priests' && sci.other === 'woodWorkers');
}

// G6: which=undefined → структура корректна (else-ветка: поля непустые строки)
{
    const r = API.sliderFields(undefined);
    check('G6: undefined → структура корректна (2 непустых строковых поля)',
        typeof r.mine === 'string' && r.mine.length > 0 &&
        typeof r.other === 'string' && r.other.length > 0);
}

// G7: интеграция с setRoleSlider (реальный consumer sliderFields) — which='wood' → state.woodWorkers
// v12.507 (task 043): wood ≤ people/4 → при p=100, wood_max=25
{
    // setRoleSlider('wood', ...) вызывает sliderFields('wood') → mine=woodWorkers
    API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 0, priests: 0 });
    API.setRoleSlider('wood', 25, 100, false);
    const s = API.state();
    check('G7: integration setRoleSlider wood → state.woodWorkers=25',
        s.woodWorkers === 25 && s.priests === 0);
}

console.log(failures === 0 ? '\nsliderfields_edge_boundary: ALL PASS' : '\n' + failures + ' FAILURES');
process.exit(failures > 0 ? 1 : 0);