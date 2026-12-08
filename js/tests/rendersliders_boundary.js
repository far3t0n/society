// test-rendersliders-boundary: renderSliders() — оркестратор (guard + init + sync ×2).
// v12.299 (сгенерированная таска): renderSliders() 0 dedicated boundary-тестов —
// slider_cache_integration.js (кэш), sliders_throw.js (throw), syncsliderval/syncsliderbtns
// (подфункции), но оркестрация (initSliders-branch + sync-вызовы) напрямую не покрыта.
const { makeAPI } = require('./test_env.js');
const API = makeAPI(['foodcap.js', 'territory.js'], '{ state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, renderSliders, destroySliders, initSliders, sliderSpecs, laborTotal, invalidateSliderEls, invalidateSliderRootCache }');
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
function val(id) { return __els[id] ? __els[id].value : null; }
function max(id) { return __els[id] ? __els[id].max : null; }

// noAuto + delete = честный missing-DOM
function hide(id) {
    const r = API.document.getElementById;
    API.document.getElementById = (i) => i === id ? null : r(i);
    return () => { API.document.getElementById = r; };
}

API.setState({ ...API.DEFAULT(), people: 100 });

// --- E1: happy-path — renderSliders() безthrow, sliders DOM существует ---
{
    let ok = true;
    try { API.renderSliders(); } catch (e) { ok = false; }
    check('E1: renderSliders() happy-path — безthrow', ok);
    check('E1: sliders DOM инициализирован', __els['sliders'] !== undefined);
}

// --- E2: initSliders вызывается при первом рендере (#sl-food missing) ---
{
    // Убедимся что sliders пересозданы (destroy → init)
    API.destroySliders();
    // После destroy: #sliders пуст, #sl-food missing → renderSliders → initSliders
    let initCalled = false;
    const origInit = API.initSliders;
    // Примечание: initSliders — closure, не monkey-patchable снаружи.
    // Косвенно: после renderSliders #sl-food существует (создан initSliders).
    API.renderSliders();
    check('E2: после destroy → renderSliders → #sl-food создан (initSliders вызван)', __els['sl-food'] !== undefined);
}

// --- E3: initSliders НЕ вызывается при повторном рендере (#sl-food есть) ---
{
    // #sl-food уже существует (E2) → renderSliders → sync только (init skip)
    const before = val('sl-food');
    API.setState({ ...API.DEFAULT(), people: 120 });
    API.renderSliders();
    // value должен обновиться через syncSliderMaxVals (не пересозданием)
    const after = val('sl-food');
    check('E3: повторный рендер — value обновлён (sync, не re-init)', after !== before || after === '120');
}

// --- E4: idempotent — два вызова → value/max идентичны ---
{
    API.setState({ ...API.DEFAULT(), people: 100 });
    API.renderSliders();
    const snap1 = ['sl-food', 'sl-wood', 'sl-sci'].map(id => val(id) + '/' + max(id));
    API.renderSliders();
    const snap2 = ['sl-food', 'sl-wood', 'sl-sci'].map(id => val(id) + '/' + max(id));
    check('E4: idempotent — value/max идентичны ×2', snap1.join(',') === snap2.join(','), snap1.join(',') + ' vs ' + snap2.join(','));
}

// --- E5: state.people=100 → sliderSpecs food.val=100 (pinned, ww=0, pr=0) ---
{
    API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 0, priests: 0 });
    API.renderSliders();
    const specs = API.sliderSpecs();
    check('E5: people=100 ww=0 pr=0 → food.val=100 (pinned)', specs.food.val === 100, 'val=' + specs.food.val);
    check('E5: food.max=100 (sliderFoodMax)', specs.food.max === 100);
    check('E5: pinnedMark=📌', specs.food.pinnedMark === '📌');
}

// --- E6: state.people=50, ww=20 → food.val=остаток ---
{
    API.setState({ ...API.DEFAULT(), people: 50, woodWorkers: 20, priests: 10 });
    API.renderSliders();
    const specs = API.sliderSpecs();
    // labor = 50×1.0 = 50; food = 50 - 20 - 10 = 20 (no-pin residual)
    check('E6: people=50 ww=20 pr=10 → food.val=20 (residual)', specs.food.val === 20, 'val=' + specs.food.val);
    check('E6: wood.val=20', specs.wood.val === 20);
    check('E6: sci.val=10', specs.sci.val === 10);
}

// --- E7: throw при missing #sliders (guard) ---
{
    API.invalidateSliderRootCache(); // v12.445: сброс root-кэша перед hide (cache держит ссылку)
    const restore = hide('sliders');
    check('E7: throw нет #sliders', threw(() => API.renderSliders(), 'renderSliders: нет #sliders'));
    restore();
    API.invalidateSliderRootCache(); // v12.445: сброс после restore (cache мог заполниться null-ом)
}

// --- E8: syncSliderMaxVals → value/max установлены для food/wood/sci ---
{
    API.setState({ ...API.DEFAULT(), people: 100 });
    API.renderSliders();
    check('E8: food value установлен', val('sl-food') !== null);
    check('E8: food max установлен', max('sl-food') !== null);
    check('E8: wood value установлен', val('sl-wood') !== null);
    check('E8: sci value установлен', val('sl-sci') !== null);
}

// --- E9: syncSliderBtns → disabled при v=0 ---
{
    API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 0, priests: 0 });
    API.renderSliders();
    // wood v=0 → dn.disabled=true
    check('E9: wood v=0 → dn.disabled=true', __els['sl-wood-m'] && __els['sl-wood-m'].disabled === true);
}

// --- E10: после destroySliders → renderSliders re-init ---
{
    API.destroySliders();
    // Кэш сброшен, #sl-food missing
    API.renderSliders();
    // Re-init: #sl-food должен существовать снова
    check('E10: destroy → renderSliders → re-init (#sl-food существует)', __els['sl-food'] !== undefined);
    check('E10: sliderEls кэш пересоздан', val('sl-food') !== null);
}

console.log(failures === 0 ? '\nALL PASS' : '\n' + failures + ' FAILURES');
process.exit(failures === 0 ? 0 : 1);
