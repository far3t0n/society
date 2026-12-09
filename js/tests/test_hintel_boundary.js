// Task 119: unit-тесты hintEl (js/hint.js:6)
// Gap: hintEl упомянут в комментариях test-файлов, но нет direct-тестов.
// Функция кэширует DOM-узел #hint (паттерн coreEls/CORE_ELS, аналогично tdRowEl/tickPanelEl).
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ hintEl, invalidateHintEls, HINT_ELS }');
const document = API.document;

let failures = 0;
function check(name, cond, detail='') {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name + (detail ? ' [' + detail + ']' : ''));
    if (!cond) failures++;
}

// H1: Cached miss — первый вызов вызывает getElementById
{
    API.invalidateHintEls();
    let getElementByIdCalls = 0;
    const savedGEBI = API.document.getElementById;
    API.document.getElementById = (id) => {
        getElementByIdCalls++;
        return savedGEBI(id);
    };
    
    API.hintEl('hint');
    check('H1: первый вызов → getElementById вызван', getElementByIdCalls === 1);
    
    API.document.getElementById = savedGEBI;
}

// H2: Cached hit — второй вызов возвращает тот же объект (getElementById ×0)
{
    API.invalidateHintEls();
    let getElementByIdCalls = 0;
    const savedGEBI = API.document.getElementById;
    API.document.getElementById = (id) => {
        getElementByIdCalls++;
        return savedGEBI(id);
    };
    
    API.hintEl('hint');
    const el1 = API.hintEl('hint');
    const el2 = API.hintEl('hint');
    
    check('H2: повторный вызов → getElementById ×0 (кэш)', getElementByIdCalls === 1);
    check('H2: возвращает тот же объект', el1 === el2);
    
    API.document.getElementById = savedGEBI;
}

// H3: Null result → throw Error (getElementById вернул null)
{
    API.invalidateHintEls();
    const savedGEBI = API.document.getElementById;
    API.document.getElementById = (id) => null;
    
    let threw = false;
    let errorMsg = '';
    try {
        API.hintEl('nonexistent-hint');
    } catch (e) {
        threw = true;
        errorMsg = e.message;
    }
    
    check('H3: getElementById → null → throw Error', threw);
    check('H3: error message содержит "нет #nonexistent-hint"', errorMsg.includes('нет #nonexistent-hint'));
    
    API.document.getElementById = savedGEBI;
}

// H4: Cache invalidation — invalidateHintEls сбрасывает кэш
{
    API.invalidateHintEls();
    API.hintEl('hint');
    check('H4: кэш populated после первого вызова', Object.keys(API.HINT_ELS).length === 1);
    
    API.invalidateHintEls();
    check('H4: invalidate → кэш пуст', Object.keys(API.HINT_ELS).length === 0);
}

// H5: После invalidation → следующий вызов пересоздаёт кэш
{
    API.invalidateHintEls();
    const el1 = API.hintEl('hint');
    API.invalidateHintEls();
    const el2 = API.hintEl('hint');
    check('H5: после invalidate → getElementById вызван снова → тот же результат', el1 === el2);
}

// H6: Разные id → разные ключи кэша
{
    API.invalidateHintEls();
    // Создать дополнительные элементы для тестирования
    API.el('hint-extra-1');
    API.el('hint-extra-2');
    
    API.hintEl('hint');
    API.hintEl('hint-extra-1');
    API.hintEl('hint-extra-2');
    
    check('H6: 3 разных id → 3 ключа в кэше', Object.keys(API.HINT_ELS).length === 3);
}

console.log('---');
console.log(failures === 0 ? 'ALL PASS' : failures + ' FAIL');
process.exit(failures > 0 ? 1 : 0);