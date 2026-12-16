"""Disposable SQLite exercise console: type one SQL statement per line; exit with .quit."""
import sqlite3
from pathlib import Path
c=sqlite3.connect(':memory:')
c.executescript(Path(__file__).with_name('sql_practice.sql').read_text())
print('QA SQL practice — in-memory database; reset by restarting. Type .quit to exit.')
print('Tables: customers, products, orders, order_items. One SQL statement per line.')
while True:
    try: q=input('sql> ').strip()
    except (EOFError,KeyboardInterrupt): break
    if q=='.quit': break
    if not q: continue
    try:
        r=c.execute(q)
        if r.description:
            print(' | '.join(col[0] for col in r.description))
            for row in r: print(' | '.join(str(v) for v in row))
        else: print(f'{r.rowcount} rows affected')
    except sqlite3.Error as e: print('SQL error:',e)
