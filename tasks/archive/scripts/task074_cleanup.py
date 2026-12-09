#!/usr/bin/env python3
"""Task 074: Clean stale entries from research_log.md"""
import os

log_path = 'state/research_log.md'
archive_path = 'state/research_log_archive.md'

content = open(log_path).read()
lines = content.split('\n')

# Archive runs 2-6 (lines 6-95, indices 5-94)
archive_start = 5
archive_end = 95
archived_lines = lines[archive_start:archive_end]

# Keep: header (lines 1-4) + note + runs 7+ (lines 96+)
new_lines = lines[:archive_start] + [
    '',
    '> **Примечание:** записи прогонов 2-6 архивированы в `research_log_archive.md` (устаревшие числа тестов, задачи 068-070 уже закрыты).',
    ''
] + lines[archive_end:]

with open(log_path, 'w') as f:
    f.write('\n'.join(new_lines))

# Write archive file
with open(archive_path, 'w') as f:
    f.write('# Research Log Archive (устаревшие записи)\n\n')
    f.write('Архивировано: 2026-12-08 22:45 UTC\n')
    f.write('Причина: прогон 2-6 содержали устаревшую информацию\n\n')
    f.write('---\n\n')
    f.write('\n'.join(archived_lines))

print(f"Archived {len(archived_lines)} lines from runs 2-6")
print(f"Updated research_log.md: {len(new_lines)} lines total")