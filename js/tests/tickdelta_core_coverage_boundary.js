// Task 266: test-tickdelta-core-coverage
// Прямые тесты для tickdelta-core.js (tickMovement, tdRowCls edge cases)
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ tickMovement, tdRowCls }');

let failures = 0;
function check(name, cond, extra) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name + (cond ? '' : '  [got: ' + extra + ']'));
    if (!cond) failures++;
}

// M1: tickMovement — все три условия (net, people, sci)
{
    check('M1: все > 0 → true', API.tickMovement(1, { people: 1, sci: 1 }) === true);
    check('M1: net > 0 → true', API.tickMovement(1, { people: 0, sci: 0 }) === true);
    check('M1: people > 0 → true', API.tickMovement(0, { people: 1, sci: 0 }) === true);
    check('M1: sci > 0 → true', API.tickMovement(0, { people: 0, sci: 1 }) === true);
    check('M1: все <= 0 → false', API.tickMovement(0, { people: 0, sci: 0 }) === false);
    check('M1: все < 0 → false', API.tickMovement(-1, { people: -1, sci: -1 }) === false);
}

// M2: tickMovement — fractions и boundary
{
    check('M2: 0.5 → true', API.tickMovement(0.5, { people: 0, sci: 0 }) === true);
    check('M2: 0.001 → true', API.tickMovement(0, { people: 0.001, sci: 0 }) === true);
    check('M2: 0 → false', API.tickMovement(0, { people: 0, sci: 0 }) === false);
}

// M3: tickMovement — смешанные знаки
{
    check('M3: net=-1, people=1 → true', API.tickMovement(-1, { people: 1, sci: 0 }) === true);
    check('M3: net=1, people=-1 → true', API.tickMovement(1, { people: -1, sci: 0 }) === true);
    check('M3: net=-1, people=-1, sci=1 → true', API.tickMovement(-1, { people: -1, sci: 1 }) === true);
}

// M4: tickMovement — Inf и -Inf
{
    check('M4: net=Inf → true', API.tickMovement(Infinity, { people: 0, sci: 0 }) === true);
    check('M4: net=-Inf → false', API.tickMovement(-Infinity, { people: 0, sci: 0 }) === false);
}

// T1: tdRowCls — формат строки
{
    const result = API.tdRowCls('td-prod', 5);
    check('T1: начинается с td-row', result.startsWith('td-row'));
    check('T1: содержит класс', result.includes('td-prod'));
    check('T1: содержит pos', result.includes('pos'));
    check('T1: формат td-row {cls} {sign}', result === 'td-row td-prod pos');
}

// T2: tdRowCls — все sign классы
{
    check('T2: pos → "td-row cls pos"', API.tdRowCls('test', 1) === 'td-row test pos');
    check('T2: neg → "td-row cls neg"', API.tdRowCls('test', -1) === 'td-row test neg');
    check('T2: zero → "td-row cls zero"', API.tdRowCls('test', 0) === 'td-row test zero');
}

// T3: tdRowCls — edge cases
{
    check('T3: -0 → zero', API.tdRowCls('test', -0) === 'td-row test zero');
    check('T3: NaN → zero', API.tdRowCls('test', NaN) === 'td-row test zero');
    check('T3: Inf → pos', API.tdRowCls('test', Infinity) === 'td-row test pos');
    check('T3: -Inf → neg', API.tdRowCls('test', -Infinity) === 'td-row test neg');
}

// T4: tdRowCls — пустой cls
{
    check('T4: пустой cls → "td-row  pos"', API.tdRowCls('', 5) === 'td-row  pos');
}

// T5: tdRowCls — special chars в cls
{
    check('T5: cls с дефисом', API.tdRowCls('td-test', 5) === 'td-row td-test pos');
    check('T5: cls с цифрой', API.tdRowCls('test1', 5) === 'td-row test1 pos');
}

// I1: интеграция tickMovement + tdRowCls (симуляция UI logic)
{
    const net = 2, people = 0, sci = 0;
    const moved = API.tickMovement(net, { people, sci });
    const rowCls = API.tdRowCls('td-net', net);
    check('I1: movement → true', moved === true);
    check('I1: net row → pos', rowCls.includes('pos'));
}

console.log('---');
console.log('tickdelta_core_coverage_boundary.js: ' + (failures === 0 ? 'ALL PASS' : failures + ' FAIL'));
process.exit(failures ? 1 : 0);
