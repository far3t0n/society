// test-slidermaxother-edge-boundary (P3 generated): sliderMaxOther() edge-случаи E1-E12
// sliderMaxOther(maxOther, other): Math.max(MIN_MAX, round(maxOther - other))
// Gap: 0 прямых edge-тестов (существующий тест — базовая арифметика, без edge cases)
const { makeAPI } = require('./test_env.js');
const API = makeAPI(['foodcap.js','territory.js'], '{ state: () => state, setState: s => { state = s; }, sliderMaxOther, DEFAULT: () => DEFAULT_STATE, SLIDER: () => CONFIG.SLIDER }');

let failures = 0;
function check(name, cond, detail='') {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name + (detail ? ' [' + detail + ']' : ''));
    if (!cond) failures++;
}

// E1: maxOther=0 → MIN_MAX (кламп)
{
    const r = API.sliderMaxOther(0, 0);
    check('E1: maxOther=0 → MIN_MAX (1)', r === 1, String(r));
}

// E2: maxOther=0.4 → round(0.4)=0 → MIN_MAX (1)
{
    const r = API.sliderMaxOther(0.4, 0);
    check('E2: maxOther=0.4 → round(0)=0 → MIN_MAX (1)', r === 1, String(r));
}

// E3: other=0 → maxOther
{
    const r = API.sliderMaxOther(100, 0);
    check('E3: other=0 → maxOther=100', r === 100, String(r));
}

// E4: other=maxOther → 0 → MIN_MAX (1)
{
    const r = API.sliderMaxOther(100, 100);
    check('E4: other=maxOther → 0 → MIN_MAX (1)', r === 1, String(r));
}

// E5: other>maxOther → отрицательный → MIN_MAX (1)
{
    const r = API.sliderMaxOther(50, 100);
    check('E5: other>maxOther → отрицательный → MIN_MAX (1)', r === 1, String(r));
}

// E6: maxOther=100.5/other=30.2 → round(70.3)=70
{
    const r = API.sliderMaxOther(100.5, 30.2);
    check('E6: maxOther=100.5/other=30.2 → round(70.3)=70', r === 70, String(r));
}

// E7: maxOther=1e6/other=999999 → 1
{
    const r = API.sliderMaxOther(1e6, 999999);
    check('E7: maxOther=1e6/other=999999 → 1', r === 1, String(r));
}

// E8: maxOther=1/other=0.6 → round(0.4)=0 → MIN_MAX (1)
{
    const r = API.sliderMaxOther(1, 0.6);
    check('E8: maxOther=1/other=0.6 → round(0.4)=0 → MIN_MAX (1)', r === 1, String(r));
}

// E9: idempotent ×2
{
    const r1 = API.sliderMaxOther(100, 30);
    const r2 = API.sliderMaxOther(100, 30);
    check('E9: idempotent ×2 (100,30 → 70)', r1 === 70 && r2 === 70, `${r1},${r2}`);
}

// E10: чистая функция (state не мутирует)
{
    const before = JSON.stringify(API.state());
    API.sliderMaxOther(100, 30);
    const after = JSON.stringify(API.state());
    check('E10: чистая функция (state не мутирует)', before === after, '');
}

// E11: монотонность maxOther↑ (фикс other=30)
{
    const r50 = API.sliderMaxOther(50, 30);  // 20
    const r100 = API.sliderMaxOther(100, 30); // 70
    const r200 = API.sliderMaxOther(200, 30); // 170
    check('E11: монотонность maxOther↑ (50<100<200)', r50 < r100 && r100 < r200, `${r50},${r100},${r200}`);
}

// E12: CONFIG.SLIDER.MIN_MAX=1 (константа)
{
    const minMax = API.SLIDER().MIN_MAX;
    check('E12: CONFIG.SLIDER.MIN_MAX=1', minMax === 1, String(minMax));
}

console.log('\n=== test-slidermaxother-edge-boundary: ' + (12 - failures) + ' PASS, ' + failures + ' FAIL ===');
process.exit(failures > 0 ? 1 : 0);
