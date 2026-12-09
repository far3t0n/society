# Task 347: fix-block-task-queue-files

## Цель
block_task() для queue items НЕ перемещает task файл в done/blocked/ и НЕ обновляет статус-строку в файле. Итог: 5 файлов blocked-задач (287,288,297,299,326) остались в tasks/ со статусом pending, 11 других (154,221,...) — в done/blocked/. Рассинхрон: disk tasks/ != queue status. Fix: block queue item → mv файл в done/blocked/ + обновить '## Статус: done (2026-12-09)' → '## Статус: blocked (date)'. Шаги: 1) тест на block queue item (file moves, status updated) 2) фикс в block_task() 3) починить 5 hiệnщих файлов (mv + status) 4) run-all + unittest PASS

## Контекст
- Файлы: TBD
- Баг/фича: TBD

## Шаги
1. [ ] Write failing test: block queue item moves file to done/blocked and updates status line
2. [ ] Fix block_task to archive file and update status
3. [ ] Migrate 5 existing files (287,288,297,299,326)
4. [ ] Verify unittest + node suite PASS

## Критерии
- Тесты PASS
- Browser check (если UI)

## Статус: done (2026-12-09)
## Приоритет: P1
## Создано: 2026-12-09 16:04
