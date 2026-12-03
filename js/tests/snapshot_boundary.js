// test-snapshot-boundary: snapshot/lastTick/freshLastTick/resetLastTick — v12.72 (bug-lasttick-reset).
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, lastTick: () => lastTick, snapshot, freshLastTick, resetLastTick, resetState, DEFAULT: () => DEFAULT_STATE }');

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

const FOOD = { netSurplus: 7, produced: 20, consumption: 13 };

// T1: snapshot(food) — ровно 6 полей, ключи 1:1
{
    const s = API.snapshot(FOOD);
    check('T1: 6 полей', Object.keys(s).length === 6);
    check('T1: ключи', JSON.stringify(Object.keys(s).sort()) === JSON.stringify(['consumption','net','people','produced','science','tick']));
}

// T2: snapshot — fresh state (мутация ДО snapshot видна)
{
    API.setState({ ...API.DEFAULT(), science: 42.5, people: 9, tick: 77 });
    const s = API.snapshot(FOOD);
    check('T2: science fresh', s.science === 42.5);
    check('T2: people fresh', s.people === 9);
    check('T2: tick fresh', s.tick === 77);
}

// T3: snapshot — food-поля из food-аргумента
{
    const s = API.snapshot(FOOD);
    check('T3: net = netSurplus', s.net === 7);
    check('T3: produced', s.produced === 20);
    check('T3: consumption', s.consumption === 13);
}

// T4: freshLastTick — init-формула (science/net/produced/consumption = 0, people/tick = state)
{
    API.setState({ ...API.DEFAULT(), people: 5, tick: 3 });
    const f = API.freshLastTick();
    check('T4: science=0', f.science === 0);
    check('T4: net=0', f.net === 0);
    check('T4: produced=0', f.produced === 0);
    check('T4: consumption=0', f.consumption === 0);
    check('T4: people=state.people', f.people === 5);
    check('T4: tick=state.tick', f.tick === 3);
}

// T5: lastTick init — наука/ресурсы = 0 (people/tick = state на момент load)
{
    const lt = API.lastTick();
    check('T5: init science=0', lt.science === 0);
    check('T5: init net=0', lt.net === 0);
    check('T5: init produced=0', lt.produced === 0);
    check('T5: init consumption=0', lt.consumption === 0);
}

// T6: resetState → lastTick сброшен (bug: было stale tick/people после сброса)
{
    API.setState({ ...API.DEFAULT(), science: 100, people: 50, tick: 999 });
    API.resetState(false);
    const lt = API.lastTick();
    check('T6: tick=state.tick (0)', lt.tick === 0);
    check('T6: people=state.people (default)', lt.people === API.state().people);
    check('T6: science=0 (не 100)', lt.science === 0);
}

// T7: resetState(preservePrestige) → lastTick ТОЖЕ сброшен (prestige путь)
{
    API.setState({ ...API.DEFAULT(), science: 10, people: 30, tick: 555, prestige: 2 });
    API.resetState(true);
    const lt = API.lastTick();
    check('T7: tick=0', lt.tick === 0);
    check('T7: people=state.people', lt.people === API.state().people);
}

process.exit(failures ? 1 : 0);
