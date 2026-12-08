// v12.24 (test-hint-branches): renderHint — unit-тесты веток H1-H4.
// H1: next есть → "💡 <name> готова к покупке" + display block
// H2: next null + p > cap + terr < max → "🧱 ... расширь территорию"
// H3: next null + terr max → "✅ Все апгрейды максимальны"
// H4: #hint нет → throw
// H2: nextTarget() — closure, stub снаружи невозможен; ветка renderHint (next===null &&
// p>cap && terr<max → hintCapReached) проверяется: (a) кодовая строка (static), (b) hintCapReached
// чистая функция (динамично) — паттерн T5 в refactored.js.
const { makeAPI } = require('./test_env.js');
const fs = require('fs'); const path = require('path'); const dir = path.join(__dirname, '..');

const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, renderHint, hintCapReached, invalidateHintEls }');

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

// H1: next есть → "💡 <name> готова к покупке", display block
{
    const hint = API.el('hint');
    API.setState({ ...API.DEFAULT(), science: 0, literacyLevel: 0, yieldLevel: 0, territoryLevel: 0, people: 10 });
    API.renderHint(120);
    check('H1: next есть → "готова к покупке"', /готова к покупке/.test(hint.textContent));
    check('H1: display block', hint.style.display === 'block');
}

// H2: next null + p > cap + terr < max → "🧱 ... расширь территорию"
{
    const hintSrc = fs.readFileSync(path.join(dir, 'hint.js'), 'utf8');
    check('H2: ветка p>cap && terr<max → hintCapReached (код)',
        /state\.people\s*>\s*foodCap\s*&&\s*state\.territoryLevel\s*<\s*CONFIG\.TERR\.MAX_LEVEL/.test(hintSrc)
        && /hintCapReached\(foodCap\)/.test(hintSrc));
    API.setState({ ...API.DEFAULT(), people: 130 });
    const txt = API.hintCapReached(120);
    check('H2: hintCapReached(120) — "130/120 — расширь территорию"',
        /130\/120/.test(txt) && /расширь территорию/.test(txt));
}

// H3: next null + terr max → "✅ Все апгрейды максимальны"
{
    const hint = API.el('hint');
    API.setState({ ...API.DEFAULT(), science: 0, literacyLevel: 400, yieldLevel: 40, territoryLevel: 10, people: 10 });
    API.renderHint(120);
    check('H3: все max → "живёт сама"', /живёт сама/.test(hint.textContent));
    check('H3: display block', hint.style.display === 'block');
}

// H4: #hint нет → throw
{
    const saved = API.document.getElementById;
    let threw = false;
    API.document.getElementById = (id) => (id === 'hint' ? null : saved(id));
    try { API.invalidateHintEls(); API.renderHint(120); } catch (e) { threw = /renderHint: нет #hint/.test(e.message); }
    API.document.getElementById = saved;
    check('H4: #hint нет → throw "нет #hint"', threw);
}

console.log(failures === 0 ? 'ALL PASS (hint_branches)' : 'FAILURES: ' + failures);
process.exit(failures === 0 ? 0 : 1);
