// test-tickdelta-sci-row-boundary: TD_ROWS sci-строка (bar:true, rate:true) — v12.555
// Покрывает строку sci: td-v-sci (fmtTick, НЕ signed), td-d-sci (delta), td-v-sci-rate (rate-флаг)
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, CONFIG: () => CONFIG, setLastTick: lt => { lastTick = lt; }, tdDeltaRow, scienceRate, fmtTick, fmtSigned, set }');
const els = API.__els;

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

const sciRow = { id: 'sci', cls: 'td-sci', barId: 'sci', v: c => c.state.science, d: c => c.d.sci, bar: true, rate: true };

function makeFood(produced, consumption) {
    return { produced: produced, consumption: consumption, netSurplus: produced - consumption };
}

// T1: td-v-sci = fmtTick(science), НЕ signed (sciRow.signed не определён → fmtTick)
{
    API.setState({ ...API.DEFAULT(), science: 42 });
    API.setLastTick({ science: 0 });
    const v = 42; // row.v(ctx) → 42
    const food = makeFood(100, 60);
    API.tdDeltaRow(sciRow, { state: API.state(), d: { sci: 0 }, food: food }, v, 0, false);
    check('T1: td-v-sci = fmtTick(42) = "42"', els['td-v-sci'].textContent === '42');
    check('T1: td-v-sci НЕ signed (без "+")', !els['td-v-sci'].textContent.includes('+'));
}

// T2: td-d-sci delta=2.5 > eps → on=true, "+2.50"
{
    API.setState({ ...API.DEFAULT(), science: 42 });
    const dv = 2.5;
    const food = makeFood(100, 60);
    API.tdDeltaRow(sciRow, { state: API.state(), d: { sci: 2.5 }, food: food }, 42, dv, false);
    check('T2: td-d-sci delta>eps → on=true', els['td-d-sci'].textContent === '+2.50');
    check('T2: td-d-sci className includes "pos"', els['td-d-sci'].className.includes('pos'));
}

// T3: td-d-sci delta=-1.5 < 0 → on=true, "-1.50" (posOnly=false)
{
    API.setState({ ...API.DEFAULT(), science: 42 });
    const dv = -1.5;
    const food = makeFood(100, 60);
    API.tdDeltaRow(sciRow, { state: API.state(), d: { sci: -1.5 }, food: food }, 42, dv, false);
    check('T3: td-d-sci delta<0 → "-1.50"', els['td-d-sci'].textContent === '-1.50');
    check('T3: td-d-sci className includes "neg"', els['td-d-sci'].className.includes('neg'));
}

// T4: td-v-sci-rate — rate=true, scienceRate()>0 → "/N"
{
    // scienceRate() = priests × PRIEST_MULT × prestigeMult() → priests>0 нужно
    API.setState({ ...API.DEFAULT(), science: 42, priests: 5 });
    const food = makeFood(100, 60);
    API.tdDeltaRow(sciRow, { state: API.state(), d: { sci: 0 }, food: food }, 42, 0, false);
    const rateText = els['td-v-sci-rate'].textContent;
    check('T4: rate=true, priests>0 → textContent="/N"', rateText.startsWith('/'));
}

// T5: td-v-sci-rate — rate=true, scienceRate()=0 → '' (noTick-guard)
{
    // noTick=true → rate не показывается
    API.setState({ ...API.DEFAULT(), science: 42 });
    const food = makeFood(100, 60);
    API.tdDeltaRow(sciRow, { state: API.state(), d: { sci: 0 }, food: food }, 42, 0, true);
    check('T5: noTick=true → td-v-sci-rate=""', els['td-v-sci-rate'].textContent === '');
}

console.log('---');
console.log('tickdelta_sci_row_boundary.js: ' + (failures === 0 ? 'ALL PASS' : failures + ' FAIL'));
process.exit(failures ? 1 : 0);