# Task 019: fix-task-manager-phase-logic

## Цель
Баг в task_manager.py get_next_phase(): трактует любой status != pending/testing/blocked как COMMIT. Статус in_progress ошибочно маппится в COMMIT. Правильно: in_progress → IMPLEMENT.

## Контекст
- Файлы: TBD
- Баг/фича: TBD

## Шаги
1. [x] Прочитать task_manager.py get_next_phase()
2. [x] Добавить elif status == "in_progress": return "IMPLEMENT"
3. [x] Тест: установить статус in_progress, проверить phase → IMPLEMENT

## Критерии
- Тесты PASS
- Browser check (если UI)

## Статус: pending
## Приоритет: P2
## Создано: 2026-12-08 19:42
