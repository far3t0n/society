import json
p = '/home/u/society/state/current_task.json'
d = json.load(open(p))
d['current_task']['status'] = 'pending'
d['phase'] = 'IMPLEMENT'
d['last_updated'] = '2026-12-08T17:07:00'
json.dump(d, open(p, 'w'), ensure_ascii=False, indent=2)
print(d)