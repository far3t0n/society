// v12.153: renderUpgradeButtons boundary — G1-G5 (таблица UPGRADES, ленивые вызываемые).
// Gap: buttons_render.js T3 — только level-0 тексты + disabled sci<cost; maxed-ветки
// только через markMaxed direct. Файл: js/tests/upgradebuttons_boundary.js
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, renderUpgradeButtons, DEFAULT: () => DEFAULT_STATE, CONFIG: () => CONFIG }');
const C = API.CONFIG();
const __els = API.__els;

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

// G1: maxed-ветки через renderUpgradeButtons (по одной, чтобы maxed-текст каждой виден)
{
    API.setState({ ...API.DEFAULT(), literacyLevel: C.LIT.MAX_LEVEL, science: 1e9 });
    API.renderUpgradeButtons(200);
    check('G1a: literacy MAX_LEVEL → disabled', __els['btn-literacy'].disabled === true);
    check('G1b: literacy maxed-текст (максимальный уровень + %)', __els['literacy-cost'].textContent === 'максимальный уровень (+' + C.LIT.MAX_LEVEL + '% эффективности)');

    API.setState({ ...API.DEFAULT(), territoryLevel: C.TERR.MAX_LEVEL, science: 1e9 });
    API.renderUpgradeButtons(200);
    check('G1c: territory MAX_LEVEL → disabled', __els['btn-territory'].disabled === true);
    check('G1d: territory maxed-текст (максимальный уровень мест)', __els['territory-cost'].textContent.includes('максимальный уровень') && __els['territory-cost'].textContent.includes('мест'));

    API.setState({ ...API.DEFAULT(), yieldLevel: C.YLD.MAX_LEVEL, science: 1e9 });
    API.renderUpgradeButtons(200);
    check('G1e: yield MAX_LEVEL → disabled', __els['btn-yield'].disabled === true);
    check('G1f: yield maxed-текст (максимальный уровень ёмкости)', __els['yield-cost'].textContent.includes('максимальный уровень') && __els['yield-cost'].textContent.includes('% ёмкости'));
}

// G2: cost-тексты при level>0 = fmtFloor(BASE×MULT^L)
{
    API.setState({ ...API.DEFAULT(), literacyLevel: 2, territoryLevel: 1, yieldLevel: 1, science: 1e9 });
    API.renderUpgradeButtons(200);
    check('G2a: literacy L=2 cost-текст = floor(1×10^2)=100', __els['literacy-cost'].textContent === Math.floor(C.LIT.BASE_COST * Math.pow(C.LIT.COST_MULT, 2)) + ' наука → +1% эффективности');
    check('G2b: territory L=1 cost-текст = floor(500×1.5)=750', __els['territory-cost'].textContent === Math.floor(C.TERR.BASE_COST * Math.pow(C.TERR.COST_MULT, 1)) + ' наука → 200 → 250 мест');
    check('G2c: yield L=1 cost-текст = floor(100×1.2)=120', __els['yield-cost'].textContent === Math.floor(C.YLD.BASE_COST * Math.pow(C.YLD.COST_MULT, 1)) + ' наука → +1% ёмкости (200 → 202)');
}

// G3: disabled-граница sci = cost ровно / sci = cost-1
{
    const cost = Math.floor(C.TERR.BASE_COST); // territory L=0 → 500
    API.setState({ ...API.DEFAULT(), science: cost });
    API.renderUpgradeButtons(200);
    check('G3a: sci = cost → territory enabled', __els['btn-territory'].disabled === false);
    API.setState({ ...API.DEFAULT(), science: cost - 1 });
    API.renderUpgradeButtons(200);
    check('G3b: sci = cost-1 → territory disabled', __els['btn-territory'].disabled === true);
}

// G4: ленивость — state меняется между renderUpgradeButtons вызовами
{
    API.setState({ ...API.DEFAULT(), science: 0.9 });
    API.renderUpgradeButtons(200);
    check('G4a: sci=0.9 < cost(1) → literacy disabled', __els['btn-literacy'].disabled === true);
    API.setState({ ...API.DEFAULT(), science: 1e9 });
    API.renderUpgradeButtons(200);
    check('G4b: sci=1e9 (тот же UPGRADES) → literacy enabled', __els['btn-literacy'].disabled === false);
    API.setState({ ...API.DEFAULT(), science: 1e9, territoryLevel: 1 });
    API.renderUpgradeButtons(200);
    check('G4c: territoryLevel 0→1 между вызовами → cost 750 (не кэш 500)', __els['territory-cost'].textContent.startsWith(Math.floor(C.TERR.BASE_COST * C.TERR.COST_MULT) + ' наука'));
}

// G5: foodCap-аргумент — cap ≠ 200
{
    API.setState({ ...API.DEFAULT(), science: 1e9 });
    API.renderUpgradeButtons(250);
    check('G5a: territory cap=250 → "250 → 300 мест"', __els['territory-cost'].textContent === Math.floor(C.TERR.BASE_COST) + ' наука → 250 → 300 мест');
    check('G5b: yield cap=250 → "250 → 252" (cap×(1+STEP))', __els['yield-cost'].textContent === Math.floor(C.YLD.BASE_COST) + ' наука → +1% ёмкости (250 → 252)');
}

console.log(failures === 0 ? '\nALL PASS' : '\n' + failures + ' FAILURES');
process.exit(failures === 0 ? 0 : 1);
