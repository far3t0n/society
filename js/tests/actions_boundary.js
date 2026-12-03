// v12.52: actions.js boundary-тесты — T1-T6 (maxedLevel/payScience/buyLiteracy/buyYield/expandTerritory).
// Файл: js/tests/actions_boundary.js
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, maxedLevel, payScience, buyLiteracy, buyYield, expandTerritory, literacyCost, yieldCost, territoryCost, DEFAULT: () => DEFAULT_STATE, CONFIG: () => CONFIG, EPS: () => CONFIG.UI.EPSILON }');
const localStorage = API.localStorage;
const C = API.CONFIG();

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

// T1: maxedLevel — boundary level==max → true, level==max-1 → false, 0/0 → true
{
    check('T1a: maxedLevel(5, 5) → true', API.maxedLevel(5, 5) === true);
    check('T1b: maxedLevel(4, 5) → false', API.maxedLevel(4, 5) === false);
    check('T1c: maxedLevel(0, 0) → true', API.maxedLevel(0, 0) === true);
}

// T2: payScience — sci<cost → no-op; sci==cost → ok; sci>cost → ok
{
    API.setState({ ...API.DEFAULT(), science: 9 });
    let applied = false;
    API.payScience(10, false, () => { applied = true; });
    check('T2a: sci 9 < cost 10 — sci нетронуто', API.state().science === 9);
    check('T2b: sci < cost — apply не вызван', !applied);

    API.setState({ ...API.DEFAULT(), science: 10 });
    applied = false;
    API.payScience(10, false, () => { applied = true; });
    check('T2c: sci == cost — deduct до 0', API.state().science === 0);
    check('T2d: sci == cost — apply вызван', applied);

    API.setState({ ...API.DEFAULT(), science: 11 });
    applied = false;
    API.payScience(10, false, () => { applied = true; });
    check('T2e: sci 11 > cost 10 — deduct до 1', API.state().science === 1);
    check('T2f: sci > cost — apply вызван', applied);
}

// T3: payScience maxed=true → no-op (даже sci > cost)
{
    API.setState({ ...API.DEFAULT(), science: 1000 });
    let applied = false;
    API.payScience(1, true, () => { applied = true; });
    check('T3: maxed — sci нетронуто + apply не вызван', API.state().science === 1000 && !applied);
}

// T4: buyLiteracy maxed (level == MAX_LEVEL) → no-op
{
    API.setState({ ...API.DEFAULT(), science: 1e9, literacyLevel: C.LIT.MAX_LEVEL });
    API.buyLiteracy();
    check('T4: buyLiteracy maxed — level нетронуто', API.state().literacyLevel === C.LIT.MAX_LEVEL);
    check('T4b: buyLiteracy maxed — sci нетронуто', API.state().science === 1e9);
}

// T5: buyYield maxed (level == MAX_LEVEL) → no-op
{
    API.setState({ ...API.DEFAULT(), science: 1e9, yieldLevel: C.YLD.MAX_LEVEL });
    API.buyYield();
    check('T5: buyYield maxed — level нетронуто', API.state().yieldLevel === C.YLD.MAX_LEVEL);
    check('T5b: buyYield maxed — sci нетронуто', API.state().science === 1e9);
}

// T6: expandTerritory maxed (level == MAX_LEVEL) → no-op
{
    API.setState({ ...API.DEFAULT(), science: 1e9, territoryLevel: C.TERR.MAX_LEVEL });
    API.expandTerritory();
    check('T6: expandTerritory maxed — level нетронуто', API.state().territoryLevel === C.TERR.MAX_LEVEL);
    check('T6b: expandTerritory maxed — sci нетронуто', API.state().science === 1e9);
}

console.log('---');
console.log('actions_boundary.js: ' + (failures === 0 ? 'ALL PASS' : failures + ' FAIL'));
process.exit(failures ? 1 : 0);
