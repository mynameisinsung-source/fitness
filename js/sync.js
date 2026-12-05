/* 구글 로그인 · 기기 간 동기화 · 앱 전용 기능 */
/* ===== 구글 로그인 · 기기 간 동기화 (안드로이드 앱: Firebase) =====
   v2(월별 저장): users/{uid} 문서에는 settings·del(지운 기록)·weights와 months(월별 문서의 저장 시각)만,
   기록·피드백는 users/{uid}/months/{YYYY-MM} 문서에 달마다 나눠 저장해요 (문서 하나 1MB 한도를 피하려고).
   예전 방식(v1, 한 문서에 전부)으로 저장된 기록도 읽어서 합쳐요. 월별 문서를 쓸 수 없으면(보안 규칙 등) 예전 방식으로 저장해요.
   기록마다 u(수정 시각)를 붙여 두고, 합칠 때 더 최근 것을 남겨요. */
const K_DEL='workout-deleted-v1',K_SYNC='workout-sync-v1';
const K_WT='workout-weights-v1';
let WT=ld(K_WT,{}); // { 'YYYY-MM-DD': {kg, u} } — kg가 null이면 지운 기록
let DEL=ld(K_DEL,{});
let SYNC=Object.assign({at:0,email:'',err:''},ld(K_SYNC,{}));
const syncSave=()=>{try{localStorage.setItem(K_SYNC,JSON.stringify(SYNC))}catch(e){}};
const signedOut=()=>{AUTH=null;SYNC={at:0,email:'',err:''};syncSave()};
if(SYNC.email)AUTHSYNC=true; // 로그인한 적 있는 기기: 계정 확인이 끝날 때까지 첫 실행 질문을 미뤄요
let AUTH=null,SYNCING=false,SYNC_AGAIN=false,syncT=0;
/* 로그인·저장소 어댑터: 안드로이드 앱은 네이티브 플러그인, PC(웹)는 vendor/firebase-web.js */
const FB=()=>{
  if(NATIVE){
    const P=window.Capacitor.Plugins;if(!P.FirebaseAuthentication||!P.FirebaseFirestore)return null;
    return{
      signIn:async()=>{const r=await P.FirebaseAuthentication.signInWithGoogle();return r&&r.user},
      current:async()=>{const r=await P.FirebaseAuthentication.getCurrentUser();return r&&r.user},
      signOut:()=>P.FirebaseAuthentication.signOut(),
      get:async ref=>{const g=await P.FirebaseFirestore.getDocument({reference:ref});return g&&g.snapshot&&g.snapshot.data},
      set:(ref,data)=>P.FirebaseFirestore.setDocument({reference:ref,data}),
      del:ref=>P.FirebaseFirestore.deleteDocument({reference:ref}),
      // 계정 삭제: 클라우드 문서를 먼저 지우고 Firebase 계정을 지워요. 로그인한 지 오래돼 거절되면 구글 로그인을 한 번 더 받고 다시 시도해요
      async deleteAccount(uid){
        await P.FirebaseFirestore.deleteDocument({reference:'users/'+uid});
        try{await P.FirebaseAuthentication.deleteUser()}
        catch(e){
          if(!/recent.?(login|auth)/i.test(String(e&&((e.code||'')+' '+(e.message||'')))))throw e;
          const r=await P.FirebaseAuthentication.signInWithGoogle();
          if(!r||!r.user||r.user.uid!==uid)throw new Error('처음 로그인한 계정과 다른 계정을 골랐어요');
          await P.FirebaseAuthentication.deleteUser();
        }
      },
      list:async ref=>{const g=await P.FirebaseFirestore.getCollection({reference:ref});return((g&&g.snapshots)||[]).filter(x=>x&&x.data).map(x=>({id:x.id,data:x.data}))}
    };
  }
  return window.FBWEB||null;
};
/* App Check(Play Integrity): 진짜 앱에서 온 요청인지 Firebase가 확인하게 해요. 앱이 뜨자마자 한 번 켜고,
   첫 Firestore·제미나이 요청 전에 끝나기를 기다려요. 실패해도 앱은 그대로 써요(콘솔에서 적용을 켜기 전까지는 막히지 않아요) */
const APPCHECK=NATIVE&&window.Capacitor.Plugins.FirebaseAppCheck?window.Capacitor.Plugins.FirebaseAppCheck.initialize({isTokenAutoRefreshEnabled:true}).catch(()=>{}):Promise.resolve();
/* 안드로이드 앱에서는 로그인·저장은 네이티브, 제미나이 질문만 웹 SDK를 써요 */
const fbAi=async()=>{await APPCHECK;await loadFbWeb(true);return window.FBWEB&&window.FBWEB.ask?window.FBWEB:null};
let fbWebP=null;
function loadFbWeb(force){
  if((NATIVE&&!force)||window.FBWEB)return Promise.resolve();
  if(!fbWebP)fbWebP=new Promise(res=>{const s=document.createElement('script');s.src='vendor/firebase-web.js';s.onload=()=>res();s.onerror=()=>res();document.head.appendChild(s)});
  return fbWebP;
}
const toAuth=u=>u?{uid:u.uid,email:u.email||'',name:u.displayName||''}:null;
const lj=l=>JSON.stringify([l.date,l.ex,l.sets,l.note||'']);
let SNAP=new Map(logs.map(l=>[l.id,lj(l)]));
let RSNAP=Object.fromEntries(Object.entries(RV).map(([d,r])=>[d,JSON.stringify(Object.assign({},r,{u:0}))]));
function syncStamp(k,v){
  const now=Date.now();
  if(k===K_LOG){
    const seen=new Set();
    v.forEach(l=>{seen.add(l.id);const j=lj(l);if(SNAP.get(l.id)!==j){l.u=now;SNAP.set(l.id,j)}});
    [...SNAP.keys()].forEach(id=>{if(!seen.has(id)){DEL[id]=now;SNAP.delete(id)}});
    localStorage.setItem(K_DEL,JSON.stringify(DEL));
  }else if(k===K_RV){
    Object.entries(v).forEach(([d,r])=>{const j=JSON.stringify(Object.assign({},r,{u:0}));if(RSNAP[d]!==j){r.u=now;RSNAP[d]=j}});
  }else if(k===K_ST){v.u=now}
}
function syncSoon(k){
  if(![K_LOG,K_RV,K_ST,K_WT].includes(k)||!AUTH)return;
  clearTimeout(syncT);syncT=setTimeout(()=>syncNow(),3000);
}
const clean=x=>JSON.parse(JSON.stringify(x==null?null:x));
function mergeData(r){
  r=r||{};
  const del=Object.assign({},r.del||{});Object.entries(DEL).forEach(([id,t])=>{if(!del[id]||del[id]<t)del[id]=t});
  const by=new Map();
  [...(r.logs||[]),...logs].forEach(l=>{if(!l||!l.id||del[l.id])return;const o=by.get(l.id);if(!o||(l.u||0)>=(o.u||0))by.set(l.id,l)});
  const rv=Object.assign({},r.reviews||{});
  Object.entries(RV).forEach(([d,x])=>{if(!rv[d]||(x.u||0)>=(rv[d].u||0))rv[d]=x});
  let st=ST;if(r.settings&&(r.settings.u||0)>(ST.u||0))st=Object.assign({},ST,r.settings);
  const wt=Object.assign({},r.weights||{});Object.entries(WT).forEach(([d,x])=>{if(!wt[d]||(x.u||0)>=(wt[d].u||0))wt[d]=x});
  return{logs:[...by.values()].sort((a,b)=>a.id-b.id),reviews:rv,settings:st,del,weights:wt};
}
function applyLocal(m){
  logs=m.logs;RV=m.reviews;DEL=m.del;WT=m.weights||WT;try{localStorage.setItem(K_WT,JSON.stringify(WT))}catch(e){}
  ST=Object.assign(ST,m.settings);ST.al=Object.assign({},AL0,ST.al||{});
  SNAP=new Map(logs.map(l=>[l.id,lj(l)]));
  RSNAP=Object.fromEntries(Object.entries(RV).map(([d,r])=>[d,JSON.stringify(Object.assign({},r,{u:0}))]));
  try{localStorage.setItem(K_LOG,JSON.stringify(logs));localStorage.setItem(K_RV,JSON.stringify(RV));localStorage.setItem(K_ST,JSON.stringify(ST));localStorage.setItem(K_DEL,JSON.stringify(DEL))}catch(e){}
  migrate();buildCat(); // 다른 기기에서 온 옛 이름 기록도 바꿔요
}
/* 키 순서와 상관없이 같은 내용이면 같은 문자열 → 짧은 해시. 바뀐 달만 다시 저장하려고 써요 */
const stableStr=x=>Array.isArray(x)?'['+x.map(stableStr).join(',')+']':x&&typeof x==='object'?'{'+Object.keys(x).sort().filter(k=>x[k]!==undefined).map(k=>JSON.stringify(k)+':'+stableStr(x[k])).join(',')+'}':JSON.stringify(x===undefined?null:x);
const hashStr=str=>{let h1=0xdeadbeef,h2=0x41c6ce57;for(let i=0;i<str.length;i++){const c=str.charCodeAt(i);h1=Math.imul(h1^c,2654435761);h2=Math.imul(h2^c,1597334677)}h1=Math.imul(h1^(h1>>>16),2246822507)^Math.imul(h2^(h2>>>13),3266489909);h2=Math.imul(h2^(h2>>>16),2246822507)^Math.imul(h1^(h1>>>13),3266489909);return(h2>>>0).toString(36)+(h1>>>0).toString(36)};
const monthHash=c=>hashStr(stableStr({logs:(c.logs||[]).slice().sort((a,b)=>a.id-b.id),reviews:c.reviews||{}}));
const ymOf=d=>/^\d{4}-\d{2}/.test(d||'')?d.slice(0,7):'0000-00';
const isPerm=e=>/PERMISSION_DENIED|permission/i.test(String(e&&(e.code||'')+' '+(e.message||e)));
const DEL_KEEP=400*86400000; // 지운 기록 표시는 400일 지나면 정리해요 (그보다 오래 동기화 안 한 기기는 드물어요)
function splitMonths(m){
  const o={};const g=ym=>o[ym]||(o[ym]={logs:[],reviews:{}});
  m.logs.forEach(l=>g(ymOf(l.date)).logs.push(l));
  Object.entries(m.reviews).forEach(([d,x])=>{g(ymOf(d)).reviews[d]=x});
  return o;
}
/* 클라우드 기록 전부 지우기: 월별 문서를 먼저 지우고 메인 문서를 지워요 (메인 문서만 지우면 아래 문서는 남아요) */
async function wipeCloud(P,uid){
  const ref='users/'+uid;
  if(P.list){let ms=[];try{ms=await P.list(ref+'/months')}catch(e){if(!isPerm(e))throw e}for(const x of ms)await P.del(ref+'/months/'+x.id)}
  await P.del(ref);
}
async function syncNow(manual){
  const P=FB();if(!P||!AUTH)return;
  if(SYNCING){SYNC_AGAIN=true;return}
  SYNCING=true;clearTimeout(syncT);
  try{
    const ref='users/'+AUTH.uid,mref=ref+'/months';
    if(SYNC.uid!==AUTH.uid){SYNC.uid=AUTH.uid;SYNC.mts={};SYNC.mh={}}
    SYNC.mts=SYNC.mts||{};SYNC.mh=SYNC.mh||{};
    const r=await P.get(ref);
    /* 1) 클라우드 기록 모으기: 예전 방식 문서의 logs·reviews + 월별 문서 */
    const rl=[...((r&&Array.isArray(r.logs))?r.logs:[])],rr=Object.assign({},(r&&r.reviews)||{});
    const rts={}; // 클라우드에 있는 월별 문서의 저장 시각
    let canSplit=!!P.list;
    const take=(ym,d)=>{if(!d)return;(d.logs||[]).forEach(l=>rl.push(l));Object.assign(rr,d.reviews||{});rts[ym]=d.ts||1;SYNC.mh[ym]=monthHash(d)};
    if(canSplit){
      if(r&&r.v===2&&r.months){
        // 월별 저장 시각이 마지막으로 본 것과 다른 달만 받아와요. 같은 달은 이 기기 기록이 이미 클라우드와 같아요
        for(const [ym,ts] of Object.entries(r.months)){
          if(SYNC.mts[ym]===ts){rts[ym]=ts;continue}
          take(ym,await P.get(mref+'/'+ym)); // 읽기 실패는 그대로 오류로 넘겨서 아무것도 쓰지 않아요 (문서가 없으면 아래에서 다시 써요)
        }
      }else{
        // 예전 방식이거나 다른 기기의 예전 버전 앱이 덮어쓴 경우: 월별 문서를 전부 받아와요
        try{(await P.list(mref)).forEach(x=>take(x.id,x.data))}
        catch(e){if(!isPerm(e))throw e;canSplit=false} // 보안 규칙이 아직 월별 문서를 막고 있으면 월별 문서도 없어요
      }
    }
    const m=mergeData(r?{logs:rl,reviews:rr,settings:r.settings,del:r.del,weights:r.weights}:null);
    // 예전에 로그인한 적 있는 계정(클라우드에 저장된 기록이 있음)은 첫 실행 질문을 건너뛰어요
    if(r&&(r.settings||rl.length)&&!m.settings.prof)m.settings=Object.assign({},m.settings,{prof:1,u:Date.now()});
    const cut=Date.now()-DEL_KEEP;Object.keys(m.del).forEach(id=>{if(m.del[id]<cut)delete m.del[id]});
    applyLocal(m);
    /* 2) 저장: 바뀐 달 문서를 먼저 다 쓰고, 성공하면 메인 문서를 v2로 바꿔요 */
    let split=canSplit;
    const mo=splitMonths(m),months={};
    if(split){
      try{
        const yms=[...new Set([...Object.keys(mo),...Object.keys(rts)])].sort();
        for(const ym of yms){
          const c=mo[ym]||{logs:[],reviews:{}},h=monthHash(c);
          if(rts[ym]&&SYNC.mh[ym]===h){months[ym]=rts[ym];continue}
          const ts=Date.now();
          await P.set(mref+'/'+ym,clean({logs:c.logs,reviews:c.reviews,ts}));
          months[ym]=ts;SYNC.mh[ym]=h;
        }
      }catch(e){if(!isPerm(e))throw e;split=false}
    }
    if(split){
      await P.set(ref,clean({settings:m.settings,del:m.del,weights:m.weights,months,ts:Date.now(),v:2}));
      SYNC.mts=months;SYNC.mode='split';
    }else{
      // 월별 문서를 쓸 수 없을 때(보안 규칙 업데이트 전 등): 예전처럼 문서 하나에 전부 저장해요
      await P.set(ref,clean({logs:m.logs,reviews:m.reviews,settings:m.settings,del:m.del,weights:m.weights,ts:Date.now(),v:1}));
      SYNC.mts={};SYNC.mode='single';
    }
    SYNC.at=Date.now();SYNC.err='';
    if(manual)toast('동기화했어요');
  }catch(e){
    const msg=String(e&&e.message||e);
    SYNC.err=/PERMISSION_DENIED|permission/i.test(msg)?'권한 오류: Firestore 보안 규칙을 확인해주세요':/NOT_FOUND|does not exist|database/i.test(msg)?'Firestore 데이터베이스가 아직 없어요':/UNAVAILABLE|offline|network/i.test(msg)?'오프라인이라 나중에 다시 시도해요':msg.slice(0,120);
    if(!/UNAVAILABLE|offline|network/i.test(msg))reportErr('sync',e);
    if(manual)toast('동기화하지 못했어요');
  }
  syncSave();
  SYNCING=false;
  if(['my','home','log','rv','prof'].includes(cur().v)&&$('#sheet').hidden&&!document.activeElement.matches('input,textarea,select'))render();
  if(SYNC_AGAIN){SYNC_AGAIN=false;syncNow()}
}
async function signIn(){
  await loadFbWeb();
  if(!NATIVE)try{localStorage.setItem('fb-pending','1')}catch(e){}
  const P=FB();if(!P){toast('로그인 기능을 불러오지 못했어요. 인터넷 연결을 확인해주세요');return}
  try{
    AUTH=toAuth(await P.signIn());
    if(!AUTH)return; // 웹에서 페이지 이동 방식으로 로그인 중이면 돌아온 뒤 이어서 처리해요
    SYNC.email=AUTH.email;setOnboarded();AUTHSYNC=true;if(cur().v==='welcome')stack=[{v:'home',p:{}}];toast('로그인했어요. 기록을 맞추는 중…');render();
    try{await syncNow(true)}finally{AUTHSYNC=false;if(!ST.prof&&$('#sheet').hidden)render()}
  }catch(e){const c=String(e&&e.code||''),m=String(e&&e.message||e);
    if(/cancel|popup-closed/i.test(c+m))return;
    toast(/unauthorized-domain/.test(c)?'이 주소가 Firebase 승인된 도메인에 없어요':'로그인하지 못했어요: '+(c||m).slice(0,60));}
}
async function signOut(){
  const P=FB();if(!P)return;
  try{await syncNow()}catch(e){}
  try{await P.signOut()}catch(e){}
  signedOut();
  render();toast('로그아웃했어요. 이 기기의 기록은 그대로 남아 있어요');
}
async function initAuth(){
  try{await initAuth0()}finally{if(AUTHSYNC&&!AUTH){AUTHSYNC=false;if(!ST.prof&&$('#sheet').hidden)render()}}
}
async function initAuth0(){
  let pend=false;try{pend=localStorage.getItem('fb-pending')==='1';localStorage.removeItem('fb-pending')}catch(e){}
  if(!NATIVE&&!SYNC.email&&!pend)return; // 웹: 로그인한 적이 있을 때만 미리 불러와요
  await APPCHECK;
  await loadFbWeb();
  const P=FB();if(!P)return;
  try{
    let u=null;if(P.redirectResult)u=await P.redirectResult();
    if(!u)u=await P.current();
    if(u){AUTH=toAuth(u);SYNC.email=AUTH.email;setOnboarded();AUTHSYNC=true;if(cur().v==='welcome')stack=[{v:'home',p:{}}];render();syncNow().finally(()=>{AUTHSYNC=false;if(!ST.prof&&$('#sheet').hidden)render()})}
  }catch(e){}
}
const BKROW=`<button class="lrow" data-a="bak"><span class="sp">백업 / 불러오기</span>${ic('chev')}</button>`;
const ago=t=>{if(!t)return '아직 안 함';const m=Math.round((Date.now()-t)/60000);return m<1?'방금 전':m<60?m+'분 전':m<1440?Math.round(m/60)+'시간 전':Math.round(m/1440)+'일 전'};
function syncCard(){
  if(!AUTH)return `<div class="card"><b>구글 계정 동기화</b><div class="mu" style="margin-top:2px">로그인하면 기록·피드백·설정이 구글 계정에 저장돼서, 휴대폰과 PC에서 같은 기록을 보고, 앱을 다시 깔아도 그대로 돌아와요.</div><button class="btn gbtn" data-a="gsignin">${GLOGO}Google로 로그인</button><div style="border-top:1px solid var(--bd)">${BKROW}</div></div>`;
  return `<div class="card"><div class="row"><div class="sp"><b>구글 계정 동기화</b><div class="mu">${esc(AUTH.email)}</div><div class="mu">마지막 동기화: ${ago(SYNC.at)}${SYNCING?' · 동기화 중…':''}</div>${SYNC.err?`<div class="mu" style="color:var(--wn)">${esc(SYNC.err)}</div>`:''}</div>
<button class="ib" data-a="gsync" aria-label="지금 동기화"${SYNCING?' disabled':''}>${ic('sync')}</button></div>
<div style="margin-top:6px;border-top:1px solid var(--bd)">${BKROW}<button class="lrow" data-a="gsignout"><span class="sp">로그아웃</span></button><button class="lrow" data-a="gdelacct"><span class="sp" style="color:var(--wn)">계정 삭제(탈퇴)</span></button></div></div>`;
}

/* ===== 앱 전용: Gemini 질문 · 파일 저장 ===== */
async function askGemini(prompt,onText){
  const F=await fbAi();if(!F){const e=new Error('load');e.code='load';throw e}
  try{return await F.ask(prompt,onText)}
  catch(err){const m=String(err&&err.message||err),e=new Error(m);
    e.code=/quota|429|RESOURCE_EXHAUSTED/i.test(m)?429:/503|\b500\b|overloaded|high demand|UNAVAILABLE|INTERNAL/i.test(m)?503:/api-not-enabled|has not been used|is disabled|AI Logic|firebasevertexai|PERMISSION_DENIED|App Check/i.test(m)?'ai-off':'ai';
    e.detail=m.slice(0,160);throw e}
}
const blobToB64=blob=>new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(String(r.result).split(',')[1]);r.onerror=no;r.readAsDataURL(blob)});
async function saveFile(blob,name){
  if(NATIVE){
    /* 안드로이드 앱: 앱 캐시에 쓰고 공유 시트로 넘겨요 (드라이브·파일·카톡 등에 저장) */
    const P=window.Capacitor.Plugins;
    const w=await P.Filesystem.writeFile({path:name,data:await blobToB64(blob),directory:'CACHE'});
    try{await P.Share.share({title:name,files:[w.uri],dialogTitle:'백업 파일 저장'});return true}
    catch(e){if(/cancel/i.test(String(e&&e.message)))return false;throw e}
  }
  const file=new File([blob],name,{type:blob.type||'application/zip'});
  if(navigator.canShare&&navigator.canShare({files:[file]})&&/Android|iPhone|iPad|iPod/i.test(navigator.userAgent)){
    try{await navigator.share({files:[file],title:name});return true}catch(e){if(e&&e.name==='AbortError')return false}
  }
  const url=URL.createObjectURL(blob),a=document.createElement('a');
  a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),4000);return true;
}
