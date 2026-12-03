// v12.150 (test-core-tick-delta-boundary): core-#tick Δ-контракт (v12.148 ui-tick-delta-signals):
// renderCoreTick — #tick = tdDeltaCell (Δ=1 pos-бейдж = className 'st-delta pos', posOnly) +
// text = номер тика (fmtTick, паттерн tickdelta_signals T1: '5' + st-delta pos — signal в классе).
// tickdelta_signals.js покрывает td-d-tick (тик-панель) + snapshot.tick; core-#tick (классы/
// noTick/zero-бейдж/номер) — без dedicated-тестов (core_render_boundary P6 — только номер, noTick undefined).
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, ui: updateUI, setLastTick: lt => { lastTick = lt; }, renderCoreTick, tdDeltaCell, EPS: () => CONFIG.UI.EPSILON }');
const els = API.__els;

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

// T1: tick (noTick=false) → #tick: text = номер, class 'st-delta pos' (pos-бейдж, posOnly: Δ=1 > 0)
{
    API.setState({ ...API.DEFAULT(), tick: 5 });
    API.renderCoreTick(false);
    check('T1: renderCoreTick(false) → text=5 + st-delta pos', els['tick'].textContent === '5' && els['tick'].className === 'st-delta pos');
}

// T2: noTick → class 'st-delta' (без pos/zero — паттерн v12.92: noTick → ''-бейдж), text = номер
{
    API.setState({ ...API.DEFAULT(), tick: 5 });
    API.renderCoreTick(true);
    check('T2: renderCoreTick(true) noTick → text=5 + без бейджа', els['tick'].textContent === '5' && els['tick'].className === 'st-delta');
}

// T3: Δ=0 (не 1) → zero-бейдж (tdDeltaCell: on=false → 'zero', v12.93)
{
    API.setState({ ...API.DEFAULT(), tick: 5 });
    API.tdDeltaCell('tick', 0, API.EPS(), true, 'st-delta', false);
    check('T3: tdDeltaCell(0) → zero-бейдж (Δ=0, не pos)', els['tick'].className === 'st-delta zero');
}

// T4: номер = fmtTick(state.tick) (12345 → "12345"), бейдж-класс не ломает номер
{
    API.setState({ ...API.DEFAULT(), tick: 12345 });
    API.renderCoreTick(false);
    check('T4: renderCoreTick → text=12345 (fmtTick)', els['tick'].textContent === '12345');
}

// T5: updateUI noTick (tick = lastTick.tick) → #tick: text = номер, без pos-бейджа (через renderCore)
{
    API.setLastTick({ science: 0, people: 100, tick: 7, net: 0, produced: 120, consumption: 100 });
    API.setState({ ...API.DEFAULT(), tick: 7 });
    API.ui(); // noTick: state.tick === lastTick.tick
    check('T5: updateUI noTick → text=7 + без бейджа (через renderCore)', els['tick'].textContent === '7' && els['tick'].className === 'st-delta');
}

// T6: updateUI tick (state.tick > lastTick.tick) → pos-бейдж возвращается (через renderCore)
{
    API.setLastTick({ science: 0, people: 100, tick: 7, net: 0, produced: 120, consumption: 100 });
    API.setState({ ...API.DEFAULT(), tick: 8 });
    API.ui(); // tick: 8 > 7
    check('T6: updateUI tick → text=8 + st-delta pos (через renderCore)', els['tick'].textContent === '8' && els['tick'].className === 'st-delta pos');
}

console.log('---');
console.log('core_tick_delta_boundary.js: ' + (failures === 0 ? 'ALL PASS' : failures + ' FAIL'));
process.exit(failures ? 1 : 0);
