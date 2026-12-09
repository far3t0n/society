// v12.142 (feature-jsdom-smoke): JSDOM smoke-тест — настоящий DOM из index.html,
// все js-файлы в scope window, gameTick() не крашится, tick растёт.
// Быстро (<3 сек): без network (script-теги в HTML не исполняются), js concat'ится
// и исполняется ОДИН раз в shared vm-контексте window (const CONFIG → window.CONFIG,
// как в index.html). Отдельно от unit-фабрики test_env.js (тот — супер-моб DOM,
// здесь — реальный JSDOM). CODING_RULES 4/5.
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { JSDOM } = require('jsdom');

const dir = path.join(__dirname, '..', '..');
const html = fs.readFileSync(path.join(dir, 'index.html'), 'utf8');

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

// console.error перехват: игра не должна писать ошибки в консоль (CODING_RULES 12 — throw, не молча).
const consoleErrors = [];
const dom = new JSDOM(html, {
    pretendToBeVisual: true,
    url: 'http://localhost/', // localStorage доступен только для non-opaque origin
    beforeParse(window) {
        window.console.error = (...a) => consoleErrors.push(a.join(' '));
        window.console.warn = () => {}; // warn не ошибка
    }
});
const window = dom.window;
const document = window.document;

// Все js-файлы в том же порядке, что <script> в index.html — concat + ОДИН eval
// в shared vm-контексте window: const CONFIG/let state видны на window (indirect
// eval на каждый файл не работает — const не привязывается к window).
const FILES = ['config.js','state.js','actions.js','foodcap.js','territory.js','stick.js','game.js','prestige.js','progress.js','formatters.js','tick-cycle.js','core.js','tickdelta-core.js','tickdelta-cache.js','tickdelta-render.js','tickdelta.js','buttons.js','hint.js','slider-cache.js','slider-render.js','slider-input.js','ui.js','main.js'];
const allJs = FILES.map(f => fs.readFileSync(path.join(dir, 'js', f), 'utf8')).join('\n');

// DOM-ноды существуют (в реальном index.html, не в моке) — до исполнения js.
check("DOM: getElementById('td-d-produced') существует", !!document.getElementById('td-d-produced'));
check("DOM: getElementById('td-d-consumption') существует", !!document.getElementById('td-d-consumption'));

// Исполняем игру в scope window: vm.runInContext на contextified window —
// const CONFIG/let state/function gameTick видны на window (direct eval не
// работает: window.eval — indirect, уходит в Node global scope).
let scriptError = null;
try {
    const ctx = vm.createContext(window);
    // state — let (lexical binding, не window.state); gameTick — function declaration
    // (window.gameTick). tick читаем из того же eval-скрипта (state в scope).
    vm.runInContext(allJs + '\n;window.__tickNow = state.tick;', ctx, { filename: 'society.js' });
} catch (e) {
    scriptError = e;
}
check('js-файлы исполняются без ошибки' + (scriptError ? ' (' + scriptError.message + ')' : ''), scriptError === null);

// gameTick() ×3 в том же scope window (gameTick — глобал window, state в scope).
let tickBefore = -1, tickAfter = -1, tickCrash = null;
if (scriptError === null) {
    tickBefore = window.__tickNow;
    try {
        for (let i = 0; i < 3; i++) window.gameTick();
        tickAfter = vm.runInContext('state.tick', window);
    } catch (e) { tickCrash = e; }
}
check('gameTick() ×3 не крашится' + (tickCrash ? ' (' + tickCrash.message + ')' : ''), tickCrash === null);
check('state.tick вырос на 3 (' + tickBefore + ' → ' + tickAfter + ')', tickAfter === tickBefore + 3);

// Нет console.error после загрузки + 3 тиков.
check('нет console.error (' + consoleErrors.length + ')', consoleErrors.length === 0);
if (consoleErrors.length) console.log('  console.error: ' + consoleErrors.slice(0, 3).join(' | '));

console.log(failures === 0 ? '\nALL PASS' : '\n' + failures + ' FAILURES');
process.exit(failures === 0 ? 0 : 1);
