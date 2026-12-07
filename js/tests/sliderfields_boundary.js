// v12.195 (test-sliderfields-boundary): sliderFields(which) — direct unit-coverage.
// Gap: 0 прямых вызовов (только transitively через setSlider W1-W5 в sliders.js).
// 2 ветки (wood/sci) + symmetry + unknown-fallback — зафиксированы напрямую.
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ sliderFields }');

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

// F1: wood → { mine: 'woodWorkers', other: 'priests' }
{
    const r = API.sliderFields('wood');
    check('F1: wood → mine=woodWorkers', r.mine === 'woodWorkers');
    check('F1: wood → other=priests', r.other === 'priests');
}

// F2: sci → { mine: 'priests', other: 'woodWorkers' }
{
    const r = API.sliderFields('sci');
    check('F2: sci → mine=priests', r.mine === 'priests');
    check('F2: sci → other=woodWorkers', r.other === 'woodWorkers');
}

// F3: symmetry — other всегда инверсия mine (wood↔sci)
{
    const w = API.sliderFields('wood');
    const s = API.sliderFields('sci');
    check('F3: symmetry — w.mine === s.other', w.mine === s.other);
    check('F3: symmetry — w.other === s.mine', w.other === s.mine);
}

// F4: unknown which → else-ветка (sci-структура, ФАКТ: ternary without default)
{
    const r = API.sliderFields('food'); // 'food' не wood → else
    check('F4: unknown → else-ветка (sci-структура)', r.mine === 'priests' && r.other === 'woodWorkers');
}

console.log(failures === 0 ? '\nsliderfields_boundary: ALL PASS' : '\n' + failures + ' FAILURES');
process.exit(failures > 0 ? 1 : 0);