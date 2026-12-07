// v12.287 (test-tickmovement-stall-boundary): tickMovement() edge-случаи E1-E12.
// Gap: tickmovement_boundary.js T1-T4 покрывает базовые комбинации (0/отрицательные/дробные/eps),
// но НЕ покрыты: Infinity/-Infinity/NaN (net/people/sci), все-три-одинаковые-знаки,
// монотонность net↑, idempotent ×2, чистая функция (d не мутирует), -0.0, subnormal.
// tickMovement (js/tickdelta.js:52): net > 0 || d.people > 0 || d.sci > 0 — единая точка stalled-детекции.
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ tickMovement }');

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

const INF = Infinity;
const NEG_INF = -Infinity;

// --- E1: net=Infinity → true (любой net>0 = движение) ---
{
    check('E1: net=Inf → true', API.tickMovement(INF, { people: 0, sci: 0 }) === true);
    check('E1: net=Inf, people=0, sci=-1 → true (net перевешивает)', API.tickMovement(INF, { people: 0, sci: -1 }) === true);
}

// --- E2: net=-Infinity → false (отрицательный, люди/наука решают) ---
{
    check('E2: net=-Inf, people=0, sci=0 → false', API.tickMovement(NEG_INF, { people: 0, sci: 0 }) === false);
    check('E2: net=-Inf, people=1 → true (OR: люди двигают)', API.tickMovement(NEG_INF, { people: 1, sci: 0 }) === true);
    check('E2: net=-Inf, sci=1 → true (OR: наука двигает)', API.tickMovement(NEG_INF, { people: 0, sci: 1 }) === true);
}

// --- E3: NaN → false (NaN > 0 = false во всех компонентах) ---
{
    check('E3: net=NaN, people=0, sci=0 → false', API.tickMovement(NaN, { people: 0, sci: 0 }) === false);
    check('E3: net=0, people=NaN, sci=0 → false', API.tickMovement(0, { people: NaN, sci: 0 }) === false);
    check('E3: net=0, people=0, sci=NaN → false', API.tickMovement(0, { people: 0, sci: NaN }) === false);
}

// --- E4: все три = 0 → false (wall/idle) ---
{
    check('E4: net=0, people=0, sci=0 → false', API.tickMovement(0, { people: 0, sci: 0 }) === false);
}

// --- E5: все три отрицательные → false (дефолляция, не движение) ---
{
    check('E5: net=-5, people=-2, sci=-1 → false', API.tickMovement(-5, { people: -2, sci: -1 }) === false);
    check('E5: net=-0.5, people=-0.5, sci=-0.5 → false', API.tickMovement(-0.5, { people: -0.5, sci: -0.5 }) === false);
}

// --- E6: все три положительные → true ---
{
    check('E6: net=1, people=1, sci=1 → true', API.tickMovement(1, { people: 1, sci: 1 }) === true);
    check('E6: net=0.1, people=0.1, sci=0.1 → true', API.tickMovement(0.1, { people: 0.1, sci: 0.1 }) === true);
}

// --- E7: people=Infinity → true ---
{
    check('E7: net=0, people=Inf, sci=0 → true', API.tickMovement(0, { people: INF, sci: 0 }) === true);
}

// --- E8: sci=-Infinity → false (отрицательный, net/people решают) ---
{
    check('E8: net=0, people=0, sci=-Inf → false', API.tickMovement(0, { people: 0, sci: NEG_INF }) === false);
    check('E8: net=1, sci=-Inf → true (net перевешивает)', API.tickMovement(1, { people: 0, sci: NEG_INF }) === true);
}

// --- E9: -0.0 === 0 → false (-0.0 > 0 = false) ---
{
    check('E9: net=-0 → false', API.tickMovement(-0, { people: 0, sci: 0 }) === false);
    check('E9: people=-0 → false', API.tickMovement(0, { people: -0, sci: 0 }) === false);
}

// --- E10: subnormal (5e-324) → true (> 0 = движение, нет eps-фильтра) ---
{
    check('E10: net=5e-324 (subnormal) → true', API.tickMovement(5e-324, { people: 0, sci: 0 }) === true);
    check('E10: people=5e-324 → true', API.tickMovement(0, { people: 5e-324, sci: 0 }) === true);
}

// --- E11: монотонность net↑ (не убывает: false→true при переходе через 0) ---
{
    check('E11: net=-1 → false', API.tickMovement(-1, { people: 0, sci: 0 }) === false);
    check('E11: net=0 → false', API.tickMovement(0, { people: 0, sci: 0 }) === false);
    check('E11: net=1 → true', API.tickMovement(1, { people: 0, sci: 0 }) === true);
    check('E11: net=100 → true', API.tickMovement(100, { people: 0, sci: 0 }) === true);
}

// --- E12: idempotent ×2 + d не мутирует ---
{
    const d1 = { people: 2, sci: 3 };
    const d1copy = { people: 2, sci: 3 };
    const r1 = API.tickMovement(5, d1);
    const r2 = API.tickMovement(5, d1);
    check('E12: idempotent ×2 → same result', r1 === r2);
    check('E12: d не мутирует (people)', d1.people === d1copy.people);
    check('E12: d не мутирует (sci)', d1.sci === d1copy.sci);
}

if (failures) { console.log(failures + ' FAIL'); process.exit(1); }
console.log('ALL PASS');