#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Создание таски для системы подсчёта между тиками
"""

import sys
sys.path.insert(0, '/home/u/society')
from task_manager import TaskManager

tm = TaskManager()

# Таска: система подсчёта между тиками
task = tm.add_task(
    title="tick-system-architecture",
    description="""Реализовать систему подсчёта между тиками.

Порядок внутри тика:
1. Сжечь палки (sticks_stock) -> bonus_labor = sticks * (1/3)
2. Общий труд: total_labor = people * efficiency + bonus_labor
3. Распределить труд (слайдеры): food_labor, wood_labor, sci_labor
4. Производство: food = food_labor, sticks = wood_labor * 4, science = sci_labor
5. Потребление: food_consumed = people * 1
6. Смерть/рост: net_food = produced - consumed
   - net_food < 0 -> people += net_food (смерть)
   - net_food > 0 -> people += floor(net_food * 0.01) (рост)
7. Обновить запасы: food_stock += net_food, sticks_stock = sticks_produced

Между тиками (state):
- people: население
- food_stock: запас еды
- sticks_stock: палки для сжигания в следующем тике

ВАЖНО:
- Бонус от палок действует на СЛЕДУЮЩИЙ тик
- Смерть/рост происходит в момент смены тика
- Слайдеры управляют распределением труда напрямую""",
    priority="P0",
    steps=[
        "Прочитать js/game.js (tickFood, tickScience, applyGrowth)",
        "Прочитать js/state.js (state, DEFAULT_STATE)",
        "Прочитать js/sliders.js (setSlider, laborTotal)",
        "Переписать gameTick() с новой архитектурой",
        "Обновить state.js (добавить sticks_stock, убрать labor_warehouse)",
        "Обновить sliders.js (прямое управление food/wood/sci)",
        "Обновить config.js (удалить устаревшие константы)",
        "Написать тесты для новой системы",
        "Запустить тесты (node js/tests/run-all.js)",
        "Browser check: поиграть, проверить что работает"
    ]
)
print(f"Created task {task}: tick-system-architecture")
print(f"\nQueue: {tm.load_queue()}")