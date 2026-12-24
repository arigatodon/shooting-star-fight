"""Balance: peleas CPU contra CPU sin dibujar. Uso: python3 tools/simula.py 2,1,1,1 1,2,2,3  (repeticiones,nivelA,nivelB,densidad)"""
import sys, json, os
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path
from playwright.sync_api import sync_playwright
URL = (Path(__file__).resolve().parent.parent / 'index.html').as_uri()
JS = """([a,b,n,la,lb,den])=>{OPC.densidad=den;const r=[];for(let k=0;k<n;k++){const A=PERSONAJES[a],B=PERSONAJES[b];
const J=new Pelea([{ch:A,cpu:la},{ch:B,cpu:lb}],B.escena,{rounds:1});let t=0,mx=0,sm=0,c=0;const t0=performance.now();
while(!J.acabo&&t<200*60){J.paso(PASO,[null,null]);t++;if(J.fase==='pelea'){mx=Math.max(mx,J.balas.l.length);sm+=J.balas.l.length;c++}}
const malos=J.balas.l.filter(q=>!isFinite(q.x+q.y)).length;
r.push({a:A.id,b:B.id,g:J.campeon?J.campeon.ch.id:null,lado:J.campeon?J.campeon.lado:-1,dur:c/60,mx,med:sm/c,ms:(performance.now()-t0)/t,gol:J.pj.map(p=>p.stats.golpes),roc:J.pj.map(p=>p.stats.roces),malos,rounds:J.round})}return r}"""
def corre(l):
    out = []
    with sync_playwright() as p:
        b = p.chromium.launch(channel='chrome'); pg = b.new_page()
        pg.on('pageerror', lambda e: print('ERR', e.stack)); pg.add_init_script('window.SIN_BUCLE=1'); pg.goto(URL)
        for t in l: out += pg.evaluate(JS, t)
        b.close()
    return out
def informe(c, R):
    la, lb, den = c; m = lambda f: sum(map(f, R)) / len(R); d = sorted(r['dur'] for r in R)
    print(f"niveles {la}/{lb} densidad {den} · {len(R)} rounds · dura mín {d[0]:.0f}, mediana {d[len(d)//2]:.0f}, máx {d[-1]:.0f} s · balas media {m(lambda r: r['med']):.0f}, máx {max(r['mx'] for r in R)} · {m(lambda r: r['ms']):.2f} ms/paso · gana lado 0: {m(lambda r: r['lado']==0):.0%} · malos {sum(r['malos'] for r in R)}")
    ids = ['tao', 'zaira', 'osario', 'nyx', 'selene', 'gama', 'prisma']
    print('  ' + ' · '.join(f"{i} {sum(r['g']==i for r in R)/sum(i in (r['a'],r['b']) for r in R):.0%}" for i in ids), '· golpes', f"{m(lambda r: r['gol'][0]):.0f}/{m(lambda r: r['gol'][1]):.0f}", '· roces', f"{m(lambda r: r['roc'][0]):.0f}/{m(lambda r: r['roc'][1]):.0f}")
if __name__ == '__main__':  # cada configuración: repeticiones,nivelA,nivelB,densidad
    C = [tuple(map(float, x.split(','))) for x in sys.argv[1:]] or [(2, 1, 1, 1)]
    T = [(c, [i, j, int(c[0]), c[1], c[2], int(c[3])]) for c in C for i in range(7) for j in range(7) if i != j]; H = max(2, (os.cpu_count() or 4) - 2)
    L = [T[i::H * 2] for i in range(H * 2)]; S = {}
    with ProcessPoolExecutor(H) as ex:
        for tr, res in zip(L, ex.map(corre, [[t for _, t in x] for x in L])):
            k = 0
            for c, t in tr: S.setdefault(c, []).extend(res[k:k + t[2]]); k += t[2]
    for c in C: informe(c[1:], S[c])
