# Task 103: cleanup-orphan-task-files

## Цель
В tasks/ лежит 9 orphan task-файлов. Удалить дубли (075, 078-080, 085, 086), решить судьбу 081-082 и 099.

## Контекст
- Файлы: 075, 078-082, 085, 086, 099
- Баг/фича: cleanup (орфан-файлы в tasks/)

## Шаги
1. [x] Определить дубли (identical в done/) — 075, 078, 079, 080, 085, 086
2. [x] Удалить дубли из tasks/
3. [x] Решить судьбу 081, 082, 099 — вернуть в queue (legitimate pending work)
4. [x] Обновить task_queue.json

## Критерии
- [x] Дубли удалены (075, 078-080, 085, 086)
- [x] Orphan tasks (081, 082, 099) добавлены в queue
- [ ] Тесты PASS
- [ ] Browser check (не требуется — cleanup only)

## Статус: in_progress
## Приоритет: P3
## Создано: 2026-12-09 00:13
## Выполнено: 2026-12-09 00:25

### Actions taken
- Удалены дубли: task_075.md, task_078.md, task_079.md, task_080.md, task_085.md, task_086.md
- Вернул в queue: 081 (sliders-js-empty-reexport), 082 (tickdelta-panel-getElementById), 099 (fix-foodcap-var-to-const)
- Обновлён task_queue.json

