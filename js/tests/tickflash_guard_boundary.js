// v12.311 (test-tickflash-guard-boundary): tickFlash() guard resetTickCycle + gameTick orchestration.
// Gap: main_tickflash.js/tickflash_cycle_integration.js — прямые вызовы tickFlash,
// но НЕ gameTick без tick-cycle.js (guard typeof resetTickCycle, v12.202).
// T1-T8: guard-контракт, DOM-эффекты pulse, saveState/updateUI side-effects.

const { makeAPI } = require('./test_env.js');

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

// === T1: gameTick() без tick-cycle.js → tickFlash не падает (guard typeof resetTickCycle) ===
{
    const API = makeAPI(['main.js'], '{ state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, tick: gameTick }');
    API.setState({ ...API.DEFAULT(), people: 100, tick: 0 });
    try {
        API.tick();
        check('T1: gameTick() без tick-cycle.js — не падает (guard работает)', true);
        check('T1: tick++ (0→1)', API.state().tick === 1);
    } catch (e) {
        check('T1: gameTick() без tick-cycle.js — НЕ падает', false, e.message);
    }
}

// === T2: gameTick() ×3 без tick-cycle.js → tick 1→2→3, все вызовы OK ===
{
    const API = makeAPI(['main.js'], '{ state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, tick: gameTick }');
    API.setState({ ...API.DEFAULT(), people: 100, tick: 0 });
    API.tick();
    check('T2a: tick=1 после 1-го вызова', API.state().tick === 1);
    API.tick();
    check('T2b: tick=2 после 2-го вызова', API.state().tick === 2);
    API.tick();
    check('T2c: tick=3 после 3-го вызова', API.state().tick === 3);
}

// === T3: gameTick() с tick-cycle.js → resetTickCycle вызван (animationPlayState running) ===
{
    const API = makeAPI(['tick-cycle.js', 'main.js'], '{ tickFlash, gameTick }');
    const els = API.__els;
    const paint = els['tick-cycle-paint'];
    const hand = els['tick-cycle-hand'];
    // сброс перед тестом
    paint.style.animationPlayState = '';
    hand.style.animationPlayState = '';
    API.gameTick();
    check('T3a: gameTick → resetTickCycle (paint.animationPlayState = running)',
        paint.style.animationPlayState === 'running');
    check('T3b: gameTick → resetTickCycle (hand.animationPlayState = running)',
        hand.style.animationPlayState === 'running');
    check('T3c: resetTickCycle side-effect (paint dashoffset=565)',
        paint.style.strokeDashoffset === '565');
}

// === T4: throw-path #tick-panel → tickFlash throw ДО resetTickCycle (guard не помогает) ===
{
    const API = makeAPI(['tick-cycle.js', 'main.js'], '{ tickFlash }');
    const realGE = API.document.getElementById;
    API.document.getElementById = (id) => (id === 'tick-panel' ? null : realGE(id));
    let threw = false;
    try { API.tickFlash(); } catch (e) { threw = e.message.includes('нет #tick-panel'); }
    check('T4: tickFlash throw #tick-panel (guard resetTickCycle не помогает)', threw);
    API.document.getElementById = realGE;
}

// === T5: tickFlash без resetTickCycle → DOM-эффекты (pulse) работают ===
{
    const API = makeAPI(['main.js'], '{ tickFlash }');
    const els = API.__els;
    els['tick-panel'].added = []; // сброс
    API.tickFlash();
    check('T5a: tickFlash #tick-panel pulse tick-flash',
        els['tick-panel'].added.includes('tick-flash'));
    check('T5b: tickFlash externals (#tick) pulse tick-pulse',
        els['tick'].added.includes('tick-pulse'));
    check('T5c: tickFlash externals (#hex-home) pulse tick-pulse',
        els['hex-home'].added.includes('tick-pulse'));
}

// === T6: idempotent gameTick ×2 → tick-flash класс на #tick-panel ===
{
    const API = makeAPI(['main.js'], '{ state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, tick: gameTick }');
    const els = API.__els;
    API.setState({ ...API.DEFAULT(), people: 100, tick: 0 });
    els['tick-panel'].added = [];
    API.tick();
    API.tick();
    // pulse remove→add ×2 — класс должен быть добавлен ≥2 раз
    const flashCount = els['tick-panel'].added.filter(c => c === 'tick-flash').length;
    check('T6: gameTick ×2 → tick-flash добавлен ≥2 (pulse reflow-restart)', flashCount >= 2);
}

// === T7: saveState после gameTick (контракт v12.2) ===
{
    const API = makeAPI(['main.js'], '{ state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, tick: gameTick }');
    API.setState({ ...API.DEFAULT(), people: 100, tick: 0, science: 0 });
    API.tick();
    // saveState вызван внутри gameTick → localStorage._d содержит сохранённый state
    const saved = Object.values(API.localStorage._d)[0];
    let parsed = null;
    try { parsed = JSON.parse(saved); } catch (e) { /* no-op */ }
    check('T7: saveState вызван после gameTick (save в localStorage, tick=1)',
        parsed !== null && parsed.tick === 1);
}

// === T8: updateUI после gameTick (#people обновлён) ===
{
    const API = makeAPI(['main.js'], '{ state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, tick: gameTick }');
    const els = API.__els;
    API.setState({ ...API.DEFAULT(), people: 100, tick: 0 });
    els['people'].textContent = ''; // сброс
    API.tick();
    check('T8: updateUI #people обновлён после gameTick',
        els['people'].textContent.length > 0);
}

console.log('---');
console.log('tickflash_guard_boundary.js: ' + (failures === 0 ? 'ALL PASS' : failures + ' FAIL'));
process.exit(failures ? 1 : 0);