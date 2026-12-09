#!/usr/bin/env python3
"""
compact_context.py — собирает компактный контекст для LLM.

Вместо "читай PLAN.md, TODO.md, rules.md, architecture.md" (500+ строк)
даёт LLM только нужное: таска + релевантный код + минимальный контекст.

Использование:
    python3 compact_context.py <task_file> [code_files...]

Пример:
    python3 compact_context.py /home/u/vault/society/tasks/bug-ui-food.md \
        /home/u/society/index.html /home/u/society/js/ui.js

Вывод: компактный контекст (≤200 строк) для LLM.
"""

import re
import sys
from pathlib import Path


def parse_yaml_header(lines):
    """Разбирает YAML-блок ---...--- в начале файла. Возвращает (description, acceptance, body_start)."""
    description, acceptance = [], []
    in_yaml, body_start = False, 0
    for i, line in enumerate(lines):
        if line.startswith("---"):
            if not in_yaml:
                in_yaml = True
                continue
            in_yaml, body_start = False, i + 1
            continue
        if in_yaml and line.startswith("description:"):
            description.append(line.split(":", 1)[1].strip())
        elif in_yaml and line.startswith("acceptance:"):
            acceptance.append(line.strip())
        elif in_yaml and line.startswith("  - ") and acceptance:
            acceptance.append(line.strip())
    return description, acceptance, body_start


def collect_body_description(lines, body_start, description):
    """Добавляет первые непустые строки тела (не #-комментарии) в description."""
    for line in lines[body_start:]:
        if line.strip() and not line.startswith("#") and len(description) < 5:
            description.append(line.strip())
    return description


def format_task_output(title, description, acceptance):
    """Формирует компактный markdown: заголовок + описание + acceptance."""
    out = [f"# Таска: {title}"]
    if description:
        out.append("## Описание")
        out.extend(description[:3])
    if acceptance:
        out.append("## Acceptance")
        out.extend(acceptance[:5])
    return "\n".join(out)


def extract_task(task_path: Path) -> str:
    """Извлекает суть таски: название, описание, acceptance."""
    lines = task_path.read_text(encoding="utf-8").splitlines()
    description, acceptance, body_start = parse_yaml_header(lines)
    description = collect_body_description(lines, body_start, description)
    return format_task_output(task_path.stem, description, acceptance)


FUNC_DEF_RE = r'^(function|class|const.*=.*function|def)\s'


def find_func_bounds(lines, start, max_lines):
    """Найти конец функции, начинающейся на lines[start]. Возвращает (end, found)."""
    for j in range(start + 1, len(lines)):
        if re.match(FUNC_DEF_RE, lines[j]):
            return j, True
    end = min(start + max_lines, len(lines))
    return end, False


def extract_code_fragment(lines, max_lines):
    """Извлечь первый фрагмент функции из строк файла."""
    for i, line in enumerate(lines):
        if not re.match(FUNC_DEF_RE, line):
            continue
        end, found_next = find_func_bounds(lines, i, max_lines)
        if found_next and (end - i) > max_lines:
            continue  # функция длиннее max_lines — пропустить
        return lines[i:end], i + 1, end
    return None, None, None


def extract_code(code_path: Path, max_lines: int = 50) -> str:
    """Извлекает релевантный фрагмент кода (не весь файл)."""
    lines = code_path.read_text(encoding="utf-8").splitlines()

    if len(lines) <= max_lines:
        return f"## {code_path.name} ({len(lines)} строк)\n" + "\n".join(lines)

    header = [f"## {code_path.name} (фрагмент, {len(lines)} строк всего)"]
    fragment, frag_start, frag_end = extract_code_fragment(lines, max_lines)

    if fragment is None:
        header.append(f"// первые {max_lines} строк")
        return "\n".join(header + lines[:max_lines])

    header.append(f"// строки {frag_start}-{frag_end}")
    return "\n".join(header + fragment)


def build_code_section(cf: Path) -> str:
    """Извлечь секцию для одного файла кода (или заглушку если не найден)."""
    if cf.exists():
        return extract_code(cf)
    return f"## {cf.name} (файл не найден)"


def limit_context(context: str, max_chars: int = 8000) -> str:
    """Обрезать контекст до max_chars символов."""
    if len(context) > max_chars:
        return context[:max_chars] + "\n... (обрезано)"
    return context


def main():
    if len(sys.argv) < 2:
        print(__doc__)
        sys.exit(1)

    task_path = Path(sys.argv[1])
    code_files = [Path(f) for f in sys.argv[2:]]

    if not task_path.exists():
        print(f"ОШИБКА: нет таски {task_path}", file=sys.stderr)
        sys.exit(1)

    parts = [extract_task(task_path)]
    parts.extend(build_code_section(cf) for cf in code_files)
    context = limit_context("\n\n".join(parts))
    print(context)


if __name__ == "__main__":
    main()
