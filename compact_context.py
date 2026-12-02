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


def extract_task(task_path: Path) -> str:
    """Извлекает суть таски: название, описание, acceptance."""
    text = task_path.read_text(encoding="utf-8")
    
    # YAML header
    lines = text.splitlines()
    title = task_path.stem
    description = []
    acceptance = []
    
    in_yaml = False
    yaml_done = False
    for line in lines:
        if line.startswith("---"):
            if not in_yaml:
                in_yaml = True
                continue
            else:
                yaml_done = True
                in_yaml = False
                continue
        if in_yaml:
            # Extract description, acceptance from YAML
            if line.startswith("description:"):
                description.append(line.split(":", 1)[1].strip())
            elif line.startswith("acceptance:"):
                acceptance.append(line.strip())
            elif line.startswith("  - ") and acceptance:
                acceptance.append(line.strip())
        elif yaml_done and line.strip() and not line.startswith("#"):
            # First few lines of body
            if len(description) < 5:
                description.append(line.strip())
    
    # Compact output
    out = [f"# Таска: {title}"]
    if description:
        out.append(f"## Описание")
        out.extend(description[:3])
    if acceptance:
        out.append(f"## Acceptance")
        out.extend(acceptance[:5])
    
    return "\n".join(out)


def extract_code(code_path: Path, max_lines: int = 50) -> str:
    """Извлекает релевантный фрагмент кода (не весь файл)."""
    text = code_path.read_text(encoding="utf-8")
    lines = text.splitlines()
    
    # If file is short, return whole thing
    if len(lines) <= max_lines:
        return f"## {code_path.name} ({len(lines)} строк)\n" + "\n".join(lines)
    
    # Find function/class definitions and return first few
    out = [f"## {code_path.name} (фрагмент, {len(lines)} строк всего)"]
    func_start = None
    func_end = None
    
    for i, line in enumerate(lines):
        if re.match(r'^(function|class|const.*=.*function|def)\s', line):
            func_start = i
            # Find end of function (next function or end)
            for j in range(i + 1, len(lines)):
                if re.match(r'^(function|class|const.*=.*function|def)\s', lines[j]):
                    func_end = j
                    break
            if func_end and (func_end - func_start) <= max_lines:
                out.append(f"// строки {func_start+1}-{func_end}")
                out.extend(lines[func_start:func_end])
                break
            elif not func_end:
                # Function goes to end of file
                end = min(func_start + max_lines, len(lines))
                out.append(f"// строки {func_start+1}-{end}")
                out.extend(lines[func_start:end])
                break
    
    if len(out) == 1:
        # No function found, return first max_lines
        out.append(f"// первые {max_lines} строк")
        out.extend(lines[:max_lines])
    
    return "\n".join(out)


def main():
    if len(sys.argv) < 2:
        print(__doc__)
        sys.exit(1)
    
    task_path = Path(sys.argv[1])
    code_files = [Path(f) for f in sys.argv[2:]]
    
    if not task_path.exists():
        print(f"ОШИБКА: нет таски {task_path}", file=sys.stderr)
        sys.exit(1)
    
    # Build compact context
    parts = [extract_task(task_path)]
    
    for cf in code_files:
        if cf.exists():
            parts.append(extract_code(cf))
        else:
            parts.append(f"## {cf.name} (файл не найден)")
    
    context = "\n\n".join(parts)
    
    # Limit total size
    max_chars = 8000  # ~200 lines
    if len(context) > max_chars:
        context = context[:max_chars] + "\n... (обрезано)"
    
    print(context)


if __name__ == "__main__":
    main()
