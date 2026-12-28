"""Fits exact lines and curves to the owner's 447px logo and writes logo geometry as JSON.
Run: python fit_logo.py   (needs numpy and Pillow)"""
import json, os
import numpy as np
from PIL import Image

here = os.path.dirname(os.path.abspath(__file__))
g = np.asarray(Image.open(os.path.join(here, "owner-original-447px.jpg")).convert("RGB")).astype(float)[..., 1]
c = np.clip(g / 252.0, 0, 1)

def sample(x, y):  # bilinear, pixel centres at +0.5
    x, y = x - .5, y - .5
    i, j = np.floor(x).astype(int), np.floor(y).astype(int)
    u, v = x - i, y - j
    return (c[j, i]*(1-u)*(1-v) + c[j, i+1]*u*(1-v) + c[j+1, i]*(1-u)*v + c[j+1, i+1]*u*v)

def edge_points(p, n, reach=3.0):
    """Sub-pixel 50% crossing along normal n for each point p."""
    t = np.linspace(-reach, reach, 121); out = []
    for q, m in zip(p, n):
        s = sample(q[0] + t*m[0], q[1] + t*m[1]) - .5
        k = np.where(s[:-1]*s[1:] < 0)[0]
        if len(k):
            k = k[np.argmin(abs(t[k]))]; f = s[k]/(s[k]-s[k+1])
            out.append(q + (t[k] + f*(t[1]-t[0]))*m)
    return np.array(out)

def fit_line(a, b, trim=5):
    a, b = np.array(a, float), np.array(b, float); d = b-a; L = np.hypot(*d); d /= L
    n = np.array([-d[1], d[0]]); trim = min(trim, L*.25)
    s = np.linspace(trim, L-trim, max(12, int(L)))
    e = edge_points(a + s[:, None]*d, np.repeat(n[None], len(s), 0))
    m = e.mean(0); u = np.linalg.svd(e-m)[2][0]; r = (e-m) @ np.array([-u[1], u[0]])
    return m, u, np.abs(r).max()

def meet(l1, l2):
    t = np.linalg.solve(np.array([l1[1], -l2[1]]).T, l2[0]-l1[0]); return l1[0] + t[0]*l1[1]

def fit_poly(v):
    n = len(v); lines = [fit_line(v[i], v[(i+1) % n]) for i in range(n)]
    print("  worst straightness error px:", round(max(l[2] for l in lines), 3))
    return np.array([meet(lines[i-1], lines[i]) for i in range(n)])

print("Q symbol")
q = fit_poly([(223.4,53),(305,103),(305,166),(276.1,148.5),(276.1,121.5),(223.4,88.7),(170.6,121.5),(170.6,166),
              (223.4,136),(304.3,183),(304.3,218.5),(223.4,171.5),(183,196),(223,218.2),(247,203.4),(276.5,220.8),
              (223.4,253.8),(141.8,207),(141.8,103)])
for p in q: print("   ", p.round(2))

def quarter(cx, cy, a, b, h, m=60):
    t = np.linspace(0, 1, m)[:, None]
    def bz(p0, p1, p2, p3): return (1-t)**3*p0+3*(1-t)**2*t*p1+3*(1-t)*t**2*p2+t**3*p3
    P = [np.array(p, float) for p in [(0,-b),(h*a,-b),(a,-h*b),(a,0)]]; k = bz(*P)
    ring = np.vstack([k, (k*[1,-1])[::-1], k*[-1,-1], (k*[-1,1])[::-1]]); return ring + [cx, cy]

def fit_oval(cx, cy, a, b, keep):
    """Fits centre, radii and handle length h to edge points where keep(x, y) is true."""
    x = np.array([cx, cy, a, b, .5523])
    th = np.linspace(-np.pi, np.pi, 240, endpoint=False)
    def radius(x, ang):
        r = quarter(*x) - x[:2]; A = np.arctan2(r[:,1], r[:,0]); o = np.argsort(A); R = np.hypot(r[:,0], r[:,1])
        return np.interp(ang, A[o], R[o], period=2*np.pi)
    for _ in range(12):
        r = radius(x, th); dirs = np.c_[np.cos(th), np.sin(th)]; p = x[:2] + r[:,None]*dirs
        k = np.array([keep(*q) for q in p]); e = edge_points(p[k], dirs[k], 2.5)
        def res(x): d = e-x[:2]; return np.hypot(d[:,0], d[:,1]) - radius(x, np.arctan2(d[:,1], d[:,0]))
        r0 = res(x); J = np.array([(res(x+np.eye(5)[i]*1e-3)-r0)/1e-3 for i in range(5)]).T
        x = x - np.linalg.lstsq(J, r0, rcond=None)[0]
    print("  cx cy rx ry h", x.round(3), "| max error px", np.abs(res(x)).max().round(3)); return x

print("O outer, O inner, C outer, C inner")
Oo = fit_oval(196.1, 318.2, 43.5, 41.6, lambda x, y: True)
Oi = fit_oval(196.1, 318.2, 22, 21.4, lambda x, y: True)
Co = fit_oval(130.5, 318.2, 42.4, 41.6, lambda x, y: x < 144)
Ci = fit_oval(130.9, 318.2, 21, 21.4, lambda x, y: x < 143)
print("R bowl outer (right half), R counter (right half)")
Ro = fit_oval(278.5, 304, 25.6, 25.3, lambda x, y: x > 283 and y < 324.5)
Ri = fit_oval(273.4, 304.4, 9.5, 9.5, lambda x, y: x > 274.5)
leg_l = fit_line((267.5,329), (285.6,356.5), 3); leg_r = fit_line((289,328), (311,356.5), 2)
v = lambda x, y0, y1: fit_line((x,y0), (x,y1))[0][0]
h = lambda y, x0, x1: fit_line((x0,y), (x1,y))[0][1]
m = dict(capTop=h(278.8,316,357), capBottom=h(357.7,316,357), eLeft=v(313.8,281,355), eStem=v(334.56,298,308), eRight=(v(358.8,280,295)+v(358.8,341,356))/2,
         eMid=v(358.2,312,324), eT=h(296.15,338,356), eM0=h(309.16,338,355), eM1=h(326.77,338,355), eB=h(340.07,338,356),
         rLeft=v(246.18,281,355), rStem=v(266.79,331,355), rCt=h(294.88,268,273), rCb=h(313.85,268,273), cCut=v(148.44,281,298))
print({k: round(float(x), 2) for k, x in m.items()})
out = dict(q=q.tolist(), Oo=Oo.tolist(), Oi=Oi.tolist(), Co=Co.tolist(), Ci=Ci.tolist(), Ro=Ro.tolist(), Ri=Ri.tolist(),
           legL=[leg_l[0].tolist(), leg_l[1].tolist()], legR=[leg_r[0].tolist(), leg_r[1].tolist()], **{k: float(x) for k, x in m.items()})
json.dump(out, open(os.path.join(here, "logo-geometry.json"), "w"), indent=1)
