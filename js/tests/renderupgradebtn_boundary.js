// v12.274 (test-renderupgradebtn-boundary P3): renderUpgradeBtn() — прямые unit-тесты.
// Gap: renderUpgradeBtn вызывался только 5 раз в buttons_render.js B1-B5 (disabled/cost),
// happy-path/maxed/throw/idempotent не покрыты. renderUpgradeButtons (loop) — indirect.
// R1-R6: happy-path non-maxed, maxed-ветка, throw-paths, idempotent.
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, renderUpgradeBtn, markMaxed }');
const document = API.document;
const __els = API.__els;

let failures = 0;
function check(name, cond, detail='') {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name + (detail ? ' [' + detail + ']' : ''));
    if (!cond) failures++;
}

// Setup: создаём тестовые кнопки
API.el('test-btn');
API.el('test-cost');
const BTN = 'test-btn';
const COST = 'test-cost';

// R1: Happy-path non-maxed, sci >= cost → disabled=false, costEl.textContent = txt
{
    API.setState({ ...API.DEFAULT(), science: 100 });
    API.renderUpgradeBtn(BTN, COST, false, 'maxed', 50, '100 наука → +1%');
    check('R1: non-maxed, sci >= cost → disabled=false', __els[BTN].disabled === false);
    check('R1: non-maxed, sci >= cost → costEl.textContent = txt', __els[COST].textContent === '100 наука → +1%');
}

// R2: Happy-path non-maxed, sci < cost → disabled=true, costEl.textContent = txt
{
    API.setState({ ...API.DEFAULT(), science: 30 });
    API.renderUpgradeBtn(BTN, COST, false, 'maxed', 50, '100 наука → +1%');
    check('R2: non-maxed, sci < cost → disabled=true', __els[BTN].disabled === true);
    check('R2: non-maxed, sci < cost → costEl.textContent = txt', __els[COST].textContent === '100 наука → +1%');
}

// R3: Maxed-ветка → markMaxed (disabled=true, costEl.textContent = maxedText)
{
    API.setState({ ...API.DEFAULT(), science: 1000 });
    API.renderUpgradeBtn(BTN, COST, true, 'максимальный уровень (+400%)', 50, 'неспользуется');
    check('R3: maxed → disabled=true', __els[BTN].disabled === true);
    check('R3: maxed → costEl.textContent = maxedText', __els[COST].textContent === 'максимальный уровень (+400%)');
}

// R4: Throw-path missing btn
{
    let threw = false;
    try {
        API.renderUpgradeBtn('nonexistent-btn', COST, false, 'maxed', 50, 'txt');
    } catch (e) {
        threw = e.message.includes('renderUpgradeBtn: нет #nonexistent-btn');
    }
    check('R4: throw missing btn', threw);
}

// R5: Throw-path missing costEl
{
    let threw = false;
    try {
        API.renderUpgradeBtn(BTN, 'nonexistent-cost', false, 'maxed', 50, 'txt');
    } catch (e) {
        threw = e.message.includes('renderUpgradeBtn: нет #nonexistent-cost');
    }
    check('R5: throw missing costEl', threw);
}

// R6: Idempotent ×2 → state стабилен, DOM стабилен
{
    API.setState({ ...API.DEFAULT(), science: 100 });
    API.renderUpgradeBtn(BTN, COST, false, 'maxed', 50, '100 наука → +1%');
    const state1 = { ...API.state() };
    const btn1 = { disabled: __els[BTN].disabled, text: __els[COST].textContent };
    
    API.renderUpgradeBtn(BTN, COST, false, 'maxed', 50, '100 наука → +1%');
    const state2 = { ...API.state() };
    const btn2 = { disabled: __els[BTN].disabled, text: __els[COST].textContent };
    
    check('R6: idempotent ×2 → state стабилен', JSON.stringify(state1) === JSON.stringify(state2));
    check('R6: idempotent ×2 → DOM стабилен', JSON.stringify(btn1) === JSON.stringify(btn2));
}

console.log(failures === 0 ? '\nALL PASS' : '\n' + failures + ' FAILURES');
process.exit(failures === 0 ? 0 : 1);