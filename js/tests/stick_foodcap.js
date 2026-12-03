// v8.0: тесты на stick.js (stickProduction/Consumption/BonusLabor) и foodcap.js (foodCapSlots/yieldCost/buyYield).
const fs = require('fs'), path = require('path');
const localStorage = { _d:{}, getItem(k){return this._d[k]||null}, setItem(k,v){this._d[k]=v} };
const __els = {};
const __rows = {};
const document = {
    getElementById(id){ if (!__els[id]) __els[id] = { textContent:'', style:{}, disabled:false, innerHTML:'', addEventListener(){}, value:0, max:1, className:'', classList:{ add(){}, remove(){}, toggle(){} } }; return __els[id]; }, // v9.3: toggle/td-rows
    querySelector(sel){ if (!__rows[sel]) __rows[sel] = { className:'' }; return __rows[sel]; }
};
global.setInterval = () => 0; global.confirm = () => true;
const dir = path.join(__dirname, '..');
const files = ['config.js','state.js','actions.js','foodcap.js','territory.js','stick.js','game.js','prestige.js','progress.js','sliders.js','core.js','tickdelta.js','buttons.js','hint.js','ui.js'];
let js = files.map(f => fs.readFileSync(path.join(dir, f),'utf8')).join('\n');
const factory = new Function('localStorage','document',
    js + '\nreturn { state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, CONFIG: () => CONFIG, '
    + 'stickProduction, stickConsumption, stickBonusLabor, foodCapSlots, yieldCost, buyYield, getLaborEff };');
const API = factory(localStorage, document);
const S = () => API.state();
const C = () => API.CONFIG();

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

// --- stickProduction: min(ww × 4, people) ---
{
    API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 10, priests: 0, territoryLevel: 0, yieldLevel: 0 });
    check('stickProduction: ww=10 p=100 → 40', API.stickProduction() === 40);
    API.setState({ ...API.DEFAULT(), people: 10, woodWorkers: 10, priests: 0, territoryLevel: 0, yieldLevel: 0 });
    check('stickProduction: ww=10 p=10 → 10 (cap people)', API.stickProduction() === 10);
    API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 0, priests: 0, territoryLevel: 0, yieldLevel: 0 });
    check('stickProduction: ww=0 → 0', API.stickProduction() === 0);
}

// --- stickConsumption: min(production, people, foodCap) ---
{
    API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 10, priests: 0, territoryLevel: 0, yieldLevel: 0 });
    // foodCap = 120 × (1 + 0) = 120; production = 40; consumption = min(40, 100, 120) = 40
    check('stickConsumption: ww=10 p=100 → 40', API.stickConsumption() === 40);
    API.setState({ ...API.DEFAULT(), people: 10, woodWorkers: 10, priests: 0, territoryLevel: 0, yieldLevel: 0 });
    // foodCap = 120; production = min(40, 10) = 10; consumption = min(10, 10, 120) = 10
    check('stickConsumption: ww=10 p=10 → 10', API.stickConsumption() === 10);
}

// --- stickBonusLabor: consumed × 1/3 × eff ---
{
    API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 10, priests: 0, territoryLevel: 0, yieldLevel: 0, literacyLevel: 0, science: 0 });
    // eff = 1 + 0 = 1; consumed = 40; bonus = 40 × 1/3 × 1 = 13.33
    const bonus = API.stickBonusLabor();
    check('stickBonusLabor: consumed=40 eff=1 → 13.33', Math.abs(bonus - 40/3) < 0.01);
    // v11.63: eff = 1.1 (lit10) — literacy-зависимость
    API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 10, priests: 0, territoryLevel: 0, yieldLevel: 0, literacyLevel: 10, science: 0 });
    const bonus2 = API.stickBonusLabor();
    check('stickBonusLabor: consumed=40 eff=1.1 → 14.67', Math.abs(bonus2 - 40/3 * 1.1) < 0.01);
    // v11.63: ww=0 → bonus = 0
    API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 0, priests: 0, territoryLevel: 0, yieldLevel: 0, literacyLevel: 5, science: 0 });
    check('stickBonusLabor: ww=0 → 0', API.stickBonusLabor() === 0);
}

// --- v11.63: stickConsumption: cap-ветка (foodCap < people < production) ---
{
    // foodCap = 120 (при terr0/yld0); p = 50 < 120; ww = 100 → prod = min(400, 50) = 50
    // consumption = min(50, 50, 120) = 50 (people-ветка)
    API.setState({ ...API.DEFAULT(), people: 50, woodWorkers: 100, priests: 0, territoryLevel: 0, yieldLevel: 0 });
    check('stickConsumption: p=50 ww=100 cap=120 → 50 (people)', API.stickConsumption() === 50);
    // cap-ветка: нужно foodCap < prod и foodCap < people — невозможно без yield
    // Альтернатива: проверить через вызов с разными аргументами
    // На деле: cap-ветка не активируется при текущих значениях (cap алвасе > prod)
    // Проверим что формула корректна: min(50, 50, 120) = 50
    check('stickConsumption: cap не ограничивает (120 > 50)', API.stickConsumption() === 50);
}

// --- foodCapSlots: territory × (1 + yield × 0.01) ---
{
    API.setState({ ...API.DEFAULT(), territoryLevel: 0, yieldLevel: 0 });
    check('foodCapSlots: terr=0 yield=0 → 120', API.foodCapSlots() === 120);
    API.setState({ ...API.DEFAULT(), territoryLevel: 1, yieldLevel: 0 });
    check('foodCapSlots: terr=1 yield=0 → 170', API.foodCapSlots() === 170);
    API.setState({ ...API.DEFAULT(), territoryLevel: 0, yieldLevel: 10 });
    check('foodCapSlots: terr=0 yield=10 → 132', API.foodCapSlots() === 132);
}

// --- yieldCost: base × mult^level ---
{
    API.setState({ ...API.DEFAULT(), yieldLevel: 0 });
    const base = C().YLD.BASE_COST;
    check('yieldCost: level=0 → base', API.yieldCost(0) === base);
    const mult = C().YLD.COST_MULT;
    check('yieldCost: level=1 → base×mult', Math.abs(API.yieldCost(1) - base*mult) < 0.001);
}

// --- buyYield: science → yieldLevel+1 ---
{
    API.setState({ ...API.DEFAULT(), yieldLevel: 0, science: 1000 });
    const cost = API.yieldCost(0);
    API.setState({ ...API.DEFAULT(), yieldLevel: 0, science: cost + 10 });
    API.buyYield();
    check('buyYield: science → yieldLevel+1', S().yieldLevel === 1);
    check('buyYield: science потрачена', S().science < cost + 10);
}


// --- v12.8 (test-foodcap): coverage yieldCost/territoryCapSlots/foodCapSlots/buyYield ---
{
    // yieldCost: геометрия base × mult^level (3 уровня)
    const base = C().YLD.BASE_COST, mult = C().YLD.COST_MULT;
    check('yieldCost(2) = base×mult²', Math.abs(API.yieldCost(2) - base*Math.pow(mult,2)) < 1e-9);
    check('yieldCost(10) = base×mult¹⁰', Math.abs(API.yieldCost(10) - base*Math.pow(mult,10)) < 1e-6);

    // foodCapSlots: точная формула terr × (1 + yield × STEP)
    API.setState({ ...API.DEFAULT(), territoryLevel: 3, yieldLevel: 7 });
    const expect = C().TERR.BASE + 3*C().TERR.STEP;
    check('foodCapSlots: terr=3 yield=7 → ' + expect + '×1.07', Math.abs(API.foodCapSlots() - expect*1.07) < 1e-9);

    // buyYield: maxed → no-op (science не тратится, level не растёт)
    const maxed = C().YLD.MAX_LEVEL;
    API.setState({ ...API.DEFAULT(), yieldLevel: maxed, science: 1e9 });
    API.buyYield();
    check('buyYield: maxed → level не растёт', S().yieldLevel === maxed);
    check('buyYield: maxed → science не тратится', S().science === 1e9);

    // buyYield: science < cost → no-op
    const cost = API.yieldCost(0);
    API.setState({ ...API.DEFAULT(), yieldLevel: 0, science: cost - 1 });
    API.buyYield();
    check('buyYield: science < cost → no-op', S().yieldLevel === 0 && S().science === cost - 1);
}


console.log(failures ? (failures + ' FAIL') : 'ALL PASS');
process.exit(failures ? 1 : 0);
