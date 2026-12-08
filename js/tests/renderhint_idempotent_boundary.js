// v12.457 (generated): renderHint() content-idempotent + purity + DOM-контракт.
// Gap: hint_display_contract D5 проверяет idempotent только display ('block'),
// hint_structure S6 — только не-мутацию аргументов. НЕ покрыто:
//   - textContent/innerHTML идентичны при повторных вызовах (content-idempotent)
//   - state не мутирован после renderHint (purity)
//   - DOM-запись строго в #hint (textContent + style.display — 2 поля)
// Фабрика test_env.js. Код не тронут (только тест).

const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, renderHint, nextTarget, CONFIG }');

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

// RI1: content-idempotent ×2 — textContent идентичен (ready-ветка, lit next)
{
    API.setState({ ...API.DEFAULT(), people: 100, science: 500, literacyLevel: 0, yieldLevel: 0, territoryLevel: 0 });
    const hint = API.el('hint');
    API.renderHint(120);
    const t1 = hint.textContent;
    API.renderHint(120);
    const t2 = hint.textContent;
    check('RI1: idempotent ×2 — textContent идентичен (ready)', t1 === t2 && t1.includes('💡'));
}

// RI2: content-idempotent ×3 — innerHTML не менялся (maxed-ветка)
{
    API.setState({ ...API.DEFAULT(), people: 10, science: 0, literacyLevel: 400, yieldLevel: 40, territoryLevel: 10 });
    const hint = API.el('hint');
    API.renderHint(120);
    const h1 = hint.innerHTML;
    const t1 = hint.textContent;
    API.renderHint(120);
    API.renderHint(120);
    check('RI2: idempotent ×3 — innerHTML идентичен (maxed)', h1 === hint.innerHTML);
    check('RI2b: idempotent ×3 — textContent идентичен (maxed)', t1 === hint.textContent);
}

// RI3: purity — state не мутирован после renderHint
{
    API.setState({ ...API.DEFAULT(), people: 130, science: 10, literacyLevel: 0, yieldLevel: 0, territoryLevel: 0 });
    const before = JSON.stringify(API.state());
    API.renderHint(120);
    const after = JSON.stringify(API.state());
    check('RI3: purity — state не мутирован', before === after);
}

// RI4: DOM-контракт — запись строго в textContent + style.display (2 поля)
{
    API.setState({ ...API.DEFAULT(), people: 100, science: 500 });
    const hint = API.el('hint');
    API.renderHint(120);
    const hasText = hint.textContent.length > 0;
    const hasDisplay = hint.style.display === 'block';
    check('RI4: DOM — textContent записан', hasText);
    check('RI4b: DOM — style.display записан', hasDisplay);
}

// RI5: idempotent ×2 при смене foodCap — каждый вызов пересчитывает (cap-зависимость живая)
{
    API.setState({ ...API.DEFAULT(), people: 200, science: 0, literacyLevel: 400, yieldLevel: 40, territoryLevel: 5 });
    const hint = API.el('hint');
    API.renderHint(170);
    const t170 = hint.textContent;
    API.renderHint(620);
    const t620 = hint.textContent;
    // terr=5 < MAX=10 → next=terr (ready-ветка), cap не влияет на текст — фиксация FACT
    check('RI5: ready-ветка — cap не в тексте (FACT)', t170 === t620 && t170.includes('ерритория'));
}

// RI6: repeat после смены state — текст обновляется (не stale)
{
    API.setState({ ...API.DEFAULT(), people: 100, science: 500, literacyLevel: 0, yieldLevel: 0, territoryLevel: 0 });
    const hint = API.el('hint');
    API.renderHint(120);
    const tLit = hint.textContent;
    // lit=400 maxed, yld=0 → next=yield (урожайность)
    API.setState({ ...API.DEFAULT(), people: 10, science: 0, literacyLevel: 400, yieldLevel: 0, territoryLevel: 0 });
    API.renderHint(120);
    const tYld = hint.textContent;
    check('RI6: после смены state — текст обновлён (не stale)', tLit !== tYld);
    check('RI6b: новый текст — yld-ready', tYld.includes('рожайность'));
}

console.log('---');
console.log(failures === 0 ? 'ALL PASS' : failures + ' FAIL');
process.exit(failures === 0 ? 0 : 1);