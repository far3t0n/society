# Task 208: docs-footer-architecture-sync-v12592

## Цель
architecture.md: header=v12.592, footer=v12.590 (STALE). Changelog содержит записи только до v12.590 (task 205).
Отсутствуют: v12.591 (task 207), v12.592 (task 206). 
Footer drift — классический баг (7 раз за день: tasks 153, 161, 167, 170, 186, 193, 205).

## Контекст
- Файл: architecture.md
- Header (line 5): "Версия: v12.592"
- Footer (last line): "Документация обновлена: 2026-12-09 (v12.590)"
- Changelog: последняя запись v12.590

## Шаги
1. [ ] Добавить в changelog: v12.591 (task 207: cleanup-unused-scripts, commit d2fa6b0)
2. [ ] Добавить в changelog: v12.592 (task 206: refactor-taskmanager-long-funcs, commit a2404c1)
3. [ ] Обновить footer: v12.590 → v12.592
4. [ ] Git commit + push
5. [ ] Deploy: cp + deploy_commit.sh (или verify_deploy.sh → commit)

## Критерии
- architecture.md header == footer == config.js VERSION (v12.592)
- Changelog содержит записи до v12.592
- verify_deploy.sh exit 0 (или commit сделан)

## Статус: done (2026-12-09)
## Приоритет: P2
## Создано: 2026-12-09 07:19