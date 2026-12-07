# Task: test-donutwoodpct-boundary

**Приоритет:** P3  
**Тип:** test  
**Статус:** new

## Описание

donutWoodPct() (js/ui.js:105) — функция расчёта процента дерева для donut-графика.

**Gap:** 
- donutFoodPct имеет покрытие в computefood_capwall_boundary.js (W1-W6c)
- donutGradient имеет покрытие в computefood_capwall_boundary.js (W4/W4c)
- **donutWoodPct не имеет прямых unit-тестов** — только косвенно через donutGradient в capwall tests

**Текущий код:**
```javascript
function donutWoodPct(foodPercent) {
    return Math.min(100 - foodPercent, (stickConsumption() / Math.max(1, state.people)) * 100);
}
```

Функция вычисляет процент дерева как отношение stickConsumption() к people, но ограничена сверху остатком после food (100 - foodPercent).

**Важно:** stickConsumption() = min(production, people, foodCap), где production = min(ww×4, people).

## Критерии завершения

Создать файл `js/tests/donutwoodpct_boundary.js` с тестами:

**W1-W3: Базовая арифметика (cons < 100-fp)**
- W1: people=100, ww=10 → prod=40, cons=min(40,100,120)=40, fp=50 → woodPct = min(50, 40) = 40
- W2: people=100, ww=25 → prod=min(100,100)=100, cons=min(100,100,120)=100, fp=50 → woodPct = min(50, 100) = 50 (cap)
- W3: people=50, ww=5 → prod=20, cons=min(20,50,120)=20, fp=20 → woodPct = min(80, 40) = 40

**W4-W6: Границы clamp**
- W4: foodPct=100 → woodPct = 0 (нет места для дерева)
- W5: foodPct=0, ww=10 → cons=40 → woodPct = min(100, 40) = 40
- W6: ww=0 → prod=0, cons=0 → woodPct = 0

**W7-W8: Guard /0 и clamp**
- W7: people=0 → Math.max(1, 0)=1, cons=0 → woodPct = min(100, 0) = 0
- W8: people=0.4, ww=1 → prod=min(4,0.4)=0.4, cons=min(0.4,0.4,120)=0.4 → woodPct = min(100, 100) = 100

**W9-W10: Integration с donutGradient**
- W9: donutWoodPct(50) с cons=30 → gradient содержит wood-сегмент 30%
- W10: donutGradient(100, donutWoodPct(100)) → wood-сегмент 0%

**W11-W12: Monotonicity и чистота**
- W11: cons↑ при фиксированном fp → woodPct↑ до cap (100-fp)
- W12: функция чистая (state не мутирует, одинаковый результат при повторном вызове)

## Ожидаемый результат

- 14-16 PASS тестов  
- 0 FAIL
- Тест добавлен в `js/tests/run-all.js`

## Примечания

Функция использует stickConsumption() (derived), не woodWorkers напрямую.  
stickConsumption зависит от production, people И foodCap (трёхWay min).  
Использует единый паттерн clamp с donutFoodPct через Math.min.
