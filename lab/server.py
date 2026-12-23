from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlparse, parse_qs
from http.cookies import SimpleCookie
import json, sqlite3, secrets, re, threading
from pathlib import Path
from decimal import Decimal, ROUND_HALF_UP

ROOT=Path(__file__).resolve().parent
DB=ROOT/'shoplab.sqlite'
LOCK=threading.RLock()
SESSIONS={}
PRODUCTS=[(1,'Notebook',45,12,1),(2,'Headphones',250,4,1),(3,'Pen',15,20,1),(4,'Cable',90,0,1),(5,'Archived bag',100,5,0)]
def money(x): return float(Decimal(str(x)).quantize(Decimal('0.01'), rounding=ROUND_HALF_UP))
def conn():
    c=sqlite3.connect(DB); c.row_factory=sqlite3.Row; return c
def reset():
    with conn() as c:
        c.executescript('DROP TABLE IF EXISTS products; DROP TABLE IF EXISTS orders; CREATE TABLE products(id INTEGER PRIMARY KEY,name TEXT,price NUMERIC,stock INTEGER,active INTEGER); CREATE TABLE orders(id INTEGER PRIMARY KEY AUTOINCREMENT,total NUMERIC);')
        c.executemany('INSERT INTO products VALUES(?,?,?,?,?)',PRODUCTS)
def cart(s):
    items=[]
    with conn() as c:
        for pid,q in s['cart'].items():
            p=c.execute('SELECT * FROM products WHERE id=?',(pid,)).fetchone()
            items.append(dict(id=pid,name=p['name'],price=p['price'],quantity=q,line_total=money(p['price']*q)))
    sub=money(sum(i['line_total'] for i in items)); discount=money(sub*.10) if s['coupon'] else 0
    return dict(items=items,subtotal=sub,discount=discount,total=money(sub-discount),coupon=s['coupon'])
class Handler(BaseHTTPRequestHandler):
    def output(self,status,data,headers=None):
        b=json.dumps(data).encode(); self.send_response(status); self.send_header('Content-Type','application/json'); self.send_header('Content-Length',str(len(b))); self.send_header('Cache-Control','no-store')
        for k,v in (headers or {}).items(): self.send_header(k,v)
        self.end_headers(); self.wfile.write(b)
    def fail(self,status,msg): self.output(status,{'error':msg})
    def do_GET(self): self.handle_request('GET')
    def do_POST(self): self.handle_request('POST')
    def do_PATCH(self): self.handle_request('PATCH')
    def do_DELETE(self): self.handle_request('DELETE')
    def handle_request(self,method):
        u=urlparse(self.path); path=u.path; query=parse_qs(u.query)
        if path=='/' and method=='GET':
            b=(ROOT/'index.html').read_bytes(); self.send_response(200); self.send_header('Content-Type','text/html; charset=utf-8'); self.send_header('Content-Length',str(len(b))); self.end_headers(); self.wfile.write(b); return
        data={}
        if method in ('POST','PATCH'):
            try:
                n=int(self.headers.get('Content-Length','0'))
                if n>100000: return self.fail(400,'Request too large')
                data=json.loads(self.rfile.read(n)) if n else {}
                if not isinstance(data,dict): raise ValueError()
            except (ValueError,UnicodeError): return self.fail(400,'Invalid JSON')
        ck=SimpleCookie(); ck.load(self.headers.get('Cookie','')); sid=ck['sid'].value if 'sid' in ck else None
        with LOCK:
            s=SESSIONS.get(sid)
            if (method,path)==('GET','/api/session'): return self.output(200,{'authenticated':bool(s)})
            if (method,path)==('GET','/api/products'):
                with conn() as c: rows=[dict(p) for p in c.execute('SELECT id,name,price,stock FROM products WHERE active=1')]
                q=query.get('q',[''])[0]; rows=[p for p in rows if q in p['name']]
                sort=query.get('sort',[''])[0]
                if sort in ('asc','desc'): rows.sort(key=lambda p:p['price'],reverse=sort=='desc')
                return self.output(200,{'products':rows})
            if (method,path)==('POST','/api/login'):
                email=data.get('email'); pw=data.get('password')
                if not isinstance(email,str) or not isinstance(pw,str) or not pw or not re.fullmatch(r'[^@\s]+@[^@\s]+\.[^@\s]+',email.strip()): return self.fail(400,'Email and password required; use a valid email')
                if email.strip()!='tester@example.test' or pw!='Test1234!': return self.fail(401,'Invalid credentials')
                token=secrets.token_hex(24); SESSIONS[token]={'cart':{},'coupon':'','orders':[]}
                return self.output(200,{'message':'Logged in'},{'Set-Cookie':f'sid={token}; Path=/; HttpOnly; SameSite=Strict'})
            known=path in ('/api/logout','/api/cart','/api/coupon','/api/checkout','/api/orders') or re.fullmatch(r'/api/cart/\d+',path)
            if not known: return self.fail(404,'Unknown endpoint')
            if not s: return self.fail(401,'Authentication required')
            if (method,path)==('POST','/api/logout'):
                SESSIONS.pop(sid,None); return self.output(200,{'message':'Logged out'},{'Set-Cookie':'sid=; Path=/; Max-Age=0; HttpOnly'})
            if (method,path)==('GET','/api/cart'): return self.output(200,cart(s))
            if path=='/api/cart' and method in ('POST','PATCH'):
                pid=data.get('id'); q=data.get('quantity')
                if type(pid) is not int or type(q) is not int or q<1 or q>5: return self.fail(400,'Invalid quantity or product')
                with conn() as c: p=c.execute('SELECT * FROM products WHERE id=? AND active=1',(pid,)).fetchone()
                final=q+(s['cart'].get(pid,0) if method=='POST' else 0)
                if not p or final>p['stock'] or final>6: return self.fail(400,'Quantity or stock limit')
                s['cart'][pid]=final; return self.output(200,cart(s))
            if method=='DELETE' and re.fullmatch(r'/api/cart/\d+',path):
                pid=int(path.rsplit('/',1)[1]);
                if pid not in s['cart']: return self.fail(404,'Cart item not found')
                del s['cart'][pid]; return self.output(200,cart(s))
            if (method,path)==('POST','/api/coupon'):
                code=data.get('code')
                if code not in ('','SAVE10','save10'): return self.fail(400,'Invalid coupon')
                s['coupon']=code; return self.output(200,cart(s))
            if (method,path)==('POST','/api/checkout'):
                if not s['cart'] or not all(isinstance(data.get(k),str) and data[k].strip() for k in ('name','address')): return self.fail(400,'Cart and customer details required')
                total=cart(s)['total']
                with conn() as c:
                    for pid,q in s['cart'].items():
                        if c.execute('SELECT stock FROM products WHERE id=?',(pid,)).fetchone()[0]<q: return self.fail(400,'Insufficient stock')
                    for pid,q in s['cart'].items(): c.execute('UPDATE products SET stock=stock-? WHERE id=?',(q,pid))
                    oid=c.execute('INSERT INTO orders(total) VALUES(?)',(total,)).lastrowid
                s['orders'].append({'order_id':oid,'total':total}); s['cart'].clear(); s['coupon']=''; return self.output(201,{'order_id':oid,'total':total})
            if (method,path)==('GET','/api/orders'): return self.output(200,{'orders':s['orders']})
            return self.fail(404,'Unknown endpoint')
if __name__=='__main__':
    reset(); print('ShopLab: http://127.0.0.1:8765 — Ctrl+C to stop',flush=True)
    ThreadingHTTPServer(('127.0.0.1',8765),Handler).serve_forever()
