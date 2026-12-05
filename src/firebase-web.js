// Firebase 웹 SDK 묶음: PC(웹)의 구글 로그인 + Firestore, 그리고 (웹·안드로이드 공통) 제미나이 질문.
// `npm run build:firebase` 로 vendor/firebase-web.js 를 만들어요. 안드로이드 앱의 로그인·저장은 네이티브 플러그인을 써요.
import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, signInWithPopup, signInWithRedirect, getRedirectResult, signOut, onAuthStateChanged, deleteUser, reauthenticateWithPopup } from 'firebase/auth';
import { getFirestore, doc, getDoc, setDoc, deleteDoc, collection, getDocs } from 'firebase/firestore/lite';
import { initializeAppCheck, CustomProvider, ReCaptchaEnterpriseProvider } from 'firebase/app-check';
import { getAI, getGenerativeModel, GoogleAIBackend } from 'firebase/ai';

const firebaseConfig = {
  apiKey: 'AIzaSyDFB7_Kz1AQug1UK0dJQPOd1xkPgBQ4xEU',
  authDomain: 'fitness-app-fa5ec.firebaseapp.com',
  projectId: 'fitness-app-fa5ec',
  storageBucket: 'fitness-app-fa5ec.firebasestorage.app',
  messagingSenderId: '562608813625',
  appId: '1:562608813625:web:9c9026832afeadce273fe8',
};

const app = initializeApp(firebaseConfig);
// App Check: 안드로이드 앱은 네이티브(Play Integrity)가 받은 토큰을 웹 SDK(제미나이 질문)에도 넘겨요.
// PC(웹)는 reCAPTCHA Enterprise 사이트 키를 넣어야 켜져요. 비어 있으면 웹은 App Check 없이 동작해요(적용을 켜면 막혀요)
const RECAPTCHA_SITE_KEY = '';
const NATIVE_AC = window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform() && window.Capacitor.Plugins.FirebaseAppCheck;
if (NATIVE_AC) initializeAppCheck(app, { provider: new CustomProvider({ getToken: () => NATIVE_AC.getToken() }), isTokenAutoRefreshEnabled: true });
else if (RECAPTCHA_SITE_KEY) initializeAppCheck(app, { provider: new ReCaptchaEnterpriseProvider(RECAPTCHA_SITE_KEY), isTokenAutoRefreshEnabled: true });
const auth = getAuth(app);
const db = getFirestore(app);
const u = x => (x ? { uid: x.uid, email: x.email || '', displayName: x.displayName || '' } : null);
const ref = path => doc(db, ...path.split('/'));

// 제미나이: Firebase AI Logic(Gemini Developer API)을 통해 불러서 사용자 API 키가 필요 없어요
const ai = getAI(app, { backend: new GoogleAIBackend() });
// 첫 모델이 혼잡(500/503)하면 다음 모델로 넘어가요. 같은 질문이라도 요청이 한 번 더 쓰여요
// thinkingBudget 0: 답하기 전 '생각' 단계를 꺼서 토큰을 약 6분의 1로 줄여요 (짧은 코칭 답에는 충분해요)
const MODELS = ['gemini-flash-latest', 'gemini-3-flash-preview'];

window.FBWEB = {
  async ask(prompt, onText) {
    let lastErr = null;
    for (const m of MODELS) {
      let text = '';
      try {
        const model = getGenerativeModel(ai, { model: m, generationConfig: { maxOutputTokens: 1024, temperature: 0.6, thinkingConfig: { thinkingBudget: 0 } } });
        const res = await model.generateContentStream(prompt);
        for await (const chunk of res.stream) { const t = chunk.text(); if (t) { text += t; onText(text); } }
        return text;
      } catch (e) {
        lastErr = e;
        if (text) throw e;
        // 모델이 없거나, 서버가 혼잡하거나, 이 모델의 무료 한도(모델마다 따로, 하루 20회 등)를 다 썼을 때만 다음 후보로 (답이 나오기 시작한 뒤의 오류는 그대로 알려요)
        if (!/not found|404|is not supported|high demand|overloaded|UNAVAILABLE|\b50[03]\b|INTERNAL|429|quota|RESOURCE_EXHAUSTED/i.test(String(e && e.message))) throw e;
      }
    }
    throw lastErr;
  },
  // 첫 로그인 상태가 정해질 때까지 기다렸다가 돌려줘요
  current: () => new Promise(res => { const off = onAuthStateChanged(auth, x => { off(); res(u(x)); }); }),
  async signIn() {
    const p = new GoogleAuthProvider();
    p.setCustomParameters({ prompt: 'select_account' });
    try { return u((await signInWithPopup(auth, p)).user); }
    catch (e) {
      // 팝업이 막히면 페이지 이동 방식으로 다시 시도해요
      if (e && /popup-blocked|operation-not-supported/.test(e.code || '')) { await signInWithRedirect(auth, p); return null; }
      throw e;
    }
  },
  redirectResult: async () => { try { const r = await getRedirectResult(auth); return u(r && r.user); } catch (e) { return null; } },
  signOut: () => signOut(auth),
  async get(path) { const s = await getDoc(ref(path)); return s.exists() ? s.data() : null; },
  set: (path, data) => setDoc(ref(path), data),
  del: path => deleteDoc(ref(path)),
  // 계정 삭제: 클라우드 문서(users/{uid})를 지우고 Firebase 계정을 지워요.
  // 로그인한 지 오래돼 거절되면(requires-recent-login) 구글 로그인을 한 번 더 받고 다시 시도해요.
  async deleteAccount(uid) {
    const x = auth.currentUser;
    if (!x || x.uid !== uid) throw new Error('로그인 상태가 아니에요');
    // 월별 기록 문서(users/{uid}/months/*)를 먼저 지워요. 메인 문서만 지우면 아래 문서는 남아요
    let ms = [];
    try { ms = (await getDocs(collection(db, 'users', uid, 'months'))).docs; }
    catch (e) { if (!/permission/i.test(String(e && (e.code || e.message)))) throw e; }
    for (const d of ms) await deleteDoc(d.ref);
    await deleteDoc(ref('users/' + uid));
    try { await deleteUser(x); }
    catch (e) {
      if (!/requires-recent-login/.test((e && e.code) || '')) throw e;
      const p = new GoogleAuthProvider();
      p.setCustomParameters({ prompt: 'select_account' });
      await reauthenticateWithPopup(x, p); // 다른 계정을 고르면 auth/user-mismatch 로 멈춰요
      await deleteUser(x);
    }
  },
  // 하위 컬렉션(월별 기록 문서 등)의 문서를 모두 읽어요
  async list(path) { const q = await getDocs(collection(db, ...path.split('/'))); return q.docs.map(d => ({ id: d.id, data: d.data() })); },
};
window.dispatchEvent(new Event('fbweb-ready'));
