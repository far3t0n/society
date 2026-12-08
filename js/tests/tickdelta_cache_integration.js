// Task 095: integration-тест TD_DELTA_ELS кэша в полной сцене renderTickDelta.
// Gap: boundary-тесты есть (tddelta_cell_cache_boundary.js), но нет integration-теста:
// "populate cache → modify state → verify recalculation + invalidation".
// I1-I6: полный цикл через renderTickDelta (не изолированные вызовы tdDeltaCell).
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ renderTickDelta, invalidateTickDeltaCellCache, TD_DELTA_ELS, tdDeltaEl, DEFAULT: () => DEFAULT_STATE, EPS: () => CONFIG.UI.EPSILON, state: () => state, setState: s => { state = s; } }');

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

function makeFood(produced, consumption) {
    return { produced: produced, consumption: consumption, netSurplus: produced - consumption, cap: 200, eff: 1.0 };
}

function makeD(people, sci) {
    return { people: people, sci: sci };
}

// I1: populate cache через renderTickDelta → кэш содержит td-d-* id
{
    API.invalidateTickDeltaCellCache();
    const food = makeFood(100, 60);
    const d = makeD(0, 0);
    API.setState({ tick: 1, people: 100, science: 0 });
    API.renderTickDelta(food, d, false);
    // renderTickDelta → tdDeltaRows → tdDeltaCell ×6 строк
    const cachedKeys = Object.keys(API.TD_DELTA_ELS);
    check('I1: populate cache через renderTickDelta → кэш непустой', cachedKeys.length > 0);
    check('I1: кэш содержит td-d-people', 'td-d-people' in API.TD_DELTA_ELS);
    check('I1: кэш содержит td-d-net', 'td-d-net' in API.TD_DELTA_ELS);
}

// I2: modify state (food changed) → verify recalculation (textContent обновился)
{
    API.invalidateTickDeltaCellCache();
    const food1 = makeFood(100, 60); // net = 40
    const d1 = makeD(0, 0);
    API.setState({ tick: 1, people: 100, science: 0 });
    API.renderTickDelta(food1, d1, false);
    
    // td-v-net shows the VALUE (fmtSigned(netSurplus)), td-d-net shows the DELTA
    const vNetEl = API.el('td-v-net');
    const dNetEl = API.el('td-d-net');
    check('I2: первый вызов → td-v-net = "+40" (value)', vNetEl.textContent === '+40');
    
    // Modify state: food2.netSurplus = 80-70 = 10, lastTick.net = 40 (from food1)
    // Δ = food2.netSurplus - lastTick.net = 10 - 40 = -30
    const food2 = makeFood(80, 70); // net = 10
    const d2 = makeD(-5, 2);
    API.setState({ tick: 2, people: 95, science: 10 });
    API.renderTickDelta(food2, d2, false);
    
    const vNet2 = vNetEl.textContent;
    const dNet2 = dNetEl.textContent;
    check('I2: modify state → td-v-net пересчитан (value)', vNet2 === '+10');
    check('I2: Δ net = 10 - 40 = -30 (delta)', dNet2 === '-30');
}

// I3: verify cache invalidated при invalidateTickDeltaCellCache()
{
    API.invalidateTickDeltaCellCache();
    const food = makeFood(100, 60);
    const d = makeD(0, 0);
    API.setState({ tick: 1, people: 100, science: 0 });
    API.renderTickDelta(food, d, false);
    
    // Cache populated
    check('I3: кэш populated после renderTickDelta', Object.keys(API.TD_DELTA_ELS).length > 0);
    
    // Invalidate
    API.invalidateTickDeltaCellCache();
    check('I3: invalidate → кэш пуст', Object.keys(API.TD_DELTA_ELS).length === 0);
}

// I4: после invalidate → следующий renderTickDelta пересоздаёт кэш
{
    API.invalidateTickDeltaCellCache();
    const food1 = makeFood(100, 60);
    const d1 = makeD(0, 0);
    API.setState({ tick: 1, people: 100, science: 0 });
    API.renderTickDelta(food1, d1, false);
    
    const cacheSize1 = Object.keys(API.TD_DELTA_ELS).length;
    check('I4: первый render → кэш populated', cacheSize1 > 0);
    
    API.invalidateTickDeltaCellCache();
    check('I4: invalidate → кэш пуст', Object.keys(API.TD_DELTA_ELS).length === 0);
    
    // Second render should repopulate
    const food2 = makeFood(80, 70);
    const d2 = makeD(-5, 2);
    API.setState({ tick: 2, people: 95, science: 10 });
    API.renderTickDelta(food2, d2, false);
    
    const cacheSize2 = Object.keys(API.TD_DELTA_ELS).length;
    check('I4: после invalidate → render пересоздаёт кэш', cacheSize2 > 0);
}

// I5: getElementById вызывается только при первом access (кэш работает)
{
    API.invalidateTickDeltaCellCache();
    let getElementByIdCalls = 0;
    const savedGet = API.document.getElementById;
    API.document.getElementById = (id) => {
        getElementByIdCalls++;
        return savedGet(id);
    };
    
    const food = makeFood(100, 60);
    const d = makeD(0, 0);
    API.setState({ tick: 1, people: 100, science: 0 });
    API.renderTickDelta(food, d, false);
    
    // Первый вызов → getElementById для каждого id
    const callsAfterFirst = getElementByIdCalls;
    check('I5: первый render → getElementById вызван', callsAfterFirst > 0);
    
    // Второй вызов (тот же state) → getElementById НЕ вызван (кэш)
    getElementByIdCalls = 0;
    API.renderTickDelta(food, d, false);
    check('I5: повторный render → getElementById ×0 (кэш)', getElementByIdCalls === 0);
    
    API.document.getElementById = savedGet;
}

// I6: 6 разных id → 6 getElementById вызовов (кэш не схлопывает разные id)
{
    API.invalidateTickDeltaCellCache();
    let getElementByIdCalls = 0;
    const savedGet = API.document.getElementById;
    API.document.getElementById = (id) => {
        getElementByIdCalls++;
        return savedGet(id);
    };
    
    const food = makeFood(100, 60);
    const d = makeD(0, 0);
    API.setState({ tick: 1, people: 100, science: 0 });
    API.renderTickDelta(food, d, false);
    
    // TD_ROWS имеет 6 строк: tick, produced, consumption, net, sci, people
    // Каждая строка → tdDeltaCell с уникальным id (td-d-*)
    check('I6: 6 строк → >=6 getElementById (разные id не схлопываются)', getElementByIdCalls >= 6);
    
    API.document.getElementById = savedGet;
}

console.log('');
if (failures) { console.log(failures + ' FAIL'); process.exit(1); }
else console.log('ALL PASS');
