// v12.450 (test-territorycapslots-boundary): territoryCapSlots() (js/foodcap.js:13) 0 прямых unit-тестов
// (только transitively через foodCapSlots F7/F8 и 13 других файлов).
// Boundary-тесты T1-T15: базовая формула, отрицательные/дробные/overflow levels, NaN/Infinity,
// монотонность, идемпотентность, чистая функция (не мутирует CONFIG).
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ CONFIG, territoryCapSlots }');

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

const EPS = API.CONFIG.UI.EPSILON;
const approx = (a, b) => Math.abs(a - b) < EPS;

// === T1: terr0 = BASE (120) ===
check('T1: terr0 = 120', API.territoryCapSlots(0) === 120);

// === T2: terr1 = 120 + 50 = 170 ===
check('T2: terr1 = 170', API.territoryCapSlots(1) === 170);

// === T3: terr5 = 120 + 50×5 = 370 ===
check('T3: terr5 = 370', API.territoryCapSlots(5) === 370);

// === T4: terr10 = 120 + 50×10 = 620 (максимум, MAX_LEVEL) ===
check('T4: terr10 = 620', API.territoryCapSlots(10) === 620);

// === T5: terr-1 = 120 + 50×(-1) = 70 (отрицательный, формула без guard) ===
check('T5: terr-1 = 70', API.territoryCapSlots(-1) === 70);

// === T6: terr=0.5 (дробный) = 120 + 50×0.5 = 145 ===
check('T6: terr0.5 = 145', approx(API.territoryCapSlots(0.5), 145));

// === T7: terr=0.001 (очень малый дробный) = 120 + 50×0.001 = 120.05 ===
check('T7: terr0.001 = 120.05', approx(API.territoryCapSlots(0.001), 120.05));

// === T8: terr=100 (за MAX_LEVEL, формула без clamp) = 120 + 50×100 = 5120 ===
check('T8: terr100 = 5120', API.territoryCapSlots(100) === 5120);

// === T9: terr=null (coercion: 120 + null×50 = 120 + 0 = 120) ===
check('T9: terr null = 120', API.territoryCapSlots(null) === 120);

// === T10: terr=undefined (coercion: 120 + undefined×50 = NaN) ===
check('T10: terr undefined = NaN', Number.isNaN(API.territoryCapSlots(undefined)));

// === T11: terr=Infinity ===
check('T11: terr Infinity = Infinity', API.territoryCapSlots(Infinity) === Infinity);

// === T12: terr=-Infinity ===
check('T12: terr -Infinity = -Infinity', API.territoryCapSlots(-Infinity) === -Infinity);

// === T13: Монотонность terr↑ → cap↑ ===
{
    const cap3 = API.territoryCapSlots(3);
    const cap4 = API.territoryCapSlots(4);
    const cap5 = API.territoryCapSlots(5);
    check('T13: cap increases with terr', cap3 < cap4 && cap4 < cap5);
}

// === T14: Idempotent ×2 ===
{
    const cap1 = API.territoryCapSlots(7);
    const cap2 = API.territoryCapSlots(7);
    check('T14: idempotent', cap1 === cap2);
}

// === T15: Чистая функция (не мутирует CONFIG/state) ===
{
    const before = JSON.stringify(API.CONFIG);
    API.territoryCapSlots(8);
    const after = JSON.stringify(API.CONFIG);
    check('T15: pure function (CONFIG unchanged)', before === after);
}

console.log(`\n=== test-territorycapslots-boundary: ${15 - failures} PASS, ${failures} FAIL ===`);
process.exit(failures > 0 ? 1 : 0);