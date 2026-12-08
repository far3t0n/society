#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Создание тасок на редизайн UI
"""

import sys
sys.path.insert(0, '/home/u/society')
from task_manager import TaskManager

tm = TaskManager()

# Таска 1: Оснащённость - показать как население
task1 = tm.add_task(
    title="ui-equipment-show-as-people",
    description="""Оснащённость: показать как население вместо процентов.

Сейчас: "Оснащенность: 100%"
Нужно: "Оснащено: 342/342 человек" или "Оснащено: 342 (100%)"

Логика:
- Оснащённость = количество людей с палками
- Максимум = всё население
- Труд на палки: люди / 4 (каждый 4-й человек делает палки)

Пример:
- 342 человека, оснащённость 100%
- Значит 342 человека оснащены
- Труд на палки: 342 / 4 = 85.5 человек делают палки
- Остальные 342 - 85.5 = 256.5 человек делают еду/науку""",
    priority="P1",
    steps=[
        "Прочитать index.html — найти где показывается оснащенность",
        "Прочитать js/ui.js — renderCore, как рендерится оснащенность",
        "Изменить отображение: '342/342 человек' вместо '100%'",
        "Добавить информацию про труд на палки",
        "Browser check"
    ]
)
print(f"Created task {task1}: ui-equipment-show-as-people")

# Таска 2: Труд на палки - лимит люди/4
task2 = tm.add_task(
    title="ui-wood-labor-limit",
    description="""Труд на палки: лимит люди/4.

Сейчас: слайдер "дерево" может быть чем угодно
Нужно: максимум = население / 4

Логика:
- Каждый 4-й человек может делать палки
- 342 человека -> максимум 85.5 человек на палках
- Нельзя поставить больше чем люди/4

Проверить:
- js/sliders.js: setSlider('wood', value)
- Есть ли clamp на max = people / 4?
- Если нет — добавить""",
    priority="P1",
    steps=[
        "Прочитать js/sliders.js — setSlider('wood')",
        "Проверить есть ли clamp на max = people / 4",
        "Если нет — добавить clamp",
        "Написать тест",
        "Browser check"
    ]
)
print(f"Created task {task2}: ui-wood-labor-limit")

# Таска 3: Убрать нижнее окно
task3 = tm.add_task(
    title="ui-remove-bottom-panel",
    description="""Убрать нижнее окно (добыча/потребление/net/население/тик).

Проблема:
- Добыча/потребление/net уже видны на слайдере ниже
- Население и тик уже есть в верхнем окне
- Дублирование информации

Что сделать:
1. Убрать нижнее окно полностью
2. ИЛИ свернуть в детальную вкладку (если нужна история)
3. Перенести +наука и +человек в верхнее окно

Файлы:
- index.html — убрать HTML нижнего окна
- js/ui.js — убрать renderTickDelta или свернуть
- js/tickdelta.js —可能 удалить файл""",
    priority="P1",
    steps=[
        "Прочитать index.html — найти нижнее окно",
        "Прочитать js/ui.js — renderTickDelta",
        "Убрать нижнее окно из HTML",
        "Убрать вызов renderTickDelta из updateUI",
        "Перенести +наука и +человек в верхнее окно",
        "Browser check"
    ]
)
print(f"Created task {task3}: ui-remove-bottom-panel")

# Таска 4: Человеко-дни - добавить палки
task4 = tm.add_task(
    title="ui-labor-days-add-sticks",
    description="""Человеко-дни: добавить палки (bonus labor).

Сейчас: "Человеко-дни: 355.68" (только люди x эффективность)
Нужно: "Человеко-дни: 469.68" (люди x эффективность + палки)

Формула:
- Базовый труд: люди x эффективность = 342 x 1.04 = 355.68
- Палки: 342 палки x 1/3 = 114 bonus labor
- Итого: 355.68 + 114 = 469.68

Проверить:
- js/ui.js — renderCore, как рендерится человеко-дни
- js/state.js — getLaborEff(), есть ли там палки?
- js/stick.js — stickConsumption(), bonus labor""",
    priority="P1",
    steps=[
        "Прочитать js/ui.js — renderCore, человеко-дни",
        "Прочитать js/state.js — getLaborEff()",
        "Прочитать js/stick.js — stickConsumption()",
        "Добавить палки в расчёт человеко-дней",
        "Написать тест",
        "Browser check"
    ]
)
print(f"Created task {task4}: ui-labor-days-add-sticks")

print(f"\nQueue: {tm.load_queue()}")