# 💪 운동 기록 앱

Claude 아티팩트로 쓰던 운동 기록을 웹 앱(PWA)과 안드로이드 앱(APK)으로 옮긴 버전입니다.

- 홈·운동·기록·피드백·MY 5개 탭, 요일별 루틴과 근육 부위 그림, 동작 그림
- 세트 진행(중량·횟수·RIR, 휴식 타이머), 대체 운동, 운동 후 피드백와 규칙 기반 분석
- 주간·월간 통계, 개인 기록(예상 1RM, 새 기록 알림), 부위별 세트 수, 운동 달력·연속 기록, 직접 기록 추가
- 운동 중 화면 켜두기
- 설치 후 **오프라인에서도 동작** (기록은 기기 안에 저장)
- 백업/불러오기: 아티팩트에서 만든 백업 파일(.zip/.json) 그대로 불러올 수 있음
- AI 코치: 운동 중·피드백에서 질문 (Gemini, Firebase AI Logic · 키 필요 없음)
- 구글 로그인 시 기기 간 동기화 (Cloud Firestore, 기록은 달마다 나눠 저장)
- 안드로이드 앱의 오류는 Firebase Crashlytics로 모아요

## 배포 (GitHub Pages)

1. 이 저장소의 **Settings → Pages**로 이동
2. Source: **Deploy from a branch**, 브랜치를 선택하고 폴더는 `/ (root)` → Save
3. 1~2분 뒤 표시되는 주소(`https://<아이디>.github.io/<저장소>/`)로 접속

> 무료 플랜에서는 저장소가 공개(public)여야 GitHub Pages를 쓸 수 있어요.

## 휴대폰에 설치

- **iPhone (Safari)**: 공유 버튼 → **홈 화면에 추가**
- **Android (Chrome)**: 메뉴(⋮) → **앱 설치** 또는 **홈 화면에 추가**

## 아티팩트의 기록 옮기기

1. 기존 아티팩트에서 **백업** → 압축 파일 저장
2. 설치한 앱에서 **설정 → 불러오기** → 저장한 파일 선택

## 업데이트할 때

1. `CHANGELOG.md` 맨 위에 `## v2.3.2 (날짜)` 칸을 만들고 바뀐 점을 적어요. 이 내용이 릴리스 설명에 들어가요.
2. `js/core.js`의 `APP_VERSION`(예: `2.3.2`)과 `sw.js`의 `VERSION`(예: `v2.3.2`)을 올려요.
3. 푸시하면 GitHub Actions가 APK를 만들어 **"운동 기록 v2.3.2"** 릴리스로 올려요. 릴리스 설명에는 PC 웹 주소도 같이 들어가요.
4. 버전을 안 올리고 다시 푸시하면 같은 버전 릴리스의 APK만 새로 바뀌어요.

## 파일 구성

| 파일 | 역할 |
|---|---|
| `index.html` | 화면 뼈대. 아래 파일들을 순서대로 불러와요 |
| `css/app.css` | 스타일 |
| `data/exercises.js` | **운동 사전**(EXD)·동작 그림 연결(EXMAP·EXIMG)·옛 이름 별칭(EX_ALIAS). 운동을 고칠 때는 이 파일만 바꾸면 돼요 |
| `data/body.js` | 근육 그림 좌표 |
| `js/core.js` | 기본 도구·저장·앱 버전(`APP_VERSION`) |
| `js/catalog.js` | 운동 카탈로그·기본 루틴·처방 규칙·기록 계산·리뷰 규칙 |
| `js/figures.js` | 아이콘·근육 그림 |
| `js/views-main.js` | 홈·루틴·운동·운동 진행·AI 코치·리뷰·기록 화면 |
| `js/views-my.js` | MY·몸무게·약관·시트·운동 직접 추가 화면 |
| `js/wger.js` | wger 운동 DB (AI 참고 자료) |
| `js/notify.js` | 휴식 알림·오류 보고 |
| `js/sync.js` | 구글 로그인·기기 간 동기화 |
| `js/actions.js` | 렌더·버튼 동작·시작 |
| `manifest.webmanifest` | 앱 이름·아이콘·전체화면 설정 |
| `sw.js` | 오프라인 캐시 |
| `vendor/jszip.min.js` | 백업 압축 (JSZip 3.10.1, MIT) |
| `icons/` | 앱 아이콘 |
| `ex/` | 운동 동작 그림 원본 (선 그림) |
| `pose/` | 앱에서 쓰는 동작 그림 — `python3 scripts/build_poses.py`로 `ex/`(Everkinetic 원본, 두 장을 같은 배율로 맞춤)와 `scripts/pose_spec.json`(몸 색 손질)에서 만들어요 |
| `data/wger-exercises.json` | AI 코치가 참고하는 운동 정보 — `python3 scripts/build_wger.py <wger fixtures 폴더>`로 만들어요 |
| `src/firebase-web.js` | PC(웹) 로그인·Firestore와 제미나이 질문 — `npm run build:firebase`로 `vendor/firebase-web.js`를 만들어요 |
| `firestore.rules` | Firestore 보안 규칙 (Firebase 콘솔 → Firestore → 규칙에 붙여 넣어 게시) |
| `android/` | 안드로이드(Capacitor) 프로젝트 — GitHub Actions가 APK를 만들어 Releases에 올려요 |

## 이용약관·개인정보 처리방침

[PRIVACY.md](PRIVACY.md) (앱 MY 화면에도 같은 내용이 있어요)

## 출처

- 동작 그림: [Everkinetic](https://github.com/everkinetic/data) (CC BY-SA 4.0) — 색을 바꾼 `pose/` 그림도 같은 라이선스(CC BY-SA 4.0)를 따라요
- 근육 그림: react-body-highlighter (MIT)
- 운동 정보(AI 참고 자료): [wger](https://wger.de) 운동 데이터베이스 (CC BY-SA, `data/WGER-CREDITS.md`) — 줄여 만든 `data/wger-exercises.json`도 CC BY-SA 4.0을 따라요
