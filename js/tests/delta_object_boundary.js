// test-delta-object-boundary (v12.96): deltaObject(s, lt) — чистая функция Δ-объекта.
// Task 028: Δ-вычисления вынесены из updateUI() в deltaObject(state, lastTick).
// Контракт: { sci: s.science - lt.science, people: s.people - lt.people, tick: s.tick - lt.tick }.
// Чистая функция — нет побочных эффектов, нет DOM. Только арифметика.
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ deltaObject, DEFAULT: () => DEFAULT_STATE }');

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

const { deltaObject } = API;

// T1: identical state+lastTick → all zeros.
{
    const s = { ...API.DEFAULT() };
    const lt = { ...API.DEFAULT() };
    const d = deltaObject(s, lt);
    check('T1 identical: sci=0', d.sci === 0);
    check('T1 identical: people=0', d.people === 0);
    check('T1 identical: tick=0', d.tick === 0);
}

// T2: positive deltas.
{
    const s = { science: 100, people: 200, tick: 50 };
    const lt = { science: 30, people: 150, tick: 40 };
    const d = deltaObject(s, lt);
    check('T2 positive: sci=70', d.sci === 70);
    check('T2 positive: people=50', d.people === 50);
    check('T2 positive: tick=10', d.tick === 10);
}

// T3: negative deltas (state regressed vs lastTick).
{
    const s = { science: 10, people: 50, tick: 30 };
    const lt = { science: 100, people: 200, tick: 40 };
    const d = deltaObject(s, lt);
    check('T3 negative: sci=-90', d.sci === -90);
    check('T3 negative: people=-150', d.people === -150);
    check('T3 negative: tick=-10', d.tick === -10);
}

// T4: zero deltas (both zero).
{
    const s = { science: 0, people: 0, tick: 0 };
    const lt = { science: 0, people: 0, tick: 0 };
    const d = deltaObject(s, lt);
    check('T4 zero: sci=0', d.sci === 0);
    check('T4 zero: people=0', d.people === 0);
    check('T4 zero: tick=0', d.tick === 0);
}

// T5: no side effects — function does not mutate inputs.
{
    const s = { science: 50, people: 100, tick: 25 };
    const lt = { science: 10, people: 50, tick: 15 };
    const sCopy = { ...s }, ltCopy = { ...lt };
    deltaObject(s, lt);
    check('T5 no-mutate: state unchanged', s.science === sCopy.science && s.people === sCopy.people && s.tick === sCopy.tick);
    check('T5 no-mutate: lastTick unchanged', lt.science === ltCopy.science && lt.people === ltCopy.people && lt.tick === ltCopy.tick);
}

// T6: float values (fractional science/people from tick math).
{
    const s = { science: 12.5, people: 103.7, tick: 42 };
    const lt = { science: 10.0, people: 100.0, tick: 40 };
    const d = deltaObject(s, lt);
    check('T6 float: sci=2.5', Math.abs(d.sci - 2.5) < 1e-9);
    check('T6 float: people=3.7', Math.abs(d.people - 3.7) < 1e-9);
    check('T6 float: tick=2', d.tick === 2);
}

console.log('\n' + (failures === 0 ? 'ALL PASS' : 'FAILURES: ' + failures));
process.exit(failures);