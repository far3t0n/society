// Task 088 (шаг 4): тесты getCachedSliderRoot — прямое тестирование функции.
// Функция: ленивое заполнение SLIDER_ROOT_CACHE (#sliders, #sl-food).
// v12.445 (optimize-sliders-root-cache): getElementById ×2/тик → кэш ×1.
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, getCachedSliderRoot, invalidateSliderRootCache, SLIDER_ROOT_CACHE }');

let failures = 0;
function check(name, cond, detail) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name + (detail ? ' [' + detail + ']' : ''));
    if (!cond) failures++;
}
function hide(id) {
    const r = API.document.getElementById;
    API.document.getElementById = (i) => i === id ? null : r(i);
    return () => { API.document.getElementById = r; };
}

// --- GC1: happy-path — getCachedSliderRoot возвращает кэш с sliders и foodInput ---
{
    API.invalidateSliderRootCache();
    const cache = API.getCachedSliderRoot();
    check('GC1: getCachedSliderRoot → не null', cache !== null);
    check('GC1: cache.sliders существует', cache.sliders !== undefined && cache.sliders !== null);
    check('GC1: cache.foodInput существует', cache.foodInput !== undefined && cache.foodInput !== null);
    check('GC1: cache.sliders = __els["sliders"]', cache.sliders === API.__els['sliders']);
    check('GC1: cache.foodInput = __els["sl-food"]', cache.foodInput === API.__els['sl-food']);
}

// --- GC2: null при missing #sliders (throw-контракт: ensureSliderRoot throw) ---
{
    API.invalidateSliderRootCache();
    const restore = hide('sliders');
    const cache = API.getCachedSliderRoot();
    check('GC2: missing #sliders → null', cache === null);
    restore();
}

// --- GC3: idempotent — два вызова → тот же объект (кэш) ---
{
    API.invalidateSliderRootCache();
    const cache1 = API.getCachedSliderRoot();
    const cache2 = API.getCachedSliderRoot();
    check('GC3: два вызова → тот же объект (кэш)', cache1 === cache2);
    check('GC3: cache.sliders идентичен', cache1.sliders === cache2.sliders);
    check('GC3: cache.foodInput идентичен', cache1.foodInput === cache2.foodInput);
}

// --- GC4: invalidate → cache.sliders = null ---
{
    API.getCachedSliderRoot(); // заполняем
    API.invalidateSliderRootCache();
    check('GC4: invalidate → SLIDER_ROOT_CACHE.sliders = null', API.SLIDER_ROOT_CACHE.sliders === null);
    check('GC4: invalidate → SLIDER_ROOT_CACHE.foodInput = null', API.SLIDER_ROOT_CACHE.foodInput === null);
}

// --- GC5: lazy — после invalidate, foodInput missing, но sliders есть ---
{
    API.invalidateSliderRootCache();
    const restore = hide('sl-food');
    const cache = API.getCachedSliderRoot();
    check('GC5: sliders есть → cache не null', cache !== null);
    check('GC5: cache.sliders существует', cache.sliders !== undefined && cache.sliders !== null);
    check('GC5: cache.foodInput = null (missing)', cache.foodInput === null);
    restore();
}

// --- GC6: после invalidate, первый вызов заполняет, второй использует кэш ---
{
    API.invalidateSliderRootCache();
    const cache1 = API.getCachedSliderRoot(); // заполняем
    check('GC6: cache1.sliders не null', cache1.sliders !== null);
    // Скрываем #sliders — но кэш уже заполнен, должен вернуть его
    const restore = hide('sliders');
    const cache2 = API.getCachedSliderRoot(); // должен вернуть кэш (не null)
    check('GC6: cache2 === cache1 (использует кэш)', cache2 === cache1);
    check('GC6: cache2.sliders !== null (из кэша)', cache2.sliders !== null);
    restore();
}

// --- GC7: invalidate не трогает другие поля (если есть) ---
{
    API.invalidateSliderRootCache();
    API.getCachedSliderRoot();
    check('GC7: __missing__ = false (initial)', API.SLIDER_ROOT_CACHE.__missing__ === false);
    API.invalidateSliderRootCache();
    check('GC7: invalidate не трогает __missing__', API.SLIDER_ROOT_CACHE.__missing__ === false);
}

// --- GC8: кэш не создаёт DOM-элементы (только читает) ---
{
    API.invalidateSliderRootCache();
    // Удаляем #sliders из __els (симуляция missing DOM)
    const oldSliders = API.__els['sliders'];
    delete API.__els['sliders'];
    const restore = hide('sliders');
    const cache = API.getCachedSliderRoot();
    check('GC8: missing #sliders → null (не создаёт)', cache === null);
    check('GC8: __els["sliders"] не создан', API.__els['sliders'] === undefined);
    // Восстанавливаем
    if (oldSliders) API.__els['sliders'] = oldSliders;
    restore();
}

console.log(failures === 0 ? '\nALL PASS' : '\n' + failures + ' FAILURES');
process.exit(failures === 0 ? 0 : 1);