// v12.15 (refactor-tests-fabrics-dup): единая headless-фабрика для всех unit-тестов.
// CODING_RULES 3: одна формула = одно место (было: 16 копий localStorage/document/files/eval).
// Супер-моб DOM: покрывает все кейсы (textContent/innerHTML/style/classList/
// querySelector(All)/offsetWidth/value — union всех старых моков).
const fs = require('fs'), path = require('path');

// v12.15: AUTO_IDS — узлы, которые старый auto-mock создавал (union всех тестов).
// Не в списке → null (throw-тесты: missing-узлы). API.el(id) — явное создание вне списка.
const AUTO_IDS = new Set(['balance','balance-food','balance-net','balance-people','btn','btn-lit','btn-literacy','btn-prestige','btn-territory','btn-yield','cost','donut','donut-food','donut-wood','eq-fill','event-log','hex-home','hint','labor','labor-days','literacy-cost','people','people-d','prestige','prestige-cost','progress','progress-bar','progress-label','progress-pct','science','sl-food','sl-food-m','sl-food-p','sl-food-v','sl-pin','sl-sci','sl-sci-m','sl-sci-p','sl-sci-v','sl-wood','sl-wood-m','sl-wood-p','sl-wood-v','sliders','stick','stickTicks','td-cons-fill','td-d-cons','td-d-produced','td-d-consumption','td-d-net','td-d-people','td-d-prod','td-d-sci','td-d-tick','td-net-fill','td-prod-fill','td-sci-fill','td-v-consumption','td-v-net','td-v-people','td-v-produced','td-v-sci','td-v-sci-rate','td-v-tick','territory-cost','tick','tick-cycle-paint','tick-cycle-hand','tick-delta','tick-panel','tick-progress','version','yield-cost']);

const FILES = ['config.js','state.js','actions.js','foodcap.js','territory.js','stick.js','game.js','prestige.js','progress.js','slider-cache.js','slider-render.js','slider-input.js','core.js','tickdelta-core.js','tickdelta-cache.js','tickdelta-render.js','tickdelta.js','buttons.js','hint.js','formatters.js','ui.js'];

function makeEnv(extraFiles) {
    let __noAuto = false;
    const localStorage = { _d:{}, getItem(k){return this._d[k]||null}, setItem(k,v){this._d[k]=v} };
    const __els = {};
    let __rowsData = {};
    const __rows = { get: k => __rowsData[k], set: (k, v) => { __rowsData[k] = v; }, reset: () => { __rowsData = {}; }, has: k => k in __rowsData };
    const __children = {};
    function mkEl(id) {
        let _ih = '';
        const rec = { id, added: [], removed: [], style: {}, textContent: '', offsetWidth: 0,
            // v12.239 (test-bindsliderlisteners-boundary): addEventListener — запись хендлеров (было: no-op)
            _handlers: {},
            addEventListener(type, fn){ this._handlers[type] = fn; }, value: '0', max: '1', valueAsNumber: 0, disabled: false,
            className: '',
            classList: {
                _set: new Set(),
                add(c){ this._set.add(c); rec.added.push(c); rec.className = [...this._set].join(' '); },
                remove(c){ this._set.delete(c); rec.removed.push(c); rec.className = [...this._set].join(' '); },
                toggle(c, on){ if (on === undefined) on = !this._set.has(c); if (on) { this._set.add(c); rec.added.push(c); } else { this._set.delete(c); rec.removed.push(c); } rec.className = [...this._set].join(' '); }
            },
            querySelectorAll(){ if (!__children[id]) __children[id] = [mkEl(id + ':r0'), mkEl(id + ':r1')]; return __children[id]; },
            querySelector(sel){ const k = id + sel; if (!__children[k]) __children[k] = mkEl(k); return __children[k]; } };
        Object.defineProperty(rec, 'innerHTML', {
            get() { return _ih; },
            // v12.16: innerHTML='' = kids dead (destroy); innerHTML=html = kids live (initSliders)
            set(v) { _ih = v; if (!__children[id]) __children[id] = {}; const was = Object.keys(__children[id]).filter(k => k.startsWith(id + ':')).map(k => k.slice(id.length + 1)); for (const k of Object.keys(__children[id])) if (k.startsWith(id + ':')) delete __children[id][k]; const want = String(v).match(/id="([^"]+)"/g) || []; for (const m of want) { const cid = m.slice(4, -1); if (!__els[cid]) __els[cid] = mkEl(cid); __children[id][id + ':' + cid] = __els[cid]; } if (!v.length) for (const cid of was) delete __els[cid]; }
        });
        return rec;
    }
    const document = {
        getElementById(id){ if (id === '__missing__') return null; if (__noAuto) return __els[id] || null; if (AUTO_IDS.has(id) && !__els[id]) __els[id] = mkEl(id); return __els[id] || null; },
        querySelector(sel){ if (!__rows.has(sel)) __rows.set(sel, mkEl('$' + sel)); return __rows.get(sel); }
    };
    const __intervals = [];
        global.setInterval = (fn, ms) => { __intervals.push({ fn, ms }); return __intervals.length; };
    let __confirmVal = true;
    global.confirm = () => __confirmVal;
    const __setConfirm = v => { __confirmVal = v; };
    const dir = path.join(__dirname, '..');
    const baseJs = FILES.map(f => fs.readFileSync(path.join(dir, f), 'utf8')).join('\n');
    let extraJs = '';
    if (extraFiles) {
        // v12.494: deduplicate — skip files already in FILES base (double-load causes SyntaxError on let/const)
        const loadedSet = new Set(FILES);
        for (const ef of extraFiles) {
            if (loadedSet.has(ef)) continue;
            if (ef.length < 255 && !ef.includes('\n')) {
                extraJs += fs.readFileSync(path.isAbsolute(ef) ? ef : path.join(dir, ef), 'utf8');
            } else {
                extraJs += ef;
            }
        }
    }
    const js = baseJs + '\n' + extraJs;
    function el(id) { if (!__els[id]) __els[id] = mkEl(id); return __els[id]; }
    return { localStorage, document, js, __els, __children, __rows, get __rowsData() { return __rowsData; }, get __qs() { return __rowsData; }, set __rowsData(v) { __rowsData = v; }, el, dir, noAuto: v => { __noAuto = v; }, __setConfirm, get intervals() { return __intervals; } };
}

// makeAPI(extraFiles, returnExpr) — eval js в одном scope, возвращает выбранные символы.
// extraFiles: массив путей к дополнительным js-файлам (например, 'main.js').
// returnExpr: строка с object-literal (символы js-scope).
function makeAPI(extraFiles, returnExpr, full) {
    const env = makeEnv(extraFiles);
    const tail = full ? ('\n' + returnExpr) : ('\n;return (' + returnExpr + ');');
    const factory = new Function('localStorage','document',
        env.js + tail);
    const api = factory(env.localStorage, env.document);
    api.localStorage = env.localStorage;
    api.document = env.document;
    api.__els = env.__els;
    api.__children = env.__children;
    api.__rows = env.__rows;
    Object.defineProperty(api, "__rowsData", { get: () => env.__rowsData, set: (v) => { env.__rowsData = v; } });
    api.__setConfirm = env.__setConfirm;
    api.el = id => env.el(id);
    api.dir = env.dir;
    api.noAuto = env.noAuto;
    api.intervals = env.intervals;
    return api;
}

module.exports = { makeAPI, makeEnv };
