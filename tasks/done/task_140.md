# Task 140: fix-cache-bust-sync

## Цель
index.html ?v= cache-bust versions stale (v12.516/v12.536 vs CONFIG v12.554). Sync all ?v= to CONFIG.VERSION. Add boundary test verifying sync. Use bump-deploy.sh pattern or manual sed.

## Контекст
- Файлы: TBD
- Баг/фича: TBD

## Шаги
1. [ ] Update index.html: replace all ?v=v12.516 and ?v=v12.536 with ?v=v12.554 (current CONFIG.VERSION)
2. [ ] Add boundary test: verify all ?v= in index.html match CONFIG.VERSION
3. [ ] Run tests: node js/tests/run-all.js
4. [ ] Browser check: verify game loads, no console errors
5. [ ] Deploy: cp index.html to /tmp/far3t0n.github.io/society/

## Критерии
- Тесты PASS
- Browser check (если UI)

## Статус: done (backfilled)
## Приоритет: P1
## Создано: 2026-12-09 02:02
