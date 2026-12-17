/* 렌더 · 버튼 동작 · 시작 */
migrate();buildCat(); // 옛 이름 기록 정리 (모든 파일을 불러온 뒤라 동기화 표시도 같이 돼요)
/* ===== 렌더 ===== */
const V={rted:vRted,prof:vProf,welcome:vWelcome,weight:vWeight,terms:vTerms,home:vHome,ex:vRted,exl:vEx,log:vLog,rv:vRv,my:vMy,detail:vDetail,sess:vSess,sub:vSub,review:vReview,env:vEnv,alarm:vAlarm,rir:vRir};
$('#tb nav').innerHTML=[['home','홈'],['ex','루틴'],['log','기록'],['rv','피드백'],['my','MY']].map(t=>`<button data-a="tab" data-p="${t[0]}">${ic(t[0])}${t[1]}</button>`).join('');
function render(){
  if(!onboarded()&&!AUTH&&cur().v!=='terms'&&cur().v!=='welcome')stack=[{v:'welcome',p:{}}];
  else if(!ST.prof&&!AUTHSYNC&&!(SS&&!SS.fin)&&!['terms','welcome','prof'].includes(cur().v))stack=[{v:'prof',p:{}}];
  else if(cur().v==='prof'&&ST.prof&&!cur().p.re)stack=[{v:'home',p:{}}];
  const cv=cur().v;
  if((cv==='sess'||cv==='sub')&&(!SS||SS.fin))stack=[{v:SS&&SS.fin?'review':'home',p:{}}];
  else if(cv==='review'&&(!SS||!SS.fin))stack=[{v:'home',p:{}}];
  const c=cur(),isTab=TABS.includes(c.v);
  $('#app').className=isTab?'':'nb';
  $('#app').innerHTML=V[c.v](c.p||{});
  $('#tb').hidden=!isTab;
  document.querySelectorAll('#tb button').forEach(b=>b.classList.toggle('on',b.dataset.p===c.v));
  wakeSync();
}

/* ===== 동작 ===== */
const ACT={
tab:p=>tab(p),go:p=>{if(p==='alarm'||p==='rir'||p==='sub')go(p);else go(p)},back:()=>back(),
vday:p=>{VD=+p;render()},
rted:p=>go('rted',{g:+p}),
rtg:p=>{RTG=+p;render()},
rtmv:p=>{const [i,dl]=p.split('|').map(Number);rtMut(d=>{const j=i+dl;if(j<0||j>=d.i.length)return;const t=d.i[i];d.i[i]=d.i[j];d.i[j]=t})},
rtdel:p=>{const n=rtDay(RTG).i[+p];rtMut(d=>{d.i.splice(+p,1)});toast(n+' 뺐어요')},
rtrest:(p,b)=>{if(!armed(b,'한 번 더 누르면 쉬는 날로'))return;rtMut(d=>{d.i=[];d.f=''});toast(DAYS[RTG]+'요일을 쉬는 날로 바꿨어요')},
rtadd:()=>{RTQ='';openSheet(rtAddHtml())},
rtgr:p=>{RTGR=p;RTS='';openSheet(rtAddHtml())},
rts:p=>{RTS=p==='전체'?'':p;openSheet(rtAddHtml())},
rtpick:p=>{rtMut(d=>{if(!d.i.includes(p))d.i.push(p);if(!d.f)d.f=DAYS[RTG]+'요일 운동'});openSheet(rtAddHtml());toast(p+' 넣었어요')},
rtauto:(p,b)=>{if(!armed(b,'한 번 더 누르면 바꿔요'))return;
  if(logsLegacy())rtSave(rtTemplate());else{ST.rt=null;saveST();buildCat();planNotifSync()}
  render();toast('내 정보에 맞는 기본 루틴으로 바꿨어요')},
rtold:(p,b)=>{if(!armed(b,'한 번 더 누르면 되돌려요'))return;rtSave(rtOld());render();toast('예전 루틴으로 되돌렸어요')},
start:p=>startSession(+p),
resume:()=>{if(SS&&SS.fin)go('review');else go('sess')},
exg:p=>{EXG=p;EXS='';render()},
exs:p=>{EXS=p==='전체'?'':p;render()},
detail:p=>go('detail',{n:p}),
addplan:p=>{
  if(SS&&!SS.fin){if(!SS.ex.some(x=>x.n===p))SS.ex.push(mkEx(p,SS.date));saveSS()}
  else{if(!(ST.extra&&ST.extra.date===today()))ST.extra={date:today(),list:[]};if(!ST.extra.list.includes(p))ST.extra.list.push(p);saveST()}
  toast('오늘 운동에 추가했어요');render();
},
wst:p=>wstep(+p),rst:p=>rstep(+p),
rir:p=>{const cu=curOf(SS.ex[SS.idx]);cu.rir=cu.rir===p?'':p;saveSS();render()},
done:()=>{
  const e=SS.ex[SS.idx],cu=curOf(e);
  if(!num(cu.r)){toast('횟수를 입력해주세요');return}
  const ns={w:String(num(cu.w)),r:String(num(cu.r)),rir:cu.rir,t:Date.now()},pr=prCheck(e.n,SS.date,ns,e.sets);
  e.sets.push(ns);
  e.cur={w:r2(num(cu.w)),r:String(num(cu.r)),rir:''};
  saveEx(SS.idx);startRest();saveSS();render();
  if(pr){toast('새 기록 · '+pr.t);try{navigator.vibrate&&navigator.vibrate(80)}catch(_){}}
},
undo:()=>{const e=SS.ex[SS.idx];if(!e.sets.length)return;e.sets.pop();saveEx(SS.idx);saveSS();render()},
rest:()=>{
  if(SS.rest.run){SS.rest={run:false,left:restLeft(),endAt:0}}
  else{const l=SS.rest.left>0?SS.rest.left:curRest();SS.rest={run:true,left:l,endAt:Date.now()+l*1000};restNotifPrep()}
  saveSS();render();
},
next:()=>{
  saveEx(SS.idx);
  if(SS.idx<SS.ex.length-1){SS.idx++;SS.rest={run:false,left:curRest(),endAt:0};saveSS();render();toTop()}
  else finish();
},
prev:()=>{saveEx(SS.idx);if(SS.idx>0){SS.idx--;saveSS();render();toTop()}},
end:()=>{
  if(!ENDARM){ENDARM=true;render();setTimeout(()=>{if(ENDARM){ENDARM=false;if(cur().v==='sess')render()}},3000);return}
  ENDARM=false;finish();
},
subsel:p=>{SUBSEL=+p;render()},
subok:()=>{
  const n=subCands()[SUBSEL];if(!n)return;
  saveEx(SS.idx);SS.ex[SS.idx]=mkEx(n.n,SS.date);SS.rest={run:false,left:curRest(),endAt:0};saveSS();SUBSEL=0;
  stack.pop();render();toTop();toast(n.n+'(으)로 변경했어요');
},
toenv:()=>{ENV={place:ST.place,list:eqNow().slice(),today:false};go('env')},
eplace:p=>{ENV.place=p;render()},
eqt:p=>{const i=ENV.list.indexOf(p);if(i<0)ENV.list.push(p);else ENV.list.splice(i,1);render()},
etoday:()=>{ENV.today=!ENV.today;render()},
envsave:()=>{
  ST.place=ENV.place;
  if(ENV.today)ST.todayEquip={date:today(),list:ENV.list.slice()};
  else{ST.equip=ENV.list.slice();ST.todayEquip=null}
  saveST();ENV=null;toast('운동 환경을 저장했어요');back();
},
exactgo:async()=>{const P=LN();if(!P||!P.changeExactNotificationSetting)return;try{const r=await P.changeExactNotificationSetting();EXACT=r&&r.exact_alarm==='granted'}catch(e){}if(cur().v==='alarm')render()},
alt:p=>{ST.al[p]=!ST.al[p];saveST();render();if(p==='plan')planNotifSync();if(p==='rest'&&ST.al.rest)restNotifPrep()},
diff:p=>{RVD.diff=RVD.diff===p?'':p;render()},
pain:p=>{RVD.pain=p;render()},
rvdone:()=>{
  const d=SS.date;
  RV[d]={diff:RVD.diff,hardest:RVD.hardest,pain:RVD.pain,note:RVD.note.trim(),sec:SS.sec,f:SS.f};
  sv(K_RV,RV);SS=null;saveSS();RVSEL=d;stack=[{v:'rv',p:{date:d}}];render();toTop();toast('피드백를 저장했어요');
},
rvwhy:()=>{const d=$('#rvwhy');if(d){d.open=true;d.scrollIntoView({behavior:'smooth',block:'start'})}},
rvd:p=>{RVSEL=p;stack[stack.length-1].p={date:p};render()},
rvd2:p=>{RVSEL=p;tab('rv');stack[0].p={date:p};render()},
apply:p=>{analyze(p).sug.forEach(s=>{ST.targets[s.ex]={w:s.w}});saveST();toast('다음 운동 목표 중량을 저장했어요')},
ask:async()=>{
  const ex=$('#qex').value,q=$('#qq').value.trim();
  if(!ex){toast('먼저 운동을 기록해주세요');return}
  if(!q){toast('질문을 입력해주세요');return}
  if(!aiConsent()){openSheet(consentHtml());return}
  await coachAsk(ex,q,'',$('#qa'),$('#qgo'),$('#qan'));
},
/* 운동 중 질문 (시트) */
sqopen:()=>openSheet(sqHtml()),
sqq:p=>{const t=$('#sqq');if(t){t.value=p;t.focus()}},
sqgo:async()=>{
  const t=$('#sqq'),q=t?t.value.trim():'';SQ=q||SQ;
  if(!SS||SS.fin||!SS.ex[SS.idx])return;
  if(!SQ){toast('질문을 입력해주세요');return}
  if(!aiConsent()){openSheet(consentHtml(()=>'sqok'));return}
  const e=SS.ex[SS.idx];
  await coachAsk(e.n,SQ,sqLive(e),$('#sqa'),$('#sqgo'),$('#sqan'));
},
sqok:()=>{try{localStorage.setItem(K_CONSENT,'2')}catch(e){}openSheet(sqHtml());ACT.sqgo()},
lgm:p=>{LG={mode:p,off:0};render()},
lgo:p=>{LG.off=Math.min(0,LG.off+ +p);render()},
rm:(p,b)=>{
  if(!armed(b,'삭제?')){toast('한 번 더 누르면 삭제돼요');return}
  const ids=p.split(',');logs=logs.filter(l=>!ids.includes(String(l.id)));sv(K_LOG,logs);render();
},
madd:()=>{MS={date:today(),ex:'',sets:[{w:'',r:'',rir:''}],note:''};openSheet(manualHtml())},
msadd:()=>{const l=MS.sets[MS.sets.length-1]||{w:'',r:'',rir:''};MS.sets.push({w:l.w,r:l.r,rir:l.rir});openSheet(manualHtml())},
msdel:p=>{MS.sets.splice(+p,1);if(!MS.sets.length)MS.sets=[{w:'',r:'',rir:''}];openSheet(manualHtml())},
mssave:()=>{
  const ex=MS.ex.trim(),ss=MS.sets.filter(s=>s.r!==''||s.w!=='').map(s=>({w:String(s.w),r:String(s.r),rir:s.rir}));
  if(!ex){toast('운동 이름을 입력해주세요');return}
  if(!ss.length){toast('세트를 하나 이상 입력해주세요');return}
  const dt=MS.date||today(),ex0=logs.filter(l=>l.ex===ex&&l.date===dt);
  if(ex0.length){ex0[0].sets=ss;ex0[0].note=MS.note.trim();const drop=new Set(ex0.slice(1).map(l=>l.id));if(drop.size)logs=logs.filter(l=>!drop.has(l.id))}
  else logs.push({id:Date.now(),date:dt,ex,sets:ss,note:MS.note.trim()});
  sv(K_LOG,logs);closeSheet();render();toast('저장했어요');
},
pedit:()=>openSheet(profileHtml()),
psave:()=>{
  const v=id=>$('#'+id).value.trim();
  ST.name=v('pn');ST.height=v('ph');ST.weight=v('pw');ST.age=v('pa');ST.sex=$('#psx').value;
  saveST();closeSheet();render();toast('저장했어요');
},
sedit:p=>{SE={k:p,v:p==='rest'?ST.restSec:p==='painp'?(ST.pain||[]).slice():p==='focus'?focusOf():ST.mins};openSheet(seHtml())},
sefocus:p=>{const i=SE.v.indexOf(p);if(i>=0)SE.v.splice(i,1);else if(SE.v.length>=FOCUS_MAX){toast('중점 부위는 '+FOCUS_MAX+'개까지 고를 수 있어요');return}else SE.v.push(p);openSheet(seHtml())},
sepain:p=>{const i=SE.v.indexOf(p);if(i<0)SE.v.push(p);else SE.v.splice(i,1);openSheet(seHtml())},
seset:p=>{if(SE.k==='goal')ST.goal=p;else if(SE.k==='week')ST.perWeek=+p;else if(SE.k==='inten')ST.intensity=p;else if(SE.k==='exp')ST.exp=p;saveST();closeSheet();render();toast('저장했어요')},
sesave:()=>{
  if(SE.k==='dislike')ST.dislike=$('#sed').value.trim();
  else if(SE.k==='painp')ST.pain=SE.v.slice();
  else if(SE.k==='focus')ST.focus=SE.v.slice();
  else{const lo=SE.k==='rest'?30:20,hi=SE.k==='rest'?300:180,st=SE.k==='rest'?30:10;let v=Math.round(num(SE.v)/st)*st;v=Math.min(hi,Math.max(lo,v));if(SE.k==='rest')ST.restSec=v;else ST.mins=v}
  saveST();closeSheet();render();toast('저장했어요');
},
bak:()=>openSheet(backupHtml()),
profre:()=>{pfInit();go('prof',{re:1})},
pfsex:p=>{pfGrab();PF.sex=PF.sex===p?'':p;render()},
pfplace:p=>{PF.place=p;PF.equip=(PLACE_EQ[p]||EQ_ALL).slice();render()},
pfeq:p=>{const i=PF.equip.indexOf(p);if(i<0)PF.equip.push(p);else PF.equip.splice(i,1);render()},
pfexp:p=>{PF.exp=PF.exp===p?'':p;render()},
pfgoal:p=>{PF.goal=p;render()},
pfint:p=>{PF.intensity=PF.intensity===p?'':p;render()},
pfwk:p=>{PF.perWeek=+p;render()},
pfmin:p=>{PF.mins=+p;render()},
pffocus:p=>{pfGrab();if(!p)PF.focus=[];else{const i=PF.focus.indexOf(p);if(i>=0)PF.focus.splice(i,1);else if(PF.focus.length>=FOCUS_MAX){toast('중점 부위는 '+FOCUS_MAX+'개까지 고를 수 있어요');return}else PF.focus.push(p)}render()},
pfpain:p=>{pfGrab();if(!p)PF.pain=[];else{const i=PF.pain.indexOf(p);if(i<0)PF.pain.push(p);else PF.pain.splice(i,1)}render()},
pfnext:()=>{pfGrab();const c=cur(),st=c.p.st||0;if(!pfCommit(st))return;if(st>=3){pfFinish(c.p.re?'저장했어요':routine().auto?'내 정보에 맞춘 기본 루틴을 골라뒀어요':'설정을 저장했어요. 이제 맞춤으로 추천해 드릴게요');return}c.p.st=st+1;render();toTop()},
pfskip:()=>{pfGrab();const c=cur(),st=c.p.st||0;if(st>=3){pfFinish(c.p.re?'':'좋아요. MY에서 언제든 채울 수 있어요');return}c.p.st=st+1;render();toTop()},
pfprev:()=>{pfGrab();const c=cur();c.p.st=Math.max(0,(c.p.st||0)-1);render();toTop()},
pfexit:()=>{pfFinish(cur().p.re?'':'MY → 기본 정보 다시 설정에서 언제든 채울 수 있어요')},

gsignin:()=>signIn(),
welgoogle:()=>{if(AUTH&&cur().p.pv){pfInit();stack[stack.length-1]={v:'prof',p:{re:1}};render();toTop();return}signIn()},
welguest:()=>{if(cur().p.pv){pfInit();stack[stack.length-1]={v:'prof',p:{re:1}};render();toTop();return}setOnboarded();stack=[{v:'home',p:{}}];render();toast('게스트로 시작했어요. 기록은 이 기기에 저장돼요')},
welterms:()=>{if(cur().p.pv){go('terms');return}stack=[{v:'welcome',p:{}},{v:'terms',p:{}}];render();toTop()},
wtsave:()=>{const v=num($('#wtin').value);if(!(v>20&&v<400)){toast('몸무게를 확인해주세요');return}WT[today()]={kg:Math.round(v*10)/10,u:Date.now()};sv(K_WT,WT);ST.weight=String(Math.round(v*10)/10);saveST();render();toast('저장했어요')},
wtdel:(p,b)=>{if(!armed(b,'삭제?'))return;WT[p]={kg:null,u:Date.now()};sv(K_WT,WT);const l=wtList();if(l.length){ST.weight=String(l[l.length-1].kg);saveST()}render()},
wtr:p=>{WTR=p;render()},
consenton:()=>{try{localStorage.setItem(K_CONSENT,'2')}catch(e){}closeSheet();ACT.ask()},
consentoff:()=>{try{localStorage.removeItem(K_CONSENT)}catch(e){}render();toast('동의를 철회했어요. 다음 질문 때 다시 물어볼게요')},
termsgo:()=>{closeSheet();go('terms')},
gdelacct:()=>{if(!AUTH)return;openSheet(`<div class="h2">계정을 삭제할까요?</div>
<div class="mu" style="margin-top:8px;line-height:1.5">${esc(AUTH.email)} 계정과 클라우드에 저장된 <b>운동 기록·피드백·설정·몸무게</b>가 모두 지워지고 되돌릴 수 없어요.<br>이 기기 안의 기록은 남아 있어요. 기기 기록까지 지우려면 앱을 삭제하거나 앱 데이터를 지워주세요.<br>보안을 위해 구글 로그인을 한 번 더 요청할 수 있어요.</div>
<button class="btn" style="background:var(--wn);margin-top:16px" data-a="gdelgo">계정과 클라우드 기록 삭제</button><button class="btn ghost" data-a="shx">취소</button>`)},
gdelgo:async(p,b)=>{
  const P=FB();if(!P||!AUTH||!P.deleteAccount){toast('계정 삭제 기능을 불러오지 못했어요. 인터넷 연결을 확인해주세요');return}
  b.disabled=true;b.textContent='삭제하는 중…';
  try{await wipeCloud(P,AUTH.uid);await P.deleteAccount(AUTH.uid);await P.signOut().catch(()=>{});signedOut();
    closeSheet();render();toast('계정과 클라우드 기록을 삭제했어요. 이용해주셔서 고마워요')}
  catch(e){b.disabled=false;b.textContent='계정과 클라우드 기록 삭제';const m=String(e&&(e.code||e.message)||e);
    toast(/cancel|popup-closed/i.test(m)?'삭제를 취소했어요':'삭제하지 못했어요: '+m.slice(0,60))}
},
theme:p=>{try{localStorage.setItem(K_THEME,p)}catch(e){}themeApply();render()},
lb:p=>lbOpen(p),lbx:()=>lbClose(),
lbm:p=>{if(p==='a'){if(LB.mode==='a')LB.pause=!LB.pause;else{LB.mode='a';LB.pause=false}}else LB.mode=p;lbDraw()},
lbs:()=>{LB.slow=!LB.slow;LB.mode='a';LB.pause=false;lbDraw()},
radj:p=>{const i=p.lastIndexOf('|');restAdj(p.slice(0,i),+p.slice(i+1))},
cnew:()=>ceOpen(null),cedit:p=>ceOpen(p),
ceg:p=>{CE.g=p;openSheet(ceHtml())},
cem:p=>{const a=CE.mus[0],b=CE.mus[1];if(a.includes(p)){a.splice(a.indexOf(p),1);b.push(p)}else if(b.includes(p))b.splice(b.indexOf(p),1);else a.push(p);openSheet(ceHtml())},
ceq:p=>{const l=CE.eq?CE.eq.split('+'):[];const i=l.indexOf(p);if(i<0)l.push(p);else l.splice(i,1);CE.eq=l.join('+');openSheet(ceHtml())},
ced:p=>{const d=+p,i=CE.days.indexOf(d);if(i<0)CE.days.push(d);else CE.days.splice(i,1);openSheet(ceHtml())},
cesave:()=>ceSave(),
ceai:()=>ceAi(),ceaigo:()=>{try{localStorage.setItem(K_CONSENT,'2')}catch(e){}openSheet(ceHtml());ceAi()},
cdel:(p,b)=>{if(!armed(b,'한 번 더 누르면 삭제'))return;ST.custom=(ST.custom||[]).filter(c=>c.n!==p);if(ST.rt&&ST.rt.d)Object.values(ST.rt.d).forEach(x=>{x.i=x.i.filter(v=>v!==p)});saveST();buildCat();back();toast('운동을 삭제했어요. 지난 기록은 남아 있어요')},gsync:()=>syncNow(true),gsignout:()=>signOut(),
shx:()=>closeSheet(),
bkdo:async()=>{
  closeSheet();
  if(typeof JSZip==='undefined'){toast('압축 기능을 불러오지 못했어요');return}
  try{
    const z=new JSZip();
    z.file('workout-log.json',JSON.stringify({version:3,exported:today(),logs,settings:ST,reviews:RV,weights:WT},null,1));
    const blob=await z.generateAsync({type:'blob',compression:'DEFLATE',mimeType:'application/zip'});
    if(await saveFile(blob,'workout-backup-'+today()+'.zip'))toast('백업 파일을 저장했어요');
  }catch(e){toast('백업에 실패했어요. 다시 시도해주세요')}
},
bkimp:()=>{closeSheet();$('#bkfile').value='';$('#bkfile').click()}
};
$('#bkfile').onchange=async()=>{
  const f=$('#bkfile').files[0];if(!f)return;
  try{
    let txt;
    if(/\.json$/i.test(f.name))txt=await f.text();
    else{
      if(typeof JSZip==='undefined'){toast('압축 기능을 불러오지 못했어요');return}
      const z=await JSZip.loadAsync(f),ent=z.file('workout-log.json')||z.file(/\.json$/i)[0];
      if(!ent)throw 0;txt=await ent.async('string');
    }
    let a=JSON.parse(txt),extra=null;
    if(a&&!Array.isArray(a)){extra=a;a=a.logs}
    if(!Array.isArray(a))throw 0;
    const ids=new Set(logs.map(l=>l.id));let n=0;
    a.forEach(l=>{if(l&&l.id&&l.ex&&Array.isArray(l.sets)&&!ids.has(l.id)){logs.push(l);ids.add(l.id);n++}});
    if(extra){
      if(extra.weights&&typeof extra.weights==='object'){Object.entries(extra.weights).forEach(([d,x])=>{if(x&&(!WT[d]||(x.u||0)>(WT[d].u||0)))WT[d]=x});sv(K_WT,WT)}
      if(extra.reviews&&typeof extra.reviews==='object')Object.keys(extra.reviews).forEach(d=>{if(!RV[d])RV[d]=extra.reviews[d]});
      if(extra.settings&&typeof extra.settings==='object'){ST=Object.assign(ST,extra.settings);ST.al=Object.assign({},AL0,ST.al||{});buildCat()}
    }
    migrate();sv(K_LOG,logs);sv(K_RV,RV);saveST();render();toast(n+'건 불러왔어요');
  }catch(e){toast('백업 파일 형식이 올바르지 않아요')}
};
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-a]');if(!b)return;
  const f=ACT[b.dataset.a];if(f)f(b.dataset.p,b);
});
const INP={
sw:v=>{curOf(SS.ex[SS.idx]).w=v;saveSS()},
sr:v=>{curOf(SS.ex[SS.idx]).r=v;saveSS()},
exq:v=>{EXQ=v;$('#exl').innerHTML=exList()},
rvnote:v=>{RVD.note=v},
msd:v=>{MS.date=v},mse:v=>{MS.ex=v},msn:v=>{MS.note=v},
ms:(v,t)=>{MS.sets[+t.dataset.n][t.dataset.k]=v},
cen:v=>{CE.n=v},
rtq:v=>{RTQ=v;const l=$('#rtql'),h=document.createElement('div');h.innerHTML=rtAddHtml();const n=h.querySelector('#rtql');if(l&&n)l.innerHTML=n.innerHTML},
ser:v=>{SE.v=+v;const n=$('#sen');if(n)n.value=v;const f=$('#sefm');if(f)f.textContent='('+fmtSec(+v)+')'},
sen:v=>{SE.v=+v;const r=$('#ser');if(r)r.value=v;const f=$('#sefm');if(f)f.textContent='('+fmtSec(+v||0)+')'},ces:v=>{CE.sets=v},cek:v=>{CE.kg=v},ced:v=>{CE.desc=v},cex:v=>{CE.x=v}
};
document.addEventListener('input',e=>{const t=e.target,i=t.dataset&&t.dataset.i;if(i&&INP[i])INP[i](t.value,t)});
const CHG={
hardest:v=>{RVD.hardest=v},
rtf:v=>{rtMut(d=>{d.f=v.trim().slice(0,30)})},
altime:v=>{if(v){ST.al.planTime=v;saveST();planNotifSync()}}
};
document.addEventListener('change',e=>{const t=e.target,c=t.dataset&&t.dataset.c;if(c&&CHG[c])CHG[c](t.value,t)});
themeApply();render();
if(NATIVE)setTimeout(planNotifSync,1500);

/* 안드로이드 뒤로가기: 시트 닫기 → 이전 화면 → 홈 탭 → 앱 종료 */
if(NATIVE&&window.Capacitor.Plugins.App){
  window.Capacitor.Plugins.App.addListener('backButton',()=>{
    if(LB){lbClose();return}
    if(!$('#sheet').hidden){closeSheet();return}
    if(stack.length>1){back();return}
    if(cur().v!=='home'){tab('home');return}
    window.Capacitor.Plugins.App.exitApp();
  });
}
/* 앱을 켜둔 채 날짜가 바뀌면 오늘 요일로 맞춰요 */
let lastDay=today();
document.addEventListener('visibilitychange',()=>{
  if(document.visibilityState!=='visible')return;
  if(today()!==lastDay){lastDay=today();VD=new Date().getDay();render()}
  if(AUTH&&Date.now()-SYNC.at>60000)syncNow();
});
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden'&&AUTH&&syncT){syncNow()}});
initAuth();
if(!NATIVE&&'serviceWorker' in navigator)window.addEventListener('load',()=>{navigator.serviceWorker.register('sw.js').catch(()=>{})});
if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(()=>{});
