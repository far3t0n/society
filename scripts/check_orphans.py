import re, glob, os

os.chdir('/home/u/society')
src = open('js/tests/run-all.js').read()
m = re.search(r"const files = \[(.*?)\];\s*\nlet pass", src, re.S)
assert m, "files array not found"
runall = set()
for item in re.findall(r"'([^']+)'", m.group(1)):
    # Filter out comments and partial matches - only keep actual .js filenames
    if item.endswith('.js') and not item.startswith('//') and not item.startswith('/*'):
        runall.add(item.replace('.js', ''))
disk = {os.path.splitext(os.path.basename(p))[0] for p in glob.glob('js/tests/*.js')}
disk.discard('run-all')
print("in disk NOT in run-all (orphans):")
for f in sorted(disk - runall): print("  ", f)
print("in run-all NOT on disk:")
for f in sorted(runall - disk): print("  ", f)