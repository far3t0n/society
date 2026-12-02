// test-fmt-ui: форматтеры ui.js (fmtTick/fmtSigned/fmtMult/pct/set) — unit-тесты (v11.68).
// Headless, eval js в одном scope (паттерн sliders_throw.js).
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
  js + '\nreturn { fmtTick, fmtSigned, fmtMult, pct, set, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE };'))(localStorage, document);

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}
function threw(fn, msgPart) {
    try { fn(); return false; }
    catch (e) { return e.message.includes(msgPart); }
}

API.setState({ ...API.DEFAULT(), people: 100 });

// fmtTick: целые — без дробей; дробные — 2dp; 0; отрицательные
check('fmtTick: целое 17 → "17"', API.fmtTick(17) === '17');
check('fmtTick: дробное 17.5 → "17.50"', API.fmtTick(17.5) === '17.50');
check('fmtTick: 0 → "0"', API.fmtTick(0) === '0');
check('fmtTick: -0.7 → "-0.70"', API.fmtTick(-0.7) === '-0.70');
check('fmtTick: eps-шум 1e-12 → "0" (не "0.00")', API.fmtTick(1e-12) === '0');

// fmtSigned: знак + у положительных, без знака у 0/отрицательных
check('fmtSigned: +2.5 → "+2.50"', API.fmtSigned(2.5) === '+2.50');
check('fmtSigned: -3 → "-3"', API.fmtSigned(-3) === '-3');
check('fmtSigned: 0 → "0" (без знака)', API.fmtSigned(0) === '0');
check('fmtSigned: +1 → "+1"', API.fmtSigned(1) === '+1');

// fmtMult: DECIMALS_MULT (2dp)
check('fmtMult: 1.01 → "1.01"', API.fmtMult(1.01) === '1.01');
check('fmtMult: 2.75 → "2.75"', API.fmtMult(2.75) === '2.75');
check('fmtMult: 1 → "1.00"', API.fmtMult(1) === '1.00');

// pct: clamp 0..100, деление
check('pct: 50/100 → 50', API.pct(50, 100) === 50);
check('pct: 150/100 → 100 (clamp top)', API.pct(150, 100) === 100);
check('pct: -5/100 → 0 (clamp bottom)', API.pct(-5, 100) === 0);
check('pct: 0/100 → 0', API.pct(0, 100) === 0);

// set: пишет textContent; missing id → throw (CODING_RULES 12)
API.set('x-fmt-test', 'hello');
check('set: пишет textContent', __els['x-fmt-test'].textContent === 'hello');
check('set: нет #__missing__ → throw', threw(() => API.set('__missing__', 'x'), 'нет #__missing__'));

if (failures > 0) { console.log(failures + ' FAIL'); process.exit(1); }
console.log('fmt_ui: ALL PASS');
