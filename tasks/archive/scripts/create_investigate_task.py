#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Создание таски на расследование бага с производством еды
"""

import sys
sys.path.insert(0, '/home/u/society')
from task_manager import TaskManager

tm = TaskManager()

task = tm.add_task(
    title="investigate-food-production-bug",
    description="""Расследование бага: еда не производится когда все люди на науке.

Симптом (скриншот от пользователя):
- Все 120 людей на науке (слайдер "наука" = 120)
- Еда: 120/120 (полная)
- Добыча: 120, Потребление: 120, net: 0

Проблема:
Если все 120 людей на науке, то НИКТО не делает еду.
Но еда всё равно 120/120. Это значит:
1. Еда не производится (никто не на еде)
2. Но еда не тратится (или тратится, но где-то берётся)
3. Или еда "заморожена" на 120

Вопросы для расследования:
1. Построена ли система как мы обсуждали (7 пунктов тика)?
   - Сечь палки, bonus labor
   - Общий труд
   - Распределить труд (слайдеры)
   - Производство
   - Потребление
   - Смерть/рост
   - Обновить запасы

2. Как computeFood() рассчитывает производство?
   - Сейчас: produced = min(cap, rawLabor)
   - rawLabor = people * eff + stickCons * BONUS_FRACTION * eff
   - ГДЕ тут food_labor из слайдеров?

3. Как слайдеры влияют на state?
   - setSlider('sci', 120) -> что меняется в state?
   - Как это влияет на computeFood()?

4. Есть ли state.food_labor, state.wood_labor, state.sci_labor?
   Или только state.priests, state.woodWorkers?

5. Почему еда не тратится если все на науке?
   - consumption = people * 1 = 120
   - produced = ??? = 120
   - net = 0
   - Откуда берётся produced если никто не на еде?

Что нужно проверить:
- js/state.js: computeFood(), computeFoodProduction()
- js/sliders.js: setSlider(), как слайдеры меняют state
- js/game.js: tickFood(), killDeficit()
- Есть ли state.food_stock? Или еда вычисляется на лету?

Цель: понять построена ли система правильно и где баг.""",
    priority="P0",
    steps=[
        "Прочитать js/state.js: computeFood(), computeFoodProduction()",
        "Прочитать js/sliders.js: setSlider(), как слайдеры меняют state",
        "Прочитать js/game.js: tickFood(), killDeficit()",
        "Проверить есть ли state.food_stock или еда вычисляется",
        "Проверить как слайдер 'наука' влияет на производство еды",
        "Написать отчёт: построена ли система как мы обсуждали",
        "Если нет — создать таску на переписывание"
    ]
)
print(f"Created task {task}: investigate-food-production-bug")