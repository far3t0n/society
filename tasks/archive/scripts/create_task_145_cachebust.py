#!/usr/bin/env python3
"""Создать задачу на фикс cache-bust синхронизации."""
import subprocess

task_content = """# Task 145: fix-cache-bust-sync-v12558

**Priority:** P1
**Type:** bug-fix
**Estimated:** 1-2 прогона

## Проблема

После коммита v12.558 (task 144) cache-bust версия в index.html НЕ была обновлена:
- **js/config.js**: VERSION='v12.558'
- **index.html**: все 23 скрипта имеют `?v=v12.557` (СТАРАЯ)

## Симптом

Тест `cache_bust_sync_boundary.js` ПРОВАЛИВАЕТСЯ:
```
FAIL cache_bust_sync_boundary.js (3 pass, 2 fail)
```

## Причина

В COMMIT фазе (task 144)bumper обновил config.js и architecture.md, но НЕ синхронизировал ?v= в index.html.
bump-deploy.sh существует, но не вызывался.

## Решение

1. Обновить все `?v=v12.557` → `?v=v12.558` в index.html (23 occurrence)
2. Запустить тесты: `node js/tests/run-all.js` → должно быть 5177 PASS, 0 FAIL
3. Git commit: "fix: sync cache-bust versions to v12.558"
4. Deploy: cp index.html /tmp/far3t0n.github.io/society/

## Критерии приёмки

- [ ] Все ?v= в index.html == CONFIG.VERSION
- [ ] cache_bust_sync_boundary.js PASS
- [ ] 0 FAIL в run-all.js
- [ ] Deploy копия синхронизирована

## Repro

```bash
grep -o "?v=v12\\.[0-9]*" index.html | sort -u  # показывает v12.557
grep "VERSION" js/config.js | head -1           # показывает v12.558
node js/tests/run-all.js                         # FAIL в cache_bust_sync
```

## Связанные задачи

- Task 140: fix-cache-bust-sync (первый фикс, v12.554)
- Task 144: audit-css-inline-styles (v12.558, пропустил sync)
"""

subprocess.run(['python3', '/home/u/society/task_manager.py', 'create', '145', 
                'fix-cache-bust-sync-v12558', 'P1', 'bug-fix'],
               input=task_content, text=True, cwd='/home/u/society')