// 웹 앱 파일을 www/ 로 복사해요 (Capacitor가 APK 안에 넣는 폴더)
import { rmSync, mkdirSync, cpSync } from 'node:fs';
const out = 'www';
rmSync(out, { recursive: true, force: true });
mkdirSync(out);
for (const f of ['index.html', 'manifest.webmanifest', 'sw.js', 'css', 'js', 'vendor', 'icons', 'pose', 'pose-light', 'data']) {
  cpSync(f, `${out}/${f}`, { recursive: true });
}
console.log('web assets copied to www/');
