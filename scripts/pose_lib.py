"""동작 그림(Everkinetic 선 그림)을 앱의 다크 몸 그림 스타일로 바꾸는 도구.
배경은 투명, 몸 안쪽은 몸 색, 선은 어두운 테두리로 칠해요."""
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage

BODY = (35, 47, 60)
LINE = (9, 13, 18)
SCALE = 2
ARC = 130  # 2배율 픽셀: 이보다 짧은 떠 있는 선만 지워요
SPAN = 80  # 2배율 픽셀: span이 좌우로 찾는 거리
DROP = 50  # 2배율 픽셀
CUT = 120  # 2배율 픽셀: 이보다 좁은 잘린 틈만 닫아요

def bottom_outside(band, lines, border):
    """그림이 아래에서 잘리면 다리 속이 바깥과 이어져 비어 보여요. 맨 아래 띠(선 끝 높이가 조금씩 달라도 되게)를
    왼쪽부터 훑으며 선을 지날 때마다 바깥/안을 번갈아 정해, 바깥 칸만 배경으로 봐요."""
    proj = lines.any(0)
    out, inside, x, w = set(), False, 0, len(proj)
    while x < w:
        e = x
        while e < w and proj[e] == proj[x]:
            e += 1
        if proj[x]:
            inside = not inside
        else:
            labs = set(np.unique(band[:, x:e])) - {0}
            if not inside or labs & border:
                out |= labs
                inside = False
        x = e
    return out

def outside(line, close):
    """선 틈을 close만큼 막았을 때 바깥(배경)과 이어진 곳"""
    # 원본에서 위·왼쪽·오른쪽 끝이 잘린 물건(원판, 벤치 다리)은 잘린 줄을 선으로 이어 닫아요
    closed = line.copy()
    ys, xs = np.where(line)
    for edge in (closed[ys.min()], closed[:, xs.min()], closed[:, xs.max()]):
        on = np.where(edge)[0]
        for a, b in zip(on[:-1], on[1:]):
            if b - a < CUT:
                edge[a:b] = True
    closed = ndimage.binary_dilation(closed, iterations=close)
    free = ~closed
    # 선이 끝나는 맨 아래 줄 밑은 막아두고, 그 줄에서 바깥/안을 따로 정해요
    yb = np.where(line.any(1))[0][-1]
    free[yb + 1:] = False
    lab, n = ndimage.label(free)
    border = set(np.unique(np.concatenate([lab[0], lab[:, 0], lab[:, -1]]))) - {0}
    border |= bottom_outside(lab[yb - DROP:yb + 1], closed[yb - DROP:yb + 1], border)
    bg = np.isin(lab, list(border))
    bg[yb + 1:] = True
    # 막아둔 틈만큼 배경을 다시 넓히되, 선을 넘지는 않게
    for _ in range(close + 1):
        bg = ndimage.binary_dilation(bg) & ~line
    return bg

def masks(path, close=8, erase=()):
    im = Image.open(path).convert('L')
    im = im.resize((im.width * SCALE, im.height * SCALE), Image.LANCZOS)
    a = np.array(im)
    line = a < 160
    for x0, y0, x1, y1 in erase:  # 손질: 빈 주머니를 만드는 움직임 표시 선을 지워요
        line[y0 * SCALE:y1 * SCALE, x0 * SCALE:x1 * SCALE] = False
    bg = outside(line, close)
    # 덤벨·원판 옆 움직임 표시 곡선처럼 바깥에 떠 있는 짧은 선은 빈 주머니를 만들어서 지워요
    lab, n = ndimage.label(line)
    for k, sl in enumerate(ndimage.find_objects(lab), 1):
        h, w = sl[0].stop - sl[0].start, sl[1].stop - sl[1].start
        if max(h, w) > ARC:
            continue
        sl = tuple(slice(max(d.start - 4, 0), d.stop + 4) for d in sl)
        m = lab[sl] == k
        ring = ndimage.binary_dilation(m, iterations=3) & ~m
        if ring.any() and bg[sl][ring].mean() > 0.85:
            line[sl] &= ~m
    bg = outside(line, close)
    return a, line, ~bg & ~line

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

def region(line, x, y, gap=10):
    """1배율 점 (x, y)가 든 빈 곳: 선 틈을 gap(2배율 픽셀)만큼 막고 찾은 뒤 선까지 넓혀요"""
    free = ~ndimage.binary_dilation(line, iterations=gap)
    free[np.where(line.any(1))[0][-1] + 1:] = False
    lab, _ = ndimage.label(free)
    yy, xx = int(y * SCALE), int(x * SCALE)
    win = lab[max(yy - 12, 0):yy + 13, max(xx - 12, 0):xx + 13]  # 점이 선 가까이면 바로 옆 빈 곳을 써요
    k = lab[yy, xx] or np.bincount(win[win > 0]).argmax() if win.any() else 0
    if not k:
        print(f'건너뜀: 점 ({x}, {y}) 근처가 모두 선이에요')
        return np.zeros_like(line)
    m = lab == k
    if m[0].any() or m[:, 0].any() or m[:, -1].any():
        print(f'건너뜀: 점 ({x}, {y})이 바깥과 이어져 있어요 (틈을 더 크게)')
        return np.zeros_like(line)
    for _ in range(gap + 1):
        m = ndimage.binary_dilation(m) & ~line
    # 틈 어귀에 남는 작은 빈틈까지 메워요
    return ndimage.binary_closing(m | line, iterations=gap) & ndimage.binary_dilation(m, iterations=gap) & ~line

def render_spec(path, spec, out=None, body=None, linec=None):
    """spec 손질: 'body' 몸으로 칠할 빈 곳의 점 [x, y(, 틈)], 'bg' 배경으로 둘 곳의 점, 'span' 아래가 열린 곳 [x, 위 y, 아래 y], 'fill' 몸으로 채울 타원, 'erase' 지울 선 상자 [x0, y0, x1, y1] (모두 1배율 좌표)"""
    a, line, interior = masks(path, erase=spec.get('erase', []))
    h, w = a.shape
    for p in spec.get('body', []):
        interior = interior | region(line, *p)
    for p in spec.get('bg', []):
        interior = interior & ~region(line, *p)
    sp = np.zeros_like(line)
    for x, y0, y1 in spec.get('span', []):
        # 아래가 열린 다리: 줄마다 점에서 좌우로 선을 만날 때까지 칠해요 (양쪽 다 선이 있는 줄만)
        x = x * SCALE
        for y in range(y0 * SCALE, min(y1 * SCALE, h)):
            row = line[y]
            l = np.where(row[max(x - SPAN, 0):x])[0]
            r = np.where(row[x:x + SPAN])[0]
            if len(l) and len(r):
                sp[y, max(x - SPAN, 0) + l.max():x + r.min()] = True
    # 다리 속 근육 선 때문에 끊긴 줄은 위아래로 이어 메워요
    interior |= ndimage.binary_closing(sp, np.ones((31, 1), bool)) & ~line
    if spec.get('fill'):
        interior = interior | ((ell_mask(a.shape, spec['fill']) > 0.5) & ~line)
    rgb = np.zeros((h, w, 3), np.float32)
    alpha = np.zeros((h, w), np.float32)
    BODYC, LINEC = body or BODY, linec or LINE
    rgb[interior] = BODYC
    alpha[interior] = 1
    lm = Image.fromarray((line * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.6))
    la = np.array(lm).astype(np.float32) / 255
    for c in range(3):
        rgb[..., c] = rgb[..., c] * (1 - la) + LINEC[c] * la
    alpha = np.maximum(alpha, la)
    out_a = np.dstack([rgb, alpha * 255]).clip(0, 255).astype(np.uint8)
    img = Image.fromarray(out_a, 'RGBA').resize((w // SCALE, h // SCALE), Image.LANCZOS)
    if out:
        # 색이 몇 개뿐이라 64색으로 줄여 저장해도 똑같아 보이고 파일은 1/5로 작아져요
        img.quantize(64, method=Image.Quantize.FASTOCTREE).save(out, optimize=True)
    return img
