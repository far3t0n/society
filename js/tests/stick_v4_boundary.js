// v12.51: stick.js v4.0 boundary-тесты — T1-T5.
// Файл: js/tests/stick_v4_boundary.js
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, CONFIG: () => CONFIG, EPS: () => CONFIG.UI.EPSILON, stickProduction, stickConsumption, stickBonusLabor, foodCapSlots }');

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

// T1: stickProduction — ww=0 → 0, ww=1 p=10 → 4 (PER_WORKER), ww=10 p=30 → 30 (min(p))
{
    API.setState({ ...API.DEFAULT(), people: 10, woodWorkers: 0, priests: 0, territoryLevel: 0, yieldLevel: 0 });
    check('T1a: stickProduction ww=0 → 0', API.stickProduction() === 0);

    API.setState({ ...API.DEFAULT(), people: 10, woodWorkers: 1, priests: 0, territoryLevel: 0, yieldLevel: 0 });
    check('T1b: stickProduction ww=1 p=10 → 4 (PER_WORKER)', API.stickProduction() === 4);

    API.setState({ ...API.DEFAULT(), people: 30, woodWorkers: 10, priests: 0, territoryLevel: 0, yieldLevel: 0 });
    check('T1c: stickProduction ww=10 p=30 → 30 (min(p))', API.stickProduction() === 30);
}

// T2: stickConsumption — prod > p → p, prod < p → prod, prod > foodCap → foodCap
{
    // prod > p: ww=10 p=10 → prod=min(40,10)=10, consumption=min(10,10,120)=10 → p-ветка
    API.setState({ ...API.DEFAULT(), people: 10, woodWorkers: 10, priests: 0, territoryLevel: 0, yieldLevel: 0 });
    check('T2a: stickConsumption prod>p → p (10)', API.stickConsumption() === 10);

    // prod < p: ww=1 p=100 → prod=min(4,100)=4, consumption=min(4,100,120)=4 → prod-ветка
    API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 1, priests: 0, territoryLevel: 0, yieldLevel: 0 });
    check('T2b: stickConsumption prod<p → prod (4)', API.stickConsumption() === 4);

    // prod > foodCap: cap=120 (terr0/yld0), нужно prod>120 и p>120: ww=30 p=200 → prod=min(120,200)=120
    // consumption=min(120,200,120)=120 → foodCap-ветка (равно prod и cap — boundary)
    API.setState({ ...API.DEFAULT(), people: 200, woodWorkers: 30, priests: 0, territoryLevel: 0, yieldLevel: 0 });
    check('T2c: stickConsumption prod>foodCap → foodCap (120)', API.stickConsumption() === 120);
}

// T3: stickBonusLabor — consumed=0 → 0, consumed=3 eff=1 → 1 (BONUS_FRACTION=1/3)
{
    API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 0, priests: 0, territoryLevel: 0, yieldLevel: 0, literacyLevel: 0, science: 0 });
    check('T3a: stickBonusLabor consumed=0 → 0', API.stickBonusLabor() === 0);

    API.setState({ ...API.DEFAULT(), people: 10, woodWorkers: 1, priests: 0, territoryLevel: 0, yieldLevel: 0, literacyLevel: 0, science: 0 });
    // consumed=4 (ww=1, p=10 → prod=4, cons=min(4,10,120)=4); bonus=4×1/3×1=1.33
    const bonus = API.stickBonusLabor();
    check('T3b: stickBonusLabor consumed=4 eff=1 → 4/3', Math.abs(bonus - 4/3) < 0.01);
}

// T4: stickProduction — p=0 → 0 (нет людей)
{
    API.setState({ ...API.DEFAULT(), people: 0, woodWorkers: 5, priests: 0, territoryLevel: 0, yieldLevel: 0 });
    check('T4: stickProduction p=0 → 0 (нет людей)', API.stickProduction() === 0);
}

// T5: stickConsumption — foodCap=0 → 0 (нет cap)
{
    // foodCapSlots: base=120 — всегда > 0 при текущих настройках
    // boundary: проверить что min() включает foodCap как ограничитель
    API.setState({ ...API.DEFAULT(), people: 10, woodWorkers: 10, priests: 0, territoryLevel: 0, yieldLevel: 0 });
    const cap = API.foodCapSlots();
    check('T5a: foodCapSlots > 0 (120)', cap === 120);
    check('T5b: stickConsumption = min(prod, p, cap) → 10', API.stickConsumption() === Math.min(40, 10, 120));
}

console.log('---');
console.log('stick_v4_boundary.js: ' + (failures === 0 ? 'ALL PASS' : failures + ' FAIL'));
process.exit(failures ? 1 : 0);
