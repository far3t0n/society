// test-sliderlabel-btn-boundary: sliderLabelEl/sliderBtnEl happy-path + idempotency + all workers (v12.234).
// Gap: sliderLabelEl/sliderBtnEl имеют только throw-тесты (slider_cache_integration T4/T5),
// но 0 happy-path direct unit-coverage. Функции — guard-хелперы для sliderEls-кэша.
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ sliderLabelEl, sliderBtnEl, renderSliders, state: () => state, DEFAULT: () => DEFAULT_STATE, setState: s => { state = s; } }');

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}
function threw(fn, msgPart) {
    try { fn(); return false; }
    catch (e) { return e.message.includes(msgPart); }
}

// Подготовить DOM: renderSliders → sliderEls заполнен (food/wood/sci + btn-ids)
API.setState({ ...API.DEFAULT(), people: 100 });
API.renderSliders();

// B1: sliderLabelEl('food') → объект узла с id='sl-food-v'
{
    const el = API.sliderLabelEl('food');
    check('B1: sliderLabelEl("food") → объект узла', el !== null && typeof el === 'object');
    check('B1: узел имеет id="sl-food-v"', el.id === 'sl-food-v');
    check('B1: узел имеет textContent', el.textContent !== undefined);
}

// B2: sliderLabelEl('wood') → объект узла с id='sl-wood-v'
{
    const el = API.sliderLabelEl('wood');
    check('B2: sliderLabelEl("wood") → объект узла', el !== null && typeof el === 'object');
    check('B2: узел имеет id="sl-wood-v"', el.id === 'sl-wood-v');
}

// B3: sliderLabelEl('sci') → объект узла с id='sl-sci-v'
{
    const el = API.sliderLabelEl('sci');
    check('B3: sliderLabelEl("sci") → объект узла', el !== null && typeof el === 'object');
    check('B3: узел имеет id="sl-sci-v"', el.id === 'sl-sci-v');
}

// B4: sliderLabelEl('__missing__') → throw 'sliderEls: нет #sl-__missing__-v'
{
    check('B4: sliderLabelEl("__missing__") → throw', threw(() => API.sliderLabelEl('__missing__'), 'нет #sl-__missing__-v'));
}

// B5: sliderLabelEl идемпотентен (два вызова → тот же объект)
{
    const a = API.sliderLabelEl('food');
    const b = API.sliderLabelEl('food');
    check('B5: sliderLabelEl идемпотентен (тот же объект)', a === b);
}

// B6: sliderBtnEl('sl-food-p') → объект узла (happy-path)
{
    const el = API.sliderBtnEl('sl-food-p');
    check('B6: sliderBtnEl("sl-food-p") → объект узла', el !== null && typeof el === 'object');
    check('B6: узел имеет id="sl-food-p"', el.id === 'sl-food-p');
}

// B7: sliderBtnEl('sl-food-m') → объект узла
{
    const el = API.sliderBtnEl('sl-food-m');
    check('B7: sliderBtnEl("sl-food-m") → объект узла', el !== null && typeof el === 'object');
    check('B7: узел имеет id="sl-food-m"', el.id === 'sl-food-m');
}

// B8: sliderBtnEl('sl-wood-p') → объект узла
{
    const el = API.sliderBtnEl('sl-wood-p');
    check('B8: sliderBtnEl("sl-wood-p") → объект узла', el !== null && typeof el === 'object');
}

// B9: sliderBtnEl('sl-sci-m') → объект узла
{
    const el = API.sliderBtnEl('sl-sci-m');
    check('B9: sliderBtnEl("sl-sci-m") → объект узла', el !== null && typeof el === 'object');
}

// B10: sliderBtnEl('__missing__') → throw 'sliderEls: нет #__missing__'
{
    check('B10: sliderBtnEl("__missing__") → throw', threw(() => API.sliderBtnEl('__missing__'), 'нет #__missing__'));
}

// B11: sliderBtnEl идемпотентен
{
    const a = API.sliderBtnEl('sl-food-p');
    const b = API.sliderBtnEl('sl-food-p');
    check('B11: sliderBtnEl идемпотентен (тот же объект)', a === b);
}

console.log(failures ? 'FAIL: ' + failures : 'ALL PASS');
process.exit(failures ? 1 : 0);