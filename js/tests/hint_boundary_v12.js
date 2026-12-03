// v12.53 (test-hint-branches-v12): hint.js — 4 boundary-теста T1-T4.
// hintMaxedAll/hintCapReached/hintReady — чистые функции (direct-вызов);
// renderHint — 3 ветки: ready / cap / maxed (H2/H3 из hint_branches.js, здесь — p≤cap ветка).
// CODING_RULES 4: тест на функцию. Фабрика из test_env.js.
const { makeAPI } = require('./test_env.js');

const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, renderHint, hintMaxedAll, hintCapReached, hintReady, nextTarget }');

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

// T1: hintMaxedAll — чистая функция, не зависит от state
{
    const txt = API.hintMaxedAll();
    check('T1: hintMaxedAll → "✅ Все апгрейды максимальны — деревня живёт сама"',
        txt === '✅ Все апгрейды максимальны — деревня живёт сама');
}

// T2: hintCapReached — p/cap + territory cue
{
    API.setState({ ...API.DEFAULT(), people: 130 });
    const txt = API.hintCapReached(120);
    check('T2: hintCapReached(120) @p=130 → "🧱 Деревня у упора: 130/120 — расширь территорию ↑"',
        txt === '🧱 Деревня у упора: 130/120 — расширь территорию ↑');
}

// T3: hintReady — name из nextTarget()
{
    const txt = API.hintReady({ name: '📚 грамотность' });
    check('T3: hintReady({name}) → "💡 📚 грамотность готова к покупке"',
        txt === '💡 📚 грамотность готова к покупке');
}

// T4: renderHint — next null + p ≤ cap + terr < max → hintMaxedAll (не cap!)
// nextTarget()=null только при всех max (p≤cap — не влияет на ветку renderHint)
{
    const hint = API.el('hint');
    API.setState({ ...API.DEFAULT(), science: 0, literacyLevel: 400, yieldLevel: 40, territoryLevel: 10, people: 10 });
    check('T4: precond — nextTarget()=null при всех max', API.nextTarget() === null);
    API.renderHint(120);
    check('T4: next null + p≤cap + terr max → maxed текст (не cap)',
        hint.textContent === '✅ Все апгрейды максимальны — деревня живёт сама');
    check('T4: display block', hint.style.display === 'block');
}

console.log(failures === 0 ? 'ALL PASS (hint_boundary_v12)' : 'FAILURES: ' + failures);
process.exit(failures === 0 ? 0 : 1);
