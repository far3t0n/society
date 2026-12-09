# Task 115: cleanup-orphan-tasks-112-113

## Цель
Переместить осиротевшие task_112.md и task_113.md в tasks/done/. Файлы были в queue при commit 265b837, но commit 4f5fe61 очистил весь queue (вместо удаления только task 114). Файлы остались в tasks/ root — рассинхрон disk↔queue.

## Контекст
- Файлы: TBD
- Баг/фича: TBD

## Шаги
1. [ ] Прочитать task_112.md и task_113.md — убедиться что pending, не started
2. [ ] Переместить tasks/task_112.md → tasks/done/task_112.md
3. [ ] Переместить tasks/task_113.md → tasks/done/task_113.md
4. [ ] Git commit: chore: cleanup orphan tasks 112-113 (queue cleared in 4f5fe61)
5. [ ] Проверить: ls tasks/*.md (должно быть пусто)

## Критерии
- Тесты PASS
- Browser check (если UI)

## Статус: done (backfilled)
## Приоритет: P2
## Создано: 2026-12-09 00:58
