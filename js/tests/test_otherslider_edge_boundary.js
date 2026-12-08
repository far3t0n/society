// test-otherslider-edge-boundary (P3 generated): otherSliderSpec() edge-кейсы B1-B20
// Функция otherSliderSpec (js/sliders.js:280) — оркестратор wood/sci specs.
// Текущее покрытие: slider_cache_integration.js T6 (1 случай), slider_maxother_foodused_boundary.js I1 (live-инварианты).
// Пропуск: edge-значения (0/0.4/-10/1e6), дробные, симметрия, idempotency, purity.
const { makeAPI } = require('./test_env.js');
const API = makeAPI(['foodcap.js','territory.js'], '{ state: () => state, setState: s => { state = s; }, otherSliderSpec, sliderMaxOther, DEFAULT: () => DEFAULT_STATE, CONFIG: () => CONFIG }');

let failures = 0;
function check(name, cond, detail='') {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name + (detail ? ' [' + detail + ']' : ''));
    if (!cond) failures++;
}

const CFG = API.CONFIG();
const MIN_MAX = CFG.SLIDER.MIN_MAX; // 1

// --- B1-B4: Edge-значения maxOther ---
{
    // B1: maxOther=0 → sliderMaxOther(0, ww) = MIN_MAX(1)
    const spec1 = API.otherSliderSpec(0, 30, 20);
    check('B1: maxOther=0 → wood.max=MIN_MAX', spec1.wood.max === MIN_MAX);
    check('B1: maxOther=0 → sci.max=MIN_MAX', spec1.sci.max === MIN_MAX);
    
    // B2: maxOther=0.4 → round(0.4-0)=0 → MIN_MAX
    const spec2 = API.otherSliderSpec(0.4, 0, 0);
    check('B2: maxOther=0.4 → wood.max=MIN_MAX (round→0→clamp)', spec2.wood.max === MIN_MAX);
    check('B2: maxOther=0.4 → sci.max=MIN_MAX', spec2.sci.max === MIN_MAX);
    
    // B3: maxOther=-10 (негативный) → Math.max(1, round(-10-x)) → MIN_MAX
    const spec3 = API.otherSliderSpec(-10, 30, 20);
    check('B3: maxOther=-10 → wood.max=MIN_MAX', spec3.wood.max === MIN_MAX);
    check('B3: maxOther=-10 → sci.max=MIN_MAX', spec3.sci.max === MIN_MAX);
    
    // B4: maxOther=1e6 (большое) → round(1e6-pr) finite
    const spec4 = API.otherSliderSpec(1e6, 5e5, 3e5);
    check('B4: maxOther=1e6 → wood.max=7e5', spec4.wood.max === 7e5);
    check('B4: maxOther=1e6 → sci.max=5e5', spec4.sci.max === 5e5);
}

// --- B5-B8: Дробные значения (round-контракт) ---
{
    // B5: ww=30.6 → round(30.6)=31, pr=20.4 → round(20.4)=20
    const spec5 = API.otherSliderSpec(100, 30.6, 20.4);
    check('B5: ww=30.6 → val=31 (round)', spec5.wood.val === 31, String(spec5.wood.val));
    check('B5: pr=20.4 → val=20 (round)', spec5.sci.val === 20, String(spec5.sci.val));
    
    // B6: maxOther=100.5 → round(100.5-20)=81? 80? (banker's rounding? half-up?)
    const spec6 = API.otherSliderSpec(100.5, 30, 20);
    check('B6: maxOther=100.5 → wood.max=81 (round half-up)', spec6.wood.max === 81, String(spec6.wood.max));
    
    // B7: ww=0.4 → round(0.4)=0
    const spec7 = API.otherSliderSpec(100, 0.4, 20);
    check('B7: ww=0.4 → val=0 (round)', spec7.wood.val === 0, String(spec7.wood.val));
    
    // B8: pr=99.6 → round(99.6)=100
    const spec8 = API.otherSliderSpec(100, 30, 99.6);
    check('B8: pr=99.6 → val=100 (round)', spec8.sci.val === 100, String(spec8.sci.val));
}

// --- B9-B11: Специальные комбинации ---
{
    // B9: ww=0, pr=0 → оба val=0
    const spec9 = API.otherSliderSpec(100, 0, 0);
    check('B9: ww=0,pr=0 → wood.val=0', spec9.wood.val === 0);
    check('B9: ww=0,pr=0 → sci.val=0', spec9.sci.val === 0);
    
    // B10: ww=0, pr=100 → wood.val=0, sci.val=100 (нет симметрии)
    const spec10 = API.otherSliderSpec(100, 0, 100);
    check('B10: ww=0 → val=0', spec10.wood.val === 0);
    check('B10: pr=100 → val=100', spec10.sci.val === 100);
    
    // B11: ww=pr → симметрия (50, 50)
    const spec11 = API.otherSliderSpec(100, 50, 50);
    check('B11: ww=pr → wood.val=50', spec11.wood.val === 50);
    check('B11: ww=pr → sci.val=50', spec11.sci.val === 50);
    check('B11: ww=pr → wood.max=50', spec11.wood.max === 50);
    check('B11: ww=pr → sci.max=50', spec11.sci.max === 50);
}

// --- B12-B13: Idempotency и Purity ---
{
    // B12: Idempotency — вызов ×2 → идентичный результат
    const spec12a = API.otherSliderSpec(100, 30, 20);
    const spec12b = API.otherSliderSpec(100, 30, 20);
    check('B12: idempotent — wood.val match', spec12a.wood.val === spec12b.wood.val);
    check('B12: idempotent — wood.max match', spec12a.wood.max === spec12b.wood.max);
    check('B12: idempotent — sci.val match', spec12a.sci.val === spec12b.sci.val);
    check('B12: idempotent — sci.max match', spec12a.sci.max === spec12b.sci.max);
    
    // B13: Purity — функция не мутирует аргументы
    let ww = 30, pr = 20, maxOther = 100;
    const spec13 = API.otherSliderSpec(maxOther, ww, pr);
    check('B13: purity — ww не мутирован', ww === 30);
    check('B13: purity — pr не мутирован', pr === 20);
    check('B13: purity — maxOther не мутирован', maxOther === 100);
}

// --- B14-B20: Интеграция с sliderMaxOther ---
{
    // B14: wood.max = sliderMaxOther(maxOther, pr) (делегирование)
    const spec14 = API.otherSliderSpec(100, 30, 20);
    const expected14 = API.sliderMaxOther(100, 20);
    check('B14: wood.max = sliderMaxOther(maxOther, pr)', spec14.wood.max === expected14);
    
    // B15: sci.max = sliderMaxOther(maxOther, ww) (делегирование)
    const expected15 = API.sliderMaxOther(100, 30);
    check('B15: sci.max = sliderMaxOther(maxOther, ww)', spec14.sci.max === expected15);
    
    // B16: Делегирование при edge maxOther=0
    const spec16 = API.otherSliderSpec(0, 50, 50);
    check('B16: maxOther=0 → wood.max=sliderMaxOther(0,50)=MIN_MAX', spec16.wood.max === API.sliderMaxOther(0, 50));
    
    // B17: Делегирование при дробном maxOther
    const spec17 = API.otherSliderSpec(50.7, 10, 20);
    check('B17: maxOther=50.7 → wood.max=sliderMaxOther(50.7,20)', spec17.wood.max === API.sliderMaxOther(50.7, 20));
    
    // B18: Инвариант — val ≥ 0 (round не делает отрицательным из неотрицательных)
    let allNonNeg = true;
    for (const [ww, pr] of [[0, 0], [30, 20], [100, 50], [10.5, 20.7]]) {
        const spec = API.otherSliderSpec(100, ww, pr);
        if (spec.wood.val < 0 || spec.sci.val < 0) allNonNeg = false;
    }
    check('B18: val ≥ 0 для всех комбинаций', allNonNeg);
    
    // B19: Инвариант — max ≥ MIN_MAX (через sliderMaxOther)
    let allMaxOk = true;
    for (const mo of [0, 50, 100, -10]) {
        const spec = API.otherSliderSpec(mo, 30, 20);
        if (spec.wood.max < MIN_MAX || spec.sci.max < MIN_MAX) allMaxOk = false;
    }
    check('B19: max ≥ MIN_MAX для всех maxOther', allMaxOk);
    
    // B20: Структура — возвращаемый объект имеет wood/sci ключи
    const spec20 = API.otherSliderSpec(100, 30, 20);
    check('B20: структура — есть wood', 'wood' in spec20);
    check('B20: структура — есть sci', 'sci' in spec20);
    check('B20: wood имеет val/max', 'val' in spec20.wood && 'max' in spec20.wood);
    check('B20: sci имеет val/max', 'val' in spec20.sci && 'max' in spec20.sci);
}

console.log('---');
console.log((failures === 0 ? 'PASS' : 'FAIL') + '  test_otherslider_edge_boundary (' + failures + ' failures)');
process.exit(failures ? 1 : 0);