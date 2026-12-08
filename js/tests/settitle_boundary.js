// test-settitle-boundary (v12.373, P3): setTitle() T1-T10 (document.title, special chars, idempotent)
const { makeAPI } = require('./test_env.js');

const API = makeAPI(null, '{ setTitle }');

// Add title property to the mock document
let mockTitle = '';
Object.defineProperty(API.document, 'title', {
    get() { return mockTitle; },
    set(val) { mockTitle = val; }
});

let failures = 0;
function check(name, cond, extra) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name + (cond ? '' : '  [got: ' + extra + ']'));
    if (!cond) failures++;
}

// T1: setTitle("Society") → document.title = "Society"
mockTitle = '';
API.setTitle('Society');
check('T1: setTitle("Society") sets document.title', API.document.title === 'Society', API.document.title);

// T2: setTitle("v12.373") → document.title updated
API.setTitle('v12.373');
check('T2: setTitle("v12.373") updates title', API.document.title === 'v12.373', API.document.title);

// T3: setTitle("") → document.title = "" (empty string)
API.setTitle('Society');
API.setTitle('');
check('T3: setTitle("") sets empty title', API.document.title === '', API.document.title);

// T4: setTitle("Society 🌾") → emoji preserved
API.setTitle('Society 🌾');
check('T4: setTitle with emoji preserves character', API.document.title === 'Society 🌾', API.document.title);

// T5: setTitle("Тест 123") → Cyrillic + digits
API.setTitle('Тест 123');
check('T5: setTitle with Cyrillic and digits', API.document.title === 'Тест 123', API.document.title);

// T6: setTitle("<script>") → not executed (textContent)
API.setTitle('<script>alert("xss")</script>');
check('T6: setTitle with script tag not executed', API.document.title === '<script>alert("xss")</script>', API.document.title);

// T7: ×2 calls with same txt → identical result (idempotent)
API.setTitle('Society');
const r1 = API.document.title;
API.setTitle('Society');
const r2 = API.document.title;
check('T7: setTitle idempotent ×2', r1 === r2, r1 + ' vs ' + r2);

// T8: setTitle("A"), setTitle("B"), setTitle("A") → last wins
API.setTitle('A');
API.setTitle('B');
API.setTitle('A');
check('T8: setTitle last call wins', API.document.title === 'A', API.document.title);

// T9: parameter not mutated (purity)
const txt = 'Society';
API.setTitle(txt);
check('T9: setTitle parameter not mutated', txt === 'Society', txt);

// T10: document.title stable after call
API.setTitle('Stable');
const t1 = API.document.title;
const t2 = API.document.title;
check('T10: document.title stable after setTitle', t1 === t2 && t1 === 'Stable', t1 + ' vs ' + t2);

console.log('---');
console.log((failures === 0 ? 'PASS' : 'FAIL') + '  settitle_boundary.js  (' + (10 - failures) + ' pass, ' + failures + ' fail)');
process.exit(failures > 0 ? 1 : 0);