// test-blnum-blsc-boundary (v12.198, P3 generated): blScale/blNums boundary B6-B15.
// Gap после balance_render.js B1-B5 (net-классы, marker:0%, consumption:0) и core_render.js ×4 (структура, NaN-clamp).
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ blScale, blNums, fmtTick, fmtSigned }');

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

// B6: consumption=max → deficit width:100%, surplus left:100% width:0% (правый край)
(function () {
    const s = API.blScale({ consumption: 80, produced: 80, netSurplus: 0 }, 80);
    check('B6 blScale: consumption=max → deficit 100%', s.includes('bl-deficit" style="width:100%'));
    check('B6 blScale: consumption=max → surplus left:100% width:0%',
        s.includes('bl-surplus" style="left:100%;width:0%'));
})();

// B7: produced>max → marker clamp left:100% (pct-кламп v11.2)
(function () {
    const s = API.blScale({ consumption: 40, produced: 200, netSurplus: 160 }, 80);
    check('B7 blScale: produced>max → marker left:100% (clamp)', s.includes('bl-marker" style="left:100%'));
})();

// B8: produced=max → marker left:100% (граница, не clamp)
(function () {
    const s = API.blScale({ consumption: 40, produced: 80, netSurplus: 40 }, 80);
    check('B8 blScale: produced=max → marker left:100%', s.includes('bl-marker" style="left:100%'));
})();

// B9: инвариант — center left == deficit width (оба = pct(consumption,max))
(function () {
    const s = API.blScale({ consumption: 30, produced: 50, netSurplus: 20 }, 100);
    const dw = /bl-deficit" style="width:([\d.]+)%/.exec(s)[1];
    const cl = /bl-center" style="left:([\d.]+)%/.exec(s)[1];
    check('B9 blScale: center.left === deficit.width (30%)', dw === '30' && cl === '30');
})();

// B10: структура — 4 дуги в порядке deficit → surplus → center → marker
(function () {
    const s = API.blScale({ consumption: 40, produced: 40, netSurplus: 0 }, 80);
    const order = ['bl-deficit', 'bl-surplus', 'bl-center', 'bl-marker']
        .map(c => s.indexOf(c));
    check('B10 blScale: порядок дуг deficit<surplus<center<marker',
        order.every((v, i) => v >= 0 && (i === 0 || v > order[i - 1])));
})();

// B11: blNums — fmtSigned-контракт: net=+N (net>0)
(function () {
    const n = API.blNums({ consumption: 40, produced: 55.5, netSurplus: 15.5 }, 80);
    check('B11 blNums: fmtSigned net +15.50', n.includes('+15.50'));
})();

// B12: blNums — net дробный 0.5 → "+0.50", класс pos
(function () {
    const n = API.blNums({ consumption: 40, produced: 40.5, netSurplus: 0.5 }, 80);
    check('B12 blNums: net=0.5 → "+0.50" + pos', n.includes('+0.50') && n.includes('bl-net pos'));
})();

// B13: blNums — net=-0.5 → fmtTick дробный "-0.50", класс neg (ФАКТ: |−0.5%1|=0.5>EPS → toFixed(2))
(function () {
    const n = API.blNums({ consumption: 40.5, produced: 40, netSurplus: -0.5 }, 80);
    check('B13 blNums: net=-0.5 → "-0.50" (fmtTick дробный) + neg', n.includes('-0.50</span>') && n.includes('bl-net neg'));
})();

// B14: blNums — max через fmtTick (дробный max → 2dp)
(function () {
    const n = API.blNums({ consumption: 40, produced: 60, netSurplus: 20 }, 80.25);
    check('B14 blNums: max=80.25 → fmtTick "80.25"', n.includes('>80.25<'));
})();

// B15: blNums — max=1 целое → fmtTick "1"
(function () {
    const n = API.blNums({ consumption: 0, produced: 1, netSurplus: 1 }, 1);
    check('B15 blNums: max=1 → "1"', n.includes('>1<'));
})();

console.log(failures === 0 ? '\nALL PASS' : '\n' + failures + ' FAILURES');
process.exit(failures === 0 ? 0 : 1);