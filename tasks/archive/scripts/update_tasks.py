#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Обновление задач под видение пользователя
"""

import sys
sys.path.insert(0, '/home/u/society')
from task_manager import TaskManager

tm = TaskManager()

# Сбрасываем очередь
tm.save_queue({"queue": [], "next_id": 1})

# Задача 1: Слайдер еда - должен управлять количеством людей на еде
task1 = tm.add_task(
    title="slider-food-control",
    description="""Слайдер 'еда' должен управлять количеством людей, занятых на еде.

Текущее поведение:
- Слайдер pinned - фиксирует еду на максимуме
- Остальные слайдеры (дерево/наука) делят остаток

Нужное поведение:
- Слайдер 'еда' = сколько людей работает на еду (0 до labor)
- Слайдер 'дерево' = сколько людей на дереве (0 до labor)
- Слайдер 'наука' = сколько людей на науке (0 до labor)
- Сумма <= labor (весь труд распределён)
- Если сумма < labor - остаток просто не используется
- Если люди сняты с еды и еды не хватает - они умирают от голода""",
    priority="P0",
    steps=[
        "Прочитать js/sliders.js целиком",
        "Понять текущую логику pin/unpin",
        "Переписать setSlider() - прямое управление каждой ролью",
        "Убрать pin-логику (или оставить как preset)",
        "Добавить проверку: если food_labor < people - голод",
        "Написать тесты для нового поведения"
    ]
)
print(f"Created task {task1}: slider-food-control")

# Задача 2: Голод - люди умирают если еды не хватает
task2 = tm.add_task(
    title="starvation-mechanic",
    description="""Добавить механику голода: если люди сняты с еды, они умирают.

Логика:
- food_production = food_labor * efficiency (сколько производится)
- food_consumption = people * 1 (сколько нужно)
- Если production < consumption - deficit
- deficit -> people -= deficit (смерть от голода)

Сейчас: нет смерти, просто не хватает еды.
Нужно: при нехватке люди умирают.""",
    priority="P0",
    steps=[
        "Прочитать js/game.js tickFood()",
        "Добавить расчёт deficit",
        "Добавить смерть people при deficit > 0",
        "Обновить UI - показать deficit",
        "Написать тесты"
    ]
)
print(f"Created task {task2}: starvation-mechanic")

# Задача 3: Дерево - эффективность труда +1.33 за единицу
task3 = tm.add_task(
    title="wood-efficiency-bonus",
    description="""Дерево даёт +1.33 эффективности труда за вложенную единицу.

Текущее: STICK.BONUS_FRACTION = 1/3 (0.33)
Нужно: 1.33 (то есть +100% базовой + 33%)

Проверить:
- woodWorkers * wood_output = bonus_labor
- bonus_labor добавляется к labor
- Формула: labor = people * (1 + wood_bonus)""",
    priority="P1",
    steps=[
        "Прочитать js/stick.js",
        "Изменить BONUS_FRACTION на 1.33 или 4/3",
        "Проверить computeFood() - как считается labor",
        "Написать тесты"
    ]
)
print(f"Created task {task3}: wood-efficiency-bonus")

# Задача 4: Наука - +1 за единицу труда (на выбор)
task4 = tm.add_task(
    title="science-per-labor",
    description="""Наука: +1 за единицу труда (жрецы).

Текущее: SCI.PER_CAP = 0.01 (1% от населения)
Нужно: priests * 1 = science_per_tick

Проверить:
- priests (люди на науке) дают +1 науки каждый
- Или: science_labor * 1 = science""",
    priority="P1",
    steps=[
        "Прочитать js/game.js tickScience()",
        "Изменить формулу: science = priests * 1",
        "Обновить config.js",
        "Написать тесты"
    ]
)
print(f"Created task {task4}: science-per-labor")

# Задача 5: Рост населения - только если есть surplus еды
task5 = tm.add_task(
    title="population-growth-rule",
    description="""Рост населения: только если еды больше чем нужно.

Текущее: GROWTH_RATE = 0.01 (1% от surplus)
Нужно:
- Если food_stock > food_capacity -> рост
- Рост = 1% от surplus
- До cap (120 initially)

Проверить логику в applyGrowth()""",
    priority="P1",
    steps=[
        "Прочитать js/game.js applyGrowth()",
        "Проверить что рост только при surplus > 0",
        "Проверить cap (120)",
        "Написать тесты"
    ]
)
print(f"Created task {task5}: population-growth-rule")

print(f"\nQueue: {tm.load_queue()}")