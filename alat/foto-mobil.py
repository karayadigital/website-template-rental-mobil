"""Foto mobil biasa -> WebP latar transparan dengan pinggiran bergradasi.

python3 alat/foto-mobil.py foto-asli.jpg foto/avanza.webp
Butuh: pip install onnxruntime opencv-python-headless pillow
Model (sekali unduh), taruh di alat/isnet.onnx atau isi MODEL:
https://github.com/danielgatis/rembg/releases/download/v0.0.0/isnet-general-use.onnx
"""
import os, sys
import cv2, numpy as np, onnxruntime as ort
from PIL import Image

MODEL = os.environ.get('MODEL', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'isnet.onnx'))
LEBAR = 1200


def potong(im):
    """Masker otomatis 0..1. Hanya benda terbesar yang diambil."""
    s = ort.InferenceSession(MODEL, providers=['CPUExecutionProvider'])
    h, w = im.shape[:2]
    x = cv2.resize(im, (1024, 1024), interpolation=cv2.INTER_AREA)[:, :, ::-1].astype('f4')
    x = (x / x.max() - .5).transpose(2, 0, 1)[None].astype('f4')
    m = s.run(None, {s.get_inputs()[0].name: x})[0][0, 0]
    m = cv2.resize((m - m.min()) / (m.max() - m.min()), (w, h), interpolation=cv2.INTER_CUBIC).clip(0, 1)
    _, l, st, _ = cv2.connectedComponentsWithStats((m > .3).astype('u1'))
    m = m * cv2.dilate((l == 1 + st[1:, 4].argmax()).astype('u1'), np.ones((5, 5)))
    return ((m - .15) / .7).clip(0, 1)


def gradasi(im, m, lembut=1.0):
    """Pinggiran memudar ke dalam, warnanya diambil dari badan mobil, lalu diberi bayangan di lantai."""
    y, x = np.where(m > .5)
    x0, x1, y0, y1 = x.min(), x.max(), y.min(), y.max()
    u = (x1 - x0) / 1000 * lembut  # semua ukuran mengikuti lebar mobil
    # Buang tonjolan tipis sisa latar dan tutup lubang kecil.
    k = lambda r: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * int(round(r)) + 1,) * 2)
    b = cv2.morphologyEx((m > .5).astype('u1'), cv2.MORPH_CLOSE, k(5 * u))
    b = cv2.morphologyEx(b, cv2.MORPH_OPEN, k(5 * u))
    # Lubang di dalam badan (kaca, lampu) diisi kembali dengan foto aslinya.
    c, _ = cv2.findContours(b, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
    b = cv2.drawContours(np.zeros_like(b), [max(c, key=cv2.contourArea)], -1, 1, -1)
    b = (cv2.GaussianBlur(b.astype('f4'), (0, 0), 2.5 * u) > .5).astype('u1')
    # Jarak ke tepi menentukan tembus pandangnya. Bagian bawah lebih lebar karena menyatu dengan bayangan.
    d = cv2.distanceTransform(b, cv2.DIST_L2, 5)
    bawah = ((np.arange(im.shape[0], dtype='f4') - (y0 + .72 * (y1 - y0))) / (.28 * (y1 - y0))).clip(0, 1)[:, None]
    t = ((d - 1.5 * u) / (u * (5 + 9 * bawah))).clip(0, 1)
    a = t * t * (3 - 2 * t)
    # Ganti warna di jalur tepi dengan warna dari dalam badan mobil supaya sisa latar tidak ikut.
    inti = (d > 7 * u).astype('f4')
    bobot = cv2.GaussianBlur(inti, (0, 0), 4 * u)[..., None]
    dalam = cv2.GaussianBlur(im * inti[..., None], (0, 0), 4 * u) / np.maximum(bobot, 1e-3)
    campur = ((7 * u - d) / (5 * u)).clip(0, 1)[..., None] * (bobot > .02)
    rgb = im * (1 - campur) + dalam * campur
    # Lapisan gelap tipis di jalur tepi.
    rgb = rgb * (1 - .35 * (1 - (d / (16 * u)).clip(0, 1)) ** 1.5)[..., None]
    # Bayangan lantai: bentuk bawah mobil yang diburamkan.
    p = int(60 * u)
    a, b, rgb = [np.pad(v, ((p, p), (p, p)) + ((0, 0),) * (v.ndim - 2)) for v in (a, b, rgb)]
    H = b.shape[0]
    pita = b.astype('f4') * ((np.arange(H) - p) > y0 + .7 * (y1 - y0))[:, None]
    s = cv2.GaussianBlur(np.roll(pita, int(8 * u), 0), (0, 0), 16 * u) * .6
    A = a + s * (1 - a)
    f = (a / np.maximum(A, 1e-4))[..., None]
    out = np.dstack([(rgb * f + np.array([26, 20, 14]) * (1 - f))[..., ::-1], A * 255]).clip(0, 255).astype('u1')
    y, x = np.where(A > .02)
    return Image.fromarray(out[y.min():y.max() + 1, x.min():x.max() + 1])


if __name__ == '__main__':
    asal, tujuan = sys.argv[1:3]
    im = cv2.imread(asal)
    g = gradasi(im, potong(im))
    g.resize((LEBAR, round(LEBAR * g.height / g.width)), Image.LANCZOS).save(tujuan, quality=80, method=6)
