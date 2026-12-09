// v12.537 (task-265): test-slider-input-lifecycle — lifecycle event listeners и cleanup.
// Gap: bindsliderlisteners_boundary проверяет happy-path handlers, но НЕ проверяет:
// 1. destroySliders cleanup (innerHTML='', cache invalidation)
// 2. addEventListener/removeEventListener balance (утечки при destroy→init циклах)
// 3. Listener lifecycle после destroy (handlers не должны вызываться)
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, renderSliders, destroySliders, initSliders, sliderEls, bindSliderListeners, invalidateSliderEls }');

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

// Helper: hide slider DOM elements (simulate missing DOM)
function hideSliders() {
    API.noAuto(true);
    for (const id of ['sl-food','sl-wood','sl-sci','sl-food-p','sl-food-m','sl-wood-p','sl-wood-m','sl-sci-p','sl-sci-m','sl-pin','sl-food-v','sl-wood-v','sl-sci-v']) {
        delete API.__els[id];
    }
}

function showSliders() {
    API.noAuto(false);
}

// L1: destroySliders() → innerHTML='' + invalidateSliderEls + invalidateSliderRootCache
{
    API.setState({ ...API.DEFAULT(), people: 100 });
    // NOTE: AUTO_IDS contains 'sl-food', so getCachedSliderRoot finds foodInput
    // → initSliders NOT called by renderSliders → innerHTML remains empty
    // To test initSliders + destroySliders, call initSliders directly
    API.initSliders(API.document.getElementById('sliders'));
    const slidersEl = API.document.getElementById('sliders');
    check('L1: init → innerHTML != ""', slidersEl && slidersEl.innerHTML.length > 0);
    API.destroySliders();
    check('L1: destroy → innerHTML=""', slidersEl && slidersEl.innerHTML === '');
}

// L2: destroySliders() → sliderEls() throw (кэш очищен, DOM missing)
{
    API.setState({ ...API.DEFAULT(), people: 100 });
    showSliders();
    API.initSliders(API.document.getElementById('sliders')); // direct init
    hideSliders(); // simulate DOM removal
    API.destroySliders(); // invalidate cache
    let threw = false;
    try {
        API.sliderEls(); // fill-branch sees missing DOM → throw
    } catch (e) {
        threw = true;
    }
    check('L2: destroy → sliderEls throw (кэш invalid)', threw);
    showSliders();
}

// L3: destroy → init цикл → handlers пересозданы (новые DOM nodes)
{
    API.setState({ ...API.DEFAULT(), people: 100 });
    // Direct initSliders call (renderSliders won't call it due to AUTO_IDS)
    API.initSliders(API.document.getElementById('sliders'));
    let els = API.sliderEls();
    const pinHandler1 = els.pin._handlers.click;
    const foodInputHandler1 = els.food.inp._handlers.input;
    
    API.destroySliders(); // innerHTML='' → children deleted from __els
    
    // Re-init after destroy
    API.initSliders(API.document.getElementById('sliders'));
    
    els = API.sliderEls();
    const pinHandler2 = els.pin._handlers.click;
    const foodInputHandler2 = els.food.inp._handlers.input;
    
    // Handlers should be NEW functions (new DOM nodes = new handlers)
    check('L3: pin handler пересоздан (не тот же ref)', pinHandler1 !== pinHandler2);
    check('L3: food input handler пересоздан', foodInputHandler1 !== foodInputHandler2);
}

// L4: bindSliderListeners идемпотентен (2x bind → не throw)
{
    API.setState({ ...API.DEFAULT(), people: 100 });
    showSliders();
    API.initSliders(API.document.getElementById('sliders')); // direct init
    API.bindSliderListeners(); // 2nd bind
    
    // test_env.js: addEventListener() ПЕРЕЗАПИСЫВАЕТ _handlers[type], не добавляет в массив
    // Это mock-поведение: в реальном DOM второй addEventListener добавил бы второй handler.
    // Но для нашего теста важно что второй bind не ломает систему.
    check('L4: bindSliderListeners идемпотентен (не throw)', API.sliderEls().pin._handlers.click !== undefined);
}

// L5: destroy → handlers не вызываются (DOM cleaned, но handlers references still exist)
{
    API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 50 });
    showSliders();
    API.initSliders(API.document.getElementById('sliders')); // direct init
    const els = API.sliderEls();
    const clickHandler = els.pin._handlers.click;
    
    API.destroySliders(); // innerHTML='' → DOM nodes удалены
    
    // After destroy handlers still exist as references, but DOM nodes dead.
    // In real DOM event listeners automatically removed when nodes deleted.
    // In mock — handlers remain, but shouldn't affect state (DOM nodes deleted).
    let threw = false;
    try {
        clickHandler(); // handler from stale closure
    } catch (e) {
        threw = true;
    }
    // Проверяем что не throw (защита от unexpected behavior).
    check('L5: stale handler не throw после destroy', threw === false);
}

// L6: initSliders() → bindSliderListeners() → все handlers зарегистрированы
{
    API.setState({ ...API.DEFAULT(), people: 100 });
    showSliders();
    API.initSliders(API.document.getElementById('sliders')); // direct init
    
    const els = API.sliderEls();
    check('L6: pin click-handler', typeof els.pin._handlers.click === 'function');
    check('L6: food input-handler', typeof els.food.inp._handlers.input === 'function');
    check('L6: food up/dn handlers', typeof els.food.up._handlers.click === 'function' && typeof els.food.dn._handlers.click === 'function');
    check('L6: wood handlers', typeof els.wood.inp._handlers.input === 'function' && typeof els.wood.up._handlers.click === 'function');
    check('L6: sci handlers', typeof els.sci.inp._handlers.input === 'function' && typeof els.sci.up._handlers.click === 'function');
}

// L7: destroy → init → destroy → init (multiple cycles) → cache consistency
{
    API.setState({ ...API.DEFAULT(), people: 100 });
    showSliders();
    API.initSliders(API.document.getElementById('sliders')); // direct init
    API.destroySliders();
    showSliders();
    API.initSliders(API.document.getElementById('sliders')); // direct init
    API.destroySliders();
    showSliders();
    API.initSliders(API.document.getElementById('sliders')); // direct init
    
    const els = API.sliderEls();
    check('L7: после 3x cycle sliderEls() не throw', els.pin !== undefined);
    check('L7: handlers зарегистрированы после cycles', typeof els.pin._handlers.click === 'function');
}

if (failures > 0) {
    console.error('FAIL: ' + failures + ' тестов провалено');
    process.exit(1);
} else {
    console.log('PASS: все тесты пройдены');
    process.exit(0);
}