# Task 157: fix-cache-bust-sync-v12569

## Цель
index.html ?v=v12.567 устарел после bump config.js до v12.568 (task 156). Suite: 6305 PASS, 2 FAIL (cache_bust_sync_boundary.js). Третий случай этого класса бага (145, 150, 156). Fix: синхронизировать ?v= в index.html с CONFIG.VERSION (sed), прогнать suite, bump version, commit, deploy.

## Контекст
- Файлы: TBD
- Баг/фича: TBD

## Шаги
1. [ ] Синхронизировать ?v=v12.567 → v12.568 в index.html (23 скрипта)
2. [ ] Запустить node js/tests/run-all.js — убедиться 0 FAIL
3. [ ] Bump VERSION v12.568 → v12.569 + sync index.html + architecture.md
4. [ ] Git commit + push + deploy (cp в /tmp/far3t0n.github.io/society/)

## Критерии
- Тесты PASS
- Browser check (если UI)

## Статус: done (backfilled)
## Приоритет: P1
## Создано: 2026-12-09 03:29
