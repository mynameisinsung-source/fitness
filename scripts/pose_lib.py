"""동작 그림(Everkinetic 선 그림)을 앱의 다크 몸 그림 스타일로 바꾸는 도구.
배경은 투명, 몸 안쪽은 몸 색, 선은 어두운 테두리로 칠하고,
선으로 나뉜 칸(근육 모양) 중 지정한 칸을 빨갛게(주/보조) 칠해요."""
import numpy as np
from PIL import Image, ImageFilter, ImageDraw
from scipy import ndimage

BODY = (35, 47, 60)
LINE = (9, 13, 18)
PRI = (255, 90, 95)
SEC = (138, 70, 80)   # 보조 자극: 진한 빨강을 몸 색과 섞은 색
SCALE = 2

def masks(path, close=5):
    im = Image.open(path).convert('L')
    im = im.resize((im.width * SCALE, im.height * SCALE), Image.LANCZOS)
    a = np.array(im)
    line = a < 160
    closed = ndimage.binary_dilation(line, iterations=close)
    free = ~closed
    lab, n = ndimage.label(free)
    border = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    bg = np.isin(lab, list(border))
    # 막아둔 틈만큼 배경을 다시 넓히되, 선을 넘지는 않게
    for _ in range(close + 1):
        bg = ndimage.binary_dilation(bg) & ~line
    interior = ~bg & ~line
    # 칸 나누기: 선을 조금 두껍게 해서 근육 경계를 확실히 끊어요
    cells, nc = ndimage.label(interior & ~ndimage.binary_dilation(line, iterations=1))
    return a, line, bg, interior, cells, nc

def render(path, pri=(), sec=(), out=None):
    a, line, bg, interior, cells, nc = masks(path)
    h, w = a.shape
    rgb = np.zeros((h, w, 4), np.uint8)
    rgb[interior] = BODY + (255,)
    for ids, col in ((sec, SEC), (pri, PRI)):
        if ids:
            m = np.isin(cells, list(ids))
            m = ndimage.binary_dilation(m, iterations=1) & interior
            rgb[m] = col + (255,)
    # 선: 부드러운 가장자리
    lm = Image.fromarray((line * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.6))
    la = np.array(lm).astype(np.float32) / 255
    for c in range(3):
        rgb[..., c] = (rgb[..., c] * (1 - la) + LINE[c] * la).astype(np.uint8)
    rgb[..., 3] = np.maximum(rgb[..., 3], (la * 255).astype(np.uint8))
    img = Image.fromarray(rgb, 'RGBA').resize((w // SCALE, h // SCALE), Image.LANCZOS)
    if out:
        img.save(out, optimize=True)
    return img

def ell_mask(shape, items):
    """1배율 좌표의 타원 목록 → 2배율 마스크 (가장자리 부드럽게)"""
    h, w = shape
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    m = np.zeros(shape, np.float32)
    for it in items or []:
        cx, cy, rx, ry = [v * SCALE for v in it[:4]]
        ang = np.deg2rad(it[4] if len(it) > 4 else 0)
        x, y = xx - cx, yy - cy
        xr, yr = x * np.cos(ang) + y * np.sin(ang), -x * np.sin(ang) + y * np.cos(ang)
        d = (xr / rx) ** 2 + (yr / ry) ** 2
        # 가운데는 진하고 가장자리로 갈수록 부드럽게 옅어져요
        m = np.maximum(m, np.clip(1.15 - d, 0, 1) ** 0.7)
    return m

def poly_mask(shape, polys, blur=2.5):
    """1배율 좌표의 다각형 목록 → 2배율 마스크 (가장자리를 살짝 부드럽게)"""
    h, w = shape
    im = Image.new('L', (w, h), 0)
    d = ImageDraw.Draw(im)
    for pts in polys or []:
        d.polygon([(x * SCALE, y * SCALE) for x, y in pts], fill=255)
    im = im.filter(ImageFilter.GaussianBlur(blur * SCALE / 2))
    return np.array(im).astype(np.float32) / 255

def render_spec(path, spec, out=None, body=None, linec=None, sec=None):
    """spec: {'bg':[칸 번호], 'fill':[타원], 'p':[타원], 's':[타원]}"""
    a, line, bg, interior, cells, nc = masks(path)
    h, w = a.shape
    if spec.get('bg'):
        kill = ndimage.binary_dilation(np.isin(cells, spec['bg']), iterations=2) & ~line
        interior = interior & ~kill
    if spec.get('fill'):
        interior = interior | ((ell_mask(a.shape, spec['fill']) > 0.5) & ~line)
    rgb = np.zeros((h, w, 3), np.float32)
    alpha = np.zeros((h, w), np.float32)
    BODYC, LINEC, SECC = body or BODY, linec or LINE, sec or SEC
    rgb[interior] = BODYC
    alpha[interior] = 1
    for key, col, k in (('s', SECC, 0.75), ('p', PRI, 0.88)):
        m = np.maximum(ell_mask(a.shape, spec.get(key)), poly_mask(a.shape, spec.get(key + 'p'))) * interior * k
        for c in range(3):
            rgb[..., c] = rgb[..., c] * (1 - m) + col[c] * m
    lm = Image.fromarray((line * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.6))
    la = np.array(lm).astype(np.float32) / 255
    for c in range(3):
        rgb[..., c] = rgb[..., c] * (1 - la) + LINEC[c] * la
    alpha = np.maximum(alpha, la)
    out_a = np.dstack([rgb, alpha * 255]).clip(0, 255).astype(np.uint8)
    img = Image.fromarray(out_a, 'RGBA').resize((w // SCALE, h // SCALE), Image.LANCZOS)
    if out:
        img.save(out, optimize=True)
    return img
