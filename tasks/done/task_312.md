# Task 312: cleanup-blocked-task-files

## Цель
Переместить 4 blocked task-файла (287, 288, 297, 299) из tasks/ в tasks/done/blocked/ — они заблокированы в очереди, но файлы остались в tasks/. это создаёт orphan-файлы (check_orphans не ловит, т.к. ищет только .js тесты). После перемещения: git add + commit.

## Контекст
- Файлы: TBD
- Баг/фича: TBD

## Шаги
1. [ ] 1. [ ] mv tasks/task_{287,288,297,299}.md tasks/done/blocked/
2. [ ] Проверить что queue.json status=blocked для всех 4
3. [ ] git add + commit
4. [ ] Запустить check_orphans.py — OK

## Критерии
- Тесты PASS
- Browser check (если UI)

## Статус: done (2026-12-09)
## Приоритет: P2
## Создано: 2026-12-09 13:53
