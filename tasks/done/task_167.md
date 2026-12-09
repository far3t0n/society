# Task 167: docs-architecture-footer-sync-v12573
**Priority:** P3
**Status:** pending

## Description

architecture.md footer (line 155) STALE:
- Footer: "v12.571"
- config.js VERSION: v12.572 (после task 163)
- После task 165 будет: v12.573

Changelog содержит записи до v12.572, но footer не обновлён.

## Steps

1. Обновить architecture.md line 155: footer v12.571 → v12.573
2. Проверить: все version entries в changelog соответствуют реальным commits
3. Git commit + push (если не включён в task 165)

## Acceptance Criteria

- architecture.md footer == config.js VERSION
- Git commit + push

Created: 2026-12-09 04:08 UTC