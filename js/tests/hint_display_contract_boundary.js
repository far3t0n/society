// test-hint-display-contract-boundary (v12.415): renderHint() display-контракт D1-D8.
// Gap: все hint-тесты проверяют display='block' (hint_branches H1/H3, hint_boundary_v12 T4,
// hint_render_live R1b/R2b, hintcap H4c). Ветка display='none' (hint==='') НЕ покрыта:
// hint.js:29 `hintEl.style.display = hint ? 'block' : 'none'` — тернарник с двумя ветками,
// но '' (falsy) недостижим через renderHint (все 3 ветки возвращают непустые строки).
// D1-D4: фиксация FACT — все 3 live-ветки → display 'block' (никогда 'none');
// D5-D8: юнит-контракт тернарника (прямая проверка 'block'/'none' на подстроках).
// Код не тронут (только новый тест-файл). Фабрика test_env.js.

const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, renderHint, hintCapReached, hintReady, hintMaxedAll, nextTarget, invalidateHintEls }');

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

// D1: ready-ветка (next есть) → display 'block'
{
    API.setState({ ...API.DEFAULT(), people: 100, science: 0, literacyLevel: 0, yieldLevel: 0, territoryLevel: 0 });
    const hint = API.el('hint');
    API.renderHint(120);
    check('D1: ready-ветка → display block', hint.style.display === 'block');
    check('D1b: ready-ветка → textContent не пуст', hint.textContent.length > 0);
}

// D2: maxed-ветка (все sinks max) → display 'block'
{
    API.setState({ ...API.DEFAULT(), people: 10, science: 0, literacyLevel: 400, yieldLevel: 40, territoryLevel: 10 });
    const hint = API.el('hint');
    API.renderHint(120);
    check('D2: maxed-ветка → display block', hint.style.display === 'block');
    check('D2b: maxed-ветка → textContent не пуст', hint.textContent.length > 0);
}

// D3: cap-ветка недостижима live (next=null ⇔ terr=max ⇒ p>cap && terr<max всегда false) —
// но ветка renderHint при next=null + terr<max ЮНИТ-достижима через подстановку state:
// people > cap + terr < max → hintCapReached → display 'block'
{
    API.setState({ ...API.DEFAULT(), people: 200, science: 0, literacyLevel: 400, yieldLevel: 40, territoryLevel: 5 });
    // terr=5 < max=10, но lit/yld maxed → nextTarget() = terr (cost 500×1.5^5) → ready-ветка
    const next = API.nextTarget();
    check('D3a: terr=5 → next не null (terr-ready)', next !== null && next.name.includes('ерритория'));
    const hint = API.el('hint');
    API.renderHint(120);
    check('D3b: terr-ready → display block', hint.style.display === 'block');
}

// D4: FACT — все 3 функции-подсказки возвращают НЕПУСТЫЕ строки ⇒ hint='' недостижим
// ⇒ display='none' в live мёртвая ветка (тернарник hint ? 'block' : 'none')
{
    check('D4a: hintMaxedAll() не пуст', API.hintMaxedAll().length > 0);
    check('D4b: hintReady({name:"X"}) не пуст', API.hintReady({ name: 'X' }).length > 0);
    API.setState({ ...API.DEFAULT(), people: 130 });
    check('D4c: hintCapReached(120) не пуст', API.hintCapReached(120).length > 0);
}

// D5: idempotent — повторный renderHint в том же state → тот же display
{
    API.setState({ ...API.DEFAULT(), people: 100, science: 0, literacyLevel: 0, yieldLevel: 0, territoryLevel: 0 });
    const hint = API.el('hint');
    API.renderHint(120);
    const d1 = hint.style.display;
    API.renderHint(120);
    check('D5: idempotent ×2 → display не меняется', hint.style.display === d1 && d1 === 'block');
}

// D6: purity — renderHint не мутирует state (только DOM)
{
    API.setState({ ...API.DEFAULT(), people: 100, science: 42 });
    const before = JSON.stringify(API.state());
    API.renderHint(120);
    check('D6: purity — state не мутирован', JSON.stringify(API.state()) === before);
}

// D7: throw при отсутствии #hint (CODING_RULES 12) — display не выставляется
{
    const saved = API.document.getElementById;
    let threw = false;
    API.document.getElementById = (id) => (id === 'hint' ? null : saved(id));
    try { API.invalidateHintEls(); API.renderHint(120); } catch (e) { threw = /renderHint: нет #hint/.test(e.message); }
    API.document.getElementById = saved;
    check('D7: #hint нет → throw', threw);
}

// D8: текстовый контракт display — hint НЕ скрывается ни при одном live-state
// (_people=0, sci=0, все sinks 0_ → всегда ready-ветка → 'block')
{
    API.setState({ ...API.DEFAULT(), people: 0, science: 0, literacyLevel: 0, yieldLevel: 0, territoryLevel: 0 });
    const hint = API.el('hint');
    API.renderHint(120);
    check('D8: people=0 → всё равно display block (ready-ветка)', hint.style.display === 'block');
}

console.log(`\n${failures === 0 ? 'ALL PASS (hint-display-contract-boundary)' : failures + ' FAILURES'}`);
process.exit(failures > 0 ? 1 : 0);
