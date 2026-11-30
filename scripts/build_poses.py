"""ex/*.png(원본 선 그림) → pose/*.png(다크 스타일 + 자극 부위 빨강).
실행: python3 scripts/build_poses.py  (numpy, scipy, pillow 필요)"""
import json, os, sys
sys.path.insert(0, os.path.dirname(__file__))
from pose_lib import render_spec
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
spec = json.load(open(os.path.join(root, 'scripts', 'pose_spec.json')))
# 다크 테마용(pose/)과 라이트 테마용(pose-light/) 두 벌을 만들어요
VARIANTS = {'pose': {}, 'pose-light': {'body': (214, 221, 230), 'linec': (58, 68, 82), 'sec': (240, 160, 165)}}
for folder, colors in VARIANTS.items():
    os.makedirs(os.path.join(root, folder), exist_ok=True)
    for i, frames in sorted(spec.items()):
        for fr, sp in frames.items():
            render_spec(os.path.join(root, 'ex', f'{i}-{fr}.png'), sp, os.path.join(root, folder, f'{i}-{fr}.png'), **colors)
print('built', len(spec) * 2 * len(VARIANTS), 'images')
