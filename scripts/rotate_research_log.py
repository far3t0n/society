import re
import os

lines = open('/home/u/society/state/research_log.md').readlines()

# Find all entry boundaries
entries = []
for i, line in enumerate(lines):
    if line.startswith('## 2026-12-09'):
        entries.append(i)

# Cutoff: keep entries from 06:00 UTC onwards
cutoff_hour = 6
header = lines[:entries[0]]

# Split into archive and keep
archive_chunks = []
keep_chunks = []
for idx, start in enumerate(entries):
    end = entries[idx+1] if idx+1 < len(entries) else len(lines)
    m = re.search(r'(\d+):\d+ UTC', lines[start])
    hour = int(m.group(1)) if m else 0
    chunk = lines[start:end]
    if hour < cutoff_hour:
        archive_chunks.append(chunk)
    else:
        keep_chunks.append(chunk)

# Write new archive (append to existing)
archive_path = '/home/u/society/state/research_log_archive.md'
with open(archive_path, 'a') as f:
    f.write("\n\n## Архивировано: 2026-12-09 07:40 UTC (task 211)\n")
    f.write("Причина: rotation — перенесены записи до 06:00 UTC\n\n")
    for chunk in archive_chunks:
        f.writelines(chunk)

# Write new research_log.md (keep only recent)
with open('/home/u/society/state/research_log.md', 'w') as f:
    f.writelines(header)
    f.write('\n')
    for chunk in keep_chunks:
        f.writelines(chunk)

print(f"Archive: {os.path.getsize(archive_path)} bytes")
print(f"Log: {os.path.getsize('/home/u/society/state/research_log.md')} bytes")
print(f"Archived: {len(archive_chunks)} entries")
print(f"Kept: {len(keep_chunks)} entries")