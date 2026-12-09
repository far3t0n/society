#!/usr/bin/env python3
"""Создать новые задачи после аудита."""
import sys
sys.path.insert(0, '/home/u/society')
from task_manager import TaskManager

tm = TaskManager()

# Создаю 3 задачи на основе аудита
task1 = tm.add_task(
    "audit-performance-tick",
    "Проверить производительность тика: gameTick должен выполняться <10ms. Если >10ms — оптимизировать (кэш, ранние return, избегать аллокаций).",
    priority="P2",
    steps=[
        "Добавить benchmark в tests: 1000 gameTick() с замером времени",
        "Проfile gameTick() — найти узкие места",
        "Оптимизировать если >10ms/тик",
        "Запустить тесты, убедиться что PASS",
        "Проверить в браузере (console.time)"
    ]
)
print(f"Создана задача {task1}: audit-performance-tick")

task2 = tm.add_task(
    "test-edge-cases-computefood",
    "Добавить boundary-тесты для computeFood(): крайние случаи (0 людей, 0 еды, overflow float64, отрицательные значения).",
    priority="P2",
    steps=[
        "Найти существующие тесты computeFood в js/tests/",
        "Добавить тесты: people=0, food=0, food=Infinity, food=-100",
        "Запустить тесты, убедиться что ловятся edge-кейсы",
        "Если есть баги — исправить"
    ]
)
print(f"Создана задача {task2}: test-edge-cases-computefood")

task3 = tm.add_task(
    "audit-css-inline-styles",
    "Найти inline-styles в index.html и вынести в <style> или CSS-классы (CODING_RULES: 분리 стилей и разметки).",
    priority="P3",
    steps=[
        "grep для style= в index.html",
        "Вынести повторяющиеся стили в <style> блок",
        "Проверить визуально (browser check)",
        "Запустить тесты"
    ]
)
print(f"Создана задача {task3}: audit-css-inline-styles")

print("\nГотово: создано 3 задачи")