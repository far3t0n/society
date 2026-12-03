// v12.148 (ui-tick-delta-signals): #tick (core) — Δ-сигнал тика, паттерн td-d-people (renderCorePeople).
// v12.92/v12.93-контракт: tick → '+1' pos-бейдж (Δ=1, posOnly), noTick → '' (не '—' — posOnly).
// td-d-tick (тик-панель) — TD_ROWS (v12.129): Δ = state.tick − lastTick.tick (паттерн td-d-people):
// tick → '+1' pos, noTick → '' (posOnly), stale (manual lastTick) → Δ = разность.
// snapshot.tick — единая точка (freshLastTick/snapshot: tick = state.tick, паттерн people/science).
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, tick: gameTick, ui: updateUI, renderCoreTick, lastTick: () => lastTick, setLastTick: lt => { lastTick = lt; }, EPS: () => CONFIG.UI.EPSILON }');
const els = API.__els;

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

// T1: tick → core #tick = '+1' pos-бейдж (паттерн people-d), td-d-tick = '+1' pos
// (lastTick.tick = state.tick−1 — после тика snapshot обновлён, Δ = 1)
{
    API.setState({ ...API.DEFAULT(), tick: 4 });
    API.setLastTick({ science: 0, people: 100, tick: 4, net: 0, produced: 120, consumption: 100 }); // lastTick.tick = 4 (перед тиком)
    API.tick(); // gameTick: state.tick 4→5, updateUI, snapshot tick=5
    check('T1: core #tick = 5 (tick, fmtTick)', els['tick'].textContent === '5');
    check('T1: core #tick — pos-бейдж (st-delta pos)', els['tick'].className === 'st-delta pos');
    check('T1: td-d-tick = +1 (тик-панель, Δ = 5−4)', els['td-d-tick'].textContent === '+1');
    check('T1: td-d-tick — pos-бейдж', els['td-d-tick'].className === 'td-delta pos');
}

// T2: noTick → td-d-tick = '' (posOnly: Δ=0 → пусто); core #tick = '+1' (статичный сигнал, v11.19)
{
    API.setState({ ...API.DEFAULT(), tick: 5 });
    API.ui(); // snapshot = state (tick=5)
    API.ui(); // noTick: Δ = 0
    check('T2: td-d-tick noTick → пусто (posOnly, Δ=0)', els['td-d-tick'].textContent === '');
    check('T2: core #tick noTick → 5 (state.tick, fmtTick)', els['tick'].textContent === '5');
}

// T3: stale lastTick (manual) → td-d-tick = Δ = state.tick − lastTick.tick
{
    API.setState({ ...API.DEFAULT(), tick: 12 });
    API.setLastTick({ science: 0, people: 100, tick: 7, net: 0, produced: 120, consumption: 100 });
    API.ui();
    check('T3: stale lastTick → td-d-tick = +5 (Δ = 12−7)', els['td-d-tick'].textContent === '+5');
}

// T4: snapshot.tick — единая точка: freshLastTick() и snapshot() — tick = state.tick
{
    API.setState({ ...API.DEFAULT(), tick: 0 });
    API.ui(); // snapshot tick=0
    API.tick();
    check('T4: snapshot.tick = state.tick после тика', API.lastTick().tick === 1 && API.state().tick === 1);
}

console.log('---');
console.log('tickdelta_signals.js: ' + (failures === 0 ? 'ALL PASS' : failures + ' FAIL'));
process.exit(failures ? 1 : 0);
