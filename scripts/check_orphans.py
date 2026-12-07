import re, glob, os

os.chdir('/home/u/society')
src = open('js/tests/run-all.js').read()
m = re.search(r"const files = \[(.*?)\]\s*\nlet pass", src, re.S)
assert m, "files array not found"
runall = {f.replace('.js', '') for f in re.findall(r"'([^']+)'", m.group(1))}
disk = {os.path.splitext(os.path.basename(p))[0] for p in glob.glob('js/tests/*.js')}
disk.discard('run-all')
print("in disk NOT in run-all (orphans):")
for f in sorted(disk - runall): print("  ", f)
print("in run-all NOT on disk:")
for f in sorted(runall - disk): print("  ", f)