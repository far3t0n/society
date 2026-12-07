// v12.201: test-tickdelta-deltacell-boundary — tdDeltaCell() unit-тесты
// Boundary cases: EPS threshold, posOnly flag, noTick flag, zero/NaN/Infinity values

const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, ui: updateUI, setLastTick: lt => { lastTick = lt; }, renderCoreTick, tdDeltaCell, EPS: () => CONFIG.UI.EPSILON }');
const els = API.__els;

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

// T1: tdDeltaCell |v|=eps → on=false, "—" (Math.abs(v) > eps — строго больше)
{
    API.setState({ ...API.DEFAULT() });
    const result = API.tdDeltaCell('tick', 0.001, 0.001, false, 'td-delta', false);
    check('T1: |v|=eps → on=false', result === false);
    check('T1: |v|=eps → textContent="—" (v12.92)', els['tick'].textContent === '—');
}

// T2: tdDeltaCell |v| slightly < eps → on=false, "—"
{
    API.setState({ ...API.DEFAULT() });
    const result = API.tdDeltaCell('tick', 0.000999, 0.001, false, 'td-delta', false);
    check('T2: |v|<eps → on=false', result === false);
    check('T2: |v|<eps → textContent="—"', els['tick'].textContent === '—');
}

// T3: tdDeltaCell |v| slightly > eps → on=true, fmtSigned(v)
{
    API.setState({ ...API.DEFAULT() });
    const result = API.tdDeltaCell('tick', 0.001001, 0.001, false, 'td-delta', false);
    check('T3: |v|>eps → on=true', result === true);
    check('T3: |v|>eps → fmtSigned(v)', els['tick'].textContent === '+0.00');
}

// T4: tdDeltaCell posOnly=false, v<0 → on=true (отрицательные разрешены)
{
    API.setState({ ...API.DEFAULT() });
    const result = API.tdDeltaCell('tick', -5.5, 0.001, false, 'td-delta', false);
    check('T4: posOnly=false, v<0 → on=true', result === true);
    check('T4: posOnly=false, v<0 → fmtSigned(-5.5)', els['tick'].textContent === '-5.50');
}

// T5: tdDeltaCell posOnly=true, v<0 → on=false (отрицательные запрещены)
{
    API.setState({ ...API.DEFAULT() });
    const result = API.tdDeltaCell('tick', -5.5, 0.001, true, 'td-delta', false);
    check('T5: posOnly=true, v<0 → on=false', result === false);
    check('T5: posOnly=true, v<0 → textContent="—" (v12.92)', els['tick'].textContent === '—');
}

// T6: tdDeltaCell posOnly=true, v>0 → on=true (положительные разрешены)
{
    API.setState({ ...API.DEFAULT() });
    const result = API.tdDeltaCell('tick', 5.5, 0.001, true, 'td-delta', false);
    check('T6: posOnly=true, v>0 → on=true', result === true);
    check('T6: posOnly=true, v>0 → fmtSigned(5.5)', els['tick'].textContent === '+5.50');
}

// T7: tdDeltaCell noTick=true → on=false, textContent=""
{
    API.setState({ ...API.DEFAULT() });
    const result = API.tdDeltaCell('tick', 5.5, 0.001, false, 'td-delta', true);
    check('T7: noTick=true → on=false', result === false);
    check('T7: noTick=true → textContent="" (не "—")', els['tick'].textContent === '');
}

// T8: tdDeltaCell noTick=true → className=baseCls (без бейджа, v12.150)
{
    API.setState({ ...API.DEFAULT() });
    API.tdDeltaCell('tick', 5.5, 0.001, false, 'td-delta', true);
    check('T8: noTick → className=baseCls (без zero/pos/neg)', els['tick'].className === 'td-delta');
}

// T9: tdDeltaCell noTick=false, v=0 → className=baseCls+zero (бейдж, v12.93)
{
    API.setState({ ...API.DEFAULT() });
    API.tdDeltaCell('tick', 0, 0.001, false, 'td-delta', false);
    check('T9: v=0 → className includes "zero" (v12.93)', els['tick'].className.includes('zero'));
}

// T10: tdDeltaCell v=0 → on=false, textContent="—"
{
    API.setState({ ...API.DEFAULT() });
    const result = API.tdDeltaCell('tick', 0, 0.001, false, 'td-delta', false);
    check('T10: v=0 → on=false', result === false);
    check('T10: v=0 → textContent="—"', els['tick'].textContent === '—');
}

// T11: tdDeltaCell v=NaN → on=false (Math.abs(NaN)>eps → false)
{
    API.setState({ ...API.DEFAULT() });
    const result = API.tdDeltaCell('tick', NaN, 0.001, false, 'td-delta', false);
    check('T11: v=NaN → on=false (Math.abs(NaN) → NaN, NaN>eps → false)', result === false);
}

// T12: tdDeltaCell v=Infinity → on=true (Math.abs(Inf)>eps → true)
{
    API.setState({ ...API.DEFAULT() });
    const result = API.tdDeltaCell('tick', Infinity, 0.001, false, 'td-delta', false);
    check('T12: v=Inf → on=true', result === true);
    check('T12: v=Inf → textContent=fmtSigned(Inf)', els['tick'].textContent.includes('Inf'));
}

// T13: tdDeltaCell v=+2.5 → className includes "pos" (deltaCls)
{
    API.setState({ ...API.DEFAULT() });
    API.tdDeltaCell('tick', 2.5, 0.001, false, 'td-delta', false);
    check('T13: v>0 → className includes "pos" (deltaCls)', els['tick'].className.includes('pos'));
}

// T14: tdDeltaCell v=-2.5 → className includes "neg" (deltaCls)
{
    API.setState({ ...API.DEFAULT() });
    API.tdDeltaCell('tick', -2.5, 0.001, false, 'td-delta', false);
    check('T14: v<0 → className includes "neg" (deltaCls)', els['tick'].className.includes('neg'));
}

console.log('---');
console.log('tickdelta_deltacell_boundary.js: ' + (failures === 0 ? 'ALL PASS' : failures + ' FAIL'));
process.exit(failures ? 1 : 0);