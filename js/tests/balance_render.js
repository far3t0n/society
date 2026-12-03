// v12.60 (refactor-testfile-split): renderBalance (balance.js): blScale/blNums boundary B1-B5. v12.60: split из refactored.js.
// Файл: js/tests/balance_render.js
const { makeAPI } = require('./test_env.js');
const fs = require('fs'); const path = require('path'); const dir = path.join(__dirname, '..');
const API = makeAPI(null, '{ blScale, blNums, renderBalance }');
const document = API.document;
const __els = API.__els;
const __rows = API.__rowsData;
const S = () => API.state();

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

// v12.26 (test-balance-boundary): B1-B5 — boundary blScale/blNums
(function () {
    // B1: net=0 → blNums класс '' (ни pos ни neg)
    const n0 = API.blNums({ consumption: 40, produced: 40, netSurplus: 0 }, 80);
    check('B1 blNums: net=0 → class="bl-net " (без pos/neg)',
        n0.includes('class="bl-net "0"') || /bl-net "\s*>0</.test(n0) && !n0.includes('pos') && !n0.includes('neg'));
    // B2: net>0 → 'pos'
    const nP = API.blNums({ consumption: 40, produced: 60, netSurplus: 20 }, 80);
    check('B2 blNums: net>0 → класс pos', nP.includes('bl-net pos') && nP.includes('+20'));
    // B3: net<0 → 'neg'
    const nN = API.blNums({ consumption: 60, produced: 40, netSurplus: -20 }, 80);
    check('B3 blNums: net<0 → класс neg', nN.includes('bl-net neg') && nN.includes('-20'));
    // B4: produced=0 → marker left:0%
    const s0 = API.blScale({ consumption: 40, produced: 0, netSurplus: -40 }, 80);
    check('B4 blScale: produced=0 → marker left:0%', s0.includes('bl-marker" style="left:0%'));
    // B5: consumption=0 → deficit width:0%, surplus left:0% width:100%
    const sC = API.blScale({ consumption: 0, produced: 0, netSurplus: 0 }, 1);
    check('B5 blScale: consumption=0 → deficit width:0%, surplus 0→100%',
        sC.includes('bl-deficit" style="width:0%') && sC.includes('bl-surplus" style="left:0%;width:100%'));
})();

process.exit(failures === 0 ? 0 : 1);

console.log(failures === 0 ? '\nALL PASS' : '\n' + failures + ' FAILURES');

process.exit(failures === 0 ? 0 : 1);
