// test-donut-gradient-boundary: donutGradient() (js/ui.js:109) — прямые boundary-тесты G1-G12.
// Формат: conic-gradient(#4aff8a 0% {food}%, #2a4a2a {food}% {food+wood}%, #1a1a2e {food+wood}% 100%).
// Gap: donut_math.js D5/F5/F6 (3 кейса) + tickdelta_render.js (структура) — не покрыты 0/100, wood=0,
// full-circle, overflow (>100 — фиксируется как ФАКТ), чистая функция (не мутирует state).
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, donutGradient, EPS: () => CONFIG.UI.EPSILON }');

let failures = 0;
function check(name, cond, detail = '') {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name + (detail ? ' [' + detail + ']' : ''));
    if (!cond) failures++;
}

// G1: базовый (регрессия D5) — food=50, wood=30 → сегменты 0-50-80-100
{
    const g = API.donutGradient(50, 30);
    check('G1: gradient(50,30) → 0-50-80-100',
        g === 'conic-gradient(#4aff8a 0% 50%, #2a4a2a 50% 80%, #1a1a2e 80% 100%)', g);
}

// G2: food=0 (пустой donut) — 3 сегмента: 0-0 / 0-wood / wood-100
{
    const g = API.donutGradient(0, 30);
    check('G2: gradient(0,30) → еда-сегмент 0-0',
        g.includes('#4aff8a 0% 0%'), g);
    check('G2: gradient(0,30) → дерево 0-30',
        g.includes('#2a4a2a 0% 30%'), g);
    check('G2: gradient(0,30) → фон 30-100',
        g.includes('#1a1a2e 30% 100%'), g);
}

// G3: wood=0 (нет палок) — дерево-сегмент вырожденный (food-food)
{
    const g = API.donutGradient(60, 0);
    check('G3: gradient(60,0) → дерево вырожден 60-60',
        g.includes('#2a4a2a 60% 60%'), g);
    check('G3: gradient(60,0) → фон 60-100',
        g.includes('#1a1a2e 60% 100%'), g);
}

// G4: food=100 (полный donut) — дерево/фон вырождены в 100
{
    const g = API.donutGradient(100, 0);
    check('G4: gradient(100,0) → еда 0-100',
        g.includes('#4aff8a 0% 100%'), g);
    check('G4: gradient(100,0) → дерево 100-100',
        g.includes('#2a4a2a 100% 100%'), g);
    check('G4: gradient(100,0) → фон 100-100',
        g.includes('#1a1a2e 100% 100%'), g);
}

// G5: food=0, wood=0 — все вырождены в 0/100
{
    const g = API.donutGradient(0, 0);
    check('G5: gradient(0,0) → 3 сегмента при 0/0',
        g === 'conic-gradient(#4aff8a 0% 0%, #2a4a2a 0% 0%, #1a1a2e 0% 100%)', g);
}

// G6: full-circle food+wood=100 — фон вырожден (100-100)
{
    const g = API.donutGradient(70, 30);
    check('G6: gradient(70,30) → полная окружность',
        g === 'conic-gradient(#4aff8a 0% 70%, #2a4a2a 70% 100%, #1a1a2e 100% 100%)', g);
}

// G7: overflow food+wood>100 — ФАКТ: функция НЕ клампит (строка строится как есть)
{
    const g = API.donutGradient(80, 40);
    check('G7: gradient(80,40) — ФАКТ без клампа (120% в строке)',
        g.includes('#2a4a2a 80% 120%'), g);
    check('G7: gradient(80,40) — фон 120-100 (обратная дуга)',
        g.includes('#1a1a2e 120% 100%'), g);
}

// G8: дробные значения (v12.92 fractional people) — регрессия F5
{
    const g = API.donutGradient(83.75, 16.25);
    check('G8: gradient(83.75,16.25) — дробные сегменты 0-83.75-100',
        g === 'conic-gradient(#4aff8a 0% 83.75%, #2a4a2a 83.75% 100%, #1a1a2e 100% 100%)', g);
}

// G9: wall-зона (почти полный) — регрессия F6
{
    const g = API.donutGradient(99.58, 0.42);
    check('G9: gradient(99.58,0.42) — wall-зона',
        g.includes('0% 99.58%') && g.includes('99.58% 100%'), g);
}

// G10: чистая функция — одинаковый результат при повторных вызовах
{
    const a = API.donutGradient(45.5, 22.25);
    const b = API.donutGradient(45.5, 22.25);
    check('G10: чистая функция (idempotent)', a === b);
}

// G11: не мутирует state (аргументы — чистые числа, state не читается)
{
    API.setState({ ...API.DEFAULT(), people: 100 });
    const before = JSON.stringify(API.state());
    API.donutGradient(50, 30);
    check('G11: не мутирует state', JSON.stringify(API.state()) === before);
}

// G12: строковая структура — ровно 3 сегмента (2 запятые внутри gradient)
{
    const g = API.donutGradient(33, 33);
    const inner = g.replace('conic-gradient(', '').replace(')', '');
    const segments = inner.split(', ');
    check('G12: ровно 3 сегмента', segments.length === 3, String(segments.length));
    check('G12: сегмент 1 = еда (#4aff8a)', segments[0].startsWith('#4aff8a'), segments[0]);
    check('G12: сегмент 2 = дерево (#2a4a2a)', segments[1].startsWith('#2a4a2a'), segments[1]);
    check('G12: сегмент 3 = фон (#1a1a2e)', segments[2].startsWith('#1a1a2e'), segments[2]);
}

console.log(failures === 0 ? 'PASS  donut_gradient_boundary: 0 failures' : 'FAIL  donut_gradient_boundary: ' + failures + ' failures');
process.exit(failures === 0 ? 0 : 1);