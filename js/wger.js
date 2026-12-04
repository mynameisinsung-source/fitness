/* wger 운동 DB (AI 참고 자료) */
/* ===== wger 운동 DB: AI 코치·AI로 채우기의 참고 자료 (CC BY-SA, data/WGER-CREDITS.md) =====
   앱에 내장된 파일만 읽어요. AI 호출 횟수는 늘지 않아요. */
let WG=null;
async function wgLoad(){
  if(WG)return WG;
  try{const r=await fetch('data/wger-exercises.json');if(!r.ok)throw 0;WG=await r.json();WG.ex.forEach(x=>{x.t=wgTok([x.n].concat(x.a||[]).join(' | '))})}
  catch(e){WG={ex:[],muscles:{},equipment:{}}}
  return WG;
}
/* 한국어 운동 이름 → 영어 단어 (긴 것부터 바꿔요) */
const WG_KO=[['랫풀다운','lat pulldown'],['랫 풀다운','lat pulldown'],['벤치프레스','bench press'],['숄더프레스','shoulder press'],['레그프레스','leg press'],['레그 프레스','leg press'],['레그컬','leg curl'],['레그 컬','leg curl'],
['레그 익스텐션','leg extension'],['레그 레이즈','leg raise'],['리어델트','rear delt'],['리어 델트','rear delt'],['페이스 풀','facepull'],['페이스풀','facepull'],['풀어파트','pullapart'],['풀 어파트','pullapart'],
['풀업','pullup'],['친업','chinup'],['풀다운','pulldown'],['푸시다운','pushdown'],['푸쉬다운','pushdown'],['풀오버','pullover'],['푸시업','pushup'],['푸쉬업','pushup'],['팔굽혀펴기','pushup'],['턱걸이','pullup'],
['데드리프트','deadlift'],['루마니안','romanian'],['스쿼트','squat'],['런지','lunge'],['불가리안','bulgarian split'],['스플릿','split'],['힙 쓰러스트','hip thrust'],['힙쓰러스트','hip thrust'],['힙 스러스트','hip thrust'],
['글루트 브릿지','glute bridge'],['브릿지','bridge'],['카프 레이즈','calf raise'],['카프','calf'],['레터럴','lateral'],['래터럴','lateral'],['레이즈','raise'],['플라이','fly'],['컬','curl'],['해머','hammer'],['로우','row'],
['익스텐션','extension'],['프레스','press'],['스미스머신','smith machine'],['스미스','smith'],['덤벨','dumbbell'],['바벨','barbell'],['케이블','cable'],['케틀벨','kettlebell'],['밴드','band'],['머신','machine'],['벤치','bench'],
['인클라인','incline'],['디클라인','decline'],['시티드','seated'],['앉아서','seated'],['스탠딩','standing'],['라잉','lying'],['누워서','lying'],['오버헤드','overhead'],['체스트','chest'],['서포티드','supported'],['숄더','shoulder'],
['원암','one arm'],['싱글','single'],['클로즈그립','close grip'],['클로즈 그립','close grip'],['와이드','wide'],['리버스','reverse'],['프론트','front'],['사이드','side'],['업라이트','upright'],['슈러그','shrug'],['킥백','kickback'],
['프리처','preacher'],['컨센트레이션','concentration'],['스컬크러셔','skullcrusher'],['스컬 크러셔','skullcrusher'],['행잉','hanging'],['니 레이즈','knee raise'],['크런치','crunch'],['플랭크','plank'],['딥스','dip'],['아놀드','arnold'],
['밀리터리','military'],['펙덱','pec deck'],['티바','t bar'],['핵','hack'],['굿모닝','good morning'],['스텝업','step up'],['어덕션','adduction'],['애브덕션','abduction'],['트위스트','twist'],['러시안','russian'],['스윙','swing'],
['삼두','triceps'],['이두','biceps'],['트라이셉스','triceps'],['바이셉스','biceps'],['가슴','chest'],['어깨','shoulder'],['백','back'],['힙','hip'],['레그','leg'],['넥','neck'],['동키','donkey'],['덩키','donkey'],['jm','jm']].sort((a,b)=>b[0].length-a[0].length);
const WG_STOP=new Set(['the','with','on','and','or','of','to','a','in','at','for','exercise']);
function wgTok(s){
  s=' '+String(s).toLowerCase().replace(/[^a-z0-9가-힣]+/g,' ')+' ';
  [['pull up','pullup'],['pull down','pulldown'],['push down','pushdown'],['pull over','pullover'],['face pull','facepull'],['push up','pushup'],['chin up','chinup'],['pull apart','pullapart'],['skull crusher','skullcrusher'],['flye','fly'],['flies','fly'],['dumbell','dumbbell'],['db ','dumbbell '],['bb ','barbell '],['delts','delt'],['deltoid','delt'],['tricep ','triceps '],['bicep ','biceps ']]
    .forEach(([a,b])=>{s=s.split(' '+a).join(' '+b)});
  return new Set(s.trim().split(' ').filter(w=>w&&!WG_STOP.has(w)).map(w=>w.length>3&&/[^s]s$/.test(w)&&!/(biceps|triceps|press)$/.test(w)?w.slice(0,-1):w));
}
function wgQuery(n){
  let s=' '+String(n).toLowerCase()+' ';
  WG_KO.forEach(([k,e])=>{s=s.split(k).join(' '+e+' ')});
  let ko=0;const t=wgTok(s.replace(/[가-힣]+/g,()=>' ko'+(ko++)+' '));return t; // 못 바꾼 한국어 단어는 맞지 않는 단어로 남겨 점수를 낮춰요
}
/* 기본 운동은 직접 고른 wger 항목을 써요 (id) */
const WG_FIX={'인클라인 덤벨 레터럴 레이즈':[348],'인클라인 스미스 머신 벤치프레스':[1508,925],'스미스 머신 숄더프레스':[916],'덤벨 리어델트 플라이':[829,1709],
'리어델트 플라이':[829,1709,822],'라잉 레그 레이즈':[1313,377],'풀업':[475],'랫풀다운':[1806],'스미스머신 바벨로우':[1698],'케이블 풀오버':[1137,1488],
'인클라인 덤벨컬':[204],'해머컬':[272],'벤치프레스(스미스)':[73],'인클라인 덤벨 프레스':[1277],'덤벨 플라이 또는 케이블 플라이':[238,924],'JM 프레스':[1302],
'오버헤드 케이블 삼두 익스텐션':[1513],'시티드 덤벨 또는 스미스 숄더프레스':[567,916],'덤벨 레터럴 레이즈':[348],'바벨 로우':[1698],
'체스트 서포티드 덤벨 로우':[1283],'케이블 로우':[1117,921],'리어델트 플라이 또는 페이스 풀':[829,222],'페이스 풀':[222],
'JM 프레스 또는 케이블 푸시다운':[1302,805],'밴드 풀어파트':[1380],'케이블 푸시다운':[805]};
/* 기구·자세처럼 동작 이름이 아닌 단어 */
const WG_MOD=new Set(['dumbbell','barbell','cable','kettlebell','band','machine','smith','bench','incline','decline','seated','standing','lying','overhead','one','arm','single','close','grip','wide','reverse','front','side','supported','chest','shoulder','triceps','biceps','alternating','narrow']);
/* 이름으로 비슷한 wger 운동 찾기 (점수 높은 순). sc>=1 이면 이름의 단어가 모두 맞은 것 */
function wgFind(n,k=3){
  if(!WG||!WG.ex.length)return [];
  const fix=WG_FIX[String(n).trim()];
  if(fix){const m=fix.map(i=>WG.ex.find(x=>x.id===i)).filter(Boolean).map(x=>({x,sc:2}));if(m.length)return m.slice(0,k)}
  const whole=String(n),parts=whole.split(/\s*(?:또는|\/|,)\s*/).filter(Boolean),res=[];
  (parts.length>1?parts.concat([whole]):parts).forEach(p=>{
    const q=wgQuery(p);if(!q.size)return;
    WG.ex.forEach(x=>{
      let hit=0,core=0;q.forEach(w=>{if(x.t.has(w)){hit++;if(!WG_MOD.has(w))core++}});
      if(!core||hit/q.size<0.5)return;
      const extra=[...wgTok(x.n)].filter(w=>!q.has(w)).length;
      res.push({x,sc:hit/q.size-0.08*extra+(x.p.length?0.06:0)+(x.d.length>40?0.03:0)});
    });
  });
  res.sort((a,b)=>b.sc-a.sc);
  const out=[],ids=new Set();
  for(const r of res){if(ids.has(r.x.id))continue;ids.add(r.x.id);out.push(r);if(out.length>=k)break}
  return out;
}
/* wger 근육 → 앱의 근육 키 */
const WG_MUS={1:'biceps',2:'front-deltoids',4:'chest',5:'triceps',6:'abs',7:'calves',8:'glutes',9:'trapezius',10:'quads',11:'hamstrings',12:'upper-back',13:'biceps',14:'obliques',15:'calves',16:'lower-back'};
const wgKeys=ids=>[...new Set(ids.map(i=>WG_MUS[i]).filter(Boolean))];
const wgMus=ids=>ids.map(i=>WG.muscles[i]).filter(Boolean).join(', ')||'-';
const wgEq=ids=>ids.map(i=>WG.equipment[i]).filter(Boolean).join(', ')||'-';
/* 프롬프트에 붙일 참고 자료 글. keys=true면 앱 근육 키도 같이 적어요 (AI로 채우기용) */
function wgRef(n,k=3,keys=false){
  const m=wgFind(n,k);if(!m.length)return '';
  return '\n\n[참고 자료: 오픈 운동 DB(wger)에서 찾은 비슷한 운동. 같은 동작일 때만 근거로 쓰고, 다른 동작이면 무시해. 공개 DB라 가끔 틀린 항목이 있으니 널리 알려진 운동 지식과 크게 다르면 지식을 따라. 모르는 내용은 지어내지 마.]\n'+
    m.map(({x},i)=>`${i+1}. ${x.n} — 부위: ${x.c||'-'} / 주동근: ${wgMus(x.p)} / 보조근: ${wgMus(x.s)} / 기구: ${wgEq(x.e)}`+
      (keys?` / 앱 근육 키: 주 ${wgKeys(x.p).join(',')||'-'}, 보조 ${wgKeys(x.s).join(',')||'-'}`:'')+(x.d?` / 동작: ${x.d}`:'')).join('\n');
}
/* AI로 운동 채우기 + 관리자에게 추가 요청 메일 (Formspree) */
const REQUEST_FORM_ID='xbgonjlk'; // Formspree 폼 ID. 비우면 메일을 보내지 않아요.
async function ceAi(){
  const n=CE.n.trim();if(!n){toast('운동 이름을 먼저 입력해주세요');return}
  if(!aiConsent()){openSheet(consentHtml(()=>'ceaigo'));return}
  if(!aiLeft()){toast(aiOut());return}
  const b=$('#ceaib');if(b){b.disabled=true;b.textContent='AI가 채우는 중…'}
  await wgLoad();
  const prompt=`너는 웨이트 트레이닝 전문가야. 아래 운동의 정보를 JSON 하나로만 답해. 설명이나 코드블록 없이 JSON만.
운동 이름: ${n}
설명: ${CE.x||'(없음)'}
형식: {"g":"가슴|등|어깨|팔|복근|하체|기타 중 하나","primary":[주 자극 근육 키],"secondary":[보조 근육 키],"eq":[기구],"sets":숫자,"kg":숫자 또는 null,"desc":"추천 세트 한 줄 (예: 3세트 × 10~12회 · RIR 2)"}
근육 키는 다음 중에서만: ${MUSL.map(m=>m[0]+'('+m[1]+')').join(', ')}
기구는 다음 중에서만(맨몸이면 빈 배열): ${EQ_PICK.join(', ')}${wgRef(n,3,true)}`;
  try{
    const txt=await askGemini(prompt,()=>{});
    if(txt)aiSpend();
    const j=JSON.parse(txt.slice(txt.indexOf('{'),txt.lastIndexOf('}')+1));
    const okM=m=>MUSL.some(x=>x[0]===m);
    if(['가슴','등','어깨','팔','복근','하체','기타'].includes(j.g))CE.g=j.g;
    CE.mus=[(j.primary||[]).filter(okM),(j.secondary||[]).filter(okM).filter(m=>!(j.primary||[]).includes(m))];
    CE.eq=(j.eq||[]).filter(e=>EQ_PICK.includes(e)).join('+');
    if(j.sets)CE.sets=Math.max(1,Math.min(10,Math.round(j.sets)));
    CE.kg=j.kg==null||!(j.kg>0)?'':j.kg;
    if(j.desc)CE.desc=String(j.desc).slice(0,80);
    openSheet(ceHtml());toast('AI가 채웠어요. 확인하고 저장하세요');
    sendExerciseRequest(n,CE.x||'',j);
  }catch(e){
    if(b){b.disabled=false;b.textContent='✨ AI로 채우기'}
    toast(e&&e.code==='ai-off'?'AI 코치 기능이 아직 준비되지 않았어요':'AI가 채우지 못했어요. 직접 입력해주세요');
  }
}
function sendExerciseRequest(name,desc,ai){
  if(!REQUEST_FORM_ID||!navigator.onLine)return;
  fetch('https://formspree.io/f/'+REQUEST_FORM_ID,{method:'POST',headers:{'content-type':'application/json',accept:'application/json'},
    body:JSON.stringify({_subject:'[운동 기록] 새 운동 추가 요청: '+name,운동:name,설명:desc||'(없음)',AI제안:JSON.stringify(ai),앱버전:APP_VERSION,환경:NATIVE?'안드로이드':'웹'})}).catch(()=>{});
}
