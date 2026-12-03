// v12.83 (feature-svg-icons): SVG-иконки — inline, currentColor, в DOM.
// T1: 5+ иконок в ICON_PATHS. T2: iconSvg — <svg class="icon"> + viewBox 24 + fill currentColor.
// T3: iconSvg(unknown) — throw. T4: index.html — иконки в #core (Люди/Наука).
// T5: index.html — иконки в #tick-panel (td-row-l) + #buttons.
const fs = require('fs'), path = require('path');
let pass = 0, fail = 0;
function ok(cond, name) { if (cond) { pass++; console.log('PASS ' + name); } else { fail++; console.log('FAIL ' + name); } }
const code = fs.readFileSync(path.join(__dirname, '..', 'icons.js'), 'utf8') + '\nmodule.exports = { ICON_PATHS, iconSvg };';
const mod = { exports: {} };
new Function('module', 'exports', code)(mod, mod.exports);
const { ICON_PATHS, iconSvg } = mod.exports;

ok(Object.keys(ICON_PATHS).length >= 5, 'T1: 5+ иконок (есть ' + Object.keys(ICON_PATHS).length + ')');
const svg = iconSvg('food');
ok(svg.startsWith('<svg class="icon"') && svg.includes('viewBox="0 0 24 24"'), 'T2: svg.icon + viewBox 24');
ok(svg.includes('fill="currentColor"') && svg.includes('</svg>'), 'T2b: currentColor + закрыт');
let threw = false;
try { iconSvg('nope'); } catch (e) { threw = /nope/.test(e.message); }
ok(threw, 'T3: iconSvg(unknown) — throw');
const html = fs.readFileSync(path.join(__dirname, '..', '..', 'index.html'), 'utf8');
const core = html.split('id="tick-panel"')[0];
ok((core.match(/<svg class="icon"/g) || []).length >= 4, 'T4: #core — 4+ иконок (Люди/Эфф/Человеко-дни/Наука/оснащ)');
const panel = html.split('id="tick-panel"')[1].split('<!-- v0.85')[0];
ok((panel.match(/<svg class="icon"/g) || []).length === 6, 'T5: #tick-panel — 6 иконок (тик/добыча/потребление/net/наука/люди)');
const btns = html.split('class="buttons"')[1];
ok((btns.match(/<svg class="icon"/g) || []).length === 5, 'T5b: #buttons — 5 иконок');
const css = html.split('</style>')[0];
ok(/svg\.icon\s*{[^}]*width:\s*1em[^}]*currentColor/.test(css), 'T6: CSS svg.icon (1em + currentColor)');
ok(/<script src="js/icons.js\?v=v[0-9]+[.][0-9]+"></script>/.test(html), 'T7: script icons.js в index.html (version-agnostic)' );
console.log(pass + ' PASS, ' + fail + ' FAIL');
process.exit(fail ? 1 : 0);
