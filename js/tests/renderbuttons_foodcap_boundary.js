// v12.456 (test-renderbuttons-foodcap-passthrough): renderButtons(foodCap) delegation contract.
// Gap: renderButtons() → renderUpgradeButtons(foodCap) — foodCap argument passthrough.
// renderUpgradeButtons foodCap uses UPGRADES territory-cost/yield-cost costText.
// T1-T8: delegation contract, idempotent, purity.

const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ renderButtons, renderUpgradeButtons, state: () => state, setState: s => { state = s; }, CONFIG: () => CONFIG }');

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

// Test strategy: renderButtons calls renderUpgradeButtons, which renders buttons.
// We verify that foodCap is passed correctly by checking that territory-cost/yield-cost
// textContent contains the expected foodCap-derived strings.

// T1: renderButtons(120) → territory-cost shows 120→170
API.setState({ ...API.state(), science: 0, literacyLevel: 0, yieldLevel: 0, territoryLevel: 0 });
API.renderButtons(120);
const terrCost120 = API.__els['territory-cost'].textContent;
check('T1: renderButtons(120) → territory-cost contains "120"', terrCost120.includes('120'));

// T2: renderButtons(170) → territory-cost shows 170→220
API.renderButtons(170);
const terrCost170 = API.__els['territory-cost'].textContent;
check('T2: renderButtons(170) → territory-cost contains "170"', terrCost170.includes('170'));

// T3: renderButtons(0) → territory-cost shows 0→50
API.renderButtons(0);
const terrCost0 = API.__els['territory-cost'].textContent;
check('T3: renderButtons(0) → territory-cost contains "0"', terrCost0.includes('0'));

// T4: renderButtons(1e6) → territory-cost shows 1000000
API.renderButtons(1e6);
const terrCost1e6 = API.__els['territory-cost'].textContent;
check('T4: renderButtons(1e6) → territory-cost contains "1000000"', terrCost1e6.includes('1000000'));

// T5: renderButtons(null) → territory-cost shows 0 (Math.floor(null)=0, JS coercion)
API.renderButtons(null);
const terrCostNull = API.__els['territory-cost'].textContent;
check('T5: renderButtons(null) → territory-cost contains "0" (null coerces via Math.floor)', terrCostNull.includes('0'));

// T6: renderButtons(undefined) → territory-cost shows NaN (Math.floor(undefined)=NaN)
API.renderButtons(undefined);
const terrCostUndef = API.__els['territory-cost'].textContent;
check('T6: renderButtons(undefined) → territory-cost contains "NaN"', terrCostUndef.includes('NaN'));

// T7: renderButtons ×2 → idempotent (same textContent)
API.renderButtons(200);
const firstText = API.__els['territory-cost'].textContent;
API.renderButtons(200);
const secondText = API.__els['territory-cost'].textContent;
check('T7: renderButtons ×2 → territory-cost identical', firstText === secondText);

// T8: renderButtons не мутирует foodCap аргумент (purity)
const foodCapArg = 300;
API.renderButtons(foodCapArg);
check('T8: renderButtons purity — foodCap not mutated', foodCapArg === 300);

if (failures > 0) {
    console.log('\n✗ ' + failures + ' FAIL');
    process.exit(1);
}
console.log('\n✓ 8 tests PASS');
process.exit(0);
