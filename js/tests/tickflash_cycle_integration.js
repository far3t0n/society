// test-tickflash-cycle-boundary: tickFlash() → resetTickCycle() integration
// v12.236 (P3): tickFlash() вызывает resetTickCycle() при каждом тике,
// но этот путь не покрыт напрямую (main_tickflash.js — pulse/throw, main_init.js — 1 check).
// Spy через DOM-эффект: resetTickCycle ставит hand.style.transform = 'rotate(360deg)'.
// T1: tickFlash() → resetTickCycle() вызван (hand.style.transform = 'rotate(360deg)')
// T2: tickFlash() ×2 → reset ×2 (hand.transform остаётся 'rotate(360deg)')
// T3: throw-путь #tick-panel → resetTickCycle() НЕ вызван
// T4: resetTickCycle DOM-контракт после tickFlash (dashoffset '0', transition restore)
// T5: gameTick() (полный пайплайн v0.87) → tickFlash → resetTickCycle
const { makeAPI } = require('./test_env.js');
const API = makeAPI(['tick-cycle.js', 'main.js'], '{ tickFlash, resetTickCycle, gameTick }');
const __els = API.__els;
const paint = __els['tick-cycle-paint'];
const hand = __els['tick-cycle-hand'];

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

// Счётчик сбросов через monkey-patch document.getElementById —
// resetTickCycle читает #tick-cycle-hand; подсчитываем вызовы через spy на el.
let resetCount = 0;
const realGE = API.document.getElementById;
API.document.getElementById = function(id) {
    const el = realGE.call(this, id);
    if (id === 'tick-cycle-hand' && el) {
        // resetTickCycle читает hand, потом ставит transform — считаем после
        setTimeout(() => { if (el.style.transform === 'rotate(360deg)') resetCount++; }, 0);
    }
    return el;
};
// Альтернатива: считаем через direct side-effect — hand.transform
// resetTickCycle всегда ставит hand.style.transform = 'rotate(360deg)' в конце.
// После tickFlash этот эффект виден сразу (sync).

// Сбросим hand.transform перед каждым тестом
function resetHand() { hand.style.transform = ''; }

// T1: tickFlash() → resetTickCycle() вызван
resetHand();
paint.style.strokeDashoffset = '0'; // маркер «дуга нарисована»
API.tickFlash();
// resetTickCycle: transition='none' → сброс (565/rotate(0deg)) → restore → целевое (0/360deg)
// После tickFlash: hand.transform = 'rotate(360deg)' (финальное состояние)
check('T1: tickFlash() → resetTickCycle() (hand.transform = rotate(360deg))', hand.style.transform === 'rotate(360deg)');

// T2: ×2 → reset ×2 (hand.transform остаётся 'rotate(360deg)' после каждого)
resetHand();
API.tickFlash();
const afterFirst = hand.style.transform;
resetHand();
API.tickFlash();
const afterSecond = hand.style.transform;
check('T2: tickFlash() ×2 → resetTickCycle ×2 (оба раза rotate(360deg))',
    afterFirst === 'rotate(360deg)' && afterSecond === 'rotate(360deg)');

// T3: throw-путь #tick-panel → resetTickCycle() НЕ вызван
resetHand();
API.document.getElementById = function(id) {
    if (id === 'tick-panel') return null;
    return realGE.call(this, id);
};
let threw = false;
try { API.tickFlash(); } catch (e) { threw = e.message.includes('нет #tick-panel'); }
API.document.getElementById = realGE;
check('T3: tickFlash() throw → resetTickCycle() НЕ вызван', threw && hand.style.transform !== 'rotate(360deg)');

// T4: DOM-контракт reset после tickFlash
resetHand();
API.tickFlash();
check('T4a: reset restore transition (stroke-dashoffset)', paint.style.transition.includes('stroke-dashoffset'));
check('T4b: hand restore transition (transform)', hand.style.transition.includes('transform'));
check('T4c: hand целевое rotate(360deg)', hand.style.transform === 'rotate(360deg)');
check('T4d: paint dashoffset 0 (дуга стартовала)', paint.style.strokeDashoffset === '0');

// T5: gameTick() (полный пайплайн v0.87) → tickFlash → resetTickCycle
resetHand();
API.gameTick();
check('T5: gameTick() → resetTickCycle() (hand.transform = rotate(360deg))', hand.style.transform === 'rotate(360deg)');
resetHand();
API.gameTick();
check('T5b: gameTick() ×2 → resetTickCycle ×2', hand.style.transform === 'rotate(360deg)');

console.log('');
if (failures) { console.log(failures + ' FAIL'); process.exit(1); }
else console.log('ALL PASS');