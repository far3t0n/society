// test-tickflash-cycle-boundary: tickFlash() → resetTickCycle() integration
// v12.236 (P3): tickFlash() вызывает resetTickCycle() при каждом тике,
// но этот путь не покрыт напрямую (main_tickflash.js — pulse/throw, main_init.js — 1 check).
// v12.274 (bug-tick-cycle-transition P0): transition → animation infinite; reset синхронизирует через animation-play-state.
// Spy через DOM-эффект: resetTickCycle ставит hand.style.animationPlayState = 'running'.
// T1: tickFlash() → resetTickCycle() вызван (hand.style.animationPlayState = 'running')
// T2: tickFlash() ×2 → reset ×2 (hand.animationPlayState остаётся 'running')
// T3: throw-путь #tick-panel → resetTickCycle() НЕ вызван
// T4: resetTickCycle DOM-контракт после tickFlash (dashoffset '565', animationPlayState 'running')
// T5: gameTick() (полный пайплайн v0.87) → tickFlash → resetTickCycle
const { makeAPI } = require('./test_env.js');
const API = makeAPI(['tick-cycle.js', 'main.js'], '{ tickFlash, resetTickCycle, gameTick, invalidateMainDomCache }');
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
        // resetTickCycle читает hand, потом ставит animationPlayState — считаем после
        setTimeout(() => { if (el.style.animationPlayState === 'running') resetCount++; }, 0);
    }
    return el;
};
// Альтернатива: считаем через direct side-effect — hand.animationPlayState
// resetTickCycle всегда ставит hand.style.animationPlayState = 'running' в конце.
// После tickFlash этот эффект виден сразу (sync).

// Сбросим hand.animationPlayState перед каждым тестом
function resetHand() { hand.style.animationPlayState = ''; }

// T1: tickFlash() → resetTickCycle() вызван
resetHand();
paint.style.strokeDashoffset = '0'; // маркер «дуга нарисована»
API.tickFlash();
// resetTickCycle: animationPlayState='paused' → сброс (565/rotate(0deg)) → reflow → 'running'
// После tickFlash: hand.animationPlayState = 'running' (финальное состояние)
check('T1: tickFlash() → resetTickCycle() (hand.animationPlayState = running)', hand.style.animationPlayState === 'running');

// T2: ×2 → reset ×2 (hand.animationPlayState остаётся 'running' после каждого)
resetHand();
API.tickFlash();
const afterFirst = hand.style.animationPlayState;
resetHand();
API.tickFlash();
const afterSecond = hand.style.animationPlayState;
check('T2: tickFlash() ×2 → resetTickCycle ×2 (оба раза running)',
    afterFirst === 'running' && afterSecond === 'running');

// T3: throw-путь #tick-panel → resetTickCycle() НЕ вызван
resetHand();
API.invalidateMainDomCache(); // v12.404: сброс кэша перед throw-тестом
API.document.getElementById = function(id) {
    if (id === 'tick-panel') return null;
    return realGE.call(this, id);
};
let threw = false;
try { API.tickFlash(); } catch (e) { threw = e.message.includes('нет #tick-panel'); }
API.document.getElementById = realGE;
check('T3: tickFlash() throw → resetTickCycle() НЕ вызван', threw && hand.style.animationPlayState !== 'running');

// T4: DOM-контракт reset после tickFlash
resetHand();
API.invalidateMainDomCache(); // v12.404: сброс кэша перед happy-path
API.tickFlash();
check('T4a: reset animationPlayState running (paint)', paint.style.animationPlayState === 'running');
check('T4b: reset animationPlayState running (hand)', hand.style.animationPlayState === 'running');
check('T4c: hand rotate(0deg) (reflow сброс)', hand.style.transform === 'rotate(0deg)');
check('T4d: paint dashoffset 565 (reflow сброс)', paint.style.strokeDashoffset === '565');

// T5: gameTick() (полный пайплайн v0.87) → tickFlash → resetTickCycle
resetHand();
API.invalidateMainDomCache(); // v12.404: сброс кэша перед happy-path
API.gameTick();
check('T5: gameTick() → resetTickCycle() (hand.animationPlayState = running)', hand.style.animationPlayState === 'running');
resetHand();
API.invalidateMainDomCache(); // v12.404: сброс кэша перед happy-path
API.gameTick();
check('T5b: gameTick() ×2 → resetTickCycle ×2', hand.style.animationPlayState === 'running');

console.log('');
if (failures) { console.log(failures + ' FAIL'); process.exit(1); }
else console.log('ALL PASS');