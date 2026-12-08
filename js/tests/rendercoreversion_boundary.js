// rendercoreversion_boundary: renderCoreVersion() + setTitle() (js/core.js:107) boundary-тесты.
// Gap: 0 прямых unit-тестов. Покрывается только косвенно через renderCoreMeta (M1-M5),
// но не проверяет детали: setTitle, точный текст, #version, idempotent, purity.
// Функция: title = 'Society ' + CONFIG.VERSION, #version.textContent = тот же текст.
// v12.441: coreEl('version') — кэш (паттерн optimize-core-resources-dom-cache).
const { makeAPI } = require('./test_env.js');

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

// Загружаем core.js через API с доступом к state, CONFIG, DEFAULT_STATE
const API = makeAPI(null, '{ renderCoreVersion, setTitle, coreEl, invalidateCoreEls, CORE_ELS, CONFIG: () => CONFIG, state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE }');

// B1: renderCoreVersion → document.title содержит 'Society v12.xxx'
{
    API.setState({ ...API.DEFAULT() });
    API.renderCoreVersion();
    check('B1: title содержит Society + VERSION', API.document.title.includes('Society') && API.document.title.includes('v12.'));
}

// B2: renderCoreVersion → #version.textContent содержит 'Society v12.xxx'
{
    API.setState({ ...API.DEFAULT() });
    API.renderCoreVersion();
    const verEl = API.document.getElementById('version');
    check('B2: #version содержит Society + VERSION', verEl.textContent.includes('Society') && verEl.textContent.includes('v12.'));
}

// B3: setTitle → document.title обновлён
{
    API.setState({ ...API.DEFAULT() });
    API.setTitle('Test Title 123');
    check('B3: setTitle обновляет document.title', API.document.title === 'Test Title 123');
}

// B4: setTitle → не мутирует state
{
    const before = JSON.stringify(API.state());
    API.setTitle('Another Title');
    check('B4: setTitle не мутирует state', JSON.stringify(API.state()) === before);
}

// B5: coreEl('version') → кэшированный элемент (v12.441)
{
    API.invalidateCoreEls();
    const el1 = API.coreEl('version', 'test');
    const el2 = API.coreEl('version', 'test');
    check('B5: coreEl кэширует element', el1 === el2 && API.CORE_ELS.version === el1);
}

// B6: renderCoreVersion → idempotent ×2
{
    API.setState({ ...API.DEFAULT() });
    API.renderCoreVersion();
    const title1 = API.document.title;
    const ver1 = API.document.getElementById('version').textContent;
    API.renderCoreVersion();
    check('B6: renderCoreVersion идемпотентен', API.document.title === title1 && API.document.getElementById('version').textContent === ver1);
}

// B7: renderCoreVersion → текст = 'Society ' + CONFIG.VERSION
{
    API.setState({ ...API.DEFAULT() });
    API.renderCoreVersion();
    const expected = 'Society ' + API.CONFIG().VERSION;
    check('B7: текст = Society + VERSION', API.document.getElementById('version').textContent === expected);
}

// B8: renderCoreVersion → не трогает другие DOM-элементы
{
    API.setState({ ...API.DEFAULT() });
    const peopleBefore = API.document.getElementById('people').textContent;
    const tickBefore = API.document.getElementById('tick').textContent;
    API.renderCoreVersion();
    check('B8: другие DOM-элементы не тронуты', 
        API.document.getElementById('people').textContent === peopleBefore &&
        API.document.getElementById('tick').textContent === tickBefore);
}

// B9: renderCoreVersion → throw если #version отсутствует (spy getElementById)
{
    API.setState({ ...API.DEFAULT() });
    API.invalidateCoreEls(); // сбрасываем кэш
    
    const realGE = API.document.getElementById;
    API.document.getElementById = (id) => (id === 'version' ? null : realGE(id));
    
    let threw = false;
    try {
        API.renderCoreVersion();
    } catch (e) {
        threw = e.message.includes('renderCoreVersion: нет #version');
    }
    
    API.document.getElementById = realGE;
    API.invalidateCoreEls(); // сброс кэша после теста
    
    check('B9: renderCoreVersion throw если #version отсутствует', threw);
}

// B10: renderCoreVersion → не мутирует CONFIG.VERSION
{
    const versionBefore = API.CONFIG().VERSION;
    API.setState({ ...API.DEFAULT() });
    API.renderCoreVersion();
    check('B10: CONFIG.VERSION не мутирован', API.CONFIG().VERSION === versionBefore);
}

console.log('---');
console.log(`rendercoreversion_boundary: ${10 - failures} PASS, ${failures} FAIL`);
process.exit(failures > 0 ? 1 : 0);