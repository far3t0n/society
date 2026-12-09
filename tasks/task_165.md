# Task 165: fix-cache-bust-sync-v12573
**Priority:** P1
**Status:** pending

## Description

cache-bust STALE (пятый случай класса: tasks 145, 150, 156, 160):
- config.js VERSION: v12.572
- index.html: все 23 скрипта ?v=v12.571 (СТАРАЯ)
- Тест cache_bust_sync_boundary.js: FAIL (C3 mismatch)
- Suite: 6305 PASS, 2 FAIL (одна причина — cache-bust)
- Deploy копия (/tmp/far3t0n.github.io/society/) тоже рассинхронизирована

Причина: task 163 (docs-changelog-phantom-and-missing) bumpнул config.js v12.571→v12.572, но не синхронизировал index.html.

## Steps

1. Sed-замена: `?v=v12.571` → `?v=v12.572` во всех 23 script tags в index.html
2. Bump config.js VERSION: v12.572 → v12.573 (новая версия для commit)
3. Sed-замена: `?v=v12.572` → `?v=v12.573` (sync для новой версии)
4. Проверить: `node js/tests/cache_bust_sync_boundary.js` → PASS
5. Проверить: `node js/tests/run-all.js` → 6306 PASS, 0 FAIL
6. Обновить architecture.md footer: v12.571 → v12.573
7. Добавить changelog entry: v12.573 — fix-cache-bust-sync (task 165)
8. Git commit + push
9. Deploy: cp index.html js/*.js в /tmp/far3t0n.github.io/society/

## Acceptance Criteria

- cache_bust_sync_boundary.js: PASS (все C1-C4)
- Suite: 6306 PASS, 0 FAIL
- VERSION sync: config.js == index.html ?v= == architecture.md footer
- Deploy копия синхронизирована
- Git commit + push

Created: 2026-12-09 04:08 UTC