# Task 150: fix-check-orphans-regex

## Цель
check_orphans.py reports 57 false-positive orphans due to regex bug: re.sub(r"//.*$", "", line) strips from // to EOL, eating 118 quoted filenames after inline comment on line 7 of run-all.js. Real orphans: 0. Fix: parse JS array correctly (handle inline comments without eating strings after them).

## Контекст
- Файлы: TBD
- Баг/фича: TBD

## Шаги
1. [ ] Read scripts/check_orphans.py, understand the regex bug
2. [ ] Fix: use a proper JS parser or smarter regex that handles inline comments correctly
3. [ ] Test: run check_orphans.py, verify 0 false positives
4. [ ] Verify: real orphans still detected (if any)

## Критерии
- Тесты PASS
- Browser check (если UI)

## Статус: done (backfilled)
## Приоритет: P3
## Создано: 2026-12-09 02:53
