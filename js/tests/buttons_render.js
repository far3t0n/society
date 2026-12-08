// v12.60 (refactor-testfile-split): buttons.js: renderUpgradeBtn*, renderButtonsPrestige, markMaxed. v12.60: split из refactored.js.
// Файл: js/tests/buttons_render.js
const { makeAPI } = require('./test_env.js');
const fs = require('fs'); const path = require('path'); const dir = path.join(__dirname, '..');
const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, tick: gameTick, computeFood, DEFAULT: () => DEFAULT_STATE, scienceRate, literacyCost, renderUpgradeBtn, renderUpgradeButtons, markMaxed }');
const document = API.document;
const __els = API.__els;
let __rows = API.__rowsData;
const S = () => API.state();

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

// --- T3: renderButtons* ---
{
    API.setState({ ...API.DEFAULT(), people: 100, science: 50, literacyLevel: 1, territoryLevel: 0, yieldLevel: 0, runSci: 0, prestige: 0 });
    API.renderUpgradeButtons(200);
    check('T3 renderButtonsLiteracy: cost-текст = floor(literacyCost)', __els['literacy-cost'].textContent === Math.floor(API.literacyCost(S().literacyLevel)) + ' наука → +1% эффективности');
    check('T3 renderButtonsLiteracy: disabled = sci < cost', __els['btn-literacy'].disabled === (S().science < API.literacyCost(S().literacyLevel)));
    API.setState({ ...S(), science: 1e9 });
    API.renderUpgradeButtons(200);
    check('T3 renderButtonsLiteracy: enabled при sci >= cost', __els['btn-literacy'].disabled === false);
    // v11.0 (bug-literacy-max-btn): max-ветка (literacyLevel >= LITERACY_MAX_LEVEL) — coverage
    API.setState({ ...API.DEFAULT(), science: 1e9, literacyLevel: 400 });
    API.renderUpgradeButtons(200);
    check('T3 v11.0 renderButtonsLiteracy: max — disabled', __els['btn-literacy'].disabled === true);
    check('T3 v11.0 renderButtonsLiteracy: max — текст "максимальный"', __els['literacy-cost'].textContent.includes('максимальный') && __els['literacy-cost'].textContent.includes('400%'));

    API.setState({ ...API.DEFAULT(), science: 50, territoryLevel: 0 });
    API.renderUpgradeButtons(200);
    check('T3 renderButtonsTerritory: cost = floor(territoryCost)', /наука → /.test(__els['territory-cost'].textContent));
    API.setState({ ...S(), territoryLevel: 10 }); // TERRITORY_MAX_LEVEL
    API.renderUpgradeButtons(200);
    check('T3 renderButtonsTerritory: max — disabled + текст', __els['btn-territory'].disabled === true && __els['territory-cost'].textContent.includes('максимальный'));

    // v12.187 (refactor-dead-prestige-render): renderButtonsPrestige удалён — T3 prestige-exclude

    API.setState({ ...API.DEFAULT(), science: 50, yieldLevel: 0 });
    API.renderUpgradeButtons(200);
    check('T3 renderButtonsYield: cost-текст = floor(yieldCost)', /наука → /.test(__els['yield-cost'].textContent));
    API.setState({ ...S(), yieldLevel: 40 }); // YIELD_MAX_LEVEL

    API.renderUpgradeButtons(200);
    check('T3 renderButtonsYield: max — disabled', __els['btn-yield'].disabled === true);
    // v11.7 (refactor-buttons-maxed): markMaxed — единая точка maxed-ветки
    API.markMaxed(__els['btn-yield'], __els['yield-cost'], 'тест-max');
    check('T3 v11.7 markMaxed: disabled + текст', __els['btn-yield'].disabled === true && __els['yield-cost'].textContent === 'тест-max');
    let threw = false;
    try { API.markMaxed(null, __els['yield-cost'], 'x'); } catch (e) { threw = /markMaxed: нет btn/.test(e.message); }
    check('T3 v11.7 markMaxed: throw на missing btn', threw);
    // v11.96: renderUpgradeButtons — таблица UPGRADES (3 дубля → loop), все 3 кнопки в одном вызове
    API.setState({ ...API.DEFAULT(), people: 100, science: 50, literacyLevel: 1, territoryLevel: 0, yieldLevel: 0 });
    API.renderUpgradeButtons(200);
    check('T3 v11.96 renderUpgradeButtons: literacy cost-текст = floor(literacyCost)', __els['literacy-cost'].textContent === Math.floor(API.literacyCost(S().literacyLevel)) + ' наука → +1% эффективности');
    check('T3 v11.96 renderUpgradeButtons: territory cost-текст (200 → 250 мест)', __els['territory-cost'].textContent === '500 наука → 200 → 250 мест');
    check('T3 v11.96 renderUpgradeButtons: yield cost-текст (200 → 202)', __els['yield-cost'].textContent === Math.floor(100 * Math.pow(1.2, 0)) + ' наука → +1% ёмкости (200 → 202)');
    check('T3 v11.96 renderUpgradeButtons: literacy disabled = sci < cost', __els['btn-literacy'].disabled === (S().science < API.literacyCost(S().literacyLevel)));
}
// --- v11.32 (test-renderbuttons): renderButtons unit-тесты — disabled/maxed/prestige-ветки ---
{
    // markMaxed: costEl throw
    let threw = false;
    try { API.markMaxed(__els['btn-yield'], null, 'x'); } catch (e) { threw = /markMaxed: нет costEl/.test(e.message); }
    check('v11.32 markMaxed: throw на missing costEl', threw);

    // Literacy disabled: science < cost
    const litBase = API.DEFAULT();
    const litCost = API.literacyCost(0);
    API.setState({ ...litBase, science: Math.floor(litCost) - 1, literacyLevel: 0 });
    API.renderUpgradeButtons(200);
    check('v11.32 renderButtonsLiteracy: disabled при sci < cost', __els['btn-literacy'].disabled === true);
    check('v11.32 renderButtonsLiteracy: текст цены при sci < cost', __els['literacy-cost'].textContent.includes('наука → +1%'));

    // Territory maxed: текст содержит 'мест'
    API.setState({ ...litBase, territoryLevel: 10 });
    API.renderUpgradeButtons(500);
    check('v11.32 renderButtonsTerritory: maxed — текст содержит мест', __els['territory-cost'].textContent.includes('мест') && __els['btn-territory'].disabled === true);

    // Yield maxed: текст содержит '% ёмкости'
    API.setState({ ...litBase, yieldLevel: 40 });
    API.renderUpgradeButtons(500);
    check('v11.32 renderButtonsYield: maxed — текст содержит % ёмкости', __els['yield-cost'].textContent.includes('% ёмкости') && __els['btn-yield'].disabled === true);

    // v12.187 (refactor-dead-prestige-render): renderButtonsPrestige удалён — v11.32 prestige-exclude
}
API.el('ub-test-btn'); API.el('ub-test-cost');
// v11.97 (test-upgradebtn-boundary): renderUpgradeBtn — 5 граничных тестов
(function() {
    const BTN = 'ub-test-btn', COST = 'ub-test-cost';
    const setup = (sci, cost) => {
        API.setState({ ...API.DEFAULT(), science: sci });
        API.renderUpgradeBtn(BTN, COST, false, 'max', cost, Math.floor(cost) + ' nauka → x');
    };
    setup(100, 100);
    check('v11.97 B1: sci = cost → enabled', __els[BTN].disabled === false);
    setup(99, 100);
    check('v11.97 B2: sci = cost-1 → disabled', __els[BTN].disabled === true);
    API.setState({ ...API.DEFAULT(), science: 100000 });
    API.renderUpgradeBtn(BTN, COST, true, 'max 400%', 1, '1 nauka → x');
    check('v11.97 B3: maxed + sci много → disabled', __els[BTN].disabled === true);
    check('v11.97 B4: maxed-текст содержит %', __els[COST].textContent.includes('%'));
    setup(99, 100);
    check('v11.97 B5: cost-текст = floor(cost)', __els[COST].textContent === '100 nauka → x');
})();

// v12.388 (test-renderupgradbtn-edge-boundary): renderUpgradeBtn edge-кейсы B6-B12
(function() {
    const BTN = 'ub-edge-btn', COST = 'ub-edge-cost';
    API.el(BTN); API.el(COST);
    
    // B6: sci=0, cost=100 → disabled (минимальное значение science)
    API.setState({ ...API.DEFAULT(), science: 0 });
    API.renderUpgradeBtn(BTN, COST, false, 'max', 100, '100 наука → x');
    check('B6: sci=0, cost=100 → disabled', __els[BTN].disabled === true);
    
    // B7: sci=100, cost=0 → enabled (бесплатный апгрейд)
    API.setState({ ...API.DEFAULT(), science: 100 });
    API.renderUpgradeBtn(BTN, COST, false, 'max', 0, '0 наука → x');
    check('B7: sci=100, cost=0 → enabled (бесплатно)', __els[BTN].disabled === false);
    
    // B8: sci=50, cost=NaN → enabled (FACT: 50 < NaN = false → disabled=false)
    API.setState({ ...API.DEFAULT(), science: 50 });
    API.renderUpgradeBtn(BTN, COST, false, 'max', NaN, 'NaN наука → x');
    check('B8: sci=50, cost=NaN → enabled (FACT: NaN comparison)', __els[BTN].disabled === false);
    
    // B9: sci=50, cost=Infinity → disabled (50 < Infinity)
    API.setState({ ...API.DEFAULT(), science: 50 });
    API.renderUpgradeBtn(BTN, COST, false, 'max', Infinity, 'Inf наука → x');
    check('B9: sci=50, cost=Infinity → disabled', __els[BTN].disabled === true);
    
    // B10: sci=10000, cost=100 → enabled (большой surplus)
    API.setState({ ...API.DEFAULT(), science: 10000 });
    API.renderUpgradeBtn(BTN, COST, false, 'max', 100, '100 наука → x');
    check('B10: sci=10000, cost=100 → enabled (surplus)', __els[BTN].disabled === false);
    
    // B11: txt='' (пустая строка) → costEl.textContent=''
    API.setState({ ...API.DEFAULT(), science: 100 });
    API.renderUpgradeBtn(BTN, COST, false, 'max', 50, '');
    check('B11: txt="" → costEl.textContent=""', __els[COST].textContent === '');
    
    // B12: txt='очень-длинный-текст' ×50 → preserved
    const longTxt = 'очень-длинный-текст-'.repeat(50);
    API.setState({ ...API.DEFAULT(), science: 100 });
    API.renderUpgradeBtn(BTN, COST, false, 'max', 50, longTxt);
    check('B12: txt=очень-длинный → preserved', __els[COST].textContent === longTxt);
})();

console.log(failures === 0 ? '\nALL PASS' : '\n' + failures + ' FAILURES');

process.exit(failures === 0 ? 0 : 1);
