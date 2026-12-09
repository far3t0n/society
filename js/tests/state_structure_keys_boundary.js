// v12.324 (test-state-structure-keys-boundary, P3 generated): структура DEFAULT_STATE /
// живого state — 0 прямых тестов было (Object.keys(state)/hasOwnProperty — 0 совпадений
// по js/tests/ до этой таски). Gap: sanitize-тесты проверяют whitelist result, но не
// Контракт структуры: количество/набор/порядок ключей, типы, значения по умолчанию,
// отсутствие proto-keys, мутабельность, save-контракт JSON.
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, CONFIG: () => CONFIG, saveState, loadState, SAVE_KEY: () => CONFIG.SAVE_KEY() }');

const EPS = 1e-9;
let failures = 0;
function check(name, cond, detail = '') {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name + (detail ? ' [' + detail + ']' : ''));
    if (!cond) failures++;
}

// Эталонный набор ключей (дословно из объявления DEFAULT_STATE, js/state.js v12.491+).
// v12.491 (task 001 step 2/6): +foodWorkers (прямое управление долей труда на еду).
// v12.548 (task 180): foodWorkers УБРАН — мёртвый ключ (step 3/6 был reverted, ни один runtime-путь не пишет).
const KEYS = ['people', 'territoryLevel', 'yieldLevel', 'science', 'literacyLevel',
    'priests', 'woodWorkers', 'tick', 'runSci', 'prestige'];

// K1: ровно 10 ключей, точный набор + порядок = объявление
{
    const ks = Object.keys(API.DEFAULT());
    check('K1a: количество ключей = 10', ks.length === 10, String(ks.length));
    check('K1b: набор ключей точный', JSON.stringify(ks) === JSON.stringify(KEYS), JSON.stringify(ks));
    check('K1c: порядок = объявление (people первый, prestige последний)',
        ks[0] === 'people' && ks[ks.length - 1] === 'prestige');
}

// K2: все значения — number (typeof × 10)
{
    const d = API.DEFAULT();
    const allNum = KEYS.every(k => typeof d[k] === 'number');
    check('K2: все 10 значений — number', allNum);
}

// K3: значения по умолчанию (CONFIG-driven, не хардкод)
{
    const d = API.DEFAULT();
    const C = API.CONFIG();
    check('K3a: people = CONFIG.START_PEOPLE (100)', d.people === C.START_PEOPLE && d.people === 100, String(d.people));
    check('K3b: territoryLevel=0, yieldLevel=0', d.territoryLevel === 0 && d.yieldLevel === 0);
    check('K3c: science=0, literacyLevel=0', d.science === 0 && d.literacyLevel === 0);
    check('K3d: priests=0, woodWorkers=0', d.priests === 0 && d.woodWorkers === 0);
    check('K3e: tick=0, runSci=0, prestige=0', d.tick === 0 && d.runSci === 0 && d.prestige === 0);
}

// K4: нет proto-keys — log НЕ в state, __proto__ не own-ключ
{
    const s = API.state();
    check('K4a: "log" in state === false', !('log' in s));
    check('K4b: __proto__ не own-ключ', !Object.prototype.hasOwnProperty.call(s, '__proto__'));
    check('K4c: Object.keys без proto-мусора', Object.keys(s).every(k => KEYS.includes(k)));
}

// K5: DEFAULT_STATE мутабель (не freeze — resetState/spread-паттерны работают)
{
    check('K5: DEFAULT_STATE не frozen', !Object.isFrozen(API.DEFAULT()));
    check('K5b: live state не frozen', !Object.isFrozen(API.state()));
}

// K6: save-контракт — JSON(state) имеет ровно ключи DEFAULT_STATE
{
    API.setState({ ...API.DEFAULT(), people: 120, tick: 5 });
    API.saveState();
    const saved = JSON.parse(API.localStorage.getItem(API.SAVE_KEY()));
    check('K6a: saved ключи = ключи DEFAULT', JSON.stringify(Object.keys(saved)) === JSON.stringify(KEYS), JSON.stringify(Object.keys(saved)));
    check('K6b: saved.people/tick — мутации сохранены', saved.people === 120 && saved.tick === 5);
}

// K7: setState({...DEFAULT}) → структура не деградирует (ключи идентичны)
{
    API.setState({ ...API.DEFAULT(), prestige: 3 });
    const ks = Object.keys(API.state());
    check('K7: после setState ключи = эталон', JSON.stringify(ks) === JSON.stringify(KEYS), JSON.stringify(ks));
}

// K8: loadState при пустом localStorage → ключи = DEFAULT (нет undefined-полей)
{
    API.localStorage.setItem(API.SAVE_KEY(), '');
    const s = API.loadState();
    check('K8a: loadState пустой → ключи = DEFAULT', JSON.stringify(Object.keys(s)) === JSON.stringify(KEYS), JSON.stringify(Object.keys(s)));
    check('K8b: loadState пустой → значения = DEFAULT', s.people === API.CONFIG().START_PEOPLE);
}

// K9: idempotent — 2 чтения ключей → одинаковый набор/порядок
{
    const a = Object.keys(API.DEFAULT());
    const b = Object.keys(API.DEFAULT());
    check('K9: idempotent ×2 (набор+порядок)', JSON.stringify(a) === JSON.stringify(b));
}

// K10: чистая проверка — чтение ключей не мутирует state
{
    API.setState({ ...API.DEFAULT(), people: 77 });
    const before = JSON.stringify(API.state());
    Object.keys(API.state());
    Object.keys(API.DEFAULT());
    check('K10: чтение ключей не мутирует state', JSON.stringify(API.state()) === before);
}

console.log('');
if (failures) { console.log(failures + ' FAIL'); process.exit(1); }
else console.log('ALL PASS');