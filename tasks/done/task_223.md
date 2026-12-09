# Task 223: fix-taskmanager-block-queue-items

## Цель
block_task() работает только с current_task. Нужно расширить на queue items (task 221 не заблокировался).

## Контекст
- Файлы: TBD
- Баг/фича: TBD

## Шаги
1. [ ] Прочитать block_task() и _is_blocked_current()
2. [ ] Добавить логику: если task_id в queue но не current → обновить queue status
3. [ ] Тест: block_task(221) должен поставить status=blocked в queue
4. [ ] Запустить tests/

## Критерии
- Тесты PASS
- Browser check (если UI)

## Статус: done (2026-12-09)
## Приоритет: P2
## Создано: 2026-12-09 08:27
