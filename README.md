# Society

Браузерная игра-симуляция деревни (неолит, emergent behavior): люди, еда, наука, апгрейды и перерождения.

## Быстрый старт

Открыть `index.html` в браузере или запустить локальный сервер:

```bash
python3 -m http.server 8000
# http://localhost:8000/index.html
```

## Тесты

```bash
npm install                         # jsdom для dom_smoke.js
npm test                            # JS suite: 6710 PASS
npm run test:python                 # Python-тесты (task_manager, deploy, drift)
npm run test:all                    # JS + Python одной командой
```

Полезные проверки:

```bash
python3 scripts/check_long_functions.py
python3 scripts/check_orphans.py
python3 scripts/audit_untested_funcs.py
python3 scripts/check_research_log_drift.py
python3 scripts/sync_cache_bust.py --check
```

## Структура

```
index.html            — точка входа (Vanilla JS + CSS, localStorage)
js/*.js               — production-код (23 модуля)
js/tests/*.js         — JS-тесты (347 файлов)
tests/*.py            — Python-тесты инструментов
scripts/              — проверки, деплой, генерация API-справочника
state/                — текущее состояние и research log
tasks/                — история задач
```

## Документация

- `architecture.md` — модульная структура и контракты
- `DEVELOPER_GUIDE.md` — workflow, тестирование, конвенции
- `CODING_RULES.md` — правила кода
- `API_REFERENCE.md` — экспортируемые функции production-модулей
