// Firebase 웹 SDK 묶음: PC(웹)의 구글 로그인 + Firestore, 그리고 (웹·안드로이드 공통) 제미나이 질문.
// `npm run build:firebase` 로 vendor/firebase-web.js 를 만들어요. 안드로이드 앱의 로그인·저장은 네이티브 플러그인을 써요.
import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, signInWithPopup, signInWithRedirect, getRedirectResult, signOut, onAuthStateChanged } from 'firebase/auth';
import { getFirestore, doc, getDoc, setDoc, deleteDoc } from 'firebase/firestore/lite';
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
const auth = getAuth(app);
const db = getFirestore(app);
const u = x => (x ? { uid: x.uid, email: x.email || '', displayName: x.displayName || '' } : null);
const ref = path => doc(db, ...path.split('/'));

// 제미나이: Firebase AI Logic(Gemini Developer API)을 통해 불러서 사용자 API 키가 필요 없어요
const ai = getAI(app, { backend: new GoogleAIBackend() });
const MODELS = ['gemini-2.5-flash', 'gemini-flash-latest'];

window.FBWEB = {
  async ask(prompt, onText) {
    let lastErr = null;
    for (const m of MODELS) {
      try {
        const model = getGenerativeModel(ai, { model: m, generationConfig: { maxOutputTokens: 2048, temperature: 0.6 } });
        const res = await model.generateContentStream(prompt);
        let text = '';
        for await (const chunk of res.stream) { const t = chunk.text(); if (t) { text += t; onText(text); } }
        return text;
      } catch (e) {
        lastErr = e;
        if (!/not found|404|is not supported/i.test(String(e && e.message))) throw e; // 모델이 없을 때만 다음 후보로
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
};
window.dispatchEvent(new Event('fbweb-ready'));
