// v12.15 (refactor-tests-fabrics-dup): единая headless-фабрика для всех unit-тестов.
// CODING_RULES 3: одна формула = одно место (было: 16 копий localStorage/document/files/eval).
// Супер-моб DOM: покрывает все кейсы (textContent/innerHTML/style/classList/
// querySelector(All)/offsetWidth/value — union всех старых моков).
const fs = require('fs'), path = require('path');

// v12.15: AUTO_IDS — узлы, которые старый auto-mock создавал (union всех тестов).
// Не в списке → null (throw-тесты: missing-узлы). API.el(id) — явное создание вне списка.
const AUTO_IDS = new Set(['people','labor','labor-days','science','tick','stickTicks','eq-fill','event-log','version','prestige','prestige-cost','td-cons-fill','td-net-fill','td-prod-fill','td-sci-fill','btn-literacy','balance','balance-food','balance-people','balance-net','people-d','td-v-people','td-d-people','td-v-tick','td-d-tick','td-d-prod','td-d-cons','td-d-sci','tick-panel','sliders','sl-food','sl-wood','sl-sci','sl-food-p','sl-food-m','sl-wood-p','sl-wood-m','sl-sci-p','sl-sci-m','sl-pin','sl-food-v','sl-wood-v','sl-sci-v','btn-yield','btn-territory','btn-lit','btn-prestige','hint','progress','donut','donut-food','donut-wood']);

const FILES = ['config.js','state.js','actions.js','foodcap.js','territory.js','stick.js','game.js','prestige.js','progress.js','sliders.js','core.js','tickdelta.js','buttons.js','hint.js','ui.js'];

function makeEnv(extraFiles) {
    const localStorage = { _d:{}, getItem(k){return this._d[k]||null}, setItem(k,v){this._d[k]=v} };
    const __els = {};
    let __rowsData = {};
    const __rows = { get: k => __rowsData[k], set: (k, v) => { __rowsData[k] = v; }, reset: () => { __rowsData = {}; }, has: k => k in __rowsData };
    const __children = {};
    function mkEl(id) {
        const rec = { id, added: [], removed: [], style: {}, textContent: '', offsetWidth: 0,
            addEventListener(){}, value: '0', max: '1', valueAsNumber: 0, disabled: false,
            innerHTML: '', className: '',
            classList: { add(c){ rec.added.push(c); }, remove(c){ rec.removed.push(c); }, toggle(){} },
            querySelectorAll(){ if (!__children[id]) __children[id] = [mkEl(id + ':r0'), mkEl(id + ':r1')]; return __children[id]; },
            querySelector(sel){ const k = id + sel; if (!__children[k]) __children[k] = mkEl(k); return __children[k]; } };
        return rec;
    }
    const document = {
        getElementById(id){ if (id === '__missing__') return null; if (AUTO_IDS.has(id) && !__els[id]) __els[id] = mkEl(id); return __els[id] || null; },
        querySelector(sel){ if (!__rows.has(sel)) __rows.set(sel, mkEl('$' + sel)); return __rows.get(sel); }
    };
    global.setInterval = global.setInterval || (() => 0);
    let __confirmVal = true;
    global.confirm = () => __confirmVal;
    global.__setConfirm = v => { __confirmVal = v; };
    const dir = path.join(__dirname, '..');
    const baseJs = FILES.map(f => fs.readFileSync(path.join(dir, f), 'utf8')).join('\n');
    let extraJs = '';
    if (extraFiles) {
        for (const ef of extraFiles) {
            if (ef.length < 255 && !ef.includes('\n')) {
                extraJs += fs.readFileSync(path.isAbsolute(ef) ? ef : path.join(dir, ef), 'utf8');
            } else {
                extraJs += ef;
            }
        }
    }
    const js = baseJs + '\n' + extraJs;
    function el(id) { if (!__els[id]) __els[id] = mkEl(id); return __els[id]; }
    return { localStorage, document, js, __els, __children, __rows, get __rowsData() { return __rowsData; }, set __rowsData(v) { __rowsData = v; }, el, dir };
}

// makeAPI(extraFiles, returnExpr) — eval js в одном scope, возвращает выбранные символы.
// extraFiles: массив путей к дополнительным js-файлам (например, 'main.js').
// returnExpr: строка с object-literal (символы js-scope).
function makeAPI(extraFiles, returnExpr) {
    const env = makeEnv(extraFiles);
    const factory = new Function('localStorage','document',
        env.js + '\n;return (' + returnExpr + ');');
    const api = factory(env.localStorage, env.document);
    api.localStorage = env.localStorage;
    api.document = env.document;
    api.__els = env.__els;
    api.__children = env.__children;
    api.__rows = env.__rows;
    Object.defineProperty(api, "__rowsData", { get: () => env.__rowsData, set: (v) => { env.__rowsData = v; } });
    global.__setConfirm = env.__setConfirm;
    api.el = id => env.el(id);
    return api;
}

module.exports = { makeAPI, makeEnv };
