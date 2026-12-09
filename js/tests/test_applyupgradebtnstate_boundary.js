// Task 117: unit-тесты applyUpgradeBtnState (js/buttons.js:44)
// Gap: функция покрыта только через renderUpgradeBtn (R1-R6), нет direct-тестов.
// Функция применяет maxed/non-maxed состояние кнопки upgrade.
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, applyUpgradeBtnState, getCachedButtonsEl }');
const document = API.document;
const __els = API.__els;

let failures = 0;
function check(name, cond, detail='') {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name + (detail ? ' [' + detail + ']' : ''));
    if (!cond) failures++;
}

// Setup: создаём тестовые элементы
API.el('btn-test');
API.el('cost-test');
const BTN_ID = 'btn-test';
const COST_ID = 'cost-test';
const BTN = __els[BTN_ID];
const COST = __els[COST_ID];

// A1: Maxed state → markMaxed (disabled=true, costEl.textContent = maxedText)
{
    API.setState({ ...API.DEFAULT(), science: 1000 });
    API.applyUpgradeBtnState(BTN, COST_ID, true, 'максимальный уровень', 50, 'не используется');
    check('A1: maxed → btn.disabled=true', BTN.disabled === true);
    check('A1: maxed → costEl.textContent=maxedText', COST.textContent === 'максимальный уровень');
}

// A2: Non-maxed, sci >= cost → disabled=false, costEl.textContent = txt
{
    API.setState({ ...API.DEFAULT(), science: 100 });
    BTN.disabled = false; // reset
    API.applyUpgradeBtnState(BTN, COST_ID, false, 'maxed', 50, '50 наука → +1%');
    check('A2: non-maxed, sci>=cost → btn.disabled=false', BTN.disabled === false);
    check('A2: non-maxed, sci>=cost → costEl.textContent=txt', COST.textContent === '50 наука → +1%');
}

// A3: Non-maxed, sci < cost → disabled=true, costEl.textContent = txt
{
    API.setState({ ...API.DEFAULT(), science: 30 });
    BTN.disabled = false; // reset
    API.applyUpgradeBtnState(BTN, COST_ID, false, 'maxed', 50, '50 наука → +1%');
    check('A3: non-maxed, sci<cost → btn.disabled=true', BTN.disabled === true);
    check('A3: non-maxed, sci<cost → costEl.textContent=txt', COST.textContent === '50 наука → +1%');
}

// A4: Edge: cost=*** sci=0 → disabled=false (0 >= 0)
{
    API.setState({ ...API.DEFAULT(), science: 0 });
    BTN.disabled = false;
    API.applyUpgradeBtnState(BTN, COST_ID, false, 'maxed', 0, '0 наука → бесплатно');
    check('A4: cost=0, sci=0 → disabled=false', BTN.disabled === false);
}

// A5: Edge: cost=Infinity → всегда disabled=true
{
    API.setState({ ...API.DEFAULT(), science: 1e9 });
    BTN.disabled = false;
    API.applyUpgradeBtnState(BTN, COST_ID, false, 'maxed', Infinity, '∞ наука → недостижимо');
    check('A5: cost=Infinity → disabled=true', BTN.disabled === true);
}

// A6: Edge: cost=NaN → disabled=false (NaN comparison: sci < NaN → false)
{
    API.setState({ ...API.DEFAULT(), science: 100 });
    BTN.disabled = false;
    API.applyUpgradeBtnState(BTN, COST_ID, false, 'maxed', NaN, 'NaN наука → сломано');
    check('A6: cost=NaN → disabled=false (sci < NaN is false)', BTN.disabled === false);
}

// A7: Throw: missing costEl → throw Error
{
    let threw = false;
    try {
        API.applyUpgradeBtnState(BTN, 'nonexistent-cost', false, 'maxed', 50, 'txt');
    } catch (e) {
        threw = e.message.includes('renderUpgradeBtn: нет #nonexistent-cost');
    }
    check('A7: missing costEl → throw', threw);
}

console.log('---');
console.log(failures === 0 ? 'ALL PASS' : failures + ' FAIL');
process.exit(failures > 0 ? 1 : 0);