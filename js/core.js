/* 기본 도구 · 저장 · 상태 */
/* ===== 기본 도구 ===== */
const $=s=>document.querySelector(s);
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pad=n=>String(n).padStart(2,'0');
const dstr=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const today=()=>dstr(new Date());
const pd=s=>new Date(s+'T00:00:00');
const DAYS=['일','월','화','수','목','금','토'];
const dow=s=>DAYS[pd(s).getDay()];
const md=s=>pad(pd(s).getMonth()+1)+'/'+pad(pd(s).getDate())+'('+dow(s)+')';
const num=x=>{const v=parseFloat(x);return isNaN(v)?0:v};
const r2=v=>String(Math.round(v*100)/100);
const ld=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}};
const sv=(k,v)=>{try{if(typeof syncStamp==='function')syncStamp(k,v);localStorage.setItem(k,JSON.stringify(v));if(typeof syncSoon==='function')syncSoon(k);return true}catch(e){toast('저장에 실패했어요. 백업으로 파일을 보관해두세요');return false}};
/* 위험한 버튼은 두 번 눌러야 실행돼요: 처음엔 글자만 바꾸고 false */
const armed=(b,t)=>b.dataset.arm==='1'||(b.dataset.arm='1',b.textContent=t,false);
let tT=0;
function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('show');clearTimeout(tT);tT=setTimeout(()=>t.classList.remove('show'),2000)}
const APP_VERSION='2.22.0';
const K_KEY='gemini-api-key';
const K_THEME='workout-theme';
const ps=p=>document.documentElement.dataset.theme==='light'?p.replace('pose/','pose-light/'):p;
const themeGet=()=>{try{return localStorage.getItem(K_THEME)||'dark'}catch(e){return 'dark'}};
const themeDark=()=>{const t=themeGet();return t==='system'?!matchMedia('(prefers-color-scheme: light)').matches:t==='dark'};
function themeApply(){
  const r=themeDark()?'dark':'light';
  document.documentElement.dataset.theme=r;
  const m=document.querySelector('meta[name=theme-color]');if(m)m.content=r==='light'?'#f3f5f8':'#090d12';
}
try{matchMedia('(prefers-color-scheme: light)').addEventListener('change',()=>{if(themeGet()==='system')themeApply()})}catch(e){}
try{localStorage.removeItem(K_KEY)}catch(e){} // 예전 '개인 API 키' 설정을 지워요 (v2.9.8에서 기능 삭제)
const NATIVE=!!(window.Capacitor&&window.Capacitor.isNativePlatform&&window.Capacitor.isNativePlatform());
const fmtS=s=>pad(Math.floor(s/60))+':'+pad(s%60);
const fmtT=ms=>{const s=Math.max(0,Math.floor(ms/1000)),h=Math.floor(s/3600);return h?h+':'+pad(Math.floor(s%3600/60))+':'+pad(s%60):fmtS(s)};

const K_LOG='workout-log-v1',K_ST='workout-settings-v1',K_RV='workout-reviews-v1',K_SS='workout-session-v1';
const EQ_ALL=['덤벨','바벨','스미스 머신','케이블','벤치','풀업 바','밴드','머신'];
const AL0={plan:true,planTime:'07:00',rest:true,awake:true};
let logs=ld(K_LOG,[]);if(!Array.isArray(logs))logs=[];
try{if(logs.length&&!localStorage.getItem('workout-onboarded'))localStorage.setItem('workout-onboarded','1')}catch(e){}
let ST=Object.assign({name:'인성',height:'',weight:'',goal:'근육 증가',mins:60,perWeek:4,place:'헬스장',equip:EQ_ALL.slice(),todayEquip:null,dislike:'',restSec:90,targets:{},extra:null,age:'',sex:'',exp:'',intensity:'',pain:[],focus:[],prof:0},ld(K_ST,{}));
ST.al=Object.assign({},AL0,ST.al||{});
let RV=ld(K_RV,{});
let SS=ld(K_SS,null);
const saveSS=()=>sv(K_SS,SS);
const saveST=()=>sv(K_ST,ST);
