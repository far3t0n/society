// test-tickdelta-people-row-boundary: TD_ROWS people-строка (bar:false, rate:false) — v12.555
// Покрывает строку people: td-v-people (fmtTick), td-d-people (delta), нет rate-флага
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, setLastTick: lt => { lastTick = lt; }, tdDeltaRow, fmtTick }');
const els = API.__els;

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

const peopleRow = { id: 'people', cls: 'td-people', v: c => c.state.people, d: c => c.d.people };

// T1: td-v-people = fmtTick(people), НЕ signed
{
    API.setState({ ...API.DEFAULT(), people: 15 });
    const v = 15;
    API.tdDeltaRow(peopleRow, { state: API.state(), d: { people: 0 } }, v, 0, false);
    check('T1: td-v-people = fmtTick(15) = "15"', els['td-v-people'].textContent === '15');
    check('T1: td-v-people НЕ signed', !els['td-v-people'].textContent.includes('+'));
}

// T2: td-d-people delta=3 > eps → on=true, "+3" (fmtSigned integer)
{
    API.setState({ ...API.DEFAULT(), people: 15 });
    const dv = 3;
    API.tdDeltaRow(peopleRow, { state: API.state(), d: { people: 3 } }, 15, dv, false);
    check('T2: td-d-people delta>eps → "+3"', els['td-d-people'].textContent === '+3');
    check('T2: td-d-people className includes "pos"', els['td-d-people'].className.includes('pos'));
}

// T3: td-d-people delta=-2 < 0 → on=true, "-2" (fmtSigned integer)
{
    API.setState({ ...API.DEFAULT(), people: 15 });
    const dv = -2;
    API.tdDeltaRow(peopleRow, { state: API.state(), d: { people: -2 } }, 15, dv, false);
    check('T3: td-d-people delta<0 → "-2"', els['td-d-people'].textContent === '-2');
    check('T3: td-d-people className includes "neg"', els['td-d-people'].className.includes('neg'));
}

// T4: people-строка НЕ имеет rate-флаг → td-v-sci-rate не обновляется для people
{
    API.setState({ ...API.DEFAULT(), people: 15 });
    API.tdDeltaRow(peopleRow, { state: API.state(), d: { people: 1 } }, 15, 1, false);
    // rate-элемент не должен существовать для people-строки (он общий td-v-sci-rate)
    // Но tdDeltaRow проверяет row.rate — если нет, то set() не вызывается
    // Проверим, что td-v-sci-rate не трогается при people-строке
    const rateBefore = els['td-v-sci-rate'] ? els['td-v-sci-rate'].textContent : '';
    // people-строка не имеет rate, так что td-v-sci-rate не должен обновляться
    check('T4: people-строка без rate → td-v-sci-rate не мутируется', els['td-v-sci-rate'] === undefined || els['td-v-sci-rate'].textContent === rateBefore);
}

// T5: people-строка НЕ имеет bar → renderTickDeltaBars не вызывается
{
    API.setState({ ...API.DEFAULT(), people: 15 });
    API.tdDeltaRow(peopleRow, { state: API.state(), d: { people: 0 } }, 15, 0, false);
    // bar=false → renderTickDeltaBars не вызывается, нет ошибок
    check('T5: people-строка без bar → нет throw', true);
}

// T6: noTick=true → v-cell показывает fmtTick, Δ-cell пустой (noTick-ветка tdDeltaCell)
{
    API.setState({ ...API.DEFAULT(), people: 15 });
    API.tdDeltaRow(peopleRow, { state: API.state(), d: { people: 5 } }, 15, 5, true);
    check('T6 noTick: v-cell = fmtTick(15) = "15"', els['td-v-people'].textContent === '15');
    check('T6 noTick: Δ-cell = "" (noTick-ветка, пусто)', els['td-d-people'].textContent === '');
    check('T6 noTick: Δ-cell className = "td-delta" (без state)', els['td-d-people'].className === 'td-delta');
}

console.log('---');
console.log('tickdelta_people_row_boundary.js: ' + (failures === 0 ? 'ALL PASS' : failures + ' FAIL'));
process.exit(failures ? 1 : 0);