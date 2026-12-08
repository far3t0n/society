// test-renderdelta-lasttick-boundary (P3 generated): renderTickDelta() integration boundary
// Gap: tickdelta_render T1-T6 smoke + tickrowval R1-R6 + tdrows_ctx K1-K8, но 0 прямых
// integration-тестов lastTick mutation contract (snapshot в КОНЦЕ, food.netSurplus, live people/sci).
// R1-R12: snapshot contract после renderTickDelta() (v12.87 snapshot-контракт).

const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, computeFood, renderTickDelta, setLastTick: lt => { lastTick = lt; }, lastTick: () => lastTick, snapshot: (food) => snapshot(food), invalidateTickPanelCache }');

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

// R1: после renderTickDelta() lastTick обновлён (tick/produced/consumption/net/sci/people)
{
    API.setState({ ...API.DEFAULT(), people: 100, science: 5, tick: 3, woodWorkers: 20, priests: 10 });
    const food = API.computeFood();
    API.setLastTick({ science: 0, people: 0, tick: 0, net: 0, produced: 0, consumption: 0 });
    API.renderTickDelta(food, { people: 0, sci: 0 }, false);
    const lt = API.lastTick();
    check('R1: lastTick обновлён после renderTickDelta',
        lt.tick === 3 && lt.people === 100 && lt.science === 5 &&
        lt.produced === food.produced && lt.consumption === food.consumption && lt.net === food.netSurplus);
}

// R2: lastTick.net === food.netSurplus (НЕ food.net)
{
    API.setState({ ...API.DEFAULT(), people: 200, science: 0, tick: 7 });
    const food = API.computeFood(); // deficit: netSurplus=-80 (consumption=200×0.8=160? нет, cons=200, prod=120 → net=-80)
    API.setLastTick({ science: 0, people: 0, tick: 0, net: 999, produced: 999, consumption: 999 });
    API.renderTickDelta(food, { people: 0, sci: 0 }, false);
    check('R2: lastTick.net === food.netSurplus (не food.net)',
        API.lastTick().net === food.netSurplus && API.lastTick().net === -80);
}

// R3: lastTick.people === state.people (live snapshot, НЕ diff)
{
    API.setState({ ...API.DEFAULT(), people: 120, science: 10, tick: 2 });
    const food = API.computeFood();
    API.setLastTick({ ...API.lastTick(), people: 0 });
    API.renderTickDelta(food, { people: 20, sci: 0 }, false); // d.people=20, но snapshot=120
    check('R3: lastTick.people === state.people (live, не d.people)',
        API.lastTick().people === 120);
}

// R4: lastTick.sci === state.science (live snapshot, НЕ diff)
{
    API.setState({ ...API.DEFAULT(), people: 100, science: 15, tick: 4 });
    const food = API.computeFood();
    API.setLastTick({ ...API.lastTick(), science: 0 });
    API.renderTickDelta(food, { people: 0, sci: 15 }, false); // d.sci=15, но snapshot=15
    check('R4: lastTick.science === state.science (live, не d.sci)',
        API.lastTick().science === 15);
}

// R5: lastTick.tick === state.tick (live snapshot)
{
    API.setState({ ...API.DEFAULT(), people: 100, science: 5, tick: 42 });
    const food = API.computeFood();
    API.setLastTick({ ...API.lastTick(), tick: 0 });
    API.renderTickDelta(food, { people: 0, sci: 0 }, false);
    check('R5: lastTick.tick === state.tick (live)',
        API.lastTick().tick === 42);
}

// R6: Render-операции завершены ДО snapshot (DOM обновлён, потом lastTick mutation)
{
    API.setState({ ...API.DEFAULT(), people: 100, science: 5, tick: 8 });
    const food = API.computeFood();
    API.setLastTick({ ...API.lastTick(), people: 0, tick: 0 });
    // renderTickDelta → DOM обновлён (td-v-people='100'), потом lastTick mutation
    API.renderTickDelta(food, { people: 0, sci: 0 }, false);
    const peopleEl = API.document.getElementById('td-v-people');
    check('R6: DOM td-v-people обновлён ДО lastTick snapshot',
        peopleEl.textContent === '100' && API.lastTick().people === 100);
}

// R7: Idempotent ×2 (два вызова → два snapshot, DOM не ломается)
{
    API.setState({ ...API.DEFAULT(), people: 100, science: 5, tick: 3 });
    const food1 = API.computeFood();
    API.renderTickDelta(food1, { people: 0, sci: 0 }, false);
    const lt1 = API.lastTick();
    API.setState({ ...API.DEFAULT(), people: 110, science: 6, tick: 4 });
    const food2 = API.computeFood();
    API.renderTickDelta(food2, { people: 0, sci: 0 }, false);
    const lt2 = API.lastTick();
    check('R7: Idempotent ×2 (два snapshot, DOM не сломан)',
        lt1.tick === 3 && lt2.tick === 4 && API.document.getElementById('td-v-people').textContent === '110');
}

// R8: Stale-state contract: lastTick НЕ обновляется при throw (early-exit до mutation)
{
    API.invalidateTickPanelCache(); // v12.530 (task-089): сбросить кэш перед mock-тестом
    API.setState({ ...API.DEFAULT(), people: 100, science: 5, tick: 3 });
    const food = API.computeFood();
    API.setLastTick({ tick: 0, people: 0, science: 0, net: 0, produced: 0, consumption: 0 });
    const realGE = API.document.getElementById;
    API.document.getElementById = function(id) {
        if (id === 'tick-panel') return null;
        return realGE.call(this, id);
    };
    try { API.renderTickDelta(food, { people: 0, sci: 0 }, false); } catch (e) {}
    API.document.getElementById = realGE;
    API.invalidateTickPanelCache(); // v12.530: сбросить кэш после throw-теста
    check('R8: lastTick не обновлён при throw (early-exit до mutation)',
        API.lastTick().tick === 0 && API.lastTick().people === 0);
}

// R9: noTick=true → snapshot создаётся (state.people/sci/tick), но DOM-классы не меняются
{
    API.setState({ ...API.DEFAULT(), people: 100, science: 5, tick: 3 });
    const food = API.computeFood();
    API.setLastTick({ tick: 0, people: 0, science: 0, net: 0, produced: 0, consumption: 0 });
    API.renderTickDelta(food, { people: 0, sci: 0 }, true); // noTick=true
    check('R9: noTick=true → snapshot создаётся (live state)',
        API.lastTick().tick === 3 && API.lastTick().people === 100);
}

// R10: Пустой food-объект → netSurplus undefined → lastTick.net undefined (не throw)
{
    API.setState({ ...API.DEFAULT(), people: 100, science: 5, tick: 3 });
    const emptyFood = { produced: 0, consumption: 0 }; // нет netSurplus
    API.setLastTick({ tick: 0, people: 0, science: 0, net: 999, produced: 999, consumption: 999 });
    try {
        API.renderTickDelta(emptyFood, { people: 0, sci: 0 }, false);
        check('R10: food.netSurplus undefined → lastTick.net undefined (не throw)',
            API.lastTick().net === undefined);
    } catch (e) {
        check('R10: food.netSurplus undefined → lastTick.net undefined (не throw)', false);
    }
}

// R11: renderTickDeltaBars() вызван (flow-bars обновлены)
{
    API.setState({ ...API.DEFAULT(), people: 100, science: 5, tick: 3, woodWorkers: 20 });
    const food = API.computeFood();
    API.renderTickDelta(food, { people: 0, sci: 0 }, false);
    // bars: td-prod-fill, td-cons-fill, td-net-fill обновлены (width > 0)
    const prodBar = API.document.getElementById('td-prod-fill');
    const consBar = API.document.getElementById('td-cons-fill');
    check('R11: renderTickDeltaBars() вызван (flow-bars обновлены)',
        prodBar.style.width !== '' && consBar.style.width !== '');
}

// R12: renderTickDelta() не мутирует food/state (purity)
{
    API.setState({ ...API.DEFAULT(), people: 100, science: 5, tick: 3 });
    const food = API.computeFood();
    const stateBefore = { ...API.state() };
    const foodBefore = { ...food };
    API.renderTickDelta(food, { people: 0, sci: 0 }, false);
    const stateAfter = API.state();
    check('R12: renderTickDelta() не мутирует food/state (purity)',
        stateBefore.people === stateAfter.people &&
        stateBefore.science === stateAfter.science &&
        stateBefore.tick === stateAfter.tick &&
        foodBefore.produced === food.produced &&
        foodBefore.consumption === food.consumption);
}

if (failures) { console.log(failures + ' FAIL'); process.exit(1); }
console.log('ALL PASS');