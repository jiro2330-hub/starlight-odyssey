# Draws the shapes and surfaces of five small worlds by hand, from their measured sizes and what the probes saw.
# No photograph is used. Writes data/shapes_drawn.js (Hyperion, Janus with Epimetheus, Pan, Hartley 2) and data/tex/charon.js.
import base64, io, json, os, sys
import numpy as np
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def lattice(seed): return np.random.default_rng(seed).random((64, 64, 64)).astype(np.float32)
def noise(p, L):
    i = np.floor(p).astype(int); f = p - i; f = f * f * (3 - 2 * f); out = 0
    for a in (0, 1):
        for b in (0, 1):
            for c in (0, 1):
                w = (f[..., 0] if a else 1 - f[..., 0]) * (f[..., 1] if b else 1 - f[..., 1]) * (f[..., 2] if c else 1 - f[..., 2])
                out = out + w * L[(i[..., 0] + a) % 64, (i[..., 1] + b) % 64, (i[..., 2] + c) % 64]
    return out
def fbm(p, L, o=5):
    s, a = 0, 0.5
    for k in range(o): s = s + a * noise(p * 2 ** k + 7.3 * k + 20, L); a *= 0.5
    return s
def sphere(w, h):
    lon = (np.arange(w) / (w - 1)) * 2 * np.pi; lat = np.pi / 2 - (np.arange(h) / (h - 1)) * np.pi; LO, LA = np.meshgrid(lon, lat)
    return np.stack([-np.cos(LO) * np.cos(LA), np.sin(LA), np.sin(LO) * np.cos(LA)], -1).astype(np.float32)   # as three.js lays a map on a globe
def craters(rng, n, lo, hi, power):
    v = rng.normal(size=(n, 3)); v /= np.linalg.norm(v, axis=1, keepdims=True); r = lo + (hi - lo) * rng.random(n) ** power; return [(c.astype(np.float32), float(q)) for c, q in zip(v, np.sort(r)[::-1])]
def bowl(d, r, sharp=1.0):   # depth of a crater against the distance from its middle: a bowl with a raised rim
    x = d / r; return np.where(x < 1, (x * x - 1) * 0.5 * sharp + 0.12, 0.12 * np.exp(-((x - 1) / 0.22) ** 2))
def field(P, cr, depth, sharp=1.0):
    h = np.zeros(P.shape[:-1], np.float32)
    for c, r in cr: d = np.arccos(np.clip(P @ c, -1, 1)); m = d < r * 1.8; h[m] += (bowl(d[m], r, sharp) * r * depth).astype(np.float32)
    return h
def rgb(a): return np.clip(a, 0, 1)
def b64(a): return base64.b64encode(a.tobytes()).decode()
def jpg(a, q=86):
    b = io.BytesIO(); Image.fromarray((rgb(a) * 255).astype(np.uint8)).save(b, "JPEG", quality=q); return "data:image/jpeg;base64," + base64.b64encode(b.getvalue()).decode()
def grid(w, h, off=0):
    i = np.arange(h - 1)[:, None] * w + np.arange(w - 1)[None, :] + off; a, b, c, d = i, i + w, i + w + 1, i + 1
    return np.concatenate([np.stack([a, b, d], -1).reshape(-1, 3), np.stack([b, c, d], -1).reshape(-1, 3)])
W, H, TW, TH = 121, 61, 1024, 512
def model(parts, tex):   # parts: (function giving a point for each direction, u from, u to, middle)
    V, U, I, off = [], [], [], 0
    for f, u0, u1, mid in parts:
        v = f(sphere(W, H)) + np.array(mid, np.float32); v[:, -1] = v[:, 0]; V.append(v.reshape(-1, 3)); uu, vv = np.meshgrid(np.linspace(u0, u1, W), 1 - np.linspace(0, 1, H)); U.append(np.stack([uu, vv], -1).reshape(-1, 2)); I.append(grid(W, H, off)); off += W * H
    V, U, I = np.concatenate(V), np.concatenate(U), np.concatenate(I); lim = float(np.linalg.norm(V, axis=1).max())
    return {"v": b64(np.round(V / lim * 32767).astype("<i2")), "lim": lim, "uv": b64(np.round(np.clip(U, 0, 1) * 65535).astype("<u2")), "i": b64(I.astype("<u2")), "w": 2, "tex": tex, "drawn": 1}
def ell(a, b, c): m = (a * b * c) ** (1 / 3); return np.array([a / m, c / m, b / m], np.float32)
OUT = {}
# Hyperion, 360 x 266 x 205 km: a sponge of deep, sharp-edged pits with dark floors, one crater nearly as wide as the moon
rng = np.random.default_rng(11); L = lattice(3); E = ell(360, 266, 205); big = [(np.array([0.35, 0.25, 0.9], np.float32) / np.linalg.norm([0.35, 0.25, 0.9]), 0.86)]; cr = craters(rng, 420, 0.05, 0.27, 2.2)
def hyp(P): return P * E * (1 + 0.10 * (fbm(P * 1.7, L, 3) - 0.5) + field(P, big, 0.42) + np.maximum(field(P, cr, 0.95), -0.16))[..., None]
P = sphere(TW, TH); n = fbm(P * 5, L); f = field(P, cr, 1.0); fl = np.clip(-f / 0.055, 0, 1)[..., None]
T = np.array([0.66, 0.57, 0.47]) * (0.72 + 0.6 * n[..., None]); T = T * (1 - fl) + fl * np.array([0.24, 0.17, 0.13]) * (0.8 + 0.5 * n[..., None]); T += np.clip(f / 0.02, 0, 1)[..., None] * 0.10
OUT["hyperion"] = model([(hyp, 0, 1, (0, 0, 0))], jpg(T))
# Janus (203 x 185 x 153 km) and Epimetheus (130 x 114 x 106 km), side by side at their true relative sizes
def lump(seed, ab, n, soft):
    rng = np.random.default_rng(seed); L = lattice(seed + 1); E = ell(*ab); cr = craters(rng, n, 0.07, 0.42, 2.0)
    g = lambda P: P * E * (1 + 0.24 * (fbm(P * 1.5, L, 4) - 0.5) + np.maximum(field(P, cr, 0.42 * soft), -0.12))[..., None]
    def t(w):
        P = sphere(w, TH); n = fbm(P * 6, L); f = field(P, cr, 1.0); return np.array([0.72, 0.70, 0.67]) * (0.72 + 0.55 * n[..., None]) * (1 - 0.24 * np.clip(-f / 0.06, 0, 1))[..., None] + 0.07 * np.clip(f / 0.02, 0, 1)[..., None]
    return g, t
j, jt = lump(21, (203, 185, 153), 90, 1.0); e, et = lump(33, (130, 114, 106), 70, 1.15); k = 116 / 179
OUT["janus"] = model([(lambda P: j(P) * 0.8, 0, 0.5, (-0.62, 0.10, 0)), (lambda P: e(P) * 0.8 * k, 0.5, 1, (0.92, -0.22, 0.25))], jpg(np.concatenate([jt(TW // 2), et(TW // 2) * np.array([0.95, 0.96, 1.0])], 1)))
# Pan: a small round middle with a wide thin rim of ring dust heaped along its equator
L5 = lattice(5); cr = craters(np.random.default_rng(8), 26, 0.05, 0.16, 1.6)
def skirt(P): lo = np.arctan2(P[..., 2], P[..., 0]); return np.exp(-(np.abs(P[..., 1]) / 0.105) ** 1.6) * (0.62 + 0.09 * np.sin(3 * lo + 0.6) + 0.06 * np.sin(5 * lo + 2) + 0.05 * np.sin(9 * lo))
def pan(P): r = 1 + 0.10 * (fbm(P * 2.2, L5, 3) - 0.5) + field(P, cr, 0.30) * (1 - np.clip(skirt(P) * 2, 0, 1)); q = P * r[..., None] * np.array([1.0, 0.86, 0.94], np.float32); s = 1 + skirt(P) * 1.05; q[..., 0] *= s; q[..., 2] *= s; return q * 0.82
P = sphere(TW, TH); n = fbm(P * 7, L5); lo = np.arctan2(P[..., 2], P[..., 0]); st = fbm(np.stack([lo * 0 + P[..., 0] * 9, P[..., 1] * 3, P[..., 2] * 9], -1), L5); sk = np.clip(skirt(P) * 1.6, 0, 1)[..., None]
OUT["pan"] = model([(pan, 0, 1, (0, 0, 0))], jpg(np.array([0.76, 0.72, 0.64]) * (0.78 + 0.42 * n[..., None]) * (1 - sk) + sk * np.array([0.86, 0.80, 0.70]) * (0.80 + 0.36 * st[..., None])))
# Hartley 2, about 2 km long: two rough knobs joined by a smooth waist, like a peanut
L7 = lattice(9); cr = craters(np.random.default_rng(15), 150, 0.05, 0.17, 1.8)
def waist(P): return np.exp(-((P[..., 0] + 0.10) / 0.30) ** 2)
def har(P):
    w = waist(P); rough = 1 - 0.92 * w; r = 1 + rough * (0.30 * (fbm(P * 3.2, L7, 5) - 0.5) + 0.75 * np.maximum(field(P, cr, 0.6), -0.10)); q = P * r[..., None]; k = (0.72 + 0.10 * np.clip(P[..., 0], 0, 1) - 0.10 * np.clip(-P[..., 0], 0, 1)) * (1 - 0.36 * w); return np.stack([q[..., 0] * 1.62, q[..., 1] * k, q[..., 2] * k], -1)
P = sphere(TW, TH); n = fbm(P * 8, L7); w = waist(P)[..., None]; sp = (noise(P * 34 + 20, L7) > 0.86)[..., None] * (1 - w)
OUT["hartley2"] = model([(har, 0, 1, (0, 0, 0))], jpg(np.array([0.40, 0.38, 0.36]) * (0.60 + 0.80 * n[..., None]) * (1 - w) + w * np.array([0.50, 0.48, 0.45]) * (0.92 + 0.16 * n[..., None]) + sp * 0.22))
open(os.path.join(ROOT, "data", "shapes_drawn.js"), "w").write("// drawn by hand with tools/make_shapes.py: no photographs\nObject.assign(window.SHAPE_MODELS = window.SHAPE_MODELS || {}," + json.dumps(OUT, separators=(",", ":")) + ");\n")
# Charon: grey ice, a reddish cap in the north, a belt of canyons round the middle, a smoother plain in the south
P = sphere(TW, TH); LC = lattice(17); y = P[..., 1]; n = fbm(P * 3, LC); n2 = fbm(P * 10, LC); T = np.array([0.60, 0.595, 0.60]) * (0.66 + 0.40 * n + 0.28 * n2)[..., None]
north = 1 / (1 + np.exp(-(y - 0.06) * 10)); cn = craters(np.random.default_rng(4), 900, 0.008, 0.11, 5.0); f = np.zeros(y.shape, np.float32)
for c, r in cn:
    if c[1] < 0.0 and np.random.default_rng(int(r * 1e6)).random() < 0.72: continue
    d = np.arccos(np.clip(P @ c, -1, 1)); m = d < r * 1.7; f[m] += bowl(d[m], r) * min(1, r * 16)
T *= (1 + 0.42 * np.clip(f, -0.6, 0.6))[..., None]
lo = np.arctan2(P[..., 2], P[..., 0]); b = y - 0.02 - 0.10 * np.sin(lo + 0.5) - 0.05 * np.sin(2 * lo + 1) - 0.09 * (fbm(P * 4, LC) - 0.5); lg = np.clip(np.sin(lo * 0.5 + 0.4) ** 2 * 1.5 - 0.2, 0, 1)
T *= (1 - 0.46 * np.exp(-(b / 0.021) ** 2) * lg + 0.26 * np.exp(-((b - 0.040) / 0.014) ** 2) * lg + 0.2 * np.exp(-((b + 0.040) / 0.014) ** 2) * lg)[..., None]
cap = 1 / (1 + np.exp(-(y - 0.89 - 0.20 * (fbm(P * 3.4, LC) - 0.5)) * 15)); T = T * (1 - cap[..., None] * 0.86) + cap[..., None] * 0.86 * np.array([0.43, 0.27, 0.215]) * (0.72 + 0.6 * n2[..., None])
T = T * (1 + 0.05 * (1 - north))[..., None]; open(os.path.join(ROOT, "data", "tex", "charon.js"), "w").write('window.__tex("charon","' + jpg(T, 88) + '");\n')
Image.fromarray((rgb(T) * 255).astype(np.uint8)).save("/tmp/sh/charon.png") if os.path.isdir("/tmp/sh") else None
print({k: (len(v["v"]) + len(v["uv"]) + len(v["i"]) + len(v["tex"])) // 1024 for k, v in OUT.items()})
