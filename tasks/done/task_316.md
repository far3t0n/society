# Task 316: fix-task315-corrupted-steps

## Цель
Task 315 file (tasks/done/task_315.md) has corrupted steps: 170 one-char lines instead of 6 real steps. Root cause: _format_steps() in task_manager.py receives steps as list of chars from CLI (argv[5:] splits string into chars when passed as single arg). Fix: join steps into single string or iterate properly. Also clean up task_315.md steps to match actual work done.

## Контекст
- Файлы: TBD
- Баг/фича: TBD

## Шаги
1. [ ] Audit _format_steps CLI arg handling
2. [ ] Fix steps parsing in _cmd_add_task
3. [ ] Clean task_315.md corrupted steps
4. [ ] Add test for multi-step add_task

## Критерии
- Тесты PASS
- Browser check (если UI)

## Статус: done (2026-12-09)
## Приоритет: P2
## Создано: 2026-12-09 14:10
