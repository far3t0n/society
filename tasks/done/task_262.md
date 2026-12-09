# Task 262: fix-task-manager-test-visibility

## Цель
test_task_manager_add_task.js emits 0 PASS lines in suite (uses throw, not console.log PASS pattern)

## Контекст
- Файлы: TBD
- Баг/фича: TBD

## Шаги
1. [ ] Инспекнуть test_task_manager_add_task.js: найти assertions
2. [ ] Добавить console.log PASS summary в конец (или рефакторинг на PASS-маркеры)
3. [ ] Verify: run-all.js output показывает >0 pass для этого файла

## Критерии
- Тесты PASS
- Browser check (если UI)

## Статус: done (2026-12-09)
## Приоритет: P3
## Создано: 2026-12-09 11:22
