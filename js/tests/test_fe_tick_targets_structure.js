// test-fe-tick-targets-structure: FE_TICK_TARGETS (js/main.js:54, v12.405 refactor-flashexternals-table-extract)
// — прямые unit-тесты структуры таблицы S1-S8.
// Gap: структура не проверена — flashexternals_throw_boundary покрывает поведение (throw на missing),
// main_dom_cache E1 — «>=6 ключей». Сами поля/порядок/классы/уникальность — 0 прямых тестов.
const { makeAPI } = require('./test_env.js');
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '../..');
const API = makeAPI(['main.js'], '{ state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, FE_TICK_TARGETS, flashExternals, invalidateMainDomCache }');

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

const T = API.FE_TICK_TARGETS;

// S1: массив, длина = 6
check('S1: FE_TICK_TARGETS — массив', Array.isArray(T));
check('S1: FE_TICK_TARGETS — length=6', T.length === 6);

// S2: каждая запись = [id: string, cls: string] (ровно 2 поля)
let shapeOk = true;
for (const e of T) {
    if (!Array.isArray(e) || e.length !== 2 || typeof e[0] !== 'string' || typeof e[1] !== 'string') shapeOk = false;
}
check('S2: каждая запись = [string, string] (ровно 2 поля)', shapeOk);

// S3: конкретный порядок и состав (v12.405: tick/hex-home/people-d/donut/eq-fill/balance)
const expected = [
    ['tick', 'tick-pulse'],
    ['hex-home', 'tick-pulse'],
    ['people-d', 'tick-pulse'],
    ['donut', 'tick-pulse'],       // v12.132
    ['eq-fill', 'eq-pulse-tick'],  // v12.132
    ['balance', 'bl-flash'],
];
check('S3: порядок и состав 1:1 с expected', JSON.stringify(T) === JSON.stringify(expected));

// S4: классы — tick-pulse ×4, eq-pulse-tick ×1, bl-flash ×1
const clsCount = {};
for (const [, cls] of T) clsCount[cls] = (clsCount[cls] || 0) + 1;
check('S4: tick-pulse ×4', clsCount['tick-pulse'] === 4);
check('S4: eq-pulse-tick ×1', clsCount['eq-pulse-tick'] === 1);
check('S4: bl-flash ×1', clsCount['bl-flash'] === 1);
check('S4: всего 3 уникальных класса', Object.keys(clsCount).length === 3);

// S5: id уникальны
const ids = T.map(([id]) => id);
check('S5: id уникальны (6 из 6)', new Set(ids).size === 6);

// S6: id соответствуют реальным узлам index.html (статичная разметка — источник истины)
const idx = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const missing = ids.filter(id => !idx.includes('id="' + id + '"'));
check('S6: все 6 id есть в index.html (missing: ' + (missing.join(',') || 'нет') + ')', missing.length === 0);

// S7: таблица не мутируется flashExternals (deep-equal до/после)
{
    const before = JSON.stringify(T);
    API.invalidateMainDomCache();
    API.flashExternals();
    check('S7: flashExternals не мутирует FE_TICK_TARGETS', JSON.stringify(T) === before);
}

// S8: flashExternals проходит ровно по всем 6 записям — каждый id получил свой класс
{
    API.invalidateMainDomCache();
    API.flashExternals();
    let allPulsed = true;
    for (const [id, cls] of T) {
        const el = API.document.getElementById(id);
        if (!el || !el.classList._set.has(cls)) allPulsed = false;
    }
    check('S8: все 6 таргетов получили свой класс', allPulsed);
}

console.log(failures === 0 ? 'ALL PASS' : failures + ' FAILURES');
process.exit(failures === 0 ? 0 : 1);