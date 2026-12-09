# Task 161: docs-changelog-reorder-sync
**Priority:** P2
**Status:** pending

## Description

architecture.md "История версионирования" содержит:
1. **Пропущенные версии:** v12.560, v12.562, v12.565, v12.570 — не задокументированы
2. **Нарушен порядок:** v12.569 стоит ПЕРЕД v12.568 и v12.567 (строки 116-118)
3. **Footer Sync секция** — дублирует информацию из changelog, но содержит v12.571

Реальная хронология (из git log):
- v12.560 — (пропущена, вероятно task 147 python tests fix)
- v12.561 — task 137 refactor-main-init
- v12.562 — (пропущена, вероятно state sync)
- v12.563 — task 149 test-flashTickPanelHelpers
- v12.564 — task 150 fix-runall-inline-comment
- v12.565 — (пропущена, вероятно state sync)
- v12.566 — task 152 check_long_functions
- v12.567 — task 155 cleanup-scripts-dir
- v12.568 — task 156 docs-sync-test-counts
- v12.569 — task 157 fix-cache-bust-sync
- v12.570 — task 158 fix check_orphans EXCLUDED
- v12.571 — task 159/160 cleanup + docs-footer-sync

## Steps

1. Прочитать architecture.md секцию "История версионирования"
2. Отсортировать записи по версии (восходящий порядок)
3. Добавить пропущенные версии (v12.560, v12.562, v12.565, v12.570) на основе git log
4. Убрать дублирование Footer Sync (оставить только в changelog ИЛИ только в footer)
5. Убедиться что VERSION == config.js VERSION == footer
6. Git commit + push

## Acceptance Criteria

- Все версии v12.559-v12.571 задокументированы в правильном порядке
- Нет дублирующей секции "Footer Sync" (или она синхронизирована)
- VERSION sync: config.js == architecture.md footer
- Git commit + push
