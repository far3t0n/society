// test-progress-throw: progress.js throw-пути — unit-тесты (v11.52).
// CODING_RULES 4: тест на каждый throw. Headless, eval js в одном scope (паттерн sliders_throw.js).
const fs = require('fs'), path = require('path');
const localStorage = { _d:{}, getItem(k){return this._d[k]||null}, setItem(k,v){this._d[k]=v} };
const __els = {};
function mkEl(id) {
    return { id, textContent: '', style: {}, disabled: false, innerHTML: '', offsetWidth: 0,
        value: '0', max: '1', valueAsNumber: 0, addEventListener(){},
        classList: { add(){}, remove(){}, toggle(){} }, querySelectorAll: () => [], querySelector: () => null };
}
const document = {
    getElementById(id) { if (id === '__missing__') return null; if (!__els[id]) __els[id] = mkEl(id); return __els[id]; },
    querySelector(sel) { return { className: '' }; }
};
global.setInterval = () => 0; global.confirm = () => true;
const dir = path.join(__dirname, '..');
const files = ['config.js','state.js','actions.js','foodcap.js','territory.js','stick.js','game.js','prestige.js','progress.js','sliders.js','core.js','tickdelta.js','buttons.js','hint.js','ui.js'];
let js = files.map(f => fs.readFileSync(path.join(dir, f),'utf8')).join('\n');
const API = (new Function('localStorage','document',
  js + '\nreturn { renderProgress, nextTarget, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE };'))(localStorage, document);

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}
function threw(fn, msgPart) {
    try { fn(); return false; }
    catch (e) { return e.message.includes(msgPart); }
}
function hide(id, fn) {
    const r = document.getElementById; document.getElementById = (i) => i === id ? null : r(i);
    const ok = fn(); document.getElementById = r; return ok;
}

API.setState({ ...API.DEFAULT(), people: 100, science: 10 });

// progressEl (через renderProgress): missing #progress-label → throw
check('throw: renderProgress нет #progress-label',
  hide('progress-label', () => threw(() => API.renderProgress(), 'нет #progress-label')));
// missing #progress-bar → throw (label найден, bar — нет)
check('throw: renderProgress нет #progress-bar',
  hide('progress-bar', () => threw(() => API.renderProgress(), 'нет #progress-bar')));
// missing #progress-pct → throw
check('throw: renderProgress нет #progress-pct',
  hide('progress-pct', () => threw(() => API.renderProgress(), 'нет #progress-pct')));
// все maxed: missing #progress-bar → throw (макс-ветка)
const s = API.DEFAULT();
s.literacyLevel = 400; s.yieldLevel = 40; s.territoryLevel = 10;
API.setState(s);
check('throw: renderProgress (все maxed) нет #progress-bar',
  hide('progress-bar', () => threw(() => API.renderProgress(), 'нет #progress-bar')));
// nextTarget: все maxed → null (нет throw)
check('nextTarget: все maxed → null', API.nextTarget() === null);

console.log('');
if (failures) { console.log(failures + ' FAIL'); process.exit(1); }
else console.log('ALL PASS');
