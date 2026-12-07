// v12.83 (feature-svg-icons): SVG-иконки — inline, currentColor, в DOM.
// v12.189 (refactor-icons-dead-code): iconSvg() удалён (мёртвый код, CODING_RULES 11);
// ICON_PATHS — массив 9 path'ов (food/tree удалены — не использовались).
// T1: 5+ иконок в ICON_PATHS. T2: index.html — svg.icon + viewBox 24 + currentColor.
// T3: unknown-имя → undefined (контракт массива). T4: index.html — иконки в #core (Люди/Наука).
// T5: index.html — иконки в #tick-panel (td-row-l) + #buttons.
// T8: 0 вызовов iconSvg/ICON_PATHS вне icons.js (регрессия мёртвого кода).
const fs = require('fs'), path = require('path');
let pass = 0, fail = 0;
function ok(cond, name) { if (cond) { pass++; console.log('PASS ' + name); } else { fail++; console.log('FAIL ' + name); } }
const code = fs.readFileSync(path.join(__dirname, '..', 'icons.js'), 'utf8') + '\nmodule.exports = { ICON_PATHS };';
const mod = { exports: {} };
new Function('module', 'exports', code)(mod, mod.exports);
const { ICON_PATHS } = mod.exports;

ok(Array.isArray(ICON_PATHS) && ICON_PATHS.length >= 5, 'T1: 5+ иконок (массив, есть ' + ICON_PATHS.length + ')');
ok(ICON_PATHS.every(p => typeof p === 'string' && p.startsWith('M')), 'T1b: все path — строки, начинают c M');
ok(ICON_PATHS['nope'] === undefined, 'T3: unknown-имя → undefined (контракт массива)');
const html = fs.readFileSync(path.join(__dirname, '..', '..', 'index.html'), 'utf8');
const core = html.split('id="tick-panel"')[0];
ok((core.match(/<svg class="icon"/g) || []).length >= 4, 'T4: #core — 4+ иконок (Люди/Эфф/Человеко-дни/Наука/оснащ)');
const panel = html.split('id="tick-panel"')[1].split('<!-- v0.85')[0];
ok((panel.match(/<svg class="icon"/g) || []).length === 6, 'T5: #tick-panel — 6 иконок (тик/добыча/потребление/net/наука/люди)');
const btns = html.split('class="buttons"')[1];
ok((btns.match(/<svg class="icon"/g) || []).length === 4, 'T5b: #buttons — 4 иконки (v12.175 prestige убран)');
const css = html.split('</style>')[0];
ok(/svg\.icon\s*{[^}]*width:\s*1em[^}]*currentColor/.test(css), 'T6: CSS svg.icon (1em + currentColor)');
ok(html.includes("js/icons.js?v="), 'T7: script icons.js в index.html (version-agnostic)');
// T8 (v12.189): регрессия мёртвого кода — iconSvg не должен появиться снова без вызова
const jsFiles = fs.readdirSync(path.join(__dirname, '..')).filter(f => f.endsWith('.js'));
let deadRefs = 0;
for (const f of jsFiles) {
    if (f === 'icons.js') continue;
    const src = fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
    if (/iconSvg\s*\(/.test(src)) deadRefs++;
}
ok(deadRefs === 0, 'T8: 0 вызовов iconSvg() вне icons.js (мёртвый код не воскрес)');
console.log(pass + ' PASS, ' + fail + ' FAIL');
process.exit(fail ? 1 : 0);
