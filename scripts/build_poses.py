"""ex/*.png(원본 선 그림) → pose/*.png(다크 스타일 + 자극 부위 빨강).
실행: python3 scripts/build_poses.py  (numpy, scipy, pillow 필요)"""
import json, os, sys
sys.path.insert(0, os.path.dirname(__file__))
from pose_lib import render_spec
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
spec = json.load(open(os.path.join(root, 'scripts', 'pose_spec.json')))
os.makedirs(os.path.join(root, 'pose'), exist_ok=True)
for i, frames in sorted(spec.items()):
    for fr, sp in frames.items():
        render_spec(os.path.join(root, 'ex', f'{i}-{fr}.png'), sp, os.path.join(root, 'pose', f'{i}-{fr}.png'))
print('built', len(spec) * 2, 'images')
