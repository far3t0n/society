// test-tickmovement-boundary: tickMovement(net, d) — 0 direct unit-покрытия.
// v12.319 (generated P3 task): tickMovement() — чистая логика stalled-детекции (td-stall class).
// Gap: tickdelta_render.js T1 — happy-path через renderTickDelta (transitively),
// renderdonut_boundary.js — donut (другая функция). Прямых unit-тестов нет.
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ tickMovement }');

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

// B1: net > 0 → true (добыча растёт)
{ check('B1: net>0 → true', API.tickMovement(5, {people: 0, sci: 0}) === true); }

// B2: net = 0, d.people > 0 → true (люди выросли, но net=0)
{ check('B2: net=0, d.people>0 → true', API.tickMovement(0, {people: 2, sci: 0}) === true); }

// B3: net = 0, d.sci > 0 → true (наука капнула)
{ check('B3: net=0, d.sci>0 → true', API.tickMovement(0, {people: 0, sci: 1}) === true); }

// B4: net < 0, d.people > 0 → true (неолит: люди растут даже при deficit)
{ check('B4: net<0, d.people>0 → true', API.tickMovement(-5, {people: 1, sci: 0}) === true); }

// B5: net < 0, d.sci > 0 → true (наука растёт при deficit)
{ check('B5: net<0, d.sci>0 → true', API.tickMovement(-10, {people: 0, sci: 2}) === true); }

// B6: net = 0, d.people = 0, d.sci = 0 → false (stalled)
{ check('B6: net=0, d.people=0, d.sci=0 → false (stalled)', API.tickMovement(0, {people: 0, sci: 0}) === false); }

// B7: net < 0, d.people = 0, d.sci = 0 → false (stalled при deficit)
{ check('B7: net<0, d.people=0, d.sci=0 → false', API.tickMovement(-100, {people: 0, sci: 0}) === false); }

// B8: net > 0, d.people = 0, d.sci = 0 → true (только net)
{ check('B8: net>0, d.people=0, d.sci=0 → true', API.tickMovement(1, {people: 0, sci: 0}) === true); }

// B9: дробный net 0.5 → true
{ check('B9: net=0.5 → true', API.tickMovement(0.5, {people: 0, sci: 0}) === true); }

// B10: дробный net -0.5, d.people=0, d.sci=0 → false (stalled при малом deficit)
{ check('B10: net=-0.5, d=0 → false', API.tickMovement(-0.5, {people: 0, sci: 0}) === false); }

// B11: большие значения net=1e6 → true
{ check('B11: net=1e6 → true', API.tickMovement(1e6, {people: 0, sci: 0}) === true); }

// B12: d.people отрицательный, net=0 → false (people умирают, но net=0, sci=0)
{ check('B12: net=0, d.people<0, d.sci=0 → false', API.tickMovement(0, {people: -5, sci: 0}) === false); }

// B13: idempotent (2 вызова с одинаковыми аргументами → один результат)
{ 
    const r1 = API.tickMovement(10, {people: 1, sci: 1});
    const r2 = API.tickMovement(10, {people: 1, sci: 1});
    check('B13: idempotent', r1 === r2 && r1 === true);
}

// B14: чистая функция (не мутирует аргументы)
{
    const net = 5, d = {people: 2, sci: 1};
    const dBefore = {...d};
    API.tickMovement(net, d);
    check('B14: чистая функция (d не мутирован)', d.people === dBefore.people && d.sci === dBefore.sci);
}

process.exit(failures ? 1 : 0);
