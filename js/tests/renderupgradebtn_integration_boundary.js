// v12.449 (test-renderupgradebtn-integration-boundary): renderUpgradeBtn() integration tests
// Gap: upgrades_structure_boundary.js S1-S12 — структура UPGRADES таблицы
// renderUpgradeBtn вызывается из renderUpgradeButtons, но НЕТ прямых integration-тестов:
// - maxed → markMaxed с правильными аргументами
// - non-maxed → disabled = (science < cost), costText установлен
// - throw на missing #btn / #cost
// - DOM-cache работает (v12.421)
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, renderUpgradeBtn, renderUpgradeButtons, UPGRADES, getCachedButtonsEl, invalidateButtonsDomCache, DEFAULT: () => DEFAULT_STATE, CONFIG: () => CONFIG, literacyCost, territoryCost, yieldCost, territoryCapSlots, markMaxed }');
const __els = API.__els;
const S = () => API.state();

let pass = 0, fail = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (cond) { pass++; } else { fail++; }
}

// I1: maxed=true → markMaxed called, btn.disabled=true, costEl.textContent=maxedText
{
    API.invalidateButtonsDomCache();
    API.setState({ ...API.DEFAULT(), science: 100 });
    API.el('btn-literacy'); // create explicitly
    API.el('literacy-cost');
    
    API.renderUpgradeBtn('btn-literacy', 'literacy-cost', true, 'максимальный уровень', 50, '50 наука');
    
    check('I1: maxed → btn.disabled=true', __els['btn-literacy'].disabled === true);
    check('I1: maxed → costEl.textContent=maxedText', __els['literacy-cost'].textContent === 'максимальный уровень');
}

// I2: maxed=false, science < cost → btn.disabled=true, costEl.textContent=costText
{
    API.invalidateButtonsDomCache();
    API.setState({ ...API.DEFAULT(), science: 10 });
    
    API.renderUpgradeBtn('btn-literacy', 'literacy-cost', false, '', 50, '50 наука');
    
    check('I2: science < cost → btn.disabled=true', __els['btn-literacy'].disabled === true);
    check('I2: science < cost → costEl.textContent=costText', __els['literacy-cost'].textContent === '50 наука');
}

// I3: maxed=false, science >= cost → btn.disabled=false, costEl.textContent=costText
{
    API.invalidateButtonsDomCache();
    API.setState({ ...API.DEFAULT(), science: 100 });
    
    API.renderUpgradeBtn('btn-literacy', 'literacy-cost', false, '', 50, '50 наука');
    
    check('I3: science >= cost → btn.disabled=false', __els['btn-literacy'].disabled === false);
    check('I3: science >= cost → costEl.textContent=costText', __els['literacy-cost'].textContent === '50 наука');
}

// I4: throw on missing #btn-literacy (DOM doesn't have it)
{
    API.invalidateButtonsDomCache();
    API.setState({ ...API.DEFAULT() });
    API.noAuto(true); // disable AUTO_IDS
    
    let throwMsg = '';
    try {
        API.renderUpgradeBtn('btn-nonexistent', 'literacy-cost', false, '', 50, '50 наука');
    } catch (e) {
        throwMsg = e.message;
    }
    
    API.noAuto(false);
    check('I4: missing #btn → throw with correct message', throwMsg.includes('renderUpgradeBtn: нет #btn-nonexistent'));
}

// I5: throw on missing #literacy-cost
{
    API.invalidateButtonsDomCache();
    API.setState({ ...API.DEFAULT() });
    API.noAuto(true);
    
    let throwMsg = '';
    try {
        API.renderUpgradeBtn('btn-literacy', 'cost-nonexistent', false, '', 50, '50 наука');
    } catch (e) {
        throwMsg = e.message;
    }
    
    API.noAuto(false);
    check('I5: missing #cost → throw with correct message', throwMsg.includes('renderUpgradeBtn: нет #cost-nonexistent'));
}

// I6: DOM-cache works (second call uses cache, no getElementById)
{
    API.invalidateButtonsDomCache();
    API.setState({ ...API.DEFAULT(), science: 100 });
    
    // First call populates cache
    const el1 = API.getCachedButtonsEl('btn-literacy');
    const el2 = API.getCachedButtonsEl('btn-literacy');
    
    check('I6: DOM-cache returns same element on second call', el1 === el2);
}

// I7: integration with renderUpgradeButtons (all 3 buttons populated)
{
    API.invalidateButtonsDomCache();
    API.setState({ ...API.DEFAULT(), science: 0 });
    
    API.renderUpgradeButtons(120);
    
    check('I7: renderUpgradeButtons populates btn-literacy', __els['btn-literacy'].disabled === true); // science=0 < cost
    check('I7: renderUpgradeButtons populates btn-territory', __els['btn-territory'].disabled === true);
    check('I7: renderUpgradeButtons populates btn-yield', __els['btn-yield'].disabled === true);
}

// I8: state.science not mutated
{
    API.invalidateButtonsDomCache();
    API.setState({ ...API.DEFAULT(), science: 100 });
    const before = S().science;
    
    API.renderUpgradeBtn('btn-literacy', 'literacy-cost', false, '', 50, '50 наука');
    
    check('I8: state.science not mutated', S().science === before);
}

// I9: DOM elements still exist after call (not deleted)
{
    API.invalidateButtonsDomCache();
    API.setState({ ...API.DEFAULT(), science: 100 });
    
    API.renderUpgradeBtn('btn-literacy', 'literacy-cost', false, '', 50, '50 наука');
    
    check('I9: btn element still exists', 'btn-literacy' in __els);
    check('I9: cost element still exists', 'literacy-cost' in __els);
}

// I10: idempotent ×2 (second call produces same result)
{
    API.invalidateButtonsDomCache();
    API.setState({ ...API.DEFAULT(), science: 100 });
    
    API.renderUpgradeBtn('btn-literacy', 'literacy-cost', false, '', 50, '50 наука');
    const firstDisabled = __els['btn-literacy'].disabled;
    const firstText = __els['literacy-cost'].textContent;
    
    API.renderUpgradeBtn('btn-literacy', 'literacy-cost', false, '', 50, '50 наука');
    
    check('I10: idempotent — disabled stable', __els['btn-literacy'].disabled === firstDisabled);
    check('I10: idempotent — textContent stable', __els['literacy-cost'].textContent === firstText);
}

// I11: throw-guard text matches exactly
{
    API.invalidateButtonsDomCache();
    API.setState({ ...API.DEFAULT() });
    API.noAuto(true);
    
    let throwMsg = '';
    try {
        API.renderUpgradeBtn('btn-terr-nonexistent', 'cost-nonexistent', false, '', 50, '50 наука');
    } catch (e) {
        throwMsg = e.message;
    }
    
    API.noAuto(false);
    check('I11: throw text exact match', throwMsg === 'renderUpgradeBtn: нет #btn-terr-nonexistent');
}

// I12: DOM-cache invalidate → re-populate works
{
    API.invalidateButtonsDomCache();
    API.setState({ ...API.DEFAULT(), science: 100 });
    
    // Populate cache
    API.renderUpgradeBtn('btn-literacy', 'literacy-cost', false, '', 50, '50 наука');
    
    // Invalidate
    API.invalidateButtonsDomCache();
    
    // Re-populate should work
    API.renderUpgradeBtn('btn-literacy', 'literacy-cost', false, '', 50, '50 наука');
    
    check('I12: invalidate → re-populate works', __els['btn-literacy'].disabled === false);
}

console.log(`\n${pass} PASS, ${fail} FAIL`);
process.exit(fail > 0 ? 1 : 0);
