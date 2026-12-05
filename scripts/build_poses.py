"""ex/*.png(Everkinetic 원본 선 그림, 긴 변 420px) → pose/·pose-light/*.png(앱 몸 그림 스타일).
pose_spec.json에는 그림별 손질(몸이 아닌 칸 지우기 'bg', 비어 보이는 곳 채우기 'fill')만 있어요.
실행: python3 scripts/build_poses.py  (numpy, scipy, pillow 필요)"""
import json, os, sys
sys.path.insert(0, os.path.dirname(__file__))
from pose_lib import render_spec
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
spec = json.load(open(os.path.join(root, 'scripts', 'pose_spec.json')))
# 다크 테마용(pose/)과 라이트 테마용(pose-light/) 두 벌을 만들어요
VARIANTS = {'pose': {}, 'pose-light': {'body': (214, 221, 230), 'linec': (58, 68, 82)}}
files = sorted(f for f in os.listdir(os.path.join(root, 'ex')) if f.endswith('.png'))
for folder, colors in VARIANTS.items():
    os.makedirs(os.path.join(root, folder), exist_ok=True)
    for f in files:
        i, fr = f[:-4].split('-')
        render_spec(os.path.join(root, 'ex', f), spec.get(i, {}).get(fr, {}), os.path.join(root, folder, f), **colors)
print('built', len(files) * len(VARIANTS), 'images')
