// test-integration-game-cycle (v12.512, task 063): integration-тесты полного игрового цикла
// gameTick → render → save → load. Gap: раньше только unit/boundary, нет E2E.
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, CONFIG: () => CONFIG, gameTick, saveState, loadState, sanitizeState, computeFood, updateUI }');
const localStorage = API.localStorage;
let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}
const saved = () => JSON.parse(localStorage.getItem(API.CONFIG().SAVE_KEY()));

// IC1: 10 тиков подряд — инварианты people >= 0, food >= 0
{
    localStorage._d = {};
    API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 0, priests: 0 });
    for (let i = 0; i < 10; i++) API.gameTick();
    const st = API.state();
    check('IC1a: 10 тиков — people >= 0', st.people >= 0);
    const food = API.computeFood();
    check('IC1b: 10 тиков — food.produced >= 0', food.produced >= 0);
    check('IC1c: 10 тиков — food.consumption >= 0', food.consumption >= 0);
    check('IC1d: tick инкрементировался', st.tick === 10);
}

// IC2: save после 5 тиков → load → продолжить — состояние совпадает
{
    localStorage._d = {};
    API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 0, priests: 0 });
    for (let i = 0; i < 5; i++) API.gameTick();
    const before = saved();
    const loaded = API.loadState();
    // Сравнение: loaded должен равняться сохранённому (round-trip)
    check('IC2a: loadState после save — tick совпадает', loaded.tick === before.tick);
    check('IC2b: loadState после save — people совпадает', loaded.people === before.people);
    check('IC2c: loadState после save — science совпадает', Math.abs(loaded.science - before.science) < 1e-9);
    // Продолжаем тики после load — не должно упасть
    API.setState(loaded);
    API.gameTick();
    const after = API.state();
    check('IC2d: тик после load — tick увеличился', after.tick === before.tick + 1);
}

// IC3: повреждённый save → fallback на DEFAULT_STATE
{
    localStorage._d = {};
    localStorage.setItem(API.CONFIG().SAVE_KEY(), '{"invalid": true, "people": "not_a_number"}');
    const loaded = API.loadState();
    // sanitizeState: non-number → 0, missing keys → DEFAULT
    check('IC3a: corrupted save — people не NaN', typeof loaded.people === 'number' && !isNaN(loaded.people));
    check('IC3b: corrupted save — tick не undefined', loaded.tick !== undefined);
    // loadState должен вернуть либо sanitize результат либо DEFAULT
    const def = API.DEFAULT();
    check('IC3c: corrupted save — state имеет все ключи DEFAULT', Object.keys(def).every(k => k in loaded));
}

// IC4: полный цикл start → tick ×3 → save → load → tick ×2 → save (stability)
{
    localStorage._d = {};
    API.setState({ ...API.DEFAULT(), people: 80, woodWorkers: 20, priests: 10 });
    for (let i = 0; i < 3; i++) API.gameTick();
    const snap1 = saved();
    const loaded = API.loadState();
    API.setState(loaded);
    for (let i = 0; i < 2; i++) API.gameTick();
    const snap2 = saved();
    check('IC4a: полный цикл — tick === 5', snap2.tick === 5);
    check('IC4b: полный цикл — people >= 0', snap2.people >= 0);
    check('IC4c: полный цикл — science >= 0', snap2.science >= 0);
}

console.log('---');
console.log('test_integration_game_cycle.js: ' + (failures === 0 ? 'ALL PASS' : failures + ' FAIL'));
process.exit(failures ? 1 : 0);