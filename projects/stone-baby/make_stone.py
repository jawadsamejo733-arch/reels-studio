"""Stone baby (lithopedion) reel, adapted from vanishing jaw v2. Usage: make_reel_v2.py OUT DUR T2 TBREAK T3 T400"""
import math, random, subprocess, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageOps, ImageFilter, ImageChops

OUT = sys.argv[1]
DUR, T2, TBREAK, T3, T400 = map(float, sys.argv[2:7])
W, H, FPS = 1080, 1920, 30
N = int(round(FPS * DUR))
WORK = "/home/user/work/reel"; FONTS = "/home/user/work/fonts"
random.seed(7); np.random.seed(7)

def font(path, size, var=None):
    f = ImageFont.truetype(path, size, layout_engine=ImageFont.Layout.RAQM)
    if var:
        try: f.set_variation_by_name(var)
        except Exception: pass
    return f
UR = lambda s: font(f"{FONTS}/naskh.ttf", s, "Bold")
EN = lambda s: font(f"{FONTS}/inter.ttf", s, "Bold")
ENR = lambda s: font(f"{FONTS}/inter.ttf", s, "Regular")
PINK = (255, 143, 156); AMBER = (255, 181, 58); WHITE = (255, 255, 255); CYAN = (120, 220, 255); GREY = (165, 176, 192)

def ease(x): x = max(0.0, min(1.0, x)); return x * x * (3 - 2 * x)
def back(x):  # overshoot pop
    x = max(0.0, min(1.0, x)); c = 1.7; return 1 + (c + 1) * (x - 1) ** 3 + c * (x - 1) ** 2

def tint(im):
    g = ImageOps.autocontrast(im.convert("L"), cutoff=1)
    return ImageOps.colorize(g, black=(0, 0, 0), white=(224, 238, 255), mid=(88, 110, 142))
P1 = tint(Image.open(f"{WORK}/p1.png")); P3 = tint(Image.open(f"{WORK}/p3.png"))

# bone mask: very bright pixels of the calcified fetus on the sagittal CT (Fig. 2a)
pm = Image.new("L", P3.size, 0); ImageDraw.Draw(pm).rectangle([60, 280, 300, 556], fill=255)
g3 = np.array(Image.open(f"{WORK}/p3.png").convert("L"))
plate = (np.array(pm) > 0) & (g3 > 225)
PLATE = Image.fromarray((plate * 255).astype("uint8")).filter(ImageFilter.MaxFilter(3))

# background: dark blue radial + grain
yy, xx = np.mgrid[0:H, 0:W]
rad = np.sqrt(((xx - W / 2) / W) ** 2 + ((yy - H * 0.45) / H) ** 2)
bgv = np.clip(1 - rad * 1.7, 0, 1)
BG = np.stack([bgv * 10, bgv * 22, bgv * 40], -1).astype(np.uint8)
GRAIN = [np.random.normal(0, 7, (H // 2, W // 2)).astype(np.int16) for _ in range(6)]
vig = np.clip(1.15 - rad * 0.9, 0.55, 1.0)[..., None]

BOX_TOP, BOX_H = 560, 860

def place(img, k, z, focus, dx=0, dy=0):
    base = W / img.width; s = base * z
    fx, fy = focus
    cx = img.width / 2 + (fx - img.width / 2) * k; cy = img.height / 2 + (fy - img.height / 2) * k
    sc = img.resize((int(img.width * s), int(img.height * s)), Image.BICUBIC)
    ox = int(W / 2 - cx * s + dx); oy = int(BOX_TOP + BOX_H / 2 - cy * s + dy)
    return sc, (ox, oy), (lambda x, y: (ox + x * s, oy + y * s)), s

def text_center(layer, y, text, f, fill, scale=1.0, alpha=1.0, stroke=6, pill=False):
    if alpha <= 0: return
    d0 = ImageDraw.Draw(Image.new("RGB", (1, 1)))
    bb = d0.textbbox((0, 0), text, font=f, stroke_width=stroke)
    tw, th = bb[2] - bb[0] + 40, bb[3] - bb[1] + 40
    t = Image.new("RGBA", (tw, th), (0, 0, 0, 0)); d = ImageDraw.Draw(t)
    if pill:
        d.rounded_rectangle([0, 6, tw - 1, th - 6], radius=26, fill=(0, 0, 0, 150))
    d.text((20 - bb[0], 20 - bb[1]), text, font=f, fill=fill, stroke_width=stroke, stroke_fill=(0, 0, 0))
    if scale != 1.0:
        t = t.resize((max(1, int(tw * scale)), max(1, int(th * scale))), Image.BICUBIC)
    if alpha < 1:
        a = t.getchannel("A").point(lambda v: int(v * alpha)); t.putalpha(a)
    layer.alpha_composite(t, (int(W / 2 - t.width / 2), int(y - (t.height - th) / 2)))

def chip(layer, cx, y, text, f, bg, fg=(0, 0, 0), scale=1.0, alpha=1.0):
    if alpha <= 0: return
    d0 = ImageDraw.Draw(Image.new("RGB", (1, 1))); bb = d0.textbbox((0, 0), text, font=f)
    tw, th = bb[2] - bb[0] + 48, bb[3] - bb[1] + 34
    t = Image.new("RGBA", (tw, th), (0, 0, 0, 0)); d = ImageDraw.Draw(t)
    d.rounded_rectangle([0, 0, tw - 1, th - 1], radius=th // 2, fill=bg + (int(240 * alpha),))
    d.text((24 - bb[0], 17 - bb[1]), text, font=f, fill=fg + (int(255 * alpha),))
    if scale != 1.0: t = t.resize((max(1, int(tw * scale)), max(1, int(th * scale))), Image.BICUBIC)
    layer.alpha_composite(t, (int(cx - t.width / 2), int(y)))

F_H1, F_H2, F_EN = UR(88), UR(68), EN(42)
F_CHIP, F_CRED, F_BIG = UR(46), ENR(25), EN(150)
particles = [(random.uniform(340, 500), random.uniform(300, 640), random.uniform(0, 1), random.uniform(3, 7)) for _ in range(46)]

ff = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}",
                       "-r", str(FPS), "-i", "-", "-c:v", "libx264", "-preset", "slow", "-crf", "16", "-pix_fmt", "yuv420p", OUT],
                      stdin=subprocess.PIPE)
FOCUS1 = (420, 460)
for i in range(N):
    t = i / FPS
    # camera shake at the break
    dx = dy = 0
    if TBREAK <= t < TBREAK + 0.35:
        a = (1 - (t - TBREAK) / 0.35) * 18
        dx, dy = random.uniform(-a, a), random.uniform(-a, a)
    canvas = Image.fromarray(BG.copy()).convert("RGBA")

    # --- X-ray layer(s)
    def pre_layer():
        k = ease(t / T3)
        z = 1.30 - 0.12 * ease(t / 0.35) + 0.55 * ease((t - 0.35) / (T3 - 0.35))  # punch-in then slow push
        return place(P1, k, z, FOCUS1, dx, dy)
    def post_layer(tt):
        z = 1.05 + 0.12 * ease(tt / (DUR - T3))
        return place(P3, 0.4, z, (190, 420), dx, dy)
    box = Image.new("L", (W, H), 0); ImageDraw.Draw(box).rectangle([0, BOX_TOP, W, BOX_TOP + BOX_H], fill=255)
    WIPE = 0.35
    if t < T3:
        sc, pos, mp, s = pre_layer()
        xl = Image.new("RGBA", (W, H), (0, 0, 0, 0)); xl.paste(sc, pos)
        canvas.paste(xl, (0, 0), ImageChops.multiply(box, xl.getchannel("A")))
    else:
        tt = t - T3
        sc3, pos3, mp3, s3 = post_layer(tt)
        xl3 = Image.new("RGBA", (W, H), (0, 0, 0, 0)); xl3.paste(sc3, pos3)
        if tt < WIPE:  # left-to-right wipe from pre-op to post-op with glowing edge
            sc, pos, mp, s = pre_layer()
            xl1 = Image.new("RGBA", (W, H), (0, 0, 0, 0)); xl1.paste(sc, pos)
            canvas.paste(xl1, (0, 0), ImageChops.multiply(box, xl1.getchannel("A")))
            edge = int(W * ease(tt / WIPE))
            m = Image.new("L", (W, H), 0); ImageDraw.Draw(m).rectangle([0, BOX_TOP, edge, BOX_TOP + BOX_H], fill=255)
            canvas.paste(xl3, (0, 0), ImageChops.multiply(m, xl3.getchannel("A")))
            g = Image.new("RGBA", (W, H), (0, 0, 0, 0)); ImageDraw.Draw(g).rectangle([edge - 6, BOX_TOP, edge + 6, BOX_TOP + BOX_H], fill=CYAN + (255,))
            canvas.alpha_composite(g.filter(ImageFilter.GaussianBlur(10))); canvas.alpha_composite(g)
        else:
            canvas.paste(xl3, (0, 0), ImageChops.multiply(box, xl3.getchannel("A")))
        # plate glow tracing left to right
        if tt > 0.5:
            pr = ease((tt - 0.5) / 0.9)
            pmask = PLATE.resize(sc3.size, Image.BICUBIC)
            cut = Image.new("L", sc3.size, 0); ImageDraw.Draw(cut).rectangle([0, int(sc3.height * (1 - pr)), sc3.width, sc3.height], fill=255)
            pmask = ImageChops.multiply(pmask, cut)
            glow = Image.new("RGBA", (W, H), (0, 0, 0, 0))
            col = Image.new("RGBA", sc3.size, AMBER + (255,)); col.putalpha(pmask)
            glow.paste(col, pos3, col)
            puls = 0.75 + 0.25 * math.sin(tt * 8)
            gb = glow.filter(ImageFilter.GaussianBlur(14))
            inner = ImageChops.invert(glow.getchannel("A").filter(ImageFilter.MaxFilter(3)))
            a = ImageChops.multiply(gb.getchannel("A").point(lambda v: min(255, int(v * 2.4 * puls))), inner); gb.putalpha(a)
            canvas.alpha_composite(gb)
            a2 = glow.getchannel("A").point(lambda v: int(v * 0.10)); glow.putalpha(a2)
            canvas.alpha_composite(glow)

    ov = Image.new("RGBA", (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(ov)
    # scan line on open
    if t < 0.9:
        y = BOX_TOP + BOX_H * ease(t / 0.9)
        sl = Image.new("RGBA", (W, H), (0, 0, 0, 0)); ImageDraw.Draw(sl).rectangle([0, y - 3, W, y + 3], fill=CYAN + (230,))
        canvas.alpha_composite(sl.filter(ImageFilter.GaussianBlur(9))); canvas.alpha_composite(sl)
    # highlight + particles on vanishing bone
    if 0.9 <= t < T3 + 0.1:
        sc, pos, mp, s = pre_layer()
        p = ease((t - 0.9) / 0.35); pulse = 0.7 + 0.3 * math.sin((t - 0.9) * 7)
        x0, y0 = mp(320, 270); x1, y1 = mp(520, 650)
        gl = Image.new("RGBA", (W, H), (0, 0, 0, 0)); gd = ImageDraw.Draw(gl)
        gd.ellipse([x0, y0, x1, y1], outline=PINK + (int(255 * p * pulse),), width=12)
        canvas.alpha_composite(gl.filter(ImageFilter.GaussianBlur(12))); canvas.alpha_composite(gl)
        for (px, py, ph, r) in particles:
            life = ((t - 0.9) * 0.55 + ph) % 1.0
            X, Y = mp(px + 30 * math.sin(ph * 9 + t * 2), py - life * 160)
            al = int(200 * p * (1 - life))
            d.ellipse([X - r, Y - r, X + r, Y + r], fill=PINK + (al,))
        if t >= 1.25:
            q = t - 1.25
            chip(ov, (x0 + x1) / 2, min(y1 + 24, BOX_TOP + BOX_H - 80), "بچے کی ہڈیاں", F_CHIP, PINK, scale=back(q / 0.3), alpha=ease(q / 0.15))
    # break flash + burst
    if TBREAK <= t < TBREAK + 0.5:
        q = (t - TBREAK) / 0.5
        if q < 0.2:
            canvas.alpha_composite(Image.new("RGBA", (W, H), (255, 255, 255, int(150 * (1 - q / 0.2)))))
        sc, pos, mp, s = pre_layer(); cx, cy = mp(420, 460)
        R = 60 + 380 * ease(q)
        bl = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        ImageDraw.Draw(bl).ellipse([cx - R, cy - R, cx + R, cy + R], outline=AMBER + (int(230 * (1 - q)),), width=10)
        canvas.alpha_composite(bl.filter(ImageFilter.GaussianBlur(3)))

    # headlines
    if t < T2:
        text_center(ov, 150, "22 سال تک پیٹ میں مردہ بچہ", F_H1, WHITE, scale=1.0 + 0.12 * (1 - ease(t / 0.3)), alpha=1.0)
        text_center(ov, 320, "A dead baby, inside her for 22 years", F_EN, AMBER, stroke=4, alpha=1.0)
    elif t < T3:
        q = t - T2
        text_center(ov, 130, "55 سال کی خاتون، ایتھوپیا", F_H2, WHITE, scale=back(q / 0.3), alpha=ease(q / 0.15))
        if t >= TBREAK - 0.05:
            q2 = t - TBREAK + 0.05
            text_center(ov, 255, "اور بچہ پتھر بن گیا!", F_H1, PINK, scale=back(q2 / 0.25) * (1 + 0.08 * max(0, 1 - q2 / 0.4)), alpha=ease(q2 / 0.1))
        text_center(ov, 410, "…and the baby turned to stone", F_EN, AMBER, stroke=4, alpha=ease((q - 0.2) / 0.25))
    else:
        q = t - T3
        text_center(ov, 130, "لیتھوپیڈین: پتھر کا بچہ", F_H2, WHITE, scale=back(q / 0.3), alpha=ease(q / 0.15))
        # counter synced to "400"
        c = int(300 * ease((t - T400) / 0.6)) if t >= T400 else 0
        if t >= T400 - 0.05:
            qq = t - T400 + 0.05
            text_center(ov, 245, f"{c} سے کم کیس", F_H1, PINK, scale=back(qq / 0.3), alpha=ease(qq / 0.12))
            text_center(ov, 395, "Fewer than 300 cases reported since 1582", F_EN, AMBER, stroke=4, alpha=ease((qq - 0.25) / 0.25))
        if q >= 0.9:
            chip(ov, W / 2, BOX_TOP + BOX_H - 110, "آپریشن سے نکالا گیا", F_CHIP, AMBER, scale=back((q - 0.9) / 0.3), alpha=ease((q - 0.9) / 0.15))
        if t >= DUR - 1.4:
            qq = t - (DUR - 1.4)
            text_center(ov, 1490, "آپ نے پہلے کبھی سنا تھا؟ کمنٹ کریں 👇".replace(" 👇", ""), UR(54), WHITE, scale=back(qq / 0.3), alpha=ease(qq / 0.15), stroke=4, pill=True)
    text_center(ov, 1760, "Images: Gebresenbet et al., J Med Case Rep 2019 (CC BY 4.0)  •  Education only", F_CRED, GREY, stroke=2)
    # progress bar
    d.rectangle([0, H - 10, int(W * t / DUR), H], fill=PINK + (220,))
    canvas.alpha_composite(ov)

    arr = np.array(canvas.convert("RGB")).astype(np.int16)
    g = GRAIN[i % 6].repeat(2, 0).repeat(2, 1)
    arr = (arr + g[..., None]) * vig
    ff.stdin.write(np.clip(arr, 0, 255).astype(np.uint8).tobytes())
ff.stdin.close(); ff.wait(); print("frames", N)
