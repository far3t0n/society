# Task 185: cleanup-untracked-scripts

## Цель
Untracked Python-скрипты в корне source repo: create_urgent_fix_task.py, scripts/create_task_dead_foodworkers.py. Не в .gitignore. Risk: git add -A закоммитит их. Также deploy repo имеет stray create_urgent_fix_task.py. Fix: удалить скрипты + обновить .gitignore.

## Контекст
- Файлы: TBD
- Баг/фича: TBD

## Шаги
1. [ ] Удалить create_urgent_fix_task.py из source repo
2. [ ] Удалить scripts/create_task_dead_foodworkers.py
3. [ ] Удалить /tmp/far3t0n.github.io/society/create_urgent_fix_task.py
4. [ ] Обновить .gitignore: добавить *.py в корне (кроме task_manager.py)
5. [ ] Закоммитить

## Критерии
- Тесты PASS
- Browser check (если UI)

## Статус: done (2026-12-09)
## Приоритет: P3
## Создано: 2026-12-09 05:19
