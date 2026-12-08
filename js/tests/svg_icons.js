// v12.83 (feature-svg-icons): SVG-иконки — inline, currentColor, в DOM.
// v12.189 (refactor-icons-dead-code): iconSvg() удалён (мёртвый код, CODING_RULES 11);
// v12.370 (refactor-icons-dead-code-module): js/icons.js УДАЛЁН целиком — ICON_PATHS был
// мёртвым (0 вызовов в prod-коде; index.html использует инлайн-SVG напрямую).
// Остались HTML-контракты: T2/T4/T5/T5b — svg.icon в index.html, T6 — CSS, T7 — нет script icons.js,
// T8 — регрессия мёртвого кода (iconSvg/ICON_PATHS не воскресают).
const fs = require('fs'), path = require('path');
let pass = 0, fail = 0;
function ok(cond, name) { if (cond) { pass++; console.log('PASS ' + name); } else { fail++; console.log('FAIL ' + name); } }
const html = fs.readFileSync(path.join(__dirname, '..', '..', 'index.html'), 'utf8');
const core = html.split('id="tick-panel"')[0];
ok((core.match(/<svg class="icon"/g) || []).length >= 4, 'T4: #core — 4+ иконок (Люди/Эфф/Человеко-дни/Наука/оснащ)');
const panel = html.split('id="tick-panel"')[1].split('<!-- v0.85')[0];
ok((panel.match(/<svg class="icon"/g) || []).length === 6, 'T5: #tick-panel — 6 иконок (тик/добыча/потребление/net/наука/люди)');
const btns = html.split('class="buttons"')[1];
ok((btns.match(/<svg class="icon"/g) || []).length === 4, 'T5b: #buttons — 4 иконки (v12.175 prestige убран)');
const css = html.split('</style>')[0];
ok(/svg\.icon\s*{[^}]*width:\s*1em[^}]*currentColor/.test(css), 'T6: CSS svg.icon (1em + currentColor)');
ok(!html.includes('js/icons.js'), 'T7: 0 ссылки на js/icons.js (модуль удалён v12.370)');
// T8 (v12.189): регрессия мёртвого кода — iconSvg/ICON_PATHS не должны появиться снова без вызова
const jsFiles = fs.readdirSync(path.join(__dirname, '..')).filter(f => f.endsWith('.js'));
let deadRefs = 0;
for (const f of jsFiles) {
    const src = fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
    if (/iconSvg\s*\(/.test(src)) deadRefs++;
}
ok(deadRefs === 0, 'T8: 0 вызовов iconSvg() (мёртвый код не воскрес)');
ok(!fs.existsSync(path.join(__dirname, '..', 'icons.js')), 'T9: js/icons.js удалён (refactor-icons-dead-code-module v12.370)');
console.log(pass + ' PASS, ' + fail + ' FAIL');
process.exit(fail ? 1 : 0);