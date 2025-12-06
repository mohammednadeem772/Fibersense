import sqlite3, json, sys
from pathlib import Path
p = Path(r"C:\Users\Moham\AppData\Roaming\Code\User\workspaceStorage\124b99ef4d86ebbbd29a1f6ebf1d55fd\state.vscdb")
if not p.exists():
    print('DB not found:', p)
    sys.exit(1)
conn = sqlite3.connect(str(p))
c = conn.cursor()
print('Tables:')
for row in c.execute("SELECT name FROM sqlite_master WHERE type='table'"):
    print('-', row[0])

pattern = 'd%3A/GNSS/fibersense'
print('\nSearching table values for pattern:', pattern)
for row in c.execute("SELECT name FROM sqlite_master WHERE type='table'"):
    t = row[0]
    try:
        for r in c.execute(f"SELECT key, value FROM {t} LIMIT 200"):
            key = r[0]
            val = r[1]
            if val and pattern in val:
                print(f'Found in table {t}, key={key}')
                snippet_index = val.find(pattern)
                start = max(0, snippet_index-60)
                end = min(len(val), snippet_index+120)
                snippet = val[start:end]
                print(snippet.replace('\n','\\n'))
    except Exception as e:
        pass
conn.close()
