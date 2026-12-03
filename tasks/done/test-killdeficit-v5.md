# test-killdeficit-v5

**Приоритет:** 3 (тесты — CODING_RULES 4)

## Проблема
`killDeficit` (game.js) — смерть от голода, hot-path тика. Есть тесты:
game_throw.js (6 кейсов), killdeficit.js (2), killdeficit_boundary.js.
Дыры: available-edge (v12.6 фикс: p < ww+pr), log-сообщение, fresh food.

## Что делать
1. Новый файл js/tests/killdeficit_v5.js (фабрика test_env.js).
2. 6-8 boundary-тестов:
   - T1: p < ww + pr (state повреждён) — kill ограничен available, p не уходит в минус
   - T2: kill = 0 (все рабочие, нет людей) — state не тронут, early-return
   - T3: log — 💀 сообщение содержит реальные цифры (dist.wood/priests/people)
   - T4: return fresh food — computeFood после mutation p (produced/consumption обновлены)
   - T5: deficit на дробном produced — floor(99.9) = 99 → deficit 1
   - T6: точный kill: deficit=15, ww=3, pr=5 → ww=0, pr=0, p-7
3. git commit + push + deploy.

## Приёмка
- node js/tests/run-all.js → ALL PASS (+6-8).
