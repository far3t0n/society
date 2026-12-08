import re, glob, os

os.chdir('/home/u/society')
src = open('js/tests/run-all.js').read()
m = re.search(r"const files = \[(.*?)\];\s*\nlet pass", src, re.S)
assert m, "files array not found"

# Parse line-by-line, stripping comments (same logic as runall_manifest_boundary.js).
# Naive re.findall on raw text fails: comments contain quotes (e.g. '💡 undefined ...')
# causing misaligned pairing — cascade of false matches (162 phantom orphans).
captured = m.group(1)
lines = captured.split('\n')
cleaned_lines = []
for line in lines:
    if line.strip().startswith('//'):
        continue
    cleaned_lines.append(re.sub(r'//.*$', '', line))
cleaned = '\n'.join(cleaned_lines)

EXCLUDED = {'run-all.js', 'test_env.js', 'dom_smoke.js', 'bug-detector.js', 'sim_env.js'}
runall = set()
for item in re.findall(r"'([^']+)'", cleaned):
    if item.endswith('.js'):
        runall.add(item.replace('.js', ''))

disk = {os.path.splitext(os.path.basename(p))[0] for p in glob.glob('js/tests/*.js')}
disk.discard('run-all')

orphans = disk - {f.replace('.js', '') for f in EXCLUDED} - runall
print("in disk NOT in run-all (orphans):")
for f in sorted(orphans): print("  ", f)
print("in run-all NOT on disk:")
for f in sorted(runall - disk): print("  ", f)
if not orphans and not (runall - disk):
    print("OK: 0 orphans, 0 broken paths")