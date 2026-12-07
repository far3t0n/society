// test-sliderrowhtml-boundary: sliderRowHtml(w) — boundary W1-W8.
// v12.219 (generated task): sliderRowHtml 0 direct unit-покрытия (layout.js v12.27 — string-check, не вызов).
// WORKER_ROW таблица (v12.27): label+pin из внутренней таблицы, не аргументы.
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ sliderRowHtml, WORKER_ROW, WORKERS }');

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}
function threw(fn, msgPart) {
    try { fn(); return false; }
    catch (e) { return e.message.includes(msgPart); }
}

// W1: food — label, pin button, input, btns, value span
{
    const html = API.sliderRowHtml('food');
    check('W1: food label "🌾 еда"', html.includes('🌾 еда'));
    check('W1: food pin button sl-pin', html.includes('id="sl-pin"'));
    check('W1: food input sl-food', html.includes('id="sl-food"'));
    check('W1: food btns sl-food-m/sl-food-p', html.includes('id="sl-food-m"') && html.includes('id="sl-food-p"'));
    check('W1: food value span sl-food-v', html.includes('id="sl-food-v"'));
}

// W2: wood — label, NO pin button (span only), input, btns
{
    const html = API.sliderRowHtml('wood');
    check('W2: wood label "🌲 дерево"', html.includes('🌲 дерево'));
    check('W2: wood NO pin button (span)', !html.includes('<button class="sl-pin"'));
    check('W2: wood input sl-wood', html.includes('id="sl-wood"'));
    check('W2: wood btns sl-wood-m/sl-wood-p', html.includes('id="sl-wood-m"') && html.includes('id="sl-wood-p"'));
}

// W3: sci — label, NO pin button
{
    const html = API.sliderRowHtml('sci');
    check('W3: sci label "🔬 наука"', html.includes('🔬 наука'));
    check('W3: sci NO pin button (span)', !html.includes('<button class="sl-pin"'));
    check('W3: sci input sl-sci', html.includes('id="sl-sci"'));
}

// W4: unknown worker → throw (CODING_RULES 12 guard)
{
    check('W4: unknown worker → throw', threw(() => API.sliderRowHtml('unknown'), 'sliderRowHtml: нет unknown'));
}

// W5: HTML structure — div.sl-row > span.sl-l + pin + btns + input + span.sl-v
{
    const html = API.sliderRowHtml('food');
    check('W5: div.sl-row wrapper', html.startsWith('<div class="sl-row">') && html.endsWith('</div>'));
    check('W5: span.sl-l label', html.includes('<span class="sl-l">'));
    check('W5: span.sl-v value', html.includes('<span class="sl-v"'));
}

// W6: input attrs — type=range, min=0, max=1, step=1
{
    const html = API.sliderRowHtml('wood');
    check('W6: input type=range', html.includes('type="range"'));
    check('W6: input min=0', html.includes('min="0"'));
    check('W6: input max=1', html.includes('max="1"'));
    check('W6: input step=1', html.includes('step="1"'));
}

// W7: btn labels — − (U+2212) и +
{
    const html = API.sliderRowHtml('sci');
    check('W7: minus btn U+2212', html.includes('\u2212') || html.includes('−'));
    check('W7: plus btn +', html.includes('>+</button>'));
}

// W8: idempotent — 2 вызова для одного w → идентичный HTML
{
    const h1 = API.sliderRowHtml('food');
    const h2 = API.sliderRowHtml('food');
    check('W8: idempotent food', h1 === h2);
    const h3 = API.sliderRowHtml('wood');
    const h4 = API.sliderRowHtml('wood');
    check('W8: idempotent wood', h3 === h4);
}

if (failures > 0) { console.log(failures + ' FAIL'); process.exit(1); }
console.log('sliderrowhtml_boundary: ALL PASS');
