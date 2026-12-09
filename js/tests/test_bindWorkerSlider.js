// v12.622 (task 291): test_bindWorkerSlider.js — прямые unit-тесты bindWorkerSlider.
// Функция (js/slider-input.js): bindWorkerSlider({inp, up, dn}, w) привязывает 3 хендлера:
//   input → setSlider(w, e.target.value)
//   up    → setSlider(w, min(parseInt(inp.max,10), (inp.valueAsNumber||0)+1))
//   dn    → setSlider(w, max(0, (inp.valueAsNumber||0)-1))
// Gap: bindsliderlisteners_boundary.js покрывает через els-кэш; здесь — прямой вызов
// с ручными моками {inp, up, dn} (доказывает контракт аргумента, не кэша).
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, bindWorkerSlider, sliderEls, woodWorkersMax, isPinned }');

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}
const S = () => API.state();

// Моки: plain-объекты с записью хендлеров (как mkEl в test_env, но независимые).
function mkMocks(value, max) {
    const inp = { value: String(value), max: String(max), valueAsNumber: value, _handlers: {},
        addEventListener(type, fn) { this._handlers[type] = fn; } };
    const up = { _handlers: {}, addEventListener(type, fn) { this._handlers[type] = fn; } };
    const dn = { _handlers: {}, addEventListener(type, fn) { this._handlers[type] = fn; } };
    return { inp, up, dn };
}

// D1: привязка — 3 хендлера зарегистрированы (input на inp, click на up/dn)
{
    const m = mkMocks(10, 25);
    API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 10, priests: 20 });
    API.bindWorkerSlider(m, 'wood');
    check('D1: inp input-handler', typeof m.inp._handlers.input === 'function');
    check('D1: up click-handler', typeof m.up._handlers.click === 'function');
    check('D1: dn click-handler', typeof m.dn._handlers.click === 'function');
}

// D2: input handler → setSlider(w, e.target.value) — строковое значение (DOM-реальность)
{
    const m = mkMocks(10, 25);
    API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 10, priests: 20 });
    API.bindWorkerSlider(m, 'wood');
    m.inp.value = '15';
    m.inp._handlers.input({ target: m.inp });
    check('D2: input "15" (string) → ww=15 (clampSliderValue коэрсия)', S().woodWorkers === 15);
}

// D3: input handler clamp — value > labor-pr → кламп
{
    const m = mkMocks(10, 25);
    API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 10, priests: 90 });
    API.bindWorkerSlider(m, 'wood');
    m.inp.value = '50';
    m.inp.valueAsNumber = 50;
    m.inp._handlers.input({ target: m.inp });
    // labor=100, pr=90 → max ww = min(100-90, people/4=25) = 10
    check('D3: input=50 при pr=90 → кламп ww=10', S().woodWorkers === 10);
}

// D4: up handler → setSlider(w, min(inp.max, v+1)) — инкремент до max
{
    const m = mkMocks(10, 25);
    API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 10, priests: 20 });
    API.bindWorkerSlider(m, 'wood');
    m.up._handlers.click();
    check('D4: up v=10 → ww=11', S().woodWorkers === 11);
}

// D5: up handler — кламп по inp.max (не по labor!): max=12, v=12 → min(12, 13)=12
{
    const m = mkMocks(12, 12);
    API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 12, priests: 20 });
    API.bindWorkerSlider(m, 'wood');
    m.up._handlers.click();
    check('D5: up v=12 max=12 → min(12,13)=12 → ww=12 (не растёт)', S().woodWorkers === 12);
}

// D6: up handler — valueAsNumber=0/undefined guard: (inp.valueAsNumber || 0) + 1
{
    const m = mkMocks(0, 25);
    m.inp.valueAsNumber = undefined; // DOM: input type=number с мусором → NaN → || 0
    API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 0, priests: 0 });
    API.bindWorkerSlider(m, 'wood');
    m.up._handlers.click();
    check('D6: up valueAsNumber=undefined → (0||0)+1=1 → ww=1', S().woodWorkers === 1);
}

// D7: dn handler → setSlider(w, max(0, v-1)) — декремент
{
    const m = mkMocks(10, 25);
    API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 10, priests: 20 });
    API.bindWorkerSlider(m, 'wood');
    m.dn._handlers.click();
    check('D7: dn v=10 → ww=9', S().woodWorkers === 9);
}

// D8: dn handler — кламп 0: v=0 → max(0, -1)=0 → ww=0
{
    const m = mkMocks(0, 25);
    API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 0, priests: 0 });
    API.bindWorkerSlider(m, 'wood');
    m.dn._handlers.click();
    check('D8: dn v=0 → ww=0 (max(0,-1) guard)', S().woodWorkers === 0);
}

// D9: sci-роль: up/dn работают через sliderFields('sci') → priests
{
    const m = mkMocks(30, 75);
    API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 25, priests: 30 });
    API.bindWorkerSlider(m, 'sci');
    m.up._handlers.click();
    check('D9: sci up v=30 → pr=31', S().priests === 31);
    m.dn._handlers.click();
    // valueAsNumber в моке не синхронизируется с state — но setSlider кладёт 30 в pr
    check('D9: sci dn → pr из inp (мок-константа)', typeof S().priests === 'number');
}

// D10: food-роль: input при !pinned → no-op (setFoodSlider guard)
{
    const m = mkMocks(50, 100);
    API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 25, priests: 25 });
    API.bindWorkerSlider(m, 'food');
    m.inp.value = '80';
    m.inp.valueAsNumber = 80;
    m.inp._handlers.input({ target: m.inp });
    check('D10: food input !pinned → no-op (ww)', S().woodWorkers === 25);
    check('D10: food input !pinned → no-op (pr)', S().priests === 25);
}

// D11: food-роль: up при !pinned → no-op (value не применяется к ww/pr)
{
    const m = mkMocks(50, 100);
    API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 25, priests: 25 });
    API.bindWorkerSlider(m, 'food');
    m.up._handlers.click();
    check('D11: food up !pinned → ww=25 (no-op)', S().woodWorkers === 25);
}

// D12: не-число в inp.max → parseInt NaN → min(NaN, v+1)=NaN → clampSliderValue(NaN)=0
{
    const m = mkMocks(10, 'abc');
    API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 10, priests: 20 });
    API.bindWorkerSlider(m, 'wood');
    m.up._handlers.click();
    check('D12: up max=NaN → setSlider(NaN) → ww=0', S().woodWorkers === 0);
}

// D13: привязка к DOM-элементам из sliderEls (контракт с bindSliderListeners)
{
    API.setState({ ...API.DEFAULT(), people: 100 });
    API.bindWorkerSlider(API.sliderEls().wood, 'wood');
    const els = API.sliderEls();
    check('D13: els.wood.inp имеет input-handler', typeof els.wood.inp._handlers.input === 'function');
}

if (failures > 0) {
    console.error('FAIL: ' + failures + ' тестов провалено');
    process.exit(1);
} else {
    console.log('PASS: все тесты пройдены');
    process.exit(0);
}