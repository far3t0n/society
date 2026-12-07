// v12.307 (test-nexttarget-buy-identity): nextTarget() buy-поле — ссылки на buy-функции.
// Gap: nexttarget_progress_boundary.js N2 проверяет typeof === 'function', но НЕ идентичность.
// Контракт: nextTarget().buy === buyLiteracy/buyYield/expandTerritory (stable references).
const { makeAPI } = require('./test_env.js');

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

// B1: default state (all levels 0) → nextTarget().buy === buyLiteracy
{
    const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, nextTarget, buyLiteracy, buyYield, expandTerritory }');
    API.setState({ ...API.DEFAULT() }); // all levels 0
    const t = API.nextTarget();
    check('B1: default state → nextTarget().buy === buyLiteracy', t.buy === API.buyLiteracy);
}

// B2: lit maxed → nextTarget().buy === buyYield
{
    const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, nextTarget, buyLiteracy, buyYield, expandTerritory, CONFIG: () => CONFIG }');
    API.setState({ ...API.DEFAULT(), literacyLevel: API.CONFIG().LIT.MAX_LEVEL });
    const t = API.nextTarget();
    check('B2: lit maxed → nextTarget().buy === buyYield', t.buy === API.buyYield);
}

// B3: lit+yld maxed → nextTarget().buy === expandTerritory
{
    const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, nextTarget, buyLiteracy, buyYield, expandTerritory, CONFIG: () => CONFIG }');
    API.setState({ ...API.DEFAULT(), literacyLevel: API.CONFIG().LIT.MAX_LEVEL, yieldLevel: API.CONFIG().YLD.MAX_LEVEL });
    const t = API.nextTarget();
    check('B3: lit+yld maxed → nextTarget().buy === expandTerritory', t.buy === API.expandTerritory);
}

// B4: buy-функции — stable references (не создаются заново при каждом вызове nextTarget)
{
    const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, nextTarget, buyLiteracy }');
    API.setState({ ...API.DEFAULT() });
    const t1 = API.nextTarget();
    const t2 = API.nextTarget();
    check('B4: nextTarget() вызван 2 раза → buy-ссылки идентичны', t1.buy === t2.buy);
}

// B5: все 3 buy-функции — typeof === 'function'
{
    const API = makeAPI(null, '{ buyLiteracy, buyYield, expandTerritory }');
    check('B5a: buyLiteracy typeof function', typeof API.buyLiteracy === 'function');
    check('B5b: buyYield typeof function', typeof API.buyYield === 'function');
    check('B5c: expandTerritory typeof function', typeof API.expandTerritory === 'function');
}

// B6: nextTarget() вызван 3 раза при разных state → buy-ссылки на те же функции
{
    const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, nextTarget, buyLiteracy, buyYield, expandTerritory, CONFIG: () => CONFIG }');
    API.setState({ ...API.DEFAULT() });
    const t1 = API.nextTarget();
    API.setState({ ...API.DEFAULT(), literacyLevel: API.CONFIG().LIT.MAX_LEVEL });
    const t2 = API.nextTarget();
    API.setState({ ...API.DEFAULT(), literacyLevel: API.CONFIG().LIT.MAX_LEVEL, yieldLevel: API.CONFIG().YLD.MAX_LEVEL });
    const t3 = API.nextTarget();
    check('B6: t1.buy === buyLiteracy', t1.buy === API.buyLiteracy);
    check('B6: t2.buy === buyYield', t2.buy === API.buyYield);
    check('B6: t3.buy === expandTerritory', t3.buy === API.expandTerritory);
}

console.log('---');
console.log('nexttarget_buy_identity.js: ' + (failures === 0 ? 'ALL PASS' : failures + ' FAIL'));
process.exit(failures ? 1 : 0);