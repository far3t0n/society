// test-stick-functions-direct-boundary.js
// P3: Прямые boundary-тесты для функций stick.js
// Функции: stickProduction(), stickConsumption(), stickBonusLabor()
// Gap: только косвенное тестирование через computeFood() в других boundary-тестах

const { makeAPI } = require('./test_env.js');

let pass = 0;
let fail = 0;

function check(name, condition) {
    if (condition) {
        pass++;
        console.log(`PASS ${name}`);
    } else {
        fail++;
        console.error(`FAIL ${name}`);
    }
}

// ============================================================================
// stickProduction() boundary tests
// ============================================================================

// P1: ww=0 → production=0
const API = makeAPI(null, `{
    state: state,
    setState: (s) => Object.assign(state, s),
    getState: () => state,
    resetState: () => { state = Object.assign({}, DEFAULT_STATE); },
    stickProduction: stickProduction,
    stickConsumption: stickConsumption,
    stickBonusLabor: stickBonusLabor,
    getLaborEff: () => getLaborEff(),
    foodCapSlots: foodCapSlots
}`);

API.setState({ woodWorkers: 0, people: 100 });
check('P1: stickProduction ww=0 → 0', API.stickProduction() === 0);

// P2: ww=10 → production=40 (10×4, PER_WORKER=4)
API.setState({ woodWorkers: 10, people: 100 });
check('P2: stickProduction ww=10 → 40', API.stickProduction() === 40);

// P3: ww=100 → production=400
API.setState({ woodWorkers: 100, people: 500 });
check('P3: stickProduction ww=100 → 400', API.stickProduction() === 400);

// P4: Ограничение people (ww=100, people=50 → 50)
API.setState({ woodWorkers: 100, people: 50 });
check('P4: stickProduction ww=100 people=50 → 50', API.stickProduction() === 50);

// P5: Ограничение people (ww=10, people=100 → 40)
API.setState({ woodWorkers: 10, people: 100 });
check('P5: stickProduction ww=10 people=100 → 40', API.stickProduction() === 40);

// P6: Дробные ww (1.5 → 6)
API.setState({ woodWorkers: 1.5, people: 100 });
check('P6: stickProduction ww=1.5 → 6', API.stickProduction() === 6);

// P7: Дробные ww (0.5 → 2)
API.setState({ woodWorkers: 0.5, people: 100 });
check('P7: stickProduction ww=0.5 → 2', API.stickProduction() === 2);

// P8: Дробные ww (100.5 → 402)
API.setState({ woodWorkers: 100.5, people: 500 });
check('P8: stickProduction ww=100.5 → 402', API.stickProduction() === 402);

// P9: Большие значения (ww=1000 → 4000)
API.setState({ woodWorkers: 1000, people: 5000 });
check('P9: stickProduction ww=1000 → 4000', API.stickProduction() === 4000);

// P10: Чистая функция (state не мутируется)
API.resetState();
API.setState({ woodWorkers: 10, people: 100 });
const stateBefore = JSON.parse(JSON.stringify(API.getState()));
API.stickProduction();
const stateAfter = JSON.parse(JSON.stringify(API.getState()));
check('P10: stickProduction purity', JSON.stringify(stateBefore) === JSON.stringify(stateAfter));

// P11: Idempotent (×2 вызова → тот же результат)
API.setState({ woodWorkers: 10, people: 100 });
const prod_p11 = API.stickProduction();
const prod_p11b = API.stickProduction();
check('P11: stickProduction idempotent', prod_p11 === prod_p11b);

// ============================================================================
// stickConsumption() boundary tests
// ============================================================================

// C1: Базовый случай (ww=10, people=100)
API.resetState();
API.setState({ woodWorkers: 10, people: 100 });
const prod_c1 = API.stickProduction();
const cons1 = API.stickConsumption();
check('C1: stickConsumption ww=10 people=100 → min(40,100,cap)', cons1 <= prod_c1 && cons1 <= 100);

// C2: Ограничение people (ww=10, people=30 → min(40,30)=30)
API.resetState();
API.setState({ woodWorkers: 10, people: 30 });
const cons2 = API.stickConsumption();
check('C2: stickConsumption ww=10 people=30 → 30', cons2 === 30);

// C3: Ограничение people (ww=10, people=20 → min(40,20,cap)=20)
API.setState({ woodWorkers: 10, people: 20 });
const cons3 = API.stickConsumption();
check('C3: stickConsumption ww=10 people=20 → 20', cons3 === 20);

// C4: cap=0 → consumption=0
API.resetState();
API.setState({ woodWorkers: 10, people: 0 });
const cons4 = API.stickConsumption();
check('C4: stickConsumption people=0 → 0', cons4 === 0);

// C5: cap<production (ww=10, people=50)
API.setState({ woodWorkers: 10, people: 50 });
const cons5 = API.stickConsumption();
check('C5: stickConsumption people=50 → cons≤production', cons5 <= API.stickProduction());

// C6: Дробные значения (ww=1.5, people=100)
API.resetState();
API.setState({ woodWorkers: 1.5, people: 100 });
const prod6 = API.stickProduction(); // 6
const cons6 = API.stickConsumption();
check('C6: stickConsumption ww=1.5 people=100 → min(6,100,cap)', cons6 <= prod6);

// C7: Дробные значения (ww=0.5, people=1)
API.setState({ woodWorkers: 0.5, people: 1 });
const cons7 = API.stickConsumption();
check('C7: stickConsumption ww=0.5 people=1 → min(2,1,cap)', cons7 === 1);

// C8: Чистая функция
API.resetState();
API.setState({ woodWorkers: 10, people: 100 });
const stateBefore8 = JSON.parse(JSON.stringify(API.getState()));
API.stickConsumption();
const stateAfter8 = JSON.parse(JSON.stringify(API.getState()));
check('C8: stickConsumption purity', JSON.stringify(stateBefore8) === JSON.stringify(stateAfter8));

// C9: Idempotent
API.setState({ woodWorkers: 10, people: 100 });
const cons9a = API.stickConsumption();
const cons9b = API.stickConsumption();
check('C9: stickConsumption idempotent', cons9a === cons9b);

// ============================================================================
// stickBonusLabor() boundary tests
// ============================================================================

// B1: Базовый случай (ww=10, eff=1.0 → consumed×1/3×1)
API.resetState();
API.setState({ woodWorkers: 10, people: 100 });
const cons10 = API.stickConsumption();
const bonus10 = API.stickBonusLabor();
// bonus = consumed × (1/3) × eff, eff=1.0 по умолчанию
check('B1: stickBonusLabor ww=10 → consumed×1/3', Math.abs(bonus10 - cons10 * (1/3)) < 0.001);

// B2: Базовый случай (consumed=0 → bonus=0)
API.resetState();
API.setState({ woodWorkers: 0, people: 100 });
const bonus11 = API.stickBonusLabor();
check('B2: stickBonusLabor ww=0 → 0', bonus11 === 0);

// B3: Базовый случай (people=0 → consumed=0 → bonus=0)
API.setState({ people: 0 });
const bonus12 = API.stickBonusLabor();
check('B3: stickBonusLabor people=0 → 0', bonus12 === 0);

// B4: Дробный eff (eff=1.01 → consumed×1/3×1.01)
API.resetState();
API.setState({ woodWorkers: 10, people: 100 });
const cons13 = API.stickConsumption();
const eff13 = API.getLaborEff();
const bonus13 = API.stickBonusLabor();
// eff=1.0 при literacy=0
check('B4: stickBonusLabor eff=1.0 → cons×1/3×1.0', Math.abs(bonus13 - cons13 * (1/3) * 1.0) < 0.001);

// B5: Чистая функция
API.resetState();
API.setState({ woodWorkers: 10, people: 100 });
const stateBefore14 = JSON.parse(JSON.stringify(API.getState()));
API.stickBonusLabor();
const stateAfter14 = JSON.parse(JSON.stringify(API.getState()));
check('B5: stickBonusLabor purity', JSON.stringify(stateBefore14) === JSON.stringify(stateAfter14));

// B6: Idempotent
API.setState({ woodWorkers: 10, people: 100 });
const bonus15a = API.stickBonusLabor();
const bonus15b = API.stickBonusLabor();
check('B6: stickBonusLabor idempotent', bonus15a === bonus15b);

// B7: Комбинация (ww=20, people=100 → bonus = cons×1/3)
API.resetState();
API.setState({ woodWorkers: 20, people: 100 });
const cons16 = API.stickConsumption();
const bonus16 = API.stickBonusLabor();
check('B7: stickBonusLabor ww=20 → cons×1/3', Math.abs(bonus16 - cons16 * (1/3)) < 0.001);

// B8: Комбинация (ww=50, people=100)
API.setState({ woodWorkers: 50, people: 100 });
const cons17 = API.stickConsumption();
const bonus17 = API.stickBonusLabor();
check('B8: stickBonusLabor ww=50 → cons×1/3', Math.abs(bonus17 - cons17 * (1/3)) < 0.001);

// B9: Монотонность (ww↑ → bonus↑ или =)
API.resetState();
API.setState({ woodWorkers: 10, people: 100 });
const bonus18a = API.stickBonusLabor();
API.setState({ woodWorkers: 20, people: 100 });
const bonus18b = API.stickBonusLabor();
check('B9: stickBonusLabor monotonicity ww↑', bonus18b >= bonus18a);

// B10: Монотонность (people↑ → bonus↑ или =)
API.resetState();
API.setState({ woodWorkers: 10, people: 50 });
const bonus19a = API.stickBonusLabor();
API.setState({ woodWorkers: 10, people: 100 });
const bonus19b = API.stickBonusLabor();
check('B10: stickBonusLabor monotonicity people↑', bonus19b >= bonus19a);

// ============================================================================
// Итого
// ============================================================================
console.log(`---\n${pass} PASS, ${fail} FAIL`);
if (fail > 0) {
    process.exit(1);
}