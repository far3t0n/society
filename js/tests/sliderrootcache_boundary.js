// test-sliderrootcache-boundary: SLIDER_ROOT_CACHE — boundary-тесты кэша root-элементов.
// v12.445 (optimize-sliders-root-cache): renderSliders() больше не вызывает getElementById ×2/тик.
// Паттерн: v12.400 (formatters domCache), v12.404 (main.js), v12.421 (buttonsDomCache), v12.444 (UI_CACHE).
const { makeAPI } = require('./test_env.js');
const API = makeAPI(['foodcap.js', 'territory.js'], '{ state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, renderSliders, destroySliders, initSliders, invalidateSliderEls, invalidateSliderRootCache, sliderSpecs }');
const __els = API.__els;

let failures = 0;
function check(name, cond, detail) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name + (detail ? ' [' + detail + ']' : ''));
    if (!cond) failures++;
}
function threw(fn, msgPart) {
    try { fn(); return false; }
    catch (e) { return e.message.includes(msgPart); }
}
function hide(id) {
    const r = API.document.getElementById;
    API.document.getElementById = (i) => i === id ? null : r(i);
    return () => { API.document.getElementById = r; };
}

API.setState({ ...API.DEFAULT(), people: 100 });

// --- SR1: happy-path — renderSliders() безthrow, кэш заполняется ---
{
    API.invalidateSliderRootCache();
    let ok = true;
    try { API.renderSliders(); } catch (e) { ok = false; }
    check('SR1: renderSliders() happy-path — безthrow', ok);
    check('SR1: #sliders существует в DOM', __els['sliders'] !== undefined);
    check('SR1: #sl-food существует (initSliders вызван)', __els['sl-food'] !== undefined);
}

// --- SR2: throw при missing #sliders (guard 1:1) ---
{
    API.invalidateSliderRootCache();
    const restore = hide('sliders');
    check('SR2: throw нет #sliders', threw(() => API.renderSliders(), 'renderSliders: нет #sliders'));
    restore();
    API.invalidateSliderRootCache();
}

// --- SR3: кэш сбрасывается при destroySliders ---
{
    API.invalidateSliderRootCache();
    API.renderSliders(); // кэш заполнен
    API.destroySliders();
    // После destroy: #sl-food missing → renderSliders → initSliders → кэш пересоздан
    let ok = true;
    try { API.renderSliders(); } catch (e) { ok = false; }
    check('SR3: destroy → renderSliders → re-init (безthrow)', ok);
    check('SR3: #sl-food пересоздан после destroy', __els['sl-food'] !== undefined);
}

// --- SR4: idempotent — два вызова → value/max идентичны (sync, не re-init) ---
{
    API.invalidateSliderRootCache();
    API.setState({ ...API.DEFAULT(), people: 100 });
    API.renderSliders();
    const snap1 = ['sl-food', 'sl-wood', 'sl-sci'].map(id => __els[id] ? __els[id].value + '/' + __els[id].max : 'null');
    API.renderSliders();
    const snap2 = ['sl-food', 'sl-wood', 'sl-sci'].map(id => __els[id] ? __els[id].value + '/' + __els[id].max : 'null');
    check('SR4: idempotent — value/max идентичны ×2', snap1.join(',') === snap2.join(','), snap1.join(',') + ' vs ' + snap2.join(','));
}

// --- SR5: people=50, ww=20, pr=10 → food.val=20 (residual, sync через кэш) ---
{
    API.invalidateSliderRootCache();
    API.setState({ ...API.DEFAULT(), people: 50, woodWorkers: 20, priests: 10 });
    API.renderSliders();
    const specs = API.sliderSpecs();
    check('SR5: people=50 ww=20 pr=10 → food.val=20 (residual)', specs.food.val === 20, 'val=' + specs.food.val);
    check('SR5: food.max=labor (B27 v12.277 invariant)', specs.food.max === 50, 'max=' + specs.food.max);
}

// --- SR6: throw при missing #sliders после invalidate (cache не держит stale) ---
{
    API.invalidateSliderRootCache();
    API.renderSliders(); // кэш заполнен
    API.invalidateSliderRootCache(); // сброс
    const restore = hide('sliders');
    check('SR6: throw нет #sliders после invalidate', threw(() => API.renderSliders(), 'renderSliders: нет #sliders'));
    restore();
    API.invalidateSliderRootCache();
}

// --- SR7: renderSliders ×3 → #sl-food не пересоздаётся (sync only) ---
{
    API.invalidateSliderRootCache();
    API.renderSliders();
    const foodRef1 = __els['sl-food'];
    API.renderSliders();
    const foodRef2 = __els['sl-food'];
    API.renderSliders();
    const foodRef3 = __els['sl-food'];
    check('SR7: #sl-food не пересоздаётся ×3 (sync, не re-init)', foodRef1 === foodRef2 && foodRef2 === foodRef3);
}

// --- SR8: destroy → init → renderSliders (полный цикл) ---
{
    API.invalidateSliderRootCache();
    API.renderSliders(); // первый рендер (init)
    API.destroySliders(); // destroy (кэш сброшен)
    API.initSliders(__els['sliders']); // re-init
    API.invalidateSliderRootCache(); // явный сброс (initSliders уже сбросил)
    let ok = true;
    try { API.renderSliders(); } catch (e) { ok = false; }
    check('SR8: destroy → init → renderSliders (безthrow)', ok);
    check('SR8: #sl-food существует после цикла', __els['sl-food'] !== undefined);
}

console.log(failures === 0 ? '\nALL PASS' : '\n' + failures + ' FAILURES');
process.exit(failures === 0 ? 0 : 1);