// v12.323: test-workrow-structure-boundary — WORKERS и WORKER_ROW прямые unit-тесты
// Gap: sliderRowHtml W1-W4 тестируют DOM-результат, но НЕ структуру таблиц напрямую

const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ WORKERS, WORKER_ROW }');

let pass = 0, fail = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (cond) pass++;
    else fail++;
}

// === W1: WORKERS массив — 3 элемента ===
check('W1: WORKERS массив (3 элемента)', 
    Array.isArray(API.WORKERS) && API.WORKERS.length === 3);

// === W2: WORKERS порядок — food < wood < sci ===
check('W2: WORKERS порядок (food < wood < sci)',
    API.WORKERS[0] === 'food' && 
    API.WORKERS[1] === 'wood' && 
    API.WORKERS[2] === 'sci');

// === W3: WORKER_ROW — 3 ключа (food/wood/sci) ===
check('W3: WORKER_ROW (3 ключа: food/wood/sci)',
    Object.keys(API.WORKER_ROW).length === 3 &&
    'food' in API.WORKER_ROW &&
    'wood' in API.WORKER_ROW &&
    'sci' in API.WORKER_ROW);

// === W4: WORKER_ROW — food label содержит "🌾 еда" ===
check('W4: WORKER_ROW food label (🌾 еда)',
    API.WORKER_ROW.food.label.includes('🌾') &&
    API.WORKER_ROW.food.label.includes('еда'));

// === W5: WORKER_ROW — wood label содержит "🌲 дерево" ===
check('W5: WORKER_ROW wood label (🌲 дерево)',
    API.WORKER_ROW.wood.label.includes('🌲') &&
    API.WORKER_ROW.wood.label.includes('дерево'));

// === W6: WORKER_ROW — sci label содержит "🔬 наука" ===
check('W6: WORKER_ROW sci label (🔬 наука)',
    API.WORKER_ROW.sci.label.includes('🔬') &&
    API.WORKER_ROW.sci.label.includes('наука'));

// === W7: WORKER_ROW — food.pin содержит <button ===
check('W7: WORKER_ROW food.pin (<button интерактивный)',
    API.WORKER_ROW.food.pin.includes('<button'));

// === W8: WORKER_ROW — wood.pin НЕ содержит <button ===
check('W8: WORKER_ROW wood.pin (<span статичный)',
    !API.WORKER_ROW.wood.pin.includes('<button') &&
    API.WORKER_ROW.wood.pin.includes('<span'));

// === W9: WORKER_ROW — sci.pin НЕ содержит <button ===
check('W9: WORKER_ROW sci.pin (<span статичный)',
    !API.WORKER_ROW.sci.pin.includes('<button') &&
    API.WORKER_ROW.sci.pin.includes('<span'));

// === W10: WORKER_ROW — все записи имеют {label, pin} поля ===
check('W10: WORKER_ROW все записи ({label, pin})',
    ['food', 'wood', 'sci'].every(w => {
        const entry = API.WORKER_ROW[w];
        return entry && 'label' in entry && 'pin' in entry;
    }));

// === W11: WORKERS/WORKER_ROW идемпотентны (2 вызова = тот же объект) ===
// WORKERS — массив, создаётся при парсинге, повторное чтение = тот же объект
const W11_workers = API.WORKERS === API.WORKERS;
// WORKER_ROW — объект, тоже создаётся один раз
const W11_row = API.WORKER_ROW === API.WORKER_ROW;
check('W11: WORKERS/WORKER_ROW идемпотентны', W11_workers && W11_row);

if (fail) process.exit(1);
console.log('ALL PASS');