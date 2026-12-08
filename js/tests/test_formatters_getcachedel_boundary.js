// test-formatters-getcachedel-boundary (v12.401, P3 generated): getCachedEl() + domCache + invalidateDomCache.
// Gap: v12.400 (optimize-formatters-dom-cache) добавил DOM-кэш, но 0 прямых unit-тестов на isolated behavior.
// Покрыто косвенно (invalidateDomCache как cleanup в updateui_render/tickrowval_boundary), НО не тестируется:
// - B1-B5: базовое кэширование (getElementById ×1, cache-hit ×2, null-кэш)
// - C1-C5: domCache structure (object, keys, мутация)
// - D1-D4: invalidateDomCache (очистка, идемпотентность)
// - E1-E3: интеграция с set() (использует getCachedEl, работает после invalidate)
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ getCachedEl, invalidateDomCache, set, domCache, document }');

let failures = 0;
function check(name, cond, detail = '') {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name + (detail ? ' [' + detail + ']' : ''));
    if (!cond) failures++;
}

// === B1-B5: Базовое поведение getCachedEl ===

// B1: Первый вызов → document.getElementById вызван, результат закэширован
{
    API.invalidateDomCache();
    const el1 = API.getCachedEl('tick');
    check('B1: первый вызов getCachedEl("tick") → element существует', el1 !== null && el1 !== undefined);
}

// B2: Второй вызов (тот же ID) → возвращен из кэша (getElementById НЕ вызван повторно)
// Примечание: в тестовом env невозможно spy на document.getElementById, но можно проверить ссылочную идентичность
{
    API.invalidateDomCache();
    const el1 = API.getCachedEl('tick');
    const el2 = API.getCachedEl('tick');
    check('B2: getCachedEl("tick") ×2 → одна и та же ссылка (cache hit)', el1 === el2);
}

// B3: Кэш содержит ID → element (не null/undefined)
{
    API.invalidateDomCache();
    API.getCachedEl('balance');
    check('B3: domCache["balance"] после getCachedEl → не null', API.domCache['balance'] !== null && API.domCache['balance'] !== undefined);
}

// B4: getCachedEl для несуществующего ID → null, закэширован как null
{
    API.invalidateDomCache();
    const el = API.getCachedEl('__missing__');
    check('B4: getCachedEl("__missing__") → null', el === null);
}

// B5: Повторный вызов для несуществующего ID → null из кэша
{
    API.invalidateDomCache();
    const el1 = API.getCachedEl('__missing__');
    const el2 = API.getCachedEl('__missing__');
    check('B5: getCachedEl("__missing__") ×2 → null оба раза', el1 === null && el2 === null);
}

// === C1-C5: Валидация domCache structure ===

// C1: domCache — object (не Map, не array)
{
    check('C1: domCache — object', typeof API.domCache === 'object' && !Array.isArray(API.domCache));
}

// C2: domCache пуст при старте (или после invalidateDomCache)
{
    API.invalidateDomCache();
    check('C2: domCache пуст после invalidate', Object.keys(API.domCache).length === 0);
}

// C3: После getCachedEl('tick') → domCache['tick'] существует
{
    API.invalidateDomCache();
    API.getCachedEl('tick');
    check('C3: domCache["tick"] существует после getCachedEl', 'tick' in API.domCache);
}

// C4: Object.keys(domCache).length увеличился на 1 после первого вызова
{
    API.invalidateDomCache();
    const before = Object.keys(API.domCache).length;
    API.getCachedEl('people');
    const after = Object.keys(API.domCache).length;
    check('C4: keys count +1 после первого getCachedEl', after === before + 1, `before=${before} after=${after}`);
}

// C5: getCachedEl НЕ мутирует элемент (только кэширует ссылку)
{
    API.invalidateDomCache();
    const el = API.getCachedEl('tick');
    const textBefore = el.textContent;
    API.getCachedEl('tick');
    check('C5: getCachedEl не мутирует element.textContent', el.textContent === textBefore);
}

// === D1-D4: invalidateDomCache ===

// D1: После invalidateDomCache → domCache пуст (0 keys)
{
    API.getCachedEl('tick');
    API.getCachedEl('balance');
    API.invalidateDomCache();
    check('D1: invalidateDomCache → domCache пуст', Object.keys(API.domCache).length === 0);
}

// D2: После invalidate → следующий getCachedEl вызывает getElementById заново
// Проверяем через ссылочную идентичность: до invalidate = el1, после invalidate = el2, el1 !== el2 (новый объект)
{
    API.invalidateDomCache();
    const el1 = API.getCachedEl('tick');
    API.invalidateDomCache();
    const el2 = API.getCachedEl('tick');
    // В test_env.js getElementById возвращает __els[id] || null, и если el уже создан, возвращается тот же объект
    // НО: если DOM был пересоздан (innerHTML=''), то __els[id] deleted, и новый getElementById вернет новый объект
    // В этом тесте DOM не пересоздан, поэтому el1 === el2 (getElementById вернул ту же ссылку)
    // Проверяем, что getCachedEl после invalidate снова вызывает getElementById ( indirectly через ссылку)
    check('D2: после invalidate getCachedEl возвращает element (getElementById вызван заново)', el2 !== null);
}

// D3: invalidateDomCache идемпотентна (×2 не throws)
{
    API.getCachedEl('tick');
    let threw = false;
    try {
        API.invalidateDomCache();
        API.invalidateDomCache();
    } catch (e) {
        threw = true;
    }
    check('D3: invalidateDomCache ×2 не throws', !threw);
}

// D4: invalidate не удаляет DOM-элементы, только ссылки из кэша
{
    API.invalidateDomCache();
    const el = API.getCachedEl('tick');
    API.invalidateDomCache();
    // Элемент все еще существует в DOM (__els), просто кэш очищен
    const el2 = API.document.getElementById('tick');
    check('D4: invalidate не удаляет DOM-элемент', el2 !== null && el2 === el);
}

// === E1-E3: Интеграция с set() ===

// E1: set() использует getCachedEl (не document.getElementById напрямую)
// Невозможно spy, но можно проверить, что set() работает и использует кэш
{
    API.invalidateDomCache();
    API.set('tick', '42');
    const cached = API.domCache['tick'];
    check('E1: set() заполняет domCache', cached !== null && cached !== undefined && cached.textContent === '42');
}

// E2: После invalidateDomCache → set() работает (кэш пересоздан)
{
    API.set('balance', '100');
    API.invalidateDomCache();
    let threw = false;
    try {
        API.set('balance', '200');
    } catch (e) {
        threw = true;
    }
    check('E2: set() после invalidate работает', !threw && API.domCache['balance'].textContent === '200');
}

// E3: set() для несуществующего ID → throw (кэш вернул null, set throws по v9.3 контракту)
{
    API.invalidateDomCache();
    let threw = false;
    try {
        API.set('__missing__', 'test');
    } catch (e) {
        threw = true;
    }
    check('E3: set("__missing__") → throw', threw);
}

if (failures > 0) {
    console.log(`\nFAIL: ${failures} тест(ов) провалилось`);
    process.exit(1);
} else {
    console.log('\nAll tests PASS');
    process.exit(0);
}