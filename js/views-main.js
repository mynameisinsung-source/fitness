/* 화면: 이동 · 첫 실행 질문 · 홈 · 루틴 · 운동 · 운동 진행 · AI 코치 · 리뷰 · 기록 */
/* ===== 상태·이동 ===== */
let stack=[{v:'home',p:{}}],VD=new Date().getDay();
const cur=()=>stack[stack.length-1];
const TABS=['home','ex','log','rv','my'];
const K_ONB='workout-onboarded';
const onboarded=()=>{try{return localStorage.getItem(K_ONB)==='1'}catch(e){return true}};
const setOnboarded=()=>{try{localStorage.setItem(K_ONB,'1')}catch(e){}};
const GLOGO='<svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.6 5.4 2.7 13.3l7.9 6.1C12.5 13.6 17.8 9.5 24 9.5z"/><path fill="#4285F4" d="M46.1 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.4c-.5 2.9-2.2 5.3-4.6 6.9l7.4 5.7c4.3-4 6.9-9.9 6.9-17.1z"/><path fill="#FBBC05" d="M10.6 28.6c-.5-1.4-.8-3-.8-4.6s.3-3.2.8-4.6l-7.9-6.1C1 16.6 0 20.2 0 24s1 7.4 2.7 10.7l7.9-6.1z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.4-5.7c-2.1 1.4-4.8 2.2-8.5 2.2-6.2 0-11.5-4.1-13.4-9.8l-7.9 6.1C6.6 42.6 14.6 48 24 48z"/></svg>';
function vWelcome(p){
  const pv=p&&p.pv;
  return `${pv?`<div class="row" style="padding:4px 0"><span class="mu sp" style="font-size:12px">시작 화면 미리보기</span><button class="lnk" data-a="back">닫기</button></div>`:''}<div class="wel"><div class="logo"><svg class="i" viewBox="0 0 24 24">${ICO.ex}</svg></div>
<h1>운동 기록</h1><div class="mu" style="text-align:center">루틴부터 기록, 분석까지 한 곳에서</div>
<div class="feat"><div>${ic('list')}<span>요일별 루틴과 세트 기록, 휴식 타이머</span></div><div>${ic('log')}<span>성장 그래프와 운동 후 분석·피드백</span></div><div>${ic('cloud')}<span>구글 계정으로 휴대폰·PC 기록 동기화</span></div></div>
<button class="btn gbtn" data-a="welgoogle">${GLOGO}Google로 시작하기</button>
<button class="btn tertiary" data-a="welguest">게스트로 시작하기</button>
<div class="mu" style="text-align:center;font-size:12px;margin-top:4px">게스트는 기록이 이 기기에만 저장돼요. 나중에 MY에서 언제든 구글로 로그인할 수 있어요.</div>
<div class="mu" style="text-align:center;font-size:12px;margin-top:14px">시작하면 <button class="lnk" style="font-size:12px" data-a="welterms">이용약관 및 개인정보 처리방침</button>에 동의하는 것으로 봐요.</div></div>`;
}

/* ===== 첫 실행 프로필 질문 (4장, 장마다 건너뛰기) ===== */
const PLACES=['헬스장','집','야외·공원'];
const PLACE_EQ={'헬스장':EQ_ALL.slice(),'집':['덤벨','밴드'],'야외·공원':['풀업 바']};
const EXPS=['처음이에요','1년 미만','1~3년','3년 이상'];
const INTENS=[['가볍게','여유 있게 · 한계까지 3회 이상 남기기'],['보통','적당히 힘들게 · 1~2회 남기기'],['강하게','한계 가까이 · 0~1회 남기기']];
const PAINS=['목','어깨','팔꿈치','손목','허리','무릎','발목'];
const MINS=[30,45,60,90,120];
let PF=null,AUTHSYNC=false; // AUTHSYNC: 로그인 직후 클라우드 기록을 맞추는 동안엔 첫 실행 질문을 띄우지 않아요
const pfInit=()=>{PF={height:ST.height||'',weight:ST.weight||'',age:ST.age||'',sex:ST.sex||'',place:ST.place||'헬스장',equip:(ST.equip||EQ_ALL).slice(),exp:ST.exp||'',goal:ST.goal||'근육 증가',intensity:ST.intensity||'',perWeek:ST.perWeek||4,mins:ST.mins||60,pain:(ST.pain||[]).slice(),focus:focusOf(),dislike:ST.dislike||''}};
const pfGrab=()=>{if(!PF)return;[['pfh','height'],['pfw','weight'],['pfa','age'],['pfd','dislike']].forEach(([id,k])=>{const e=document.getElementById(id);if(e)PF[k]=e.value.trim()})};
function vProf(p){
  if(!PF)pfInit();
  const st=p.st||0,ch=(on,a,v,t,x)=>`<button class="chip ${on?'on':''}" data-a="${a}" data-p="${esc(String(v))}"${x||''}>${t}</button>`;
  const titles=[['몸 정보를 알려주세요','AI 코치가 체격에 맞춰 중량과 볼륨을 제안해요.'],['어디서 운동하나요?','가능한 기구로 할 수 있는 운동만 골라 드려요.'],['목표와 강도를 골라주세요','추천 세트와 AI 답변을 목표에 맞추고, 고른 부위는 더 많이 운동해요.'],['조심할 부분이 있나요?','아픈 부위와 싫어하는 운동은 피해서 추천해요.']];
  let body='';
  if(st===0)body=`<div class="row" style="gap:8px"><div class="sp"><label for="pfh">키 (cm)</label><input id="pfh" inputmode="decimal" placeholder="예: 175" value="${esc(PF.height)}"></div><div class="sp"><label for="pfw">몸무게 (kg)</label><input id="pfw" inputmode="decimal" placeholder="예: 72" value="${esc(PF.weight)}"></div></div>
<label for="pfa">나이 <span class="mu">(선택)</span></label><input id="pfa" inputmode="numeric" placeholder="예: 30" value="${esc(PF.age)}">
<label>성별 <span class="mu">(선택)</span></label><div class="chips">${['남성','여성','밝히지 않음'].map(x=>ch(PF.sex===x,'pfsex',x,x)).join('')}</div>`;
  else if(st===1)body=`<label>운동 장소</label><div class="chips">${PLACES.map(x=>ch(PF.place===x,'pfplace',x,x)).join('')}</div>
<label>사용 가능한 기구 <span class="mu">(여러 개 선택)</span></label><div class="chips">${EQ_ALL.map(x=>ch(PF.equip.includes(x),'pfeq',x,x)).join('')}</div>
<label>운동 경력</label><div class="chips">${EXPS.map(x=>ch(PF.exp===x,'pfexp',x,x)).join('')}</div>`;
  else if(st===2)body=`<label>운동 목표</label><div class="card" style="padding:4px 14px;margin:0">${GOALS.map(([g,d])=>`<button class="lrow ${PF.goal===g?'on':''}" data-a="pfgoal" data-p="${g}"><span class="ck">${ic('check')}</span><span class="sp"><b style="font-size:15px">${g}</b><div class="mu">${d}</div></span></button>`).join('')}</div>
<label>운동 강도</label><div class="card" style="padding:4px 14px;margin:0">${INTENS.map(([g,d])=>`<button class="lrow ${PF.intensity===g?'on':''}" data-a="pfint" data-p="${g}"><span class="ck">${ic('check')}</span><span class="sp"><b style="font-size:15px">${g}</b><div class="mu">${d}</div></span></button>`).join('')}</div>
<label>주 운동 횟수</label><div class="chips" style="justify-content:space-between">${[1,2,3,4,5,6,7].map(n=>ch(PF.perWeek===n,'pfwk',n,n,' style="flex:1;text-align:center;padding:10px 0"')).join('')}</div>
<label>한 번에 운동하는 시간</label><div class="chips">${MINS.map(n=>ch(PF.mins===n,'pfmin',n,n+'분')).join('')}</div>
<label>더 키우고 싶은 부위 <span class="mu">(선택, ${FOCUS_MAX}개까지)</span></label><div class="chips">${FOCUS.map(x=>ch(PF.focus.includes(x),'pffocus',x,x)).join('')}${ch(!PF.focus.length,'pffocus','','고르게')}</div>`;
  else body=`<label>통증·부상이 있는 부위 <span class="mu">(여러 개 선택)</span></label><div class="chips">${PAINS.map(x=>ch(PF.pain.includes(x),'pfpain',x,x)).join('')}${ch(!PF.pain.length,'pfpain','','없음')}</div>
<label for="pfd">싫어하는 운동 <span class="mu">(쉼표로 구분)</span></label><input id="pfd" placeholder="예: 풀업, 바벨 로우" value="${esc(PF.dislike)}">
<div class="mu" style="font-size:12px;margin-top:10px">통증이 심하거나 오래가면 운동을 멈추고 전문가와 상담하세요.</div>`;
  return `<div class="hdr">${st>0?`<button class="ib" data-a="pfprev" aria-label="이전">${ic('back')}</button>`:p.re?`<button class="ib" data-a="back" aria-label="닫기">${ic('back')}</button>`:'<span style="width:8px"></span>'}<div class="hdr-t">${st+1} / 4</div><button class="lnk" data-a="pfexit">${p.re?'닫기':'나중에 할게요'}</button></div>
<div class="dots">${[0,1,2,3].map(i=>`<i class="${i<=st?'d':''}"></i>`).join('')}</div>
<h1 class="h1" style="margin-top:14px">${titles[st][0]}</h1><div class="mu">${titles[st][1]}</div>
${body}
<button class="btn" data-a="pfnext" style="margin-top:22px">${st===3?'완료':'다음'}</button><button class="btn ghost" data-a="pfskip">이 단계 건너뛰기</button>
<div class="mu" style="text-align:center;font-size:12px">모두 MY에서 언제든 바꿀 수 있어요.</div>`;
}
function pfCommit(st){
  if(st===0){const h=num(PF.height),w=num(PF.weight),a=num(PF.age);
    if(PF.height&&!(h>=100&&h<=250)){toast('키를 확인해주세요 (cm)');return false}
    if(PF.weight&&!(w>=25&&w<=300)){toast('몸무게를 확인해주세요 (kg)');return false}
    if(PF.age&&!(a>=10&&a<=100)){toast('나이를 확인해주세요');return false}
    ST.height=PF.height?String(r2(h)):'';ST.weight=PF.weight?String(r2(w)):'';ST.age=PF.age?String(Math.round(a)):'';ST.sex=PF.sex;
    if(PF.weight&&!(WT[today()]&&WT[today()].kg!=null)){WT[today()]={kg:Math.round(w*10)/10,u:Date.now()};sv(K_WT,WT)}}
  else if(st===1){ST.place=PF.place;ST.equip=PF.equip.slice();ST.todayEquip=null;ST.exp=PF.exp}
  else if(st===2){ST.goal=PF.goal;ST.intensity=PF.intensity;ST.perWeek=PF.perWeek;ST.mins=PF.mins;ST.focus=PF.focus.slice()}
  else{ST.pain=PF.pain.slice();ST.dislike=PF.dislike}
  saveST();return true;
}
function pfFinish(msg){ST.prof=1;saveST();PF=null;const re=cur().p.re;if(re)back();else{stack=[{v:'home',p:{}}];render();toTop()}if(msg)toast(msg)}
const profLine=()=>{const a=[];
  if(ST.height)a.push('키 '+ST.height+'cm');if(ST.weight)a.push('몸무게 '+ST.weight+'kg');if(ST.age)a.push(ST.age+'세');if(ST.sex&&ST.sex!=='밝히지 않음')a.push(ST.sex);
  if(ST.exp)a.push('운동 경력 '+ST.exp);a.push('목표 '+ST.goal);if(ST.intensity)a.push('선호 강도 '+ST.intensity);if(focusOf().length)a.push('중점 부위 '+focusOf().join(', '));
  a.push('장소 '+ST.place+(eqNow().length?' (기구: '+eqNow().join(', ')+')':' (기구 없음)'));a.push('주 '+ST.perWeek+'회, 1회 '+ST.mins+'분');
  if((ST.pain||[]).length)a.push('통증·부상 부위 '+ST.pain.join(', '));if(ST.dislike)a.push('싫어하는 운동 '+ST.dislike);
  return '\n사용자 정보: '+a.join(' · ');};
const toTop=()=>window.scrollTo(0,0);
function go(v,p){stack.push({v,p:p||{}});render();toTop()}
function back(){if(stack.length>1)stack.pop();render();toTop()}
function tab(v){stack=[{v,p:{}}];render();toTop()}
const hdr=(t,r)=>`<div class="hdr"><button class="ib" data-a="back" aria-label="뒤로">${ic('back')}</button><div class="hdr-t">${esc(t)}</div><div class="hdr-r">${r||''}</div></div>`;
const sec=(t,r)=>`<div class="sec"><h2 class="h2">${t}</h2>${r||''}</div>`;
function planNames(g){const n=rtDay(g).i.slice();if(ST.extra&&ST.extra.date===today())ST.extra.list.forEach(x=>{if(!n.includes(x))n.push(x)});return n}
function est(names,g){let s=0,t=0,f=0;names.forEach(n=>{const x=g!=null&&dayRx(g,n),k=x?x.s:(CAT[n]||{sets:3}).sets;s+=k;f+=fatOf(n)*k;t+=x?exTime(x):k*150+90});return{n:names.length,s,f:f*fatMulOf(ST),m:Math.max(5,Math.round((t+(names.length?RT_RULES.warmup:0))/60/5)*5)}}
const doneToday=n=>logs.some(l=>l.ex===n&&l.date===today());

/* ===== 홈 ===== */
function vHome(){
  const g=VD,r=rtDay(g),names=planNames(g),e=est(names,g),isT=g===new Date().getDay(),rest=!names.length;
  const gs=names;
  const hasLog=logs.some(l=>l.date===today());
  const now=new Date(),nm=now.getHours()*60+now.getMinutes(),pm=(ST.al.planTime||'07:00').split(':').map(Number);
  let ban='';
  if(!hasLog&&!SS){
    if(ST.al.plan&&!rest&&nm>=pm[0]*60+pm[1])ban=`운동 예정 시간(${ST.al.planTime})이 지났어요. 오늘 루틴을 시작해보세요.`;
  }
  const act=SS?(SS.fin?`<button class="btn" data-a="resume">피드백 남기기</button>`:`<button class="btn" data-a="resume">운동 이어하기</button>`):rest?`<button class="btn sub" data-a="go" data-p="exl">운동 골라서 추가하기</button>`:`<button class="btn" data-a="start" data-p="${g}">운동 시작하기</button>`;
  const rec=[],seen=new Set();
  logs.slice().sort(cmpD).forEach(l=>{if(!seen.has(l.ex)&&rec.length<3){seen.add(l.ex);rec.push(exOn(l.ex,l.date))}});
  return `<div class="row" style="padding:4px 0 6px"><div class="sp"><div class="h1">${new Date().getMonth()+1}월 ${new Date().getDate()}일 ${DAYS[new Date().getDay()]}요일</div>${ST.name?`<div class="mu">${esc(ST.name)}님의 오늘 운동</div>`:''}</div><button class="ib" data-a="go" data-p="alarm" aria-label="알림 설정">${ic('bell')}</button></div>
${ban?`<div class="ban"><span class="sp" style="font-size:14px">${esc(ban)}</span></div>`:''}
<div class="days">${[1,2,3,4,5,6,0].map(d=>`<button data-a="vday" data-p="${d}" class="${d===VD?'on':''} ${d===new Date().getDay()?'t':''}">${DAYS[d]}</button>`).join('')}</div>
<div class="card"><div class="hero"><div class="sp"><div class="mu">${isT?'오늘의 운동':DAYS[g]+'요일 루틴'}</div><div class="h1">${esc(dayTitle(g))}</div>
${rest?`<div class="mu" style="margin-top:4px">회복도 운동이에요. 가볍게 걷거나 스트레칭해보세요.</div>`:`<div class="meta">${ic('clock')}약 ${e.m}분</div><div class="meta">${ic('list')}${e.n}개 운동 · ${e.s}세트</div><div class="meta">${ic('gauge')}피로도 ${e.f>RT_RULES.fatCap*0.85?'높음':e.f>RT_RULES.fatCap*0.5?'보통':'낮음'}</div>`}</div>${fig(gs)}</div>
${isT||rest?'':`<div class="mu" style="margin-top:8px">다른 요일 루틴이에요. 기록은 오늘 날짜로 저장돼요.</div>`}
${act}${r.m?`<div class="mu" style="margin-top:10px">※ ${esc(r.m)}</div>`:''}</div>
${sec(isT?'오늘의 루틴':DAYS[g]+'요일 루틴',`<button class="lnk" data-a="rted" data-p="${g}">루틴 편집</button>`)}
${rest?`<div class="card mu">쉬는 날이에요. ${routine().auto?'내 정보(주 '+esc(ST.perWeek)+'회)에 맞춰 고른 기본 루틴이에요. ':''}'루틴 편집'에서 이 요일에 운동을 넣을 수 있어요.</div>`:''}${names.map(n=>`<button class="item ${doneToday(n)?'dn':''}" data-a="detail" data-p="${esc(n)}">${thumb(n)}<div class="sp"><b>${doneToday(n)?'✓ ':''}${esc(n)}</b><div class="mu">${esc(descFor(g,n))} · 피로도 ${fatLv(fatOf(n))}</div></div>${ic('chev')}</button>`).join('')}
${sec('최근 기록',`<button class="lnk" data-a="tab" data-p="log">전체 보기</button>`)}
${rec.length?rec.map(x=>`<div class="item">${thumb(x.ex,'s')}<div class="sp"><b>${esc(x.ex)}</b><div class="mu">${md(x.date)}</div></div><b style="font-variant-numeric:tabular-nums">${esc(bestTxt(x.sets))}</b></div>`).join(''):'<div class="card mu">아직 기록이 없어요. 첫 운동을 시작해보세요.</div>'}`;
}

/* ===== 루틴 편집 ===== */
let RTG=new Date().getDay(),RTQ='',RTGR='전체',RTS='';
function rtBasis(){const P=ST;return `주 ${esc(P.perWeek||3)}회 · ${esc(P.mins||60)}분 · ${esc(P.place||'헬스장')}${focusOf(P).length?' · 중점: '+esc(focusOf(P).join(', ')):''}${(P.pain||[]).length?' · 조심할 부위: '+esc(P.pain.join(', ')):''}`}
function vRted(p){
  if(p.g!=null){RTG=+p.g;p.g=null}
  const r=routine(),g=RTG,d=rtDay(g),L=d.i;
  const info=r.auto?`지금은 <b>내 정보(${rtBasis()})</b>에 맞춰 고른 기본 루틴이에요. 고치면 내 루틴으로 저장돼요.`:'내가 만든 루틴이에요. 고친 내용은 바로 저장돼요.';
  const top=cur().v==='ex'?`<div class="row" style="margin-bottom:10px"><div class="h1 sp" style="margin:0">루틴</div><button class="btn sm" data-a="go" data-p="exl">운동 목록</button></div>`:hdr('루틴 편집');
  return top+`<div class="card mu" style="font-size:14px">${info}</div>
<div class="days">${[1,2,3,4,5,6,0].map(x=>`<button data-a="rtg" data-p="${x}" class="${x===g?'on':''} ${x===new Date().getDay()?'t':''}">${DAYS[x]}${rtDay(x).i.length?'':'<br><span style="font-size:10px">휴식</span>'}</button>`).join('')}</div>
<div class="card"><label for="rtf" style="margin-top:0">${DAYS[g]}요일 이름</label><input id="rtf" data-c="rtf" value="${esc(d.f)}" placeholder="${L.length?'예: 가슴 + 삼두':'쉬는 날'}" autocomplete="off">
${sec(`운동 ${L.length}개`,L.length?`<button class="lnk" style="color:var(--wn)" data-a="rtrest">쉬는 날로 만들기</button>`:'')}
${L.length?L.map((n,i)=>`<div class="item" style="gap:8px">${thumb(n,'s')}<div class="sp"><b>${esc(n)}</b><div class="mu" style="font-size:12px">${esc(descFor(g,n))} · 피로도 ${fatLv(fatOf(n))}${okEq(n,ST.equip||EQ_ALL)?'':' · <span style="color:var(--wn)">가진 기구로 어려워요</span>'}${injOf(n,ST.pain)==='X'?' · <span style="color:var(--wn)">아픈 부위에 무리가 가요</span>':''}</div></div>
<button class="ib" data-a="rtmv" data-p="${i}|-1" aria-label="위로" ${i?'':'disabled style="opacity:.3"'}>▲</button><button class="ib" data-a="rtmv" data-p="${i}|1" aria-label="아래로" ${i<L.length-1?'':'disabled style="opacity:.3"'}>▼</button><button class="x" data-a="rtdel" data-p="${i}" aria-label="${esc(n)} 빼기">✕</button></div>`).join(''):'<div class="mu" style="padding:8px 0">쉬는 날이에요. 운동을 넣으면 운동하는 날이 돼요.</div>'}
<button class="btn sub" data-a="rtadd" style="margin-top:8px">+ 운동 넣기</button></div>
${rtVolCard(r)}${sec('기본 루틴')}<div class="card"><div class="mu" style="font-size:14px">내 정보(${rtBasis()})에 맞춰 요일별 운동을 다시 골라요. 지금 루틴은 바뀌어요.</div>
<button class="btn sub" data-a="rtauto" style="margin-top:10px">내 정보에 맞는 기본 루틴으로 바꾸기</button>
${logsLegacy()?`<button class="btn ghost" data-a="rtold">예전 루틴으로 되돌리기</button>`:''}
<button class="btn ghost" data-a="profre">내 정보(주 횟수·시간·기구·통증) 고치기</button></div>`;
}
function rtVolCard(r){
  const v=weekVol(r,(g,n)=>dayRx(g,n)),t=vgTarget(ST),fq={};
  [0,1,2,3,4,5,6].forEach(g=>{const s=new Set();(r.d[g]||{i:[]}).i.forEach(n=>[...vgOf(n),...vg2Of(n)].forEach(x=>s.add(x)));s.forEach(x=>fq[x]=(fq[x]||0)+1)});
  const fo=focusOf(),row=g=>{const n=v[g],[lo,hi]=t[g],c=n<lo?(VG_SMALL.includes(g)?'var(--mu)':'var(--wn)'):n>hi?'var(--bl)':'var(--ac)';return `<div class="row" style="padding:5px 0"><span class="sp">${g}${fo.includes(g)?' <span class="mu" style="font-size:12px">중점</span>':''}</span><span class="mu" style="font-size:12px;margin-right:8px">주 ${fq[g]||0}회 · 목표 ${lo}~${hi}</span><b style="color:${c};min-width:44px;text-align:right">${Math.round(n)}세트</b></div>`};
  return sec('부위별 주간 세트')+`<div class="card">${VG_BIG.map(row).join('')}<div style="border-top:1px solid var(--bd);margin:6px 0"></div>${VG_SMALL.map(row).join('')}
<div class="mu" style="font-size:12px;margin-top:8px">주 자극 근육은 1세트, 보조 자극 근육은 0.5세트로 세요. 경력(${esc(expOf(ST))})에 맞춘 목표예요. 부위마다 주 2회 이상 나누면 좋아요. 팔·종아리·복근은 목표보다 적어도 괜찮아요(큰 운동에서 함께 자극돼요).</div></div>`;
}
function rtAddHtml(){
  const L=rtDay(RTG).i,q=RTQ.trim().toLowerCase(),eq=ST.equip||EQ_ALL;
  const sre=(exSubs(RTGR).find(x=>x[0]===RTS)||[])[1];
  const all=Object.values(CAT).filter(c=>!L.includes(c.n)&&(RTGR==='전체'||(c.g||'기타')===RTGR)&&(!sre||sre.test(exSub(c)))&&(!q||c.n.toLowerCase().includes(q)));
  const gs=['가슴','등','어깨','팔','복근','하체','기타'];
  const list=gs.map(gr=>{const a=all.filter(c=>(c.g||'기타')===gr).sort((x,y)=>(okEq(y.n,eq)-okEq(x.n,eq))||(TIER_N[tierOf(x.n)]??4)-(TIER_N[tierOf(y.n)]??4)||x.n.localeCompare(y.n,'ko'));return a.length?`<div class="mu" style="margin:12px 0 4px;font-weight:700">${gr}</div>`+a.map(c=>`<button class="item" data-a="rtpick" data-p="${esc(c.n)}">${thumb(c.n,'s')}<div class="sp"><b>${esc(c.n)}</b><div class="mu" style="font-size:12px">${EXI[c.n]?esc(EXI[c.n].tier+'티어 · '+EXI[c.n].diff+'급 · 피로도 '+fatLv(EXI[c.n].fat)+' · '):''}${esc(eqLabel(c.n)||'맨몸')}${okEq(c.n,eq)?'':' · 가진 기구로 어려워요'}${injOf(c.n,ST.pain)==='X'?' · 아픈 부위에 무리':''}</div></div>＋</button>`).join(''):''}).join('');
  return `<div class="h2">${DAYS[RTG]}요일에 운동 넣기</div><input id="rtq" data-i="rtq" value="${esc(RTQ)}" placeholder="운동 이름 검색" autocomplete="off" style="margin-top:10px">
<div class="chips one" style="margin-top:10px">${['전체',...groups()].map(g=>`<button class="chip ${g===RTGR?'on':''}" data-a="rtgr" data-p="${g}">${g}</button>`).join('')}</div>
${exSubs(RTGR).length?`<div class="chips one sub" style="margin-top:8px">${[['전체'],...exSubs(RTGR)].map(([s])=>`<button class="chip ${s===(RTS||'전체')?'on':''}" data-a="rts" data-p="${s}">${s}</button>`).join('')}</div>`:''}
<div id="rtql">${list||'<div class="mu" style="padding:10px 0">맞는 운동이 없어요. 루틴 탭 \'운동 목록\'의 \'+ 운동 추가\'로 새 운동을 만들 수 있어요.</div>'}</div>
<button class="btn ghost" data-a="shx">닫기</button>`;
}
function rtMut(f){const r=rtEdit();f(r.d[RTG],r);rtSave(r);render()}

/* ===== 운동 목록·상세 ===== */
let EXG='전체',EXS='',EXQ='';
/* 부위 안 세부 카테고리: 사전의 세부 부위(직접 추가한 운동은 c.p)에 맞는 칸에 들어가요. 한 운동이 여러 칸에 걸칠 수 있어요 */
const exSub=c=>(EXI[c.n]||{}).sub||c.p||'';
const EX_SUB={'가슴':[['윗가슴',/윗/],['가슴 전체',/전체/],['아랫가슴',/아랫/]],
'등':[['광배',/광배/],['등 두께',/두께/],['허리',/척추/]],
'어깨':[['앞어깨',/앞/],['옆어깨',/옆/],['뒤어깨',/뒤/],['승모근',/승모/]],
'팔':[['이두',/이두|상완근/],['삼두',/삼두/],['전완',/전완/]],
'하체':[['허벅지 앞',/허벅지 앞/],['햄스트링',/햄스트링/],['엉덩이',/엉덩이/],['허벅지 안쪽',/내전근/],['종아리',/종아리/]],
'복근':[['복근',/복근/],['옆구리',/옆구리/]]};
const exSubs=(g=EXG)=>(EX_SUB[g]||[]).filter(([,re])=>Object.values(CAT).some(c=>c.g===g&&re.test(exSub(c))));
function exList(){
  const q=EXQ.trim().toLowerCase(),sre=(exSubs().find(x=>x[0]===EXS)||[])[1];
  const match=c=>(EXG==='전체'||c.g===EXG)&&(!sre||sre.test(exSub(c)))&&(!q||c.n.toLowerCase().includes(q));
  const all=Object.values(CAT).filter(match);
  if(!all.length)return '<div class="card mu">조건에 맞는 운동이 없어요.</div>';
  const rec=planNames(VD).map(n=>CAT[n]).filter(c=>c&&match(c)),rs=new Set(rec.map(c=>c.n));
  const rest=all.filter(c=>!rs.has(c.n)).sort((a,b)=>logCount(b.n)-logCount(a.n)||a.n.localeCompare(b.n,'ko'));
  const row=c=>`<button class="item" data-a="detail" data-p="${esc(c.n)}">${thumb(c.n)}<div class="sp"><b>${esc(c.n)}</b><div class="mu">${esc(exSub(c))} · ${esc(eqLabel(c.n))}</div></div>${ic('chev')}</button>`;
  return (rec.length?sec(`${DAYS[VD]}요일 루틴 운동`)+rec.map(row).join(''):'')+(rest.length?sec('전체 운동')+rest.map(row).join(''):'');
}
function vEx(){
  return hdr('운동 목록',`<button class="btn sm" data-a="cnew">+ 운동 추가</button>`)+`
<input id="exq" data-i="exq" placeholder="운동 검색하기" value="${esc(EXQ)}" autocomplete="off">
<div class="chips one" style="margin-top:10px">${['전체',...groups()].map(g=>`<button class="chip ${g===EXG?'on':''}" data-a="exg" data-p="${g}">${g}</button>`).join('')}</div>
${exSubs().length?`<div class="chips one sub" style="margin-top:8px">${[['전체'],...exSubs()].map(([s])=>`<button class="chip ${s===(EXS||'전체')?'on':''}" data-a="exs" data-p="${s}">${s}</button>`).join('')}</div>`:''}
<div id="exl">${exList()}</div>`;
}
function vDetail(p){
  const n=p.n,c=CAT[n]||{n,g:'',p:'',desc:'',sets:3},im=EXIMG[EXMAP[n]]||[];
  const all=logs.filter(l=>l.ex===n),lg=lastLog(n);
  const inPlan=SS&&!SS.fin?SS.ex.some(x=>x.n===n):planNames(VD).includes(n);
  const why=[];
  const dd=daysOf(n);if(dd.length)why.push(`${dd.map(d=>DAYS[d]).join('·')}요일 루틴에 들어 있는 ${c.p||c.g} 운동이에요.`);
  if(lg)why.push('지난 기록 기준: '+suggest(lg).t);else why.push('아직 기록이 없어요. 첫 기록의 중량을 기준으로 다음 목표를 제안해드려요.');
  return hdr(n)+
`<div class="card">${figM(musOf(n)[0],musOf(n)[1],'bigfig')}<div class="lg"><span><i style="background:var(--mc)"></i>주 자극</span><span><i style="background:rgba(255,90,95,.42)"></i>보조 자극</span></div>
<div class="mu" style="text-align:center;margin-top:4px">${esc(musL(musOf(n)[0])||'자극 부위 정보 없음')}</div></div>
<div class="card">${im.length?`<div class="photos"><figure><button class="zoom" data-a="lb" data-p="${esc(n)}" aria-label="${esc(n)} 동작 크게 보기"><img class="th l" src="${ps(im[0])}" alt="${esc(n)} 시작 자세"></button><figcaption>시작 자세</figcaption></figure><figure><button class="zoom" data-a="lb" data-p="${esc(n)}" aria-label="${esc(n)} 동작 크게 보기"><img class="th l" src="${ps(im[1])}" alt="${esc(n)} 끝 자세"><span class="pl">${ic('play')}</span></button><figcaption>끝 자세 · 눌러서 동작 보기</figcaption></figure></div>`:''}
<div style="margin-top:10px"><span class="tag">${esc(c.p||c.g||'기타')}</span><span class="tag b">${esc(eqLabel(n)||'기구 없음')}</span></div>
${im.length?'<div class="mu" style="margin-top:6px">동작 그림: Everkinetic (CC BY-SA 4.0)을 앱 스타일로 다시 칠했어요.</div>':''}</div>
<div class="card"><div class="mu">추천 세트</div><div style="font-weight:700;margin-top:2px">${esc(daysOf(n).length?descFor(daysOf(n).includes(VD)?VD:daysOf(n)[0],n):rxTxt(rxFor(n))||'-')}</div>
<div class="row" style="margin-top:10px"><span class="mu sp">세트 사이 휴식</span><button class="btn sm sub" data-a="radj" data-p="${esc(n)}|-15">−15</button><b style="font-variant-numeric:tabular-nums;min-width:48px;text-align:center">${fmtS(restFor(n))}</b><button class="btn sm sub" data-a="radj" data-p="${esc(n)}|15">+15</button></div></div>
<div class="stats" style="grid-template-columns:1fr 1fr"><div class="stat"><div class="mu">최고 기록</div><b>${all.length?esc(bestTxt(all.flatMap(l=>l.sets))):'-'}</b></div><div class="stat"><div class="mu">최근 기록</div><b>${lg?esc(bestTxt(lg.sets)):'-'}</b>${lg?`<span class="mu">${md(lg.date)}</span>`:''}</div></div>
${sec('왜 추천하나요?')}<div class="card">${why.map(w=>`<div class="li">${esc(w)}</div>`).join('')}</div>
<button class="btn ${inPlan?'off':''}" data-a="addplan" data-p="${esc(n)}">${inPlan?'오늘 운동에 포함돼 있어요':'오늘 운동에 추가하기 +'}</button>
${c.custom?`<div class="row" style="gap:8px"><button class="btn sub sp" data-a="cedit" data-p="${esc(n)}">운동 편집</button><button class="btn ghost sp" style="color:var(--wn)" data-a="cdel" data-p="${esc(n)}">운동 삭제</button></div>`:''}`;
}

/* ===== 운동 진행 ===== */
function mkEx(n,date,g){
  const c=CAT[n]||{sets:3},x=dayRx(g==null?pd(date).getDay():g,n);
  const done=logs.filter(l=>l.ex===n&&l.date===date).flatMap(l=>l.sets).map(s=>Object.assign({w:s.w,r:s.r,rir:s.rir},s.t?{t:s.t}:{}));
  return{n,plan:(x&&x.s)||c.sets||3,sets:done,cur:null};
}
function curOf(e){
  if(e.cur)return e.cur;
  const last=e.sets[e.sets.length-1],pv=prevOn(e.n,SS.date),c=CAT[e.n]||{};
  const t=ST.targets[e.n];
  const rx=dayRx(pd(SS.date).getDay(),e.n),r0=rx&&parseInt(rx.r.replace(/^\D+/,''))||10;
  let w=last?last.w:(t?t.w:(pv?maxW(pv.sets):(c.kg||0))),r=last?last.r:(pv?pv.sets[0].r:r0);
  e.cur={w:r2(num(w)),r:String(num(r)||10),rir:''};
  return e.cur;
}
function startSession(g){
  if(SS&&!SS.fin){go('sess');return}
  const date=today(),names=planNames(g);
  if(!names.length){toast('이 날은 쉬는 날이에요. 루틴 탭에서 운동을 추가해보세요');return}
  SS={date,start:Date.now(),idx:0,f:dayTitle(g),ex:names.map(n=>mkEx(n,date,g)),rest:{run:false,left:0,endAt:0}};SS.rest.left=curRest();
  saveSS();go('sess');
}
function saveEx(i){
  const e=SS.ex[i],ss=e.sets.filter(s=>num(s.r)||num(s.w)).map(s=>Object.assign({w:String(s.w),r:String(s.r),rir:s.rir},s.t?{t:s.t}:{}));
  const ex0=logs.filter(l=>l.ex===e.n&&l.date===SS.date);
  if(!ss.length){if(ex0.length){logs=logs.filter(l=>!(l.ex===e.n&&l.date===SS.date))}}
  else if(ex0.length){ex0[0].sets=ss;const drop=new Set(ex0.slice(1).map(l=>l.id));if(drop.size)logs=logs.filter(l=>!drop.has(l.id))}
  else logs.push({id:Date.now()+i,date:SS.date,ex:e.n,sets:ss,note:''});
  sv(K_LOG,logs);
}
const restLeft=()=>SS.rest.run?Math.max(0,Math.ceil((SS.rest.endAt-Date.now())/1000)):SS.rest.left;
let ENDARM=false;
function vSess(){
  const e=SS.ex[SS.idx],c=CAT[e.n]||{g:'',p:'',desc:''},cu=curOf(e),pv=prevOn(e.n,SS.date),n=SS.ex.length;
  const warn=!okEq(e.n,eqNow());
  const rl=restLeft();
  const RIRS=[['3+','여유'],['3','3회'],['2','2회'],['1','1회'],['0','한계']];
  return hdr(SS.f,`<span id="tm">${fmtT(Date.now()-SS.start)}</span>`)+
`<div class="dots">${SS.ex.map((x,i)=>`<i class="${i===SS.idx?'c':x.sets.length?'d':''}"></i>`).join('')}</div>
<div class="mu">운동 ${SS.idx+1} / ${n}</div>
${warn?`<button class="ban" style="width:100%;text-align:left;background:var(--wns);border-color:rgba(255,107,107,.38)" data-a="go" data-p="sub"><span class="sp" style="font-size:14px"><b>지금 가진 기구로는 하기 어려운 운동이에요.</b><br><span class="mu">대체 운동을 확인해보세요</span></span>${ic('chev')}</button>`:''}
<div class="row" style="margin:8px 0">${EXIMG[EXMAP[e.n]]?`<button class="zoom" style="width:auto" data-a="lb" data-p="${esc(e.n)}" aria-label="동작 크게 보기">${thumb(e.n)}</button>`:thumb(e.n)}<div class="sp"><div class="h1" style="margin:0">${esc(e.n)}</div><div class="mu">${esc(c.desc||'')}</div></div></div>
<div class="card"><div class="mu">${pv?`지난 기록 ${md(pv.date)} · ${esc(pv.sets.map(s=>wtxt(s)+'×'+num(s.r)).join(', '))}`:'지난 기록이 없어요'}</div>${(()=>{const pb=prBefore(e.n,SS.date);return pb&&(pb.w||pb.e)?`<div class="mu">최고 ${r2(pb.w)}kg${pb.e?` · 예상 1RM ${r1(pb.e)}kg`:''}</div>`:''})()}
${e.sets.length?`<table class="st"><tr><th>세트</th><th>중량</th><th>횟수</th><th>RIR</th><th>간격</th></tr>${e.sets.map((s,i)=>{const p=e.sets[i-1],g=s.t&&p&&p.t?(s.t-p.t)/1000:0;return `<tr><td>${i+1}</td><td>${esc(wtxt(s))}</td><td>${num(s.r)}</td><td>${s.rir===''||s.rir==null?'-':esc(s.rir)}</td><td class="mu">${g>5&&g<900?fmtSec(g):'-'}</td></tr>`}).join('')}</table><button class="lnk" data-a="undo" style="margin-top:6px">마지막 세트 지우기</button>`:`<div class="mu" style="margin-top:8px">목표 ${e.plan}세트 · 아직 완료한 세트가 없어요</div>`}</div>
<div class="card"><div class="h2">이번 세트 (${e.sets.length+1}세트${e.sets.length>=e.plan?' · 추가':''})</div>
<div class="stp"><span class="mu">중량</span><div class="sv"><button data-a="wst" data-p="-1" aria-label="중량 줄이기">−</button><input data-i="sw" inputmode="decimal" value="${esc(cu.w)}" aria-label="중량 kg"><button data-a="wst" data-p="1" aria-label="중량 늘리기">+</button></div></div>
<div class="stp"><span class="mu">횟수</span><div class="sv"><button data-a="rst" data-p="-1" aria-label="횟수 줄이기">−</button><input data-i="sr" inputmode="numeric" value="${esc(cu.r)}" aria-label="횟수"><button data-a="rst" data-p="1" aria-label="횟수 늘리기">+</button></div></div>
<div class="row" style="margin:14px 0 6px"><span class="mu sp">운동 강도 (한계까지 남은 반복 횟수)</span><button class="lnk" data-a="go" data-p="rir">RIR 안내</button></div>
<div class="rirs">${RIRS.map(x=>`<button class="rb ${cu.rir===x[0]?'on':''}" data-a="rir" data-p="${x[0]}"><i>${x[0]}</i>${x[1]}</button>`).join('')}</div>
<button class="btn" data-a="done">세트 완료</button>
<div class="rest"><span class="mu">휴식</span><button class="ra" data-a="radj" data-p="${esc(e.n)}|-15" aria-label="휴식 15초 줄이기">−15</button><b id="rest">${fmtS(rl)}</b><button class="ra" data-a="radj" data-p="${esc(e.n)}|15" aria-label="휴식 15초 늘리기">+15</button><button data-a="rest" aria-label="${SS.rest.run?'휴식 일시정지':'휴식 시작'}">${ic(SS.rest.run?'pause':'play')}</button></div>
<div class="mu" style="margin-top:6px">이 운동 휴식 ${fmtS(restFor(e.n))}${ST.restBy&&ST.restBy[e.n]?'':' (기본값)'} · ±로 바꾸면 다음에도 이 운동에 적용돼요</div></div>
<button class="btn sub" data-a="sqopen">이 운동 AI 코치에게 질문</button>
<div class="row" style="gap:8px">${SS.idx>0?`<button class="btn sub sp" data-a="prev">이전 운동</button>`:''}<button class="btn sub sp" data-a="next">${SS.idx<n-1?'다음 운동':'운동 완료'}</button></div>
<div class="row" style="justify-content:space-between;margin-top:6px"><button class="btn ghost" style="width:auto" data-a="go" data-p="sub">기구를 쓸 수 없어요</button><button class="btn ghost" style="width:auto;${ENDARM?'color:var(--wn)':''}" data-a="end">${ENDARM?'한 번 더 누르면 종료':'운동 종료'}</button></div>`;
}
function wstep(d){const e=SS.ex[SS.idx],cu=curOf(e),st=isDb(e.n)?2:2.5;cu.w=r2(Math.max(0,num(cu.w)+d*st));saveSS();render()}
function rstep(d){const e=SS.ex[SS.idx],cu=curOf(e);cu.r=String(Math.max(0,num(cu.r)+d));saveSS();render()}
const restFor=n=>(ST.restBy&&ST.restBy[n])||(!ST.restSet&&dayRx(new Date().getDay(),n)||{}).rest||ST.restSec;
const curRest=()=>restFor(SS.ex[SS.idx].n);
function startRest(){const t=curRest();SS.rest={run:true,left:t,endAt:Date.now()+t*1000};restNotifPrep()}
function restAdj(n,d){
  ST.restBy=ST.restBy||{};const v=Math.min(600,Math.max(15,restFor(n)+d));
  if(v===ST.restSec)delete ST.restBy[n];else ST.restBy[n]=v;saveST();
  if(SS&&!SS.fin&&SS.ex[SS.idx]&&SS.ex[SS.idx].n===n){
    if(SS.rest.run)SS.rest.endAt=Math.max(Date.now()+1000,SS.rest.endAt+d*1000);
    else SS.rest.left=v;
    saveSS();
  }
  render();
}
function finish(){
  restNotifCancel();
  const tot=SS.ex.reduce((a,e)=>a+e.sets.length,0);
  if(!tot){SS=null;saveSS();tab('home');toast('기록 없이 종료했어요');return}
  SS.ex.forEach((e,i)=>saveEx(i));
  SS.fin=true;SS.sec=Math.round((Date.now()-SS.start)/1000);saveSS();
  RVD={diff:'',hardest:'',pain:'없음',note:''};
  stack=[{v:'home',p:{}},{v:'review',p:{}}];render();toTop();
}
setInterval(()=>{
  if(!SS||SS.fin||cur().v!=='sess')return;
  const t=$('#tm');if(t)t.textContent=fmtT(Date.now()-SS.start);
  const rl=restLeft(),rr=$('#rest');if(rr)rr.textContent=fmtS(rl);
  if(SS.rest.run&&rl<=0){
    restNotifCancel();
    SS.rest={run:false,left:curRest(),endAt:0};saveSS();
    if(ST.al.rest){toast('휴식이 끝났어요. 다음 세트를 시작해요');try{navigator.vibrate&&navigator.vibrate([200,100,200])}catch(e){}}
    render();
  }
},1000);

/* ===== AI 코치 질문 (피드백 화면 · 운동 중 공용) ===== */
let SQ='';
const SQ_PRESET=['다음 세트 무게를 어떻게 할까요?','이 운동 자세 팁 알려주세요','지금 자극이 잘 안 와요','통증이 있어요. 계속해도 될까요?'];
function sqHtml(){
  const e=SS&&!SS.fin&&SS.ex[SS.idx];if(!e)return '';
  return `<div class="h2">AI 코치에게 질문</div><div class="mu">${esc(e.n)} · 오늘 한 세트와 최근 기록을 같이 보내요</div>
<div class="chips" style="margin-top:10px">${SQ_PRESET.map(t=>`<button class="chip" data-a="sqq" data-p="${esc(t)}">${esc(t)}</button>`).join('')}</div>
<textarea id="sqq" placeholder="예: 3세트에서 횟수가 많이 떨어졌어요">${esc(SQ)}</textarea>
<button class="btn" data-a="sqgo" id="sqgo">물어보기</button>${aiLeftEl()}<div id="sqa" style="white-space:pre-wrap;margin-top:12px;font-size:15px"></div><div class="mu aino" id="sqan" hidden>AI가 만든 답변이에요. 참고용으로만 활용하세요.</div>
<button class="btn ghost" data-a="shx">닫기</button>`;
}
/* 지금 하고 있는 운동의 오늘 세트 */
function sqLive(e){
  const cu=curOf(e),done=e.sets.map((x,i)=>{const p=e.sets[i-1],g=x.t&&p&&p.t?(x.t-p.t)/1000:0;return wtxt(x)+'×'+num(x.r)+(x.rir!==''&&x.rir!=null?'(RIR '+x.rir+')':'')+(g>5&&g<900?' [앞 세트와 '+fmtSec(g)+']':'')});
  return '\n\n[지금 운동 중이야. 세트 사이 휴식 중에 보는 거니까 2~4줄로 아주 짧고 바로 쓸 수 있게 답해줘.]\n오늘 이 운동: 목표 '+e.plan+'세트, 한 세트: '+(done.join(', ')||'아직 없음')+'\n다음 세트 입력값: '+(num(cu.w)?wtxt(cu)+'×':'')+(num(cu.r)||'-')+'회 · 계획 휴식 '+fmtSec(restFor(e.n));
}
async function coachAsk(ex,q,live,out,btn,note){
  if(!out)return;
  if(!navigator.onLine){out.textContent='오프라인 상태예요. 인터넷에 연결된 뒤 다시 시도해주세요.';return}
  if(!aiLeft()){out.textContent=aiOut();return}
  const a=logs.filter(l=>l.ex===ex&&!(live&&SS&&l.date===SS.date)).sort(cmpD),ds=[...new Set(a.map(l=>l.date))].sort(),lg=ds.length?exOn(ex,ds[ds.length-1]):null,fb=lg?suggest(lg).t:'';
  const hist=a.slice(0,6).map(l=>l.date+': '+l.sets.map(x=>wtxt(x)+'×'+num(x.r)+(x.rir!==''&&x.rir!=null?'(RIR '+x.rir+')':'')).join(', ')+(gaps(l.sets).length?' [세트 간 평균 '+fmtSec(gaps(l.sets).reduce((p,q)=>p+q,0)/gaps(l.sets).length)+', 계획 휴식 '+fmtSec(restFor(ex))+']':'')+(l.note?' (피드백: '+l.note+')':'')).join('\n');
  await wgLoad();
  const prompt='너는 웨이트 트레이닝 코치야. 아래는 사용자의 운동 앱이 규칙 기반으로 만든 제안과 최근 기록이야. 사용자의 질문에 한국어로 짧고 구체적으로 답해줘. 세트 표기는 중량×횟수(RIR)이고 RIR은 한계까지 남은 횟수야. 통증이나 두통 같은 증상이 언급되면 무리하지 말고 필요하면 진료를 권해줘. 사용자 정보(목표, 선호 강도, 경력, 기구, 통증 부위)가 있으면 거기에 맞춰 답해줘.'+profLine()+'\n\n운동: '+ex+'\n자동 제안: '+(fb||'-')+'\n최근 기록(최신순):\n'+(hist||'없음')+live+wgRef(ex,2)+'\n\n질문: '+q;
  if(btn)btn.disabled=true;out.textContent='답변을 만드는 중…';if(note)note.hidden=true;
  try{const t=await askGemini(prompt,t=>{out.textContent=t});out.textContent=t||'답변이 비어 있어요. 다시 시도해주세요.';if(t)aiSpend();if(note)note.hidden=false}
  catch(e){const c=e&&e.code;out.textContent=c==='ai-off'?'AI 코치 기능이 아직 준비되지 않았어요. (관리자: Firebase 콘솔에서 AI Logic을 켜주세요)':c==='load'?'AI 코치를 불러오지 못했어요. 인터넷 연결을 확인해주세요.':c===429?'지금 앱 전체 AI 무료 한도가 찼어요. 내 남은 횟수는 줄지 않았어요. 나중에 다시 시도해주세요.':c===503?'서버가 혼잡해요. 잠시 후 다시 시도해주세요.':'답변을 가져오지 못했어요. 다시 시도해주세요.'+(e&&e.detail?'\n('+e.detail+')':'')}
  if(btn)btn.disabled=false;
}

/* ===== 대체 운동 ===== */
let SUBSEL=0;
function subCands(){
  const e=SS.ex[SS.idx],c=CAT[e.n]||{},used=new Set(SS.ex.map(x=>x.n));
  const dis=String(ST.dislike).split(/[,，]/).map(s=>s.trim()).filter(Boolean);
  const alts=(EXI[e.n]||{}).alts||[],sub=(EXI[e.n]||{}).sub,ai=n=>{const i=alts.indexOf(n);return i<0?99:i};
  return Object.values(CAT).filter(x=>x.n!==e.n&&c.g&&x.g===c.g&&!used.has(x.n)&&okEq(x.n,eqNow())&&injOf(x.n,ST.pain)!=='X'&&!dis.some(d=>x.n.includes(d)))
    .sort((a,b)=>ai(a.n)-ai(b.n)||(b.p===c.p)-(a.p===c.p)||(sub&&((EXI[b.n]||{}).sub===sub)-((EXI[a.n]||{}).sub===sub))||(TIER_N[tierOf(a.n)]??4)-(TIER_N[tierOf(b.n)]??4)||logCount(b.n)-logCount(a.n)).slice(0,3);
}
function vSub(){
  if(!SS||SS.fin)return vHome();
  const e=SS.ex[SS.idx],cs=subCands();
  if(SUBSEL>=cs.length)SUBSEL=0;
  return hdr('대체 운동')+
`<div class="card w"><b>${esc(e.n)}</b>을(를) 지금 할 수 없나요?<div class="mu">사용 가능한 기구로 할 수 있는 같은 부위 운동을 골라봤어요.</div></div>
${sec('현재 사용 가능한 기구')}<div class="chips">${eqNow().map(k=>`<span class="chip on">${esc(k)}</span>`).join('')||'<span class="mu">선택된 기구가 없어요 (맨몸 운동만 가능)</span>'}<button class="chip" data-a="toenv">기구 변경</button></div>
${sec('추천 대체 운동')}
${cs.length?cs.map((c,i)=>`<button class="item" style="${i===SUBSEL?'border-color:var(--ac);background:var(--acs)':''}" data-a="subsel" data-p="${i}"><span class="num">${i+1}</span>${thumb(c.n)}<div class="sp"><b>${esc(c.n)}</b>${i===0?'<span class="tag" style="margin-left:6px">추천</span>':''}<div class="mu">${esc(exSub(c))} · ${esc(eqLabel(c.n))}</div></div></button>`).join('')+`<button class="btn" data-a="subok">이 운동으로 변경하기</button>`
:`<div class="card mu">사용 가능한 기구로 할 수 있는 같은 부위 운동이 없어요. 운동 환경에서 기구를 확인해보세요.</div><button class="btn sub" data-a="toenv">운동 환경 열기</button>`}`;
}

/* ===== 운동 후 피드백 ===== */
let RVD={diff:'',hardest:'',pain:'없음',note:''};
const FACES=[['3+','3+','여유'],['3','3','3회'],['2','2','보통'],['1','1','어려움'],['0','0','매우 어려움']];
function vReview(){
  if(!SS||!SS.fin)return vHome();
  const tot=SS.ex.reduce((a,e)=>a+e.sets.length,0),exs=SS.ex.filter(e=>e.sets.length),gs=exs.map(e=>e.n);
  return `<div class="h1" style="margin-top:8px">운동 완료</div><div class="mu">${md(SS.date)} 기록을 저장했어요. 아래 리뷰를 남기면 다음 운동 제안에 반영돼요.</div>
<div class="card" style="margin-top:12px"><div class="hero"><div class="sp"><div class="mu">오늘의 운동</div><div class="h1">${esc(SS.f)}</div><div class="meta">${ic('clock')}${Math.max(1,Math.round(SS.sec/60))}분</div><div class="meta">${ic('list')}${exs.length}개 운동 · ${tot}세트</div></div>${fig(gs)}</div></div>
${sec('전체 난이도 <span class="mu">(RIR 기준)</span>')}
<div class="faces">${FACES.map(f=>`<button class="face ${RVD.diff===f[0]?'on':''}" data-a="diff" data-p="${f[0]}"><i>${f[1]}</i>${f[2]}</button>`).join('')}</div>
${sec('가장 힘들었던 운동')}<select data-c="hardest" aria-label="가장 힘들었던 운동"><option value="">선택 안 함</option>${exs.map(e=>`<option ${RVD.hardest===e.n?'selected':''}>${esc(e.n)}</option>`).join('')}</select>
${sec('통증이 있었나요?')}<div class="rad">${['없음','약간','심함'].map(p=>`<button class="${RVD.pain===p?'on':''}" data-a="pain" data-p="${p}">${p}</button>`).join('')}</div>
${sec('오늘 운동은 어땠나요?')}<textarea data-i="rvnote" placeholder="예) 3세트부터 힘이 많이 떨어졌어요">${esc(RVD.note)}</textarea>
<button class="btn" data-a="rvdone">피드백 완료</button>`;
}

/* ===== AI 피드백(분석) ===== */
let RVSEL=null;
/* 피드백 분석 기준과 근거 (내 설정에 맞춘 값) */
function rvWhy(){
  const r=ROUTINE_RULES,ri=r.rir[ST.intensity]||r.rir['보통'],se=r.sets[ST.exp]||r.sets['1년 미만'];
  const rt=k=>`${fmtSec(r.rest[k][0])}~${fmtSec(r.rest[k][1])}`;
  return `<details class="card" id="rvwhy" style="margin-top:12px"><summary><b>분석 기준과 근거</b></summary><div class="mu" style="margin-top:8px;font-size:13px;line-height:1.6">
<b>목표 반복 횟수</b> 큰 복합 운동(스쿼트·데드리프트·바벨 프레스 등) ${r.reps.big.join('~')}회, 보조 복합 운동 ${r.reps.acc.join('~')}회, 고립 운동 ${r.reps.iso.join('~')}회. 근육 성장은 가벼운 무게부터 무거운 무게까지 한계에 가깝게 하면 비슷하게 일어나서, 운동 종류에 맞게 나눴어요.<br>
<b>증량</b> 모든 세트에서 목표 범위의 위쪽을 채우면 올려요. 폭은 상체 약 2.5%, 하체 약 5%(최소 원판 2.5kg, 덤벨 2kg)예요. 미국스포츠의학회(ACSM)는 목표보다 1~2회 더 할 수 있으면 2~10% 올리라고 권해요.<br>
<b>강도(RIR)</b> 선호 강도 '${esc(ST.intensity||'보통')}' 기준 ${rirTxt(ri)}. 연구에서는 한계에 가까울수록 근육 성장이 조금 더 컸고, 근력은 RIR이 달라도 비슷했어요. 한계(RIR 0)까지 가는 게 꼭 필요하지는 않아서 큰 복합 운동에서만 주의를 드려요.<br>
<b>휴식</b> 큰·보조 복합 운동 ${rt('big')}, 고립 운동 ${rt('iso')}. 1분보다 짧게 쉬면 근육 성장에 조금 불리하고, 1분 30초를 넘으면 차이가 작아요. 그래서 길게 쉬는 건 문제 삼지 않아요.<br>
<b>주간 세트</b> 운동 경력 '${esc(ST.exp||'1년 미만')}' 기준 부위마다 주 ${se[0]}~${se[1]}세트. 세트를 늘릴수록 효과가 커지지만 많아질수록 늘어나는 폭은 줄어요.<br>
<b>정체와 피로</b> 최근 4번 기록이 오르지 않거나 두 번 연속 3% 넘게 떨어지면 알려드려요. 이 기준은 연구가 아니라 흔히 쓰는 코칭 방식이에요.<br>
<span style="font-size:12px">참고: ACSM Position Stand(2009, 2026) · Robinson 외(2024) Sports Medicine · Singer 외(2024) Frontiers in Sports and Active Living · Schoenfeld 외(2017) J Sports Sci · Pelland 외(2024) SportRxiv</span></div></details>`;
}
function vRv(p){
  const dates=[...new Set(logs.map(l=>l.date))].sort().reverse();
  if(!dates.length)return `<div class="h1">피드백</div><div class="card mu" style="margin-top:12px">운동을 기록하면 여기에 분석과 다음 운동 제안이 나와요.</div>`;
  const date=p.date&&dates.includes(p.date)?p.date:(dates.includes(RVSEL)?RVSEL:dates[0]);
  const a=analyze(date),tt=date===today()?'오늘':md(date);
  const rv=a.rv,face=rv&&FACES.find(f=>f[0]===rv.diff);
  return `<div class="h1">${tt}의 운동 분석</div><div class="mu">AI가 아니라 운동 연구를 바탕으로 정한 규칙으로 분석했어요. <button class="lnk" data-a="rvwhy">기준 보기</button></div>
<div class="chips" style="margin:12px 0 4px">${dates.slice(0,6).map(d=>`<button class="chip ${d===date?'on':''}" data-a="rvd" data-p="${d}">${md(d)}</button>`).join('')}</div>
${rv?`<div class="card" style="margin-top:12px"><div class="row"><div class="sp"><b>내 피드백${face?' · 난이도 '+face[2]:''}</b><div class="mu">${rv.hardest?'가장 힘들었던 운동: '+esc(rv.hardest)+' · ':''}통증 ${esc(rv.pain||'없음')}${rv.sec?' · '+Math.max(1,Math.round(rv.sec/60))+'분':''}</div></div></div>${rv.note?`<div class="mu" style="margin-top:8px">${esc(rv.note)}</div>`:''}</div>`:''}
<div class="card g" style="margin-top:12px"><div class="h2">잘한 점</div>${a.good.map(t=>`<div class="li">${esc(t)}</div>`).join('')}</div>
<div class="card w"><div class="h2">확인할 점</div>${a.warn.length?a.warn.map(t=>`<div class="li">${esc(t)}</div>`).join(''):'<div class="mu">특별히 확인할 점이 없어요.</div>'}</div>
<div class="card b"><div class="h2">다음 운동 제안</div>${a.sug.map(s=>`<div class="li"><span><b>${esc(s.ex)}</b><br>${esc(s.t)}</span></div>`).join('')}<button class="btn" data-a="apply" data-p="${date}">다음 운동에 적용하기</button></div>
${sec('이번 기록 요약')}
${a.exs.map(e=>{const rs=e.sets.map(s=>s.rir===''||s.rir==null?'-':s.rir).join('/');return `<div class="item">${thumb(e.ex,'s')}<div class="sp"><b>${esc(e.ex)}</b><div class="mu">${esc(e.sets.map(s=>wtxt(s)+'×'+num(s.r)).join(' · '))}</div></div><span class="mu" style="text-align:right">RIR<br>${esc(rs)}${e.gap?`<br>세트 간 ${fmtSec(e.gap)}`:''}</span></div>`}).join('')}
${rvWhy()}
${sec('AI 코치에게 질문')}
<div class="card"><label for="qex" style="margin-top:0">운동 선택</label><select id="qex">${a.exs.map(e=>`<option>${esc(e.ex)}</option>`).join('')}</select>
<label for="qq">질문</label><textarea id="qq" placeholder="예: 왜 증량을 고려하라고 했나요?"></textarea>
<button class="btn" data-a="ask" id="qgo">AI 코치에게 물어보기</button>${aiLeftEl()}<div id="qa" style="white-space:pre-wrap;margin-top:12px;font-size:15px"></div><div class="mu aino" id="qan" hidden>AI가 만든 답변이에요. 참고용으로만 활용하세요.</div><div class="mu" style="margin-top:10px;font-size:12px">질문하면 이 운동의 최근 기록과 메모가 AI 서비스로 전달돼요. <button class="lnk" style="font-size:12px" data-a="go" data-p="terms">자세히</button></div></div>`;
}

/* ===== 기록 ===== */
let LG={mode:'week',off:0};
function rangeOf(mode,off){
  const t=pd(today());
  if(mode==='week'){const m=mondayOf(t);m.setDate(m.getDate()+off*7);const e=new Date(m);e.setDate(e.getDate()+6);return{a:dstr(m),b:dstr(e),label:`${m.getMonth()+1}월 ${m.getDate()}일 - ${e.getMonth()+1}월 ${e.getDate()}일`}}
  if(mode==='month'){const m=new Date(t.getFullYear(),t.getMonth()+off,1),e=new Date(m.getFullYear(),m.getMonth()+1,0);return{a:dstr(m),b:dstr(e),label:`${m.getFullYear()}년 ${m.getMonth()+1}월`}}
  return{a:'0000-00-00',b:'9999-99-99',label:'전체 기간'};
}
function statsOf(r){
  const ls=logs.filter(l=>l.date>=r.a&&l.date<=r.b),ds=new Set(ls.map(l=>l.date));
  let v=0,sec=0;ls.forEach(l=>v+=vol(l.sets));ds.forEach(d=>{if(RV[d]&&RV[d].sec)sec+=RV[d].sec});
  return{n:ds.size,v:Math.round(v),sec,ls,ds:[...ds].sort().reverse()};
}
const dlt=(a,b)=>{if(!b)return '';const p=Math.round((a-b)/b*100);return `<span class="dl ${p>=0?'up':'dn'}">${p>=0?'↑ +':'↓ '}${p}%</span>`};
function vLog(){
  const r=rangeOf(LG.mode,LG.off),s=statsOf(r),pr=LG.mode==='all'?null:statsOf(rangeOf(LG.mode,LG.off-1));
  const by={};s.ls.forEach(l=>{const o=by[l.ex]||(by[l.ex]={});o[l.date]=Math.max(o[l.date]||0,maxW(l.sets))});
  const grow=Object.keys(by).sort((a,b)=>Object.keys(by[b]).length-Object.keys(by[a]).length).slice(0,3);
  const prs=[...new Set(logs.map(l=>l.ex))].sort((a,b)=>logCount(b)-logCount(a)).slice(0,3);
  const hrs=s.sec?(s.sec>=3600?Math.floor(s.sec/3600)+'시간 '+Math.round(s.sec%3600/60)+'분':Math.max(1,Math.round(s.sec/60))+'분'):'-';
  return `<div class="row" style="margin-bottom:10px"><div class="h1 sp" style="margin:0">기록</div><button class="btn sm" data-a="madd">+ 직접 기록</button></div>
<div class="seg">${[['week','주간'],['month','월간'],['all','전체']].map(m=>`<button class="${LG.mode===m[0]?'on':''}" data-a="lgm" data-p="${m[0]}">${m[1]}</button>`).join('')}</div>
<div class="nav2"><button class="ib" data-a="lgo" data-p="-1" aria-label="이전" ${LG.mode==='all'?'hidden':''}>${ic('back')}</button><b>${esc(r.label)}</b><button class="ib" data-a="lgo" data-p="1" aria-label="다음" ${LG.mode==='all'||LG.off>=0?'hidden':''}>${ic('chev')}</button></div>
${(()=>{const k=streaks();return `<div class="streak"><div><div class="mu">연속 운동</div><b>${k.weeks}주</b></div><div><div class="mu">주 ${k.goalN}회 목표 달성</div><b>${k.goal}주 연속</b><div class="mu" style="font-size:12px">이번 주 ${k.thisWeek}/${k.goalN}회</div></div></div>`})()}
${LG.mode==='month'?calHtml(r.a):''}
<div class="stats"><div class="stat"><div class="mu">운동 횟수</div><b>${s.n}회</b>${pr?dlt(s.n,pr.n):''}</div><div class="stat"><div class="mu">총 볼륨</div><b>${s.v.toLocaleString()}kg</b>${pr?dlt(s.v,pr.v):''}</div><div class="stat"><div class="mu">운동 시간</div><b>${hrs}</b></div></div>
${(()=>{const gs=setsByGroup(s.ls);if(!gs.length)return '';const mx=gs[0][1];return sec('부위별 세트 수')+`<div class="card">${gs.map(([g,n])=>`<div class="gbar"><span>${esc(g)}</span><span class="bt"><i style="width:${Math.round(n/mx*100)}%"></i></span><b>${n}세트</b></div>`).join('')}${LG.mode==='week'?`<div class="mu" style="margin-top:6px;font-size:12px">운동 경력 기준 부위마다 주 ${(ROUTINE_RULES.sets[ST.exp]||ROUTINE_RULES.sets['1년 미만']).join('~')}세트 정도가 권장돼요.</div>`:''}</div>`})()}
${sec('주요 운동 성장')}
${grow.length?grow.map(n=>{const ds=Object.keys(by[n]).sort(),vs=ds.map(d=>by[n][d]);return `<div class="item"><div class="sp"><b>${esc(n)}</b><div class="mu">${r2(vs[0])}kg → ${r2(vs[vs.length-1])}kg · ${ds.length}회</div></div>${spark(vs)}</div>`}).join(''):'<div class="card mu">이 기간의 기록이 없어요.</div>'}
${sec('개인 기록')}
${prs.length?prs.map(n=>{const ss=logs.filter(l=>l.ex===n).flatMap(l=>l.sets),b=bestSet(ss),e=best1rm(ss);return `<div class="item">${thumb(n,'s')}<div class="sp"><b>${esc(n)}</b>${e?`<div class="mu">예상 1RM ${r1(e)}kg</div>`:''}</div><b style="font-variant-numeric:tabular-nums">${esc(wtxt(b))} × ${num(b.r)}</b></div>`}).join(''):'<div class="card mu">기록이 쌓이면 개인 기록이 나와요.</div>'}
${sec('내역')}
${s.ds.length?s.ds.map(d=>`<div class="card"><div class="row" style="margin-bottom:4px"><b class="sp">${md(d)}</b><button class="lnk" data-a="rvd2" data-p="${d}">분석 보기</button></div>${dayEx(d).map(e=>`<div class="row" style="padding:6px 0;border-top:1px solid var(--bd)"><div class="sp"><b style="font-size:14px">${esc(e.ex)}</b><div class="mu">${esc(e.sets.map(x=>wtxt(x)+'×'+num(x.r)+(x.rir!==''&&x.rir!=null?'('+x.rir+')':'')).join(' · '))}</div></div><button class="x" data-a="rm" data-p="${esc(logs.filter(l=>l.ex===e.ex&&l.date===d).map(l=>l.id).join(','))}" aria-label="기록 삭제">✕</button></div>`).join('')}</div>`).join(''):'<div class="card mu">이 기간의 내역이 없어요.</div>'}`;
}
