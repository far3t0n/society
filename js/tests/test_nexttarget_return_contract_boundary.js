// test_nexttarget_return_contract_boundary.js (v12.466, P3 generated)
// nextTarget() (js/progress.js:12) return-контракт R1-R16.
// Gap: nexttarget_boundary/progress/tiebreak/buy_identity покрывают выбор min-cost и
// buy-ссылки (через includes()), но НЕ: точные имена 3 опций (=== не includes),
// свежесть объекта (новый литерал каждый вызов), структуру ровно 4 поля,
// purity (state не мутирован), science-независимость cost, idempotent-значения.
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ nextTarget, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, CONFIG, literacyCost, yieldCost, territoryCost }');

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

const base = (over) => ({ ...API.DEFAULT(), ...over });

// === R1-R3: точные имена 3 опций (строгое ===, не includes) ===
API.setState(base({}));
let t = API.nextTarget();
check('R1: default → name === "📚 грамотность" (строгое ===)', t.name === '📚 грамотность');

API.setState(base({ literacyLevel: API.CONFIG.LIT.MAX_LEVEL }));
t = API.nextTarget();
check('R2: lit maxed → name === "🌾 урожайность" (строгое ===)', t.name === '🌾 урожайность');

API.setState(base({ literacyLevel: API.CONFIG.LIT.MAX_LEVEL, yieldLevel: API.CONFIG.YLD.MAX_LEVEL }));
t = API.nextTarget();
check('R3: lit+yld maxed → name === "🌍 территория" (строгое ===)', t.name === '🌍 территория');

// === R4-R5: свежесть объекта — новый литерал каждый вызов ===
API.setState(base({}));
const t1 = API.nextTarget();
const t2 = API.nextTarget();
check('R4: t1 !== t2 (новый объект каждый вызов)', t1 !== t2);
check('R5: значения равны при идентичном state (name/cost/maxed)',
    t1.name === t2.name && t1.cost === t2.cost && t1.maxed === t2.maxed);

// === R6: структура ровно 4 поля ===
API.setState(base({}));
t = API.nextTarget();
const keys = Object.keys(t);
check('R6: ровно 4 поля (name/cost/maxed/buy)',
    keys.length === 4 && keys.includes('name') && keys.includes('cost') && keys.includes('maxed') && keys.includes('buy'));

// === R7-R8: purity — state не мутирован ===
API.setState(base({ literacyLevel: 3, yieldLevel: 1, territoryLevel: 2 }));
// cheapest = yld (120 < 10^3=1000 < 500×1.5^2=1125)
API.nextTarget();
API.nextTarget();
t = API.nextTarget();
check('R7: purity — cost === yieldCost(1) после 3 вызовов (уровни не мут)', t.cost === API.yieldCost(1));
check('R8: purity — lit=3/yld=1/terr=2 → cheapest = yld (120 < 1000 < 1125)',
    t.name === '🌾 урожайность');

// === R9-R10: science-независимость ===
API.setState(base({ science: 0 }));
const cost0 = API.nextTarget().cost;
API.setState(base({ science: 1000 }));
const cost1000 = API.nextTarget().cost;
check('R9: science=0 vs science=1000 → cost идентичен', cost0 === cost1000);
API.setState(base({ science: 1000 }));
t = API.nextTarget();
check('R10: science=1000 → lit всё равно cheapest (cost 1)', t.name === '📚 грамотность' && t.cost === 1);

// === R11: idempotent-значения ×3 ===
API.setState(base({ literacyLevel: 5 }));
const a1 = API.nextTarget();
const a2 = API.nextTarget();
const a3 = API.nextTarget();
check('R11: ×3 вызова → name/cost идентичны (не stale)',
    a1.name === a2.name && a2.name === a3.name && a1.cost === a3.cost);

// === R12-R13: maxed-поле всегда false в возврате ===
API.setState(base({ literacyLevel: 399 }));
t = API.nextTarget();
check('R12: lit=399 (near-max) → maxed === false', t.maxed === false);
API.setState(base({ literacyLevel: API.CONFIG.LIT.MAX_LEVEL - 1, yieldLevel: API.CONFIG.YLD.MAX_LEVEL - 1 }));
t = API.nextTarget();
check('R13: yld=MAX-1 → maxed === false (последний уровень не "maxed")', t.maxed === false);

// === R14: tie-break stable-sort (lit=2 cost 100 == yld=0 cost 100 → lit) ===
API.setState(base({ literacyLevel: 2, yieldLevel: 0 }));
t = API.nextTarget();
check('R14: tie lit=2 (100) vs yld=0 (100) → lit wins (push order)',
    t.name === '📚 грамотность' && t.cost === 100);

// === R15: все maxed → ровно null ===
API.setState(base({ literacyLevel: API.CONFIG.LIT.MAX_LEVEL, yieldLevel: API.CONFIG.YLD.MAX_LEVEL, territoryLevel: API.CONFIG.TERR.MAX_LEVEL }));
check('R15: все maxed → === null (строгое, не undefined/не {})', API.nextTarget() === null);

// === R16: cost-формула 1:1 с обёртками ×3 уровня ===
API.setState(base({ literacyLevel: 4, yieldLevel: 2, territoryLevel: 1 }));
t = API.nextTarget();
check('R16a: lit=4 → cost === literacyCost(4)', API.literacyCost(4) === Math.pow(10, 4));
API.setState(base({ literacyLevel: API.CONFIG.LIT.MAX_LEVEL, yieldLevel: 2, territoryLevel: 1 }));
t = API.nextTarget();
check('R16b: yld=2 → cost === yieldCost(2)', t.cost === API.yieldCost(2));
API.setState(base({ literacyLevel: API.CONFIG.LIT.MAX_LEVEL, yieldLevel: API.CONFIG.YLD.MAX_LEVEL, territoryLevel: 1 }));
t = API.nextTarget();
check('R16c: terr=1 → cost === territoryCost(1)', t.cost === API.territoryCost(1));

console.log(failures === 0 ? 'ALL PASS' : failures + ' FAILURES');
process.exit(failures === 0 ? 0 : 1);