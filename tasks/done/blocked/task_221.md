# Task 221: fix-cache-bust-sync-v12598

## Цель
index.html ?v= рассинхронизирован: v12.303 vs config v12.598. Четвёртый случай класса (145, 150, 156, 220).

## Контекст
- Файлы: TBD
- Баг/фича: TBD

## Шаги
1. [ ] Найти все ?v= в index.html
2. [ ] Заменить на актуальный v12.598
3. [ ] Запустить cache_bust_sync_boundary.js тест
4. [ ] Browser check:scripts загружаются

## Критерии
- Тесты PASS
- Browser check (если UI)

## Статус: blocked
## Причина: FALSE POSITIVE — v12.303 это code comments (overflow fix), не cache-bust. Все 23 script tags уже v12.598.
## Приоритет: P1
## Статус: done (2026-12-09)
## Создано: 2026-12-09 08:24