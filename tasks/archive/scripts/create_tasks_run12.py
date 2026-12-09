#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Прогон 12 RESEARCH: создание 4 задач в очередь."""
import sys
sys.path.insert(0, '/home/u/society')
from task_manager import TaskManager

tm = TaskManager()

tm.add_task(
    title="docs-architecture-sync-v12.493",
    description="""Sync architecture.md с текущим состоянием репо.

Расхождения: architecture.md заявляет v12.485 / 303 tests / 5768 PASS;
реально config.js v12.493, 310 test-файлов.

Обновить: VERSION, число test-файлов, PASS-счётчик (из run-all.js),
'Последнее обновление', секция 'История версионирования' (v12.486-v12.493).
Только docs — код не трогать.
""",
    priority="P3",
    steps=[
        "Запустить node js/tests/run-all.js, зафиксировать PASS-счётчик",
        "Обновить architecture.md: VERSION, tests, PASS, дата",
        "Добавить в 'История версионирования' строки v12.486-v12.493",
    ],
)

tm.add_task(
    title="test-doPrestige-reset-contract",
    description="""Boundary-тест контракта doPrestige() — полнота reset-состояния.

Спецификация готова: tasks/test-doPrestige-reset-contract.md (R1-R5):
R1 full reset run-полей = DEFAULT; R2 prestige сохранён; R3 log пуст + logMsg;
R4 localStorage синхронен со state; R5 n=0 no-op.
Паттерн: js/tests/prestige_n_clamp_boundary.js. Код не трогать — только тест.
""",
    priority="P2",
    steps=[
        "Создать js/tests/doPrestige_reset_contract.js по R1-R5",
        "Добавить файл в js/tests/run-all.js",
        "Прогнать suite, убедиться 0 FAIL",
    ],
)

tm.add_task(
    title="test-setSlider-boundary",
    description="""Boundary-тесты setSlider() / pinFood() / unpinFood().

Спецификация: tasks/test-sliders-dup-boundary.md (Т1-Т6):
T1 food=NaN→0; T2 wood=999→clamp labor; T3 sci=-5→0;
T4 wood=0 при priests>0 → priests не меняется; T5 pinFood→ww=0,pr=0;
T6 unpinFood→wood=floor(labor×SPLIT_FRACTION), priests=labor-wood.
Код не трогать — только тест.
""",
    priority="P2",
    steps=[
        "Создать js/tests/setSlider_boundary.js по Т1-Т6",
        "Добавить файл в js/tests/run-all.js",
        "Прогнать suite, убедиться 0 FAIL",
    ],
)

tm.add_task(
    title="cleanup-orphan-task-files",
    description="""Очистка осиротевших task-файлов в tasks/ (24 файла).

1. В tasks/done/ — 11 файлов с уже написанными тестами:
   test-donutwoodpct-boundary, test-equipment-boundary, test-gameflow-functions-boundary,
   test-rendercorescience-boundary, test-savekey-boundary, test-scicelpercap-boundary,
   test-snapshot-boundary, test-stick-v5-boundary, progress_almost_edge_boundary,
   refactor-updateui-sections, ui-tick-delta-signals.
2. В tasks/done/ — отчёты-спрашки: task_007, task_022, task_031, task_032, task_033,
   docs-architecture-sync-v12.312 (заменена новой docs-задачей).
3. git mv refactor-tickdelta-deltacls-dedup.md из корня в tasks/done/.
4. НЕ трогать: test-doPrestige-reset-contract.md, test-sliders-dup-boundary.md
   (в очереди), task_001/task_003/feature-svg-icons (геймдизайн/SVG — запрещены,
   но и не исполнять).
""",
    priority="P3",
    steps=[
        "git mv 11 покрытых task-файлов в tasks/done/",
        "git mv 6 отчётов-спрашек в tasks/done/",
        "git mv refactor-tickdelta-deltacls-dedup.md tasks/done/",
        "Проверить ls tasks/*.md: остались только OPEN и запрещённые",
    ],
)

q = tm.load_queue()
print("Queue size:", len(q["queue"]))
for t in q["queue"]:
    print(t["id"], t["title"], t.get("priority"))