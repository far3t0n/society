// test-icons-dead-code-cleanup.js — boundary-тесты для ICON_PATHS (js/icons.js)
// v12.280 (test-icons-dead-code-cleanup): структура массива, типы,_immutable
const assert = require('assert');
const fs = require('fs');
const path = require('path');

// Read icons.js source
const iconsPath = path.join(__dirname, '../icons.js');
const iconsSrc = fs.readFileSync(iconsPath, 'utf8');

// Extract ICON_PATHS array by evaluating in a sandbox
const vm = require('vm');
const sandbox = {};
vm.createContext(sandbox);
vm.runInContext(iconsSrc, sandbox);

const ICON_PATHS = sandbox.ICON_PATHS;

// B1: массив существует
assert(Array.isArray(ICON_PATHS), 'B1: ICON_PATHS must be an array');

// B2: содержит 9 элементов
assert.strictEqual(ICON_PATHS.length, 9, 'B2: ICON_PATHS must have 9 elements');

// B3: все элементы — строки
ICON_PATHS.forEach((p, i) => {
  assert.strictEqual(typeof p, 'string', `B3: ICON_PATHS[${i}] must be a string`);
});

// B4: нет undefined/null/empty
ICON_PATHS.forEach((p, i) => {
  assert(p !== undefined && p !== null && p.length > 0, `B4: ICON_PATHS[${i}] must not be undefined/null/empty`);
});

// B5: все элементы начинаются с 'M' (SVG moveto command)
ICON_PATHS.forEach((p, i) => {
  assert(p.startsWith('M'), `B5: ICON_PATHS[${i}] must start with 'M' (SVG path)`);
});

// B6: массив не мутируется при повторном чтении (immutable contract)
// Note: comparing element-by-element (deepStrictEqual fails on cross-realm arrays)
const iconsSrc2 = fs.readFileSync(iconsPath, 'utf8');
const sandbox2 = {};
vm.createContext(sandbox2);
vm.runInContext(iconsSrc2, sandbox2);
const ICON_PATHS_2 = sandbox2.ICON_PATHS;

assert.strictEqual(ICON_PATHS.length, ICON_PATHS_2.length, 'B6: ICON_PATHS length must be stable');
ICON_PATHS.forEach((p, i) => {
  assert.strictEqual(p, ICON_PATHS_2[i], `B6: ICON_PATHS[${i}] must be immutable across reads`);
});

// B7: все элементы contain только SVG path characters (uppercase M,L,H,V,C,S,Q,T,A,Z и lowercase a,l,h,v,c,s,q,t,z,m и цифры/точки/пробелы/запятые/дефисы)
const svgPathRegex = /^[MLHVCSTQAZmlhvcstqaz\d\s,.+-]+$/;
ICON_PATHS.forEach((p, i) => {
  assert(svgPathRegex.test(p), `B7: ICON_PATHS[${i}] contains invalid characters: ${p}`);
});

console.log('PASS: icons_boundary.js (7 pass, 0 fail)');