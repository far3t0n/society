# Task 191: remove-ignored-oneoff-scripts

## Цель
Два one-off скрипта лежат в working tree (ignored, но на диске): create_urgent_fix_task.py (корень) и scripts/create_task_dead_foodworkers.py. Task 185 'починил' это только .gitignore-записями — файлы не удалены. Мусор на диске, может сбить следующего агента. Fix: удалить файлы (работа сделана, задачи 179/180 закрыты).

## Контекст
- Файлы: TBD
- Баг/фича: TBD

## Шаги
1. [x] Удалить /home/u/society/create_urgent_fix_task.py
2. [x] Удалить /home/u/society/scripts/create_task_dead_foodworkers.py
3. [x] Убрать устаревшие записи из .gitignore (/*.py except list можно упростить)
4. [x] git status → clean

## Критерии
- Тесты PASS
- Browser check (если UI)

## Статус: done (2026-12-09)
## Приоритет: P3
## Создано: 2026-12-09 05:53
