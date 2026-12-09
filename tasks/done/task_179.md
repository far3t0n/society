# Task 179: fix-computefoodproduction-uses-foodworkers

## Цель
СРОЧНЫЙ ФИКС: computeFoodProduction() использует state.people вместо state.foodWorkers.

Проблема:
- v12.491 (task 001) добавил foodWorkers в DEFAULT_STATE
- Но computeFoodProduction() всё ещё использует state.people
- Слайдер "еда" не влияет на производство

Текущий код (js/state.js):
```javascript
function computeFoodProduction(eff, cap) {
    const stickCons = stickConsumption();
    const rawLabor = state.people * eff + stickCons * CONFIG.STICK.BONUS_FRACTION * eff;
    return Math.min(cap, rawLabor);
}
```

Должно быть:
```javascript
function computeFoodProduction(eff, cap) {
    const stickCons = stickConsumption();
    const foodLabor = state.foodWorkers * eff;  // ТОЛЬКО те кто на еде
    const rawLabor = foodLabor + stickCons * CONFIG.STICK.BONUS_FRACTION * eff;
    return Math.min(cap, rawLabor);
}
```

Также проверить:
1. Слайдеры правильно обновляют state.foodWorkers, state.woodWorkers, state.priests
2. Сумма foodWorkers + woodWorkers + priests <= people * eff
3. Наука капает если priests > 0

Это критический баг — игра не работает как задумано.

## Контекст
- Файлы: TBD
- Баг/фича: TBD

## Шаги
1. [ ] Прочитать js/state.js: computeFoodProduction(), foodLabor()
2. [ ] Прочитать js/sliders.js: setSlider(), как обновляются state поля
3. [ ] Исправить computeFoodProduction() — использовать state.foodWorkers
4. [ ] Проверить что слайдеры правильно обновляют state
5. [ ] Запустить тесты: node js/tests/run-all.js
6. [ ] Browser check: проверить что игра работает
7. [ ] Если тесты FAIL — исправить

## Критерии
- Тесты PASS
- Browser check (если UI)

## Статус: pending
## Приоритет: P0
## Создано: 2026-12-09 04:57

---
## RESOLVED (2026-12-09)

**Причина:** Task 180 удалил foodWorkers из DEFAULT_STATE (v12.579). Текущий код корректен: state.people × eff — геймдизайн, где все люди участвуют в производстве.

**Действие:** Unblock + move to done/
