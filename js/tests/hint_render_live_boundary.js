// v12.161 (hint_render_live_boundary): renderHint live-ветки — точный DOM-контракт (textContent + display).
// Gap: hint_render T5 — regex-проверки («готова к покупке», «живёт сама»); hint_branches H1-H3 — regex;
// hintcap H2c/H3b/H4b — точные, но только cap/maxed/ready-p>cap. Не зафиксировано:
// R1 ready-ветка live с p<cap (базовый живой случай), R3 precond недостижимости cap-ветки
// как unit-факт (был только в комментарии hintcap H2), R4 hintReady 1:1 для всех трёх sinks.
// Код не тронут. CODING_RULES 4: тест на функцию. Фабрика test_env.js.
const { makeAPI } = require('./test_env.js');

const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, renderHint, hintReady, hintCapReached, hintMaxedAll, nextTarget }');

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

// R1: ready-ветка live — базовый живой случай (p<cap, sci=0, default sinks)
{
    API.setState({ ...API.DEFAULT(), people: 100, science: 0, literacyLevel: 0, yieldLevel: 0, territoryLevel: 0 });
    const hint = API.el('hint');
    API.renderHint(120);
    check('R1a: ready live → textContent точный', hint.textContent === '💡 📚 грамотность готова к покупке');
    check('R1b: ready live → display block', hint.style.display === 'block');
}

// R2: ready-ветка live — sci >= cost + p > cap: порядок веток (ready до cap)
{
    API.setState({ ...API.DEFAULT(), people: 200, science: 1000, literacyLevel: 0, yieldLevel: 0, territoryLevel: 0 });
    const hint = API.el('hint');
    API.renderHint(120);
    check('R2a: sci>=cost + p>cap → ready (не cap), textContent точный',
        hint.textContent === '💡 📚 грамотность готова к покупке');
    check('R2b: display block', hint.style.display === 'block');
}

// R3: cap-ветка недостижима live — unit-фиксация precond (hintcap H2 — только комментарий):
// nextTarget()=null ⇔ все maxed ⇔ terr=10=max → ветка "p>cap && terr<max" при next=null всегда false.
{
    API.setState({ ...API.DEFAULT(), people: 2000, science: 0, literacyLevel: 400, yieldLevel: 40, territoryLevel: 10 });
    check('R3a: precond — nextTarget()=null при всех max', API.nextTarget() === null);
    const hint = API.el('hint');
    API.renderHint(868); // cap(terr10, yld40) = 120×(1+40×0.01) — см. H2b hintcap
    check('R3b: p=2000 > cap868 + terr max → maxed-текст точный (не cap)',
        hint.textContent === '✅ Все апгрейды максимальны — деревня живёт сама');
}

// R4: hintReady unit — name из nextTarget() 1:1 для всех трёх sinks
{
    API.setState({ ...API.DEFAULT(), literacyLevel: 0, yieldLevel: 0, territoryLevel: 0 });
    check('R4a: hintReady(next) — lit (cost 1)',
        API.hintReady(API.nextTarget()) === '💡 📚 грамотность готова к покупке');
    API.setState({ ...API.DEFAULT(), literacyLevel: 400, yieldLevel: 0, territoryLevel: 0 });
    check('R4b: hintReady(next) — yld (lit maxed, cost 100)',
        API.hintReady(API.nextTarget()) === '💡 🌾 урожайность готова к покупке');
    API.setState({ ...API.DEFAULT(), literacyLevel: 400, yieldLevel: 40, territoryLevel: 0 });
    check('R4c: hintReady(next) — terr (lit+yld maxed, cost 500)',
        API.hintReady(API.nextTarget()) === '💡 🌍 территория готова к покупке');
}

console.log(failures ? (failures + ' FAIL') : 'ALL PASS (hint_render_live_boundary)');
process.exit(failures ? 1 : 0);
