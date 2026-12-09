#!/usr/bin/env python3
"""Coin stack → drop → flip → float animation, built from the source PNG's own pixels.

Input: an RGBA PNG/WEBP with transparent background showing a vertical stack of
coins (front view, slightly from above) and one coin floating above the stack,
tilted. Output: PNG frames, a GIF and an MP4.

The source pixels are used for everything at rest, so colour, lighting direction
and density match the source exactly, and the last frame equals the source.
Only the coin in mid-flip is synthesised: its face and rim textures are lifted
from the source and mapped onto an orthographic 3D disc.

Usage:
  python3 coin_stack_flip.py SOURCE.png OUT_DIR [--fps 25] [--gif-width 480] [--bg ffffff]
"""
import argparse, json, math, os, shutil, subprocess
import numpy as np
import cv2
from PIL import Image
from scipy.optimize import least_squares

SS = 2  # supersampling for the synthetic coin


# ----------------------------------------------------------------- measuring
def measure(rgba):
    a = rgba[..., 3]
    H, W = a.shape
    occ = (a > 0.5).sum(1)
    top = int(np.argmax(occ > 0))
    gaps = [y for y in range(top + 50, H - 50) if occ[y] == 0]
    if not gaps:
        raise SystemExit("No empty row between the floating coin and the stack.")
    # longest run of empty rows
    runs, start = [], gaps[0]
    for p, q in zip(gaps, gaps[1:] + [None]):
        if q != p + 1:
            runs.append((start, p)); start = q
    g0, g1 = max(runs, key=lambda r: r[1] - r[0])
    gy = (g0 + g1) // 2

    # floating coin: silhouette = face ellipse ∪ face ellipse shifted by d along v ∪ band
    m = np.zeros((H, W), np.uint8); m[:gy] = a[:gy] > 0.5
    cs, _ = cv2.findContours(m, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
    P = max(cs, key=len)[:, 0, :].astype(float)
    ys, xs = np.where(m > 0)

    def local(p, cx, cy, th):
        c, s = math.cos(th), math.sin(th)
        dx, dy = p[:, 0] - cx, p[:, 1] - cy
        return c * dx + s * dy, -s * dx + c * dy

    def resid(q):
        cx, cy, R, ry, th, d = q
        lx, ly = local(P, cx, cy, th)
        r1 = np.sqrt((lx / R) ** 2 + (ly / ry) ** 2)
        r2 = np.sqrt((lx / R) ** 2 + ((ly - d) / ry) ** 2)
        r = np.minimum(r1, r2)
        band = (np.abs(lx) <= R) & (ly >= 0) & (ly <= d)
        r = np.where(band, np.minimum(r, np.abs(lx) / R), r)
        return (r - 1) * R

    w = (xs.max() - xs.min()) / 2
    q0 = [xs.mean(), ys.mean(), w, w * .5, math.radians(25), w * .15]
    f = least_squares(resid, q0, loss="soft_l1", f_scale=2).x
    if f[3] < 0:
        f[3] = -f[3]
    flo = dict(cx=f[0], cy=f[1], R=f[2], ry=f[3], theta=math.degrees(f[4]), d=f[5])

    # stack: edge width from bbox, pitch from autocorrelation, top face from top silhouette
    sy, sx = np.where(a[gy:] > 0.5)
    ecx = (sx.min() + sx.max()) / 2; eR = (sx.max() - sx.min()) / 2
    xs_s = np.arange(sx.min() + 4, sx.max() - 4, 3)
    tops = np.array([gy + np.argmax(a[gy:, x] > 0.5) for x in xs_s], float)

    def r2(q):
        cx, cy, R, ry = q
        u = np.clip((xs_s - cx) / R, -1, 1)
        return cy - ry * np.sqrt(1 - u ** 2) - tops
    sf = least_squares(r2, [ecx, tops.min() + 60, eR, 60]).x
    col = rgba[gy:, int(ecx) - 40:int(ecx) + 40, :3].mean(axis=(1, 2))
    col = col - col.mean()
    lags = range(int(eR * .25), int(min(eR * 1.0, len(col) // 2)))
    ac = [(col[:-l] * col[l:]).mean() for l in lags]
    pitch = list(lags)[int(np.argmax(ac))]
    sin_a = sf[3] / sf[2]
    st = dict(cx=ecx, cy=sf[1], R=eR, ry=eR * sin_a, alpha=math.degrees(math.asin(sin_a)),
              pitch=pitch, face_R=sf[2], face_ry=sf[3])
    n = 0
    while st["cy"] + pitch * n < H + 10:
        n += 1
    st["count"] = n
    return dict(gap_y=gy, float=flo, stack=st, size=[W, H])


# ----------------------------------------------------------------- helpers
def sample(tex, x, y):
    """Bilinear lookup of tex (H,W,C) at float pixel coords x, y (1-D arrays)."""
    h, w = tex.shape[:2]
    x = np.clip(x, 0, w - 1.001); y = np.clip(y, 0, h - 1.001)
    x0 = x.astype(np.int32); y0 = y.astype(np.int32)
    fx = (x - x0)[:, None]; fy = (y - y0)[:, None]
    a = tex[y0, x0]; b = tex[y0, x0 + 1]; c = tex[y0 + 1, x0]; d = tex[y0 + 1, x0 + 1]
    return (a * (1 - fx) + b * fx) * (1 - fy) + (c * (1 - fx) + d * fx) * fy


def premul(rgba):
    out = rgba.copy(); out[..., :3] *= out[..., 3:4]; return out


def over(dst, src, x0=0, y0=0):
    """Composite premultiplied src over premultiplied dst at integer offset (clipped)."""
    H, W = dst.shape[:2]; h, w = src.shape[:2]
    xa, ya, xb, yb = max(x0, 0), max(y0, 0), min(x0 + w, W), min(y0 + h, H)
    if xa >= xb or ya >= yb:
        return
    s = src[ya - y0:yb - y0, xa - x0:xb - x0]
    d = dst[ya:yb, xa:xb]
    d[:] = s + d * (1 - s[..., 3:4])


def shift_sub(img, dy):
    """Shift premultiplied image vertically by a float amount (returns img, int offset)."""
    iy = math.floor(dy); fr = dy - iy
    if fr < 1e-3:
        return img, iy
    pad = np.zeros((img.shape[0] + 1, *img.shape[1:]), img.dtype)
    pad[:-1] += img * (1 - fr); pad[1:] += img * fr
    return pad, iy


# ----------------------------------------------------------------- source cut-outs
def seam_y(st, x, i):
    u = np.clip((x - st["cx"]) / st["R"], -1, 1)
    return st["cy"] + st["pitch"] * i + st["ry"] * np.sqrt(1 - u ** 2)


def cutouts(src_p, g):
    H, W = src_p.shape[:2]; st = g["stack"]; gy = g["gap_y"]
    X = np.arange(W)[None, :]; Y = np.arange(H)[:, None]
    def region(i):
        lo = gy if i == 0 else seam_y(st, X, i)
        hi = seam_y(st, X, i + 1) if i < st["count"] - 1 else H + 1
        # hard boundaries: regions partition the pixels exactly
        wlo = (Y >= gy) if i == 0 else (Y >= lo)
        whi = Y < hi
        return (wlo & whi).astype(np.float32)[..., None]
    regions = [src_p * region(i) for i in range(st["count"])]
    # per-coin sprites at their resting place: the coin's own source pixels, with the
    # top coin's face underneath (only seen while the coins are spread apart)
    sprites = []
    for i in range(st["count"]):
        spr = np.zeros_like(src_p)
        if i:
            # full top face + lip from the source's top coin, so a spread-apart coin is whole
            over(spr, regions[0], 0, int(round(st["pitch"] * i)))
        over(spr, regions[i])
        sprites.append(spr)
    floating = src_p.copy(); floating[gy:] = 0
    stack_exact = src_p.copy(); stack_exact[:gy] = 0
    return regions, sprites, floating, stack_exact


# ----------------------------------------------------------------- textures
def textures(src_rgba, g, N=640, ND=160):
    fl = g["float"]; st = g["stack"]
    th = math.radians(fl["theta"]); c, s = math.cos(th), math.sin(th)
    u, v = np.meshgrid(np.linspace(-1, 1, N), np.linspace(-1, 1, N))
    lx, ly = u * fl["R"], v * fl["ry"]
    mx = (fl["cx"] + c * lx - s * ly).astype(np.float32)
    my = (fl["cy"] + s * lx + c * ly).astype(np.float32)
    face = cv2.remap(src_rgba.astype(np.float32), mx, my, cv2.INTER_LINEAR, borderValue=0)
    xp, dd = np.meshgrid(np.linspace(-1, 1, N), np.linspace(0, 1, ND))
    ex = (st["cx"] + xp * st["R"]).astype(np.float32)
    ey = (st["cy"] + st["ry"] * np.sqrt(1 - xp ** 2) + dd * st["pitch"]).astype(np.float32)
    edge = cv2.remap(src_rgba.astype(np.float32), ex, ey, cv2.INTER_LINEAR, borderValue=0)
    return premul(face), premul(edge)


def render_coin(p, face_t, edge_t, face_gain=1.0):
    """Orthographic disc. p: cx, cy (top-face centre), R, theta, alpha (deg), h.
    Returns (premultiplied RGBA, x0, y0)."""
    R, h = p["R"], p["h"]
    th = math.radians(p["theta"]); al = math.radians(p["alpha"])
    s, c = math.sin(al), math.cos(al)
    ry = max(R * abs(s), 0.5); dy = h * c
    yV, yH = (0.0, dy) if s >= 0 else (dy, 0.0)
    sig = 1.0 if s * c >= 0 else -1.0
    ext = R + abs(dy) + 4
    x0 = int(math.floor(p["cx"] - ext)); y0 = int(math.floor(p["cy"] - ext))
    n = int(2 * ext) + 2
    g = (np.arange(n * SS) + .5) / SS
    X, Y = np.meshgrid(x0 + g, y0 + g)
    dx, dyy = X - p["cx"], Y - p["cy"]
    ct, st_ = math.cos(th), math.sin(th)
    lx = ct * dx + st_ * dyy; ly = -st_ * dx + ct * dyy
    out = np.zeros((n * SS, n * SS, 4), np.float32)
    # rim
    u = lx / R
    sq = np.sqrt(np.clip(1 - u ** 2, 0, 1))
    y0a = yV + sig * ry * sq; y1a = yH + sig * ry * sq
    den = np.where(np.abs(y1a - y0a) < 1e-6, 1e-6, y1a - y0a)
    t = (ly - y0a) / den
    rim = (np.abs(u) <= 1) & (t >= 0) & (t <= 1) & (abs(dy) > .3)
    if rim.any():
        Nt, Nd = edge_t.shape[1], edge_t.shape[0]
        mx = ((u[rim] + 1) / 2 * (Nt - 1)).astype(np.float32)
        my = (t[rim] * (Nd - 1)).astype(np.float32)
        out[rim] = sample(edge_t, mx, my)
    # face (drawn over the rim)
    fv = (ly - yV) / ry
    face = u ** 2 + fv ** 2 <= 1.02
    if face.any():
        Nf = face_t.shape[0]
        mx = ((u[face] + 1) / 2 * (Nf - 1)).astype(np.float32)
        my = ((np.clip(fv[face], -1, 1) + 1) / 2 * (Nf - 1)).astype(np.float32)
        col = sample(face_t, mx, my)
        col[:, :3] = np.minimum(col[:, :3] * face_gain, col[:, 3:4])
        cur = out[face]
        out[face] = col + cur * (1 - col[:, 3:4])
    out = out.reshape(n, SS, n, SS, 4).mean(axis=(1, 3))
    return out, x0, y0


# ----------------------------------------------------------------- logo stamp
def load_logo_mask(path, px=1024):
    if path.lower().endswith(".svg"):
        import io, cairosvg
        png = cairosvg.svg2png(url=path, output_width=px)
        im = Image.open(io.BytesIO(png)).convert("RGBA")
    else:
        im = Image.open(path).convert("RGBA")
    a = np.asarray(im).astype(np.float32)[..., 3] / 255
    if a.max() == a.min():  # no alpha: use luminance
        a = 1 - np.asarray(im.convert("L")).astype(np.float32) / 255
    ys, xs = np.where(a > 0.02)
    return a[ys.min():ys.max() + 1, xs.min():xs.max() + 1]


def logo_effect(mask, N, width, rotate_deg, light_uv, seed=3):
    """Per-pixel RGB multiplier (N,N,3) in disc coordinates u,v ∈ [-1,1]: a raised stamp
    with a sandblasted grain, a lit bevel and a soft contact shadow."""
    h, w = mask.shape
    sc = width * N / w                          # mask px -> disc px (width = fraction of the diameter)
    th = math.radians(rotate_deg); c, s_ = math.cos(th), math.sin(th)
    M = np.array([[c * sc, -s_ * sc, 0], [s_ * sc, c * sc, 0]], np.float32)
    M[:, 2] = np.array([N / 2, N / 2]) - M[:, :2] @ np.array([w / 2, h / 2])
    m = cv2.warpAffine(mask, M, (N, N), flags=cv2.INTER_LINEAR)
    lx, ly = light_uv; ln = math.hypot(lx, ly); lx, ly = lx / ln, ly / ln
    b = N * 0.003
    H = cv2.GaussianBlur(m, (0, 0), b)
    gy, gx = np.gradient(H)
    shade = -(gx * lx + gy * ly)
    shade = shade / (np.abs(shade).max() + 1e-6) * 0.5
    sh = cv2.warpAffine(m, np.float32([[1, 0, -lx * b * 1.6], [0, 1, -ly * b * 1.6]]), (N, N))
    sh = cv2.GaussianBlur(sh, (0, 0), b * 1.4) * (1 - m)
    rng = np.random.default_rng(seed)
    grain = cv2.GaussianBlur(rng.normal(0, 1, (N, N)).astype(np.float32), (0, 0), 0.8) * 0.06
    mult = (1 - 0.12 * m + grain * m) * (1 + shade) * (1 - 0.22 * sh)
    return np.repeat(mult[..., None], 3, axis=2).astype(np.float32)


def stamp_screen(img, eff, cx, cy, R, ry, theta_deg):
    """Apply a disc-space effect to the face ellipse of a straight-alpha RGBA image (in place)."""
    N = eff.shape[0]; th = math.radians(theta_deg); c, s_ = math.cos(th), math.sin(th)
    H, W = img.shape[:2]
    ext = int(R) + 2
    x0, x1 = max(int(cx) - ext, 0), min(int(cx) + ext, W)
    y0, y1 = max(int(cy) - ext, 0), min(int(cy) + ext, H)
    X, Y = np.meshgrid(np.arange(x0, x1) + .0, np.arange(y0, y1) + .0)
    dx, dy = X - cx, Y - cy
    u = (c * dx + s_ * dy) / R; v = (-s_ * dx + c * dy) / ry
    inside = u ** 2 + v ** 2 <= 1
    f = np.ones((*u.shape, 3), np.float32)
    f[inside] = sample(eff, (u[inside] + 1) / 2 * (N - 1), (v[inside] + 1) / 2 * (N - 1))
    img[y0:y1, x0:x1, :3] = np.clip(img[y0:y1, x0:x1, :3] * f, 0, 1)


# ----------------------------------------------------------------- easing
clamp = lambda x, a=0.0, b=1.0: max(a, min(b, x))
lerp = lambda a, b, t: a + (b - a) * t
seg = lambda t, a, b: clamp((t - a) / (b - a))
ease_out_cubic = lambda t: 1 - (1 - t) ** 3
ease_in_out = lambda t: 4 * t ** 3 if t < .5 else 1 - (-2 * t + 2) ** 3 / 2
def ease_out_back(t, k=1.3):
    return 1 + (k + 1) * (t - 1) ** 3 + k * (t - 1) ** 2


# ----------------------------------------------------------------- timeline
def build_timeline(g, fps):
    st = g["stack"]
    T = {}
    # Subtle "accordion" settle (same style as the first SVG animation): coins start
    # slightly spread upward, fade in and close together, bottom coin first.
    T["intro"] = (0.0, 0.9)
    T["spread"] = 26.0                 # px of extra gap per level at the start
    T["stack_exact"] = T["intro"][1] + 0.05     # swap to exact source stack
    T["wind"] = (1.4, 1.56)            # hold, then anticipation
    T["flip"] = (T["wind"][1], T["wind"][1] + 1.5)
    T["xfade"] = (T["flip"][1] - 0.12, T["flip"][1] + 0.22)
    T["sweep"] = (T["flip"][1] - 0.05, T["flip"][1] + 0.95)
    T["float"] = (T["flip"][1] + 0.1, T["flip"][1] + 0.1 + 3.2)
    T["hold"] = (T["float"][1], T["float"][1] + 0.9)
    T["out"] = (T["hold"][1], T["hold"][1] + 0.35)
    T["end"] = T["out"][1]
    return T


def settle_offset(tt, level, n, T):
    """Vertical offset of a coin during the intro. level 0 = bottom coin, n-1 = top."""
    P = seg(tt, *T["intro"])
    k = clamp((P * (n + 2) - level) / 3)
    return -(1 - ease_out_cubic(k)) * T["spread"] * (n - level)


def intro_fade(tt, T):
    return ease_out_cubic(clamp(seg(tt, *T["intro"]) * 2.5))


# ----------------------------------------------------------------- frames
def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("source"); ap.add_argument("out")
    ap.add_argument("--fps", type=int, default=25)
    ap.add_argument("--gif-width", type=int, default=480)
    ap.add_argument("--bg", default="none",
                    help="'none' = transparent GIF + animated WebP (default); or a hex colour for an opaque GIF")
    ap.add_argument("--keep-frames", action="store_true")
    ap.add_argument("--logo", help="SVG or PNG stamped (raised) on the face of the coin that flips")
    ap.add_argument("--logo-width", type=float, default=0.5, help="logo width as a fraction of the coin diameter")
    ap.add_argument("--logo-rotate", type=float, default=None,
                    help="logo rotation on the coin face in degrees (default 0: level with the coin's tilt)")
    args = ap.parse_args()

    src = np.asarray(Image.open(args.source).convert("RGBA")).astype(np.float32) / 255
    H, W = src.shape[:2]
    g = measure(src)
    st, fl = g["stack"], g["float"]
    os.makedirs(args.out, exist_ok=True)
    json.dump(g, open(os.path.join(args.out, "geometry.json"), "w"), indent=1, default=float)
    print("geometry", json.dumps(g, default=lambda v: round(float(v), 2)))

    flyer_src = src.copy()                  # source with the flyer's logo on the top stack coin
    if args.logo:
        mask = load_logo_mask(args.logo)
        th = math.radians(fl["theta"])
        # light comes from the upper right of the image; express it in the floating face's disc axes
        L = (0.55, -0.83)
        light_uv = (math.cos(th) * L[0] + math.sin(th) * L[1], -math.sin(th) * L[0] + math.cos(th) * L[1])
        rot = args.logo_rotate or 0.0       # 0 = level with the coin's major axis (tilts with the coin)
        eff = logo_effect(mask, 1024, args.logo_width, rot, light_uv)
        stamp_screen(src, eff, fl["cx"], fl["cy"], fl["R"], fl["ry"], fl["theta"])          # final pose
        stamp_screen(flyer_src, eff, st["cx"], st["cy"], st["R"], st["ry"], 0.0)          # resting on stack
    src_p = premul(src)
    regions, sprites, floating, stack_exact = cutouts(src_p, g)
    coin0 = regions[0]                      # top coin of the stack: face + rim
    flyer0 = cutouts(premul(flyer_src), g)[0][0] if args.logo else coin0
    face_t, edge_t = textures(src, g)
    fy0 = int(np.argmax(floating[..., 3].max(1) > 0))

    # synthetic poses (top-face centre)
    START = dict(cx=st["cx"], cy=st["cy"] - st["pitch"], R=st["R"], theta=0.0,
                 alpha=st["alpha"], h=st["pitch"] / math.cos(math.radians(st["alpha"])))
    fa = math.degrees(math.asin(clamp(fl["ry"] / fl["R"])))
    FINAL = dict(cx=fl["cx"], cy=fl["cy"], R=fl["R"], theta=fl["theta"],
                 alpha=fa + 360, h=fl["d"] / math.cos(math.radians(fa)))
    T = build_timeline(g, args.fps)
    transparent = args.bg.lower() in ("none", "transparent")
    bg_hex = "ffffff" if transparent else args.bg
    bg = np.array([int(bg_hex[i:i + 2], 16) / 255 for i in (0, 2, 4)], np.float32)  # MP4 / checks

    def spin_curve(k):
        # eases in over the first ~quarter (lift-off), then a long deceleration — as in the reference
        sm = k / .25; sm = 1.0 if sm >= 1 else sm * sm * (3 - 2 * sm)
        return ease_out_cubic(k) * sm

    def pose_at(t):
        if t < T["flip"][0]:
            w = seg(t, *T["wind"])
            p = dict(START); p["alpha"] = START["alpha"] - 5 * math.sin(w * math.pi)
            return p, 0.0
        k = seg(t, *T["flip"])
        pos = ease_out_back(k, 1.15)
        turn = ease_in_out(seg(k, 0, .8))
        morph = ease_in_out(seg(k, .05, .5))
        return dict(cx=lerp(START["cx"], FINAL["cx"], pos), cy=lerp(START["cy"], FINAL["cy"], pos),
                    R=lerp(START["R"], FINAL["R"], morph), h=lerp(START["h"], FINAL["h"], morph),
                    theta=lerp(START["theta"], FINAL["theta"], turn),
                    alpha=lerp(START["alpha"], FINAL["alpha"], spin_curve(k))), k

    rng = np.random.default_rng(7)
    dust = []  # spawned at the edge-on moment of the flip

    fdir = os.path.join(args.out, "frames"); os.makedirs(fdir, exist_ok=True)
    nframes = int(round(T["end"] * args.fps)) + 1
    for fi in range(nframes):
        tt = fi / args.fps
        canvas = np.zeros((H, W, 4), np.float32)

        # ---- stack + resting top coin (subtle settle, faded in as one layer)
        n = st["count"] + 1            # stack coins + the coin that will flip
        xf = seg(tt, T["stack_exact"], T["stack_exact"] + 0.15)   # hand-over to exact source
        if xf >= 1:
            over(canvas, stack_exact)
        else:
            lay = np.zeros_like(canvas)
            for i in range(st["count"] - 1, -1, -1):
                off = settle_offset(tt, st["count"] - 1 - i, n, T)
                img, iy = shift_sub(sprites[i], off)
                over(lay, img, 0, iy)
            canvas += (lay * (1 - xf) + stack_exact * xf) * intro_fade(tt, T)
        if tt < T["wind"][0]:
            off = -st["pitch"] + settle_offset(tt, n - 1, n, T)
            img, iy = shift_sub(flyer0, off)
            lay = np.zeros_like(canvas); over(lay, img, 0, iy)
            over(canvas, lay * intro_fade(tt, T))
        elif tt >= T["wind"][0]:
            p, k = pose_at(tt)
            # flash as the face turns toward camera/light (reference: face blooms mid-flip)
            s = math.sin(math.radians(p["alpha"]))
            active = 1 - seg(k, .45, .8)
            def gain_of(pp, kk):
                ss = math.sin(math.radians(pp["alpha"]))
                return 1 + (0.12 * max(0.0, ss) ** 4 * (1 - seg(kk, .45, .8)) if kk > 0 else 0)
            # blend from the source sprite (start) and to the source sprite (end)
            a_in = seg(tt, T["wind"][0], T["wind"][0] + 0.1)
            a_out = seg(tt, *T["xfade"])
            float_off = 0.0
            if tt >= T["float"][0]:
                u = seg(tt, *T["float"])
                float_off = -11 * math.sin(2 * math.pi * u)      # one full bob, ends at 0
            if a_out < 1:
                # motion blur (180° shutter) while the coin spins fast
                nsub = 9 if 0 < k < .55 else 1
                syn = np.zeros_like(canvas)
                for j in range(nsub):
                    tj = tt - (j / max(nsub - 1, 1)) * (0.5 / args.fps) if nsub > 1 else tt
                    pj, kj = pose_at(tj)
                    coin, x0, y0 = render_coin(pj, face_t, edge_t, gain_of(pj, kj))
                    one = np.zeros_like(canvas); over(one, coin, x0, y0)
                    syn += one / nsub
                if a_in < 1:
                    base = np.zeros_like(canvas); over(base, flyer0, 0, -int(st["pitch"]))
                    syn = base * (1 - a_in) + syn * a_in
            if a_out > 0:
                img, iy = shift_sub(floating, float_off)
                real = np.zeros_like(canvas); over(real, img, 0, iy)
            layer = syn if a_out == 0 else real if a_out == 1 else syn * (1 - a_out) + real * a_out
            # light sweep across the settled face (reference 2.4–3.5 s)
            sw = seg(tt, *T["sweep"])
            if 0 < sw < 1:
                th = math.radians(fl["theta"])
                X = np.arange(W)[None, :]; Yg = np.arange(H)[:, None]
                along = (X - fl["cx"]) * math.cos(th - .9) + (Yg - fl["cy"] - float_off) * math.sin(th - .9)
                centre = lerp(-1.3, 1.3, ease_in_out(sw)) * fl["R"]
                band = np.exp(-((along - centre) / (0.22 * fl["R"])) ** 2) * math.sin(math.pi * sw) * 0.45
                layer[..., :3] = np.minimum(layer[..., :3] + band[..., None] * layer[..., 3:4] * np.array([1, .95, .8]), layer[..., 3:4])
            # rim flare + dust burst when passing edge-on
            if 0 < k < .6:
                if k > .08 and abs(s) < 0.2 and not dust:
                    th = math.radians(p["theta"])
                    for _ in range(70):
                        a = rng.uniform(0, 2 * math.pi); r = p["R"] * rng.uniform(.3, 1.05)
                        px = p["cx"] + math.cos(th) * r * math.cos(a)
                        py = p["cy"] + math.sin(th) * r * math.cos(a) + rng.normal(0, 14)
                        v = rng.normal(0, 70, 2) + [0, -60]
                        dust.append([px, py, v[0], v[1], tt, rng.uniform(.6, 1.2), rng.uniform(1, 2.6)])
            over(canvas, layer)
            # flare: a hot spot on the rim while the coin is near edge-on
            if .06 < k < .7:
                fl_int = math.exp(-(s / 0.28) ** 2) * (1 - seg(k, .4, .7))
                if fl_int > 0.02:
                    th = math.radians(p["theta"])
                    fx = p["cx"] + math.cos(th) * p["R"] * .82; fy = p["cy"] + math.sin(th) * p["R"] * .82
                    X = np.arange(W)[None, :]; Yg = np.arange(H)[:, None]
                    r2 = ((X - fx) ** 2 + (Yg - fy) ** 2)
                    glow = (np.exp(-r2 / (2 * 22 ** 2)) + .35 * np.exp(-r2 / (2 * 70 ** 2))) * fl_int
                    canvas[..., :3] = np.minimum(canvas[..., :3] + glow[..., None] * canvas[..., 3:4] * np.array([1, .96, .82]), canvas[..., 3:4])

        # ---- dust (gold specks, fade out)
        for dp in dust:
            age = tt - dp[4]
            if 0 <= age < dp[5]:
                x = dp[0] + dp[2] * age; yy = dp[1] + dp[3] * age + 60 * age ** 2
                al = (1 - age / dp[5]) ** 1.5 * .9
                rad = dp[6]
                xi, yi = int(x), int(yy)
                r = int(rad) + 2
                if 0 <= xi - r and xi + r < W and 0 <= yi - r and yi + r < H:
                    Xs, Ys = np.meshgrid(np.arange(xi - r, xi + r + 1), np.arange(yi - r, yi + r + 1))
                    m = np.clip(rad - np.hypot(Xs - x, Ys - yy) + .5, 0, 1) * al
                    spk = np.zeros((*m.shape, 4), np.float32)
                    spk[..., 3] = m; spk[..., :3] = m[..., None] * np.array([.86, .63, .2])
                    over(canvas, spk, xi - r, yi - r)

        # ---- fade out at the end so the GIF loops cleanly
        fade = 1 - seg(tt, *T["out"])
        alpha = np.clip(canvas[..., 3:4] * fade, 0, 1)
        straight = np.where(alpha > 1e-4, canvas[..., :3] * fade / np.maximum(alpha, 1e-4), 0)
        rgba = np.concatenate([np.clip(straight, 0, 1), alpha], axis=2)
        Image.fromarray((rgba * 255 + .5).astype(np.uint8), "RGBA").save(os.path.join(fdir, f"{fi:04d}.png"))
        if fi % 25 == 0:
            print(f"frame {fi}/{nframes}")

    # last frame of the hold must equal the source exactly
    hold_frame = int(T["hold"][1] * args.fps) - 1
    ref = src[..., :3] * src[..., 3:4] + bg * (1 - src[..., 3:4])
    gf = np.asarray(Image.open(os.path.join(fdir, f"{hold_frame:04d}.png"))).astype(np.float32) / 255
    got = gf[..., :3] * gf[..., 3:4] + bg * (1 - gf[..., 3:4])
    print("final-frame max abs diff vs source (0-255):", round(float(np.abs(got - ref).max() * 255), 2))

    frames = [os.path.join(fdir, f"{i:04d}.png") for i in range(nframes)]
    gw = args.gif_width; gh = round(H * gw / W)
    dur = round(1000 / args.fps)
    small = [Image.open(f).convert("RGBA").resize((gw, gh), Image.LANCZOS) for f in frames]
    gif_path = os.path.join(args.out, "coin-stack-flip.gif")
    if transparent:
        # GIF alpha is on/off: threshold at 50 %, colours stay un-premultiplied (no white halo)
        pal_frames = []
        for im in small:
            a = np.asarray(im)
            q = Image.fromarray(a[..., :3]).quantize(255, method=Image.Quantize.FASTOCTREE,
                                                    dither=Image.Dither.FLOYDSTEINBERG)
            idx = np.asarray(q).copy(); idx[a[..., 3] < 128] = 255
            pal = (q.getpalette() or [])[:255 * 3]; pal += [0] * (768 - len(pal))
            out = Image.fromarray(idx.astype(np.uint8), "P"); out.putpalette(pal)
            out.info["transparency"] = 255
            pal_frames.append(out)
        pal_frames[0].save(gif_path, save_all=True, append_images=pal_frames[1:], duration=dur,
                           loop=0, disposal=2, transparency=255, optimize=False)
        # animated WebP keeps smooth (8-bit) alpha
        small[0].save(os.path.join(args.out, "coin-stack-flip.webp"), save_all=True,
                      append_images=small[1:], duration=dur, loop=0, quality=88, method=4)
    else:
        flat = []
        for im in small:
            b = Image.new("RGBA", im.size, tuple(int(v * 255) for v in bg) + (255,))
            flat.append(Image.alpha_composite(b, im).convert("RGB"))
        tmp = os.path.join(args.out, "_flat"); os.makedirs(tmp, exist_ok=True)
        for i, im in enumerate(flat):
            im.save(os.path.join(tmp, f"{i:04d}.png"))
        subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-framerate", str(args.fps), "-i", os.path.join(tmp, "%04d.png"),
                        "-vf", "split[a][b];[a]palettegen=max_colors=256:stats_mode=full[p];[b][p]paletteuse=dither=sierra2_4a",
                        "-loop", "0", gif_path], check=True)
        shutil.rmtree(tmp)
    # MP4 has no alpha: composite on the background colour (white when transparent)
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-framerate", str(args.fps), "-i", os.path.join(fdir, "%04d.png"),
                    "-filter_complex", f"color=0x{bg_hex}:s={W}x{H}:r={args.fps}[bg];[bg][0:v]overlay=shortest=1,scale=trunc(iw/2)*2:trunc(ih/2)*2",
                    "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "16", "-movflags", "+faststart",
                    os.path.join(args.out, "coin-stack-flip.mp4")], check=True)
    if not args.keep_frames:
        shutil.rmtree(fdir)
    print("done", args.out)


if __name__ == "__main__":
    main()
