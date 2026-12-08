// v12.321: stick.js v4.0 edge-case boundary-тесты — E1-E25.
// Файл: js/tests/stick_v7_boundary.js
// Покрытые edge cases: дробные значения, overflow, NaN/Infinity, отрицательные, monotonicity, purity.
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, CONFIG: () => CONFIG, EPS: () => CONFIG.UI.EPSILON, stickProduction, stickConsumption, stickBonusLabor, foodCapSlots, getLaborEff }');

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

// E1: stickProduction — дробные woodWorkers
{
    API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 1.5, priests: 0, territoryLevel: 0, yieldLevel: 0 });
    // min(1.5 × 4, 100) = min(6, 100) = 6
    check('E1: stickProduction ww=1.5 p=100 → 6 (дробный ww)', API.stickProduction() === 6);
}

// E2: stickProduction — дробные people
{
    API.setState({ ...API.DEFAULT(), people: 10.7, woodWorkers: 10, priests: 0, territoryLevel: 0, yieldLevel: 0 });
    // min(40, 10.7) = 10.7 (people-limited, дробный p)
    check('E2: stickProduction ww=10 p=10.7 → 10.7 (дробный p)', API.stickProduction() === 10.7);
}

// E3: stickProduction — overflow (большие значения)
{
    API.setState({ ...API.DEFAULT(), people: 1e6, woodWorkers: 1e6, priests: 0, territoryLevel: 0, yieldLevel: 0 });
    // min(4e6, 1e6) = 1e6 (people-wall)
    check('E3: stickProduction ww=1e6 p=1e6 → 1e6 (overflow)', API.stickProduction() === 1e6);
}

// E4: stickProduction — NaN propagation
{
    API.setState({ ...API.DEFAULT(), people: NaN, woodWorkers: 10, priests: 0, territoryLevel: 0, yieldLevel: 0 });
    // min(40, NaN) = NaN
    check('E4: stickProduction p=NaN → NaN', Number.isNaN(API.stickProduction()));
}

// E5: stickProduction — Infinity propagation
{
    API.setState({ ...API.DEFAULT(), people: Infinity, woodWorkers: 10, priests: 0, territoryLevel: 0, yieldLevel: 0 });
    // min(40, Infinity) = 40
    check('E5: stickProduction p=Inf → 40 (PER_WORKER)', API.stickProduction() === 40);
}

// E6: stickProduction — отрицательные ww
{
    API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: -5, priests: 0, territoryLevel: 0, yieldLevel: 0 });
    // min(-20, 100) = -20
    check('E6: stickProduction ww=-5 p=100 → -20 (отрицательный ww)', API.stickProduction() === -20);
}

// E7: stickConsumption — все 3 ветки min() с дробными значениями
{
    API.setState({ ...API.DEFAULT(), people: 50.5, woodWorkers: 15.2, priests: 0, territoryLevel: 0, yieldLevel: 0 });
    // prod = min(60.8, 50.5) = 50.5; cons = min(50.5, 50.5, 120) = 50.5
    check('E7: stickConsumption дробные ww=15.2 p=50.5 → 50.5', API.stickConsumption() === 50.5);
}

// E8: stickConsumption — production=0 при ww=0
{
    API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 0, priests: 0, territoryLevel: 0, yieldLevel: 0 });
    // prod=0 → cons=0
    check('E8: stickConsumption ww=0 → 0', API.stickConsumption() === 0);
}

// E9: stickConsumption — people=0
{
    API.setState({ ...API.DEFAULT(), people: 0, woodWorkers: 10, priests: 0, territoryLevel: 0, yieldLevel: 0 });
    // prod=min(40, 0)=0 → cons=0
    check('E9: stickConsumption p=0 → 0', API.stickConsumption() === 0);
}

// E10: stickConsumption — boundary: production=people=foodCap
{
    // terr0 yld0 → cap=120; ww=30 → prod=min(120, 120)=120; p=120
    API.setState({ ...API.DEFAULT(), people: 120, woodWorkers: 30, priests: 0, territoryLevel: 0, yieldLevel: 0 });
    // cons = min(120, 120, 120) = 120
    check('E10: stickConsumption prod=people=cap=120 → 120', API.stickConsumption() === 120);
}

// E11: stickBonusLabor — eff=1.0 (base, literacy=0)
{
    API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 10, priests: 0, territoryLevel: 0, yieldLevel: 0, literacyLevel: 0 });
    // cons=min(40, 100, 120)=40; bonus=40×1/3×1.0=13.33
    const bonus = API.stickBonusLabor();
    check('E11: stickBonusLabor eff=1.0 → 40/3', Math.abs(bonus - 40/3) < 0.01);
}

// E12: stickBonusLabor — eff=1.01 (literacy=1)
{
    API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 10, priests: 0, territoryLevel: 0, yieldLevel: 0, literacyLevel: 1 });
    // cons=40; eff=1.0+0.01×1=1.01; bonus=40×1/3×1.01=13.47
    const bonus = API.stickBonusLabor();
    check('E12: stickBonusLabor eff=1.01 → 40.4/3', Math.abs(bonus - 40.4/3) < 0.01);
}

// E13: stickBonusLabor — consumed=0 → bonus=0
{
    API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 0, priests: 0, territoryLevel: 0, yieldLevel: 0, literacyLevel: 5 });
    // cons=0 → bonus=0 (не зависит от eff)
    check('E13: stickBonusLabor cons=0 → 0', API.stickBonusLabor() === 0);
}

// E14: stickBonusLabor — overflow (consumed=1e9)
{
    // terr=10, yld=10 → cap=170×1.01^9 ≈ 403; но для теста используем большие ww/p
    API.setState({ ...API.DEFAULT(), people: 1e9, woodWorkers: 1e9, priests: 0, territoryLevel: 0, yieldLevel: 0 });
    // prod=min(4e9, 1e9)=1e9; cons=min(1e9, 1e9, 120)=120 (cap-limited)
    // для overflow нужен cons>cap; используемterr9 yld9 → cap=170×1.01^8≈184
    API.setState({ ...API.DEFAULT(), people: 1e6, woodWorkers: 1e6, priests: 0, territoryLevel: 9, yieldLevel: 9 });
    const bonus = API.stickBonusLabor();
    // cons=cap≈184; bonus=184×1/3≈61.3
    check('E14: stickBonusLabor overflow cons=cap → finite', Number.isFinite(bonus) && bonus > 0);
}

// E15: Monotonicity — ww↑ → production↑ (до p)
{
    API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 10, priests: 0, territoryLevel: 0, yieldLevel: 0 });
    const p10 = API.stickProduction();
    API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 20, priests: 0, territoryLevel: 0, yieldLevel: 0 });
    const p20 = API.stickProduction();
    check('E15: stickProduction monotonic ww↑ → prod↑', p20 > p10);
}

// E16: Monotonicity — p↑ → production↑ (до ww×4)
{
    API.setState({ ...API.DEFAULT(), people: 10, woodWorkers: 10, priests: 0, territoryLevel: 0, yieldLevel: 0 });
    const p10 = API.stickProduction();
    API.setState({ ...API.DEFAULT(), people: 50, woodWorkers: 10, priests: 0, territoryLevel: 0, yieldLevel: 0 });
    const p50 = API.stickProduction();
    check('E16: stickProduction monotonic p↑ → prod↑', p50 > p10);
}

// E17: Monotonicity — production↑ → consumption↑
{
    API.setState({ ...API.DEFAULT(), people: 200, woodWorkers: 10, priests: 0, territoryLevel: 0, yieldLevel: 0 });
    // prod=min(40, 200)=40; cons=min(40, 200, 120)=40
    const c10 = API.stickConsumption();
    API.setState({ ...API.DEFAULT(), people: 200, woodWorkers: 20, priests: 0, territoryLevel: 0, yieldLevel: 0 });
    // prod=min(80, 200)=80; cons=min(80, 200, 120)=80
    const c20 = API.stickConsumption();
    check('E17: stickConsumption monotonic prod↑ → cons↑', c20 > c10);
}

// E18: Monotonicity — consumption↑ → bonus↑
{
    API.setState({ ...API.DEFAULT(), people: 200, woodWorkers: 10, priests: 0, territoryLevel: 0, yieldLevel: 0, literacyLevel: 0 });
    const b10 = API.stickBonusLabor();
    API.setState({ ...API.DEFAULT(), people: 200, woodWorkers: 20, priests: 0, territoryLevel: 0, yieldLevel: 0, literacyLevel: 0 });
    const b20 = API.stickBonusLabor();
    check('E18: stickBonusLabor monotonic cons↑ → bonus↑', b20 > b10);
}

// E19: Purity — функции не мутируют state
{
    API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 10, priests: 0, territoryLevel: 0, yieldLevel: 0 });
    const before = JSON.stringify(API.state());
    API.stickProduction();
    API.stickConsumption();
    API.stickBonusLabor();
    const after = JSON.stringify(API.state());
    check('E19: stick functions purity (state не мутирует)', before === after);
}

// E20: Idempotent — вызов ×2 → идентичный результат
{
    API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 15, priests: 0, territoryLevel: 0, yieldLevel: 0 });
    const p1 = API.stickProduction();
    const p2 = API.stickProduction();
    const c1 = API.stickConsumption();
    const c2 = API.stickConsumption();
    const b1 = API.stickBonusLabor();
    const b2 = API.stickBonusLabor();
    check('E20: stick functions idempotent ×2', p1 === p2 && c1 === c2 && b1 === b2);
}

// E21: CONFIG.STICK.PER_WORKER = 4
{
    const PER_WORKER = API.CONFIG().STICK.PER_WORKER;
    check('E21: CONFIG.STICK.PER_WORKER === 4', PER_WORKER === 4);
}

// E22: CONFIG.STICK.BONUS_FRACTION = 1/3
{
    const BONUS_FRACTION = API.CONFIG().STICK.BONUS_FRACTION;
    check('E22: CONFIG.STICK.BONUS_FRACTION === 1/3', Math.abs(BONUS_FRACTION - 1/3) < 0.001);
}

// E23: stickProduction — ww=0.5 (минимальный дробный)
{
    API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 0.5, priests: 0, territoryLevel: 0, yieldLevel: 0 });
    // min(2, 100) = 2
    check('E23: stickProduction ww=0.5 → 2 (минимальный дробный)', API.stickProduction() === 2);
}

// E24: stickConsumption — дробный cap (terr9 yld0 → cap=570×1=570, cons=570)
{
    API.setState({ ...API.DEFAULT(), people: 700, woodWorkers: 700, priests: 0, territoryLevel: 9, yieldLevel: 0 });
    // prod=min(2800, 700)=700; cap=570×(1+0.01×0)=570; cons=min(700, 700, 570)=570
    const cons = API.stickConsumption();
    const cap = API.foodCapSlots();
    check('E24: stickConsumption cap-limited → cap', Math.abs(cons - cap) < 0.1);
}

// E25: stickBonusLabor — дробный consumed и eff
{
    API.setState({ ...API.DEFAULT(), people: 50.5, woodWorkers: 15.2, priests: 0, territoryLevel: 0, yieldLevel: 0, literacyLevel: 2 });
    // prod=min(60.8, 50.5)=50.5; cons=50.5; eff=1.0+0.01×2=1.02; bonus=50.5×1/3×1.02=17.17
    const bonus = API.stickBonusLabor();
    check('E25: stickBonusLabor дробный cons+eff → 17.17', Math.abs(bonus - 17.17) < 0.1);
}

console.log('---');
console.log('stick_v7_boundary.js: ' + (failures === 0 ? 'ALL PASS' : failures + ' FAIL'));
process.exit(failures ? 1 : 0);
