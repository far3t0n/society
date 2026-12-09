#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Срочная таска на фиксcomputeFoodProduction
"""

import sys
sys.path.insert(0, '/home/u/society')
from task_manager import TaskManager

tm = TaskManager()

task = tm.add_task(
    title="fix-computefoodproduction-uses-foodworkers",
    description="""СРОЧНЫЙ ФИКС: computeFoodProduction() использует state.people вместо state.foodWorkers.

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

Это критический баг — игра не работает как задумано.""",
    priority="P0",
    steps=[
        "Прочитать js/state.js: computeFoodProduction(), foodLabor()",
        "Прочитать js/sliders.js: setSlider(), как обновляются state поля",
        "Исправить computeFoodProduction() — использовать state.foodWorkers",
        "Проверить что слайдеры правильно обновляют state",
        "Запустить тесты: node js/tests/run-all.js",
        "Browser check: проверить что игра работает",
        "Если тесты FAIL — исправить"
    ]
)
print(f"Created task {task}: fix-computefoodproduction-uses-foodworkers")