/* 화면: MY · 몸무게 · 약관 · 시트 · 동작 크게 보기 · 운동 직접 추가 */
/* ===== MY·설정 ===== */
function vMy(){
  const sub=[`${ST.height?ST.height+'cm':''}`,`${ST.weight?ST.weight+'kg':''}`].filter(Boolean).join(' · ');
  const L=(l,v,a,p)=>`<button class="lrow" data-a="${a}"${p?` data-p="${p}"`:''}><span class="sp">${l}</span><span class="v">${esc(v)}</span>${ic('chev')}</button>`;
  return `<div class="card"><div class="row"><div class="av">${esc((ST.name||'나').slice(0,1))}</div><div class="sp"><div class="h2">${esc(ST.name||'이름 없음')}</div><div class="mu">${esc(sub||'키·몸무게를 입력해보세요')}</div></div><button class="btn sm sub" data-a="pedit">편집</button></div>
<div class="row" style="gap:8px;margin-top:12px"><div class="card sp" style="margin:0;background:var(--sf2)"><div class="mu">목표</div><b>${esc(ST.goal)}</b></div><button class="card sp" style="margin:0;background:var(--sf2);text-align:left;border:1px solid var(--bd);color:var(--tx)" data-a="go" data-p="weight"><div class="mu">몸무게 기록 ›</div><b>${(()=>{const l=wtList();return l.length?r2(l[l.length-1].kg)+'kg':'기록하기'})()}</b></button></div></div>
${sec('내 정보')}<div class="card" style="padding:4px 14px">
${L('운동 목표',ST.goal,'sedit','goal')}${L('운동 가능 시간',ST.mins+'분','sedit','mins')}${L('주 운동 횟수','주 '+ST.perWeek+'회','sedit','week')}${L('기본 휴식 시간',fmtSec(ST.restSec),'sedit','rest')}${L('운동 강도',ST.intensity||'미설정','sedit','inten')}${L('운동 경력',ST.exp||'미설정','sedit','exp')}${L('중점 부위',focusOf().join(', ')||'없음','sedit','focus')}${L('통증·부상 부위',(ST.pain||[]).join(', ')||'없음','sedit','painp')}${L('싫어하는 운동',ST.dislike||'없음','sedit','dislike')}${L('운동 환경',ST.place,'toenv')}${L('기본 정보 다시 설정','','profre')}</div>
${sec('설정')}<div class="card" style="padding:4px 14px">${(()=>{const d=themeDark();return `<div class="lrow"><span class="sp">다크 모드</span><button class="sw ${d?'on':''}" data-a="theme" data-p="${d?'light':'dark'}" role="switch" aria-checked="${d}" aria-label="다크 모드"></button></div>`})()}${L('알림 설정','','go','alarm')}${L('이용약관 및 개인정보 처리방침','','go','terms')}</div>
${sec('계정')}${syncCard()}
<div class="mu" style="text-align:center">${AUTH?'기록이 구글 계정에 저장되고 있어요.':'구글로 로그인하면 기록이 계정에 저장돼요.'}<br>운동 기록 앱 v${APP_VERSION}<br>동작 그림: Everkinetic (CC BY-SA 4.0) · 근육 그림: react-body-highlighter (MIT)</div>`;
}
let ENV=null;
function vEnv(){
  if(!ENV)ENV={place:ST.place,list:eqNow().slice(),today:false};
  return hdr('운동 환경')+
`${sec('운동 장소')}<div class="chips" style="margin-bottom:8px">${PLACES.map(x=>`<button class="chip ${ENV.place===x?'on':''}" data-a="eplace" data-p="${x}">${x}</button>`).join('')}</div>
${sec('사용 가능한 기구')}<div class="card" style="padding:4px 14px">${EQ_ALL.map(k=>`<button class="lrow ${ENV.list.includes(k)?'on':''}" data-a="eqt" data-p="${k}"><span class="ck">${ic('check')}</span><span class="sp">${k}</span></button>`).join('')}</div>
<div class="card"><div class="row"><div class="sp"><b>오늘만 변경하기</b><div class="mu">현재 설정은 유지하고, 오늘만 바꿔요.</div></div><button class="sw ${ENV.today?'on':''}" data-a="etoday" role="switch" aria-checked="${ENV.today}" aria-label="오늘만 변경하기"></button></div></div>
<button class="btn" data-a="envsave">저장하기</button>`;
}
function vAlarm(){
  if(NATIVE&&EXACT===null)exactCheck().then(()=>{if(cur().v==='alarm')render()});
  const row=(k,ico,t,d)=>`<div class="arow"><span class="aic">${ico}</span><div class="sp"><b>${t}</b><div class="mu">${d}</div></div><button class="sw ${ST.al[k]?'on':''}" data-a="alt" data-p="${k}" role="switch" aria-checked="${!!ST.al[k]}" aria-label="${t}"></button></div>`;
  const days=[1,2,3,4,5,6,0].map(d=>DAYS[d]).join('·');
  return hdr('알림 설정')+`<div class="card" style="padding:4px 14px">
${row('plan',ic('bell'),'운동 예정 알림',`매일 정한 시간에 그날 루틴(${esc(dayTitle(new Date().getDay()))} 등)을 알려줘요. 쉬는 날에는 오지 않아요.`)}
${ST.al.plan?`<div class="arow sub"><span class="aic"></span><span class="sp mu">알림 시간</span><input type="time" id="altime" data-c="altime" value="${esc(ST.al.planTime)}" class="tm"></div>`:''}
${row('rest',ic('clock'),'휴식 종료 알림','휴식 시간이 끝나면 진동과 알림으로 알려줘요. 다른 앱을 보거나 화면이 꺼져 있어도 와요.')}
${NATIVE&&ST.al.rest&&EXACT!==null?`<div class="arow sub"><span class="aic"></span><div class="sp"><span class="mu">${EXACT?'정확한 시각에 알려요 (알람 및 리마인더 허용됨)':'화면이 꺼져 있으면 알림이 1~2분 늦을 수 있어요. 설정에서 \'알람 및 리마인더\'를 허용하면 정확한 시각에 와요.'}</span></div>${EXACT?'':'<button class="btn sub" style="width:auto;padding:8px 12px;font-size:13px" data-a="exactgo">허용하기</button>'}</div>`:''}
${row('awake',ic('sun'),'운동 중 화면 켜두기','운동을 시작하면 끝날 때까지 화면이 저절로 꺼지지 않아요. 전원 버튼으로는 끌 수 있어요.')}
</div>
<div class="mu" style="padding:0 4px">${NATIVE?'처음 한 번 알림 권한을 허용해주세요. 운동을 이미 시작한 날에는 홈 화면 안내가 사라져요.':'PC(웹)에서는 브라우저 탭이 열려 있을 때만 알림이 와요. 휴대폰 앱에서는 앱이 꺼져 있어도 알림이 와요.'}</div>`;
}
function vRir(){
  return hdr('RIR 안내')+`<div class="card"><div class="h2">RIR(한계까지 남은 반복 횟수)</div><div class="mu" style="margin-top:6px">세트를 마쳤을 때 한계까지 몇 회 더 할 수 있었는지 선택해요.</div>
<div class="rirs" style="margin-top:12px">${[['3+','여유','3회 이상'],['3','3회','3회 더'],['2','2회','2회 더'],['1','1회','1회 더'],['0','한계','0회']].map(x=>`<div class="rb on"><i>${x[0]}</i>${x[1]}<br>${x[2]}</div>`).join('')}</div></div>
<div class="card"><div class="mu">예시</div><div style="margin-top:4px">35kg × 8회, RIR 2<br><span class="mu">→ 8회를 하고 2회 더 할 수 있었다는 뜻이에요.</span></div></div>
<div class="card g"><div class="h2">RIR을 기록하면</div><div class="li">더 정확한 증량 시점을 알려드려요.</div><div class="li">운동 루틴 조정과 분석에 쓰여요.</div><div class="li">보통 근비대 운동은 RIR 1~2를 목표로 해요.</div></div>`;
}

/* ===== 몸무게 기록 ===== */
const wtList=()=>Object.entries(WT).filter(([d,x])=>x&&x.kg!=null).map(([d,x])=>({d,kg:+x.kg})).sort((a,b)=>a.d<b.d?-1:1);
function wtAt(list,daysAgo){const t=new Date();t.setDate(t.getDate()-daysAgo);const ds=dstr(t);let r=null;list.forEach(x=>{if(x.d<=ds)r=x});return r}
let WTR='3m';
function wtChart(list){
  if(list.length<2)return '<div class="mu" style="text-align:center;padding:24px 0">기록이 2개 이상 쌓이면 그래프가 나와요.</div>';
  const W=340,H=150,P=28,xs=list.map(x=>pd(x.d).getTime()),ys=list.map(x=>x.kg);
  const x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.floor(Math.min(...ys)-0.5),y1=Math.ceil(Math.max(...ys)+0.5);
  const X=t=>P+(x1===x0?0.5:(t-x0)/(x1-x0))*(W-P-8),Y=v=>8+(1-(v-y0)/((y1-y0)||1))*(H-P);
  const pts=list.map((x,i)=>[X(xs[i]),Y(x.kg)]);
  return `<svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="몸무게 변화 그래프">
<line x1="${P}" y1="${Y(y1)}" x2="${W-8}" y2="${Y(y1)}" stroke="var(--bd)"/><line x1="${P}" y1="${Y(y0)}" x2="${W-8}" y2="${Y(y0)}" stroke="var(--bd)"/>
<text x="2" y="${Y(y1)+4}" font-size="10" fill="var(--mu)">${y1}</text><text x="2" y="${Y(y0)+4}" font-size="10" fill="var(--mu)">${y0}</text>
<polyline fill="none" stroke="var(--ac)" stroke-width="2.5" stroke-linejoin="round" points="${pts.map(p=>p.map(v=>v.toFixed(1)).join(',')).join(' ')}"/>
${pts.map(p=>`<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="3" fill="var(--ac)"/>`).join('')}
<text x="${P}" y="${H-4}" font-size="10" fill="var(--mu)">${md(list[0].d)}</text><text x="${W-8}" y="${H-4}" font-size="10" fill="var(--mu)" text-anchor="end">${md(list[list.length-1].d)}</text></svg>`;
}
function vWeight(){
  const all=wtList(),cutDays={'1m':31,'3m':92,'all':99999}[WTR];
  const t=new Date();t.setDate(t.getDate()-cutDays);const from=dstr(t);
  const list=all.filter(x=>x.d>=from),last=all[all.length-1];
  const dl=(a,b)=>{if(!a||!b)return '-';const d=Math.round((a.kg-b.kg)*10)/10;const good=ST.goal==='체지방 감량'?d<0:ST.goal==='근육 증가'?d>0:null;return `<span class="dl ${good===null||d===0?'':good?'up':'dn'}">${d>0?'+':''}${d}kg</span>`};
  const w1=wtAt(all,7),m1=wtAt(all,30),first=all[0];
  return hdr('몸무게 기록')+`<div class="card"><label for="wtin" style="margin-top:0">오늘 몸무게 (${md(today())})</label>
<div class="row"><input id="wtin" inputmode="decimal" placeholder="예: 72.4" value="${WT[today()]&&WT[today()].kg!=null?esc(WT[today()].kg):''}" style="font-size:20px;font-weight:700;text-align:center"><span style="font-weight:700">kg</span><button class="btn sm" data-a="wtsave">저장</button></div></div>
<div class="stats"><div class="stat"><div class="mu">현재</div><b>${last?r2(last.kg)+'kg':'-'}</b></div><div class="stat"><div class="mu">1주 전 대비</div><b>${last&&w1&&w1!==last?dl(last,w1):'-'}</b></div><div class="stat"><div class="mu">1달 전 대비</div><b>${last&&m1&&m1!==last?dl(last,m1):'-'}</b></div></div>
<div class="card"><div class="seg">${[['1m','1개월'],['3m','3개월'],['all','전체']].map(r=>`<button class="${WTR===r[0]?'on':''}" data-a="wtr" data-p="${r[0]}">${r[1]}</button>`).join('')}</div>${wtChart(list)}
${first&&last&&first!==last?`<div class="mu" style="text-align:center">처음(${md(first.d)}) 대비 ${dl(last,first)}</div>`:''}</div>
${sec('기록')}${all.length?all.slice().reverse().slice(0,60).map(x=>`<div class="item"><div class="sp"><b>${md(x.d)}</b></div><b style="font-variant-numeric:tabular-nums">${r2(x.kg)}kg</b><button class="x" data-a="wtdel" data-p="${x.d}" aria-label="삭제">✕</button></div>`).join(''):'<div class="card mu">아직 기록이 없어요.</div>'}`;
}

/* ===== 이용약관 및 개인정보 처리방침 ===== */
const TERMS_DATE='2026년 12월 3일';
const K_CONSENT='ai-consent-v1';
/* AI 사람별 하루 사용 한도. 앱 전체 Gemini 무료 한도(모델당 하루 약 20회)를 한 사람이 다 쓰지 않게 막아요.
   설정(ST.ai)에 저장돼서 구글 로그인하면 기기를 바꿔도 이어져요. 기기에서 막는 것이라 일부러 우회하는 것까지 막지는 못해요. */
/* 등급별 한도. 나중에 월정액(더 높은 한도·더 좋은 모델)을 붙일 때 등급만 더하고 aiTier()가 구독 상태를 보게 하면 돼요.
   models는 그 등급이 쓸 Gemini 모델 순서예요(지금은 무료 등급만 있고, 실제 호출 모델은 src/firebase-web.js의 MODELS). */
const AI_TIERS={free:{day:5,label:'무료',models:['gemini-flash-latest','gemini-3-flash-preview']}};
const aiTier=()=>AI_TIERS.free; // 결제 기능이 생기면 여기서 구독 등급을 돌려줘요
const aiUsed=()=>ST.ai&&ST.ai.d===today()?num(ST.ai.n):0;
const aiLeft=()=>Math.max(0,aiTier().day-aiUsed());
const aiLeftTxt=()=>aiLeft()?`오늘 남은 AI 사용 ${aiLeft()}/${aiTier().day}회`:`오늘 AI 사용 ${aiTier().day}회를 모두 썼어요 · 내일 다시 쓸 수 있어요`;
const aiLeftEl=()=>`<div class="mu ailf" style="font-size:12px;margin-top:6px;text-align:center">${aiLeftTxt()}</div>`;
function aiSpend(){ST.ai={d:today(),n:aiUsed()+1};saveST();document.querySelectorAll('.ailf').forEach(e=>{e.textContent=aiLeftTxt()})}
const aiOut=()=>'오늘 AI 사용 '+aiTier().day+'회를 모두 썼어요. 한도는 자정에 다시 채워져요.';
const aiConsent=()=>{try{return localStorage.getItem(K_CONSENT)==='2'}catch(e){return false}};
function vTerms(){
  return hdr('이용약관 및 개인정보 처리방침')+`<div class="card terms">
<div class="mu">시행일: ${TERMS_DATE}</div>
<h3>1. 서비스 내용</h3>
<p>운동 기록 앱(이하 "앱")은 요일별 루틴, 세트 기록, 기록 분석, AI 코치 질문 기능을 제공해요. 앱의 분석·제안과 AI 코치의 답변은 <b>참고용 정보이며 의료적 조언이 아니에요.</b> 통증이 있거나 건강에 이상이 있으면 운동을 멈추고 전문가와 상담하세요.</p>
<h3>2. 처리하는 정보</h3>
<ul>
<li><b>운동 기록</b>: 운동 이름, 날짜, 중량·횟수·RIR, 세트 완료 시각, 메모</li>
<li><b>운동 후 피드백</b>: 난이도, 가장 힘들었던 운동, 통증 여부, 메모, 운동 시간</li>
<li><b>몸무게 기록</b>: 날짜별 몸무게</li>
<li><b>설정</b>: 이름, 키, 몸무게, 나이·성별(선택), 운동 경력, 운동 목표·강도, 운동 장소와 사용 가능한 기구, 주당 횟수·운동 시간, 통증·부상 부위, 싫어하는 운동, 휴식 시간, 알림 설정, 직접 추가한 운동</li>
<li><b>구글 로그인 시</b>: 구글 계정의 이메일 주소와 계정 식별자(UID)</li>
<li><b>오류 정보(안드로이드 앱)</b>: 앱이 멈추거나 오류가 났을 때의 오류 내용, 기기 모델, 안드로이드·앱 버전, 앱 설치 식별자. 운동 기록·이름·이메일은 담지 않아요.</li>
</ul>
<p>통증·부상 부위와 통증·컨디션 메모는 건강과 관련된 정보일 수 있어요. 꼭 필요한 내용만 적어주세요. 나이·성별·통증 부위는 입력하지 않아도 앱을 쓸 수 있어요.</p>
<h3>3. 저장 위치와 보관</h3>
<ul>
<li><b>이 기기</b>: 모든 정보는 기본적으로 기기(앱/브라우저) 안에 저장돼요.</li>
<li><b>구글 로그인 시</b>: 기기 간 동기화를 위해 기록·피드백·설정이 Google Firebase(Cloud Firestore, 제공: Google LLC)에 저장돼요. 저장 서버는 국외(미국 등)에 있을 수 있어요. 본인 계정의 정보는 본인만 읽고 쓸 수 있게 막혀 있어요.</li>
<li>보관 기간: 직접 삭제하기 전까지 보관해요. 아래 "삭제 방법"으로 언제든 지울 수 있어요.</li>
</ul>
<h3>4. AI 코치 질문 시 전달되는 정보</h3>
<p>'AI 코치에게 질문'을 사용하면 답변을 만들기 위해 다음 내용이 <b>Google LLC의 AI 서비스(Gemini API, Firebase AI Logic)</b>로 전달돼요.</p>
<ul>
<li>입력한 질문</li>
<li>선택한 운동의 최근 기록(최대 6회): 중량·횟수·RIR, 세트 사이 시간, <b>메모(통증 등 포함)</b></li>
<li>앱이 만든 자동 제안</li>
<li><b>프로필 정보</b>(입력한 것만): 키·몸무게·나이·성별, 운동 경력, 목표·강도, 운동 장소·기구, 주당 횟수·운동 시간, <b>통증·부상 부위</b>, 싫어하는 운동</li>
</ul>
<p>이름·이메일은 보내지 않아요. 전달된 내용은 Google의 약관과 개인정보처리방침에 따라 처리되며, 무료 요금제에서는 <b>Google이 서비스 개선을 위해 사용할 수 있어요.</b> 민감한 내용은 질문이나 메모에 적지 마세요. AI 답변은 부정확할 수 있어요.</p>
<h3>5. AI로 운동 채우기 시 전달되는 정보</h3>
<p>운동 추가 화면에서 'AI로 채우기'를 누르면 입력한 <b>운동 이름과 설명</b>이 AI 서비스(위 4번과 같음)로 전달되고, 정식 운동 추가를 위해 <b>운동 이름·설명·AI 제안·앱 버전</b>이 앱 관리자에게 이메일로 전달돼요(메일 발송: Formspree, Inc., 미국). 이름·이메일 등 계정 정보는 보내지 않아요.</p>
<h3>6. 정보를 받는 곳 (처리 위탁 · 국외 이전)</h3>
<ul>
<li><b>Google LLC</b> (미국) — 구글 로그인, 기록 동기화 저장(Firebase), AI 코치 답변 생성(Gemini), 오류 보고(Firebase Crashlytics, 안드로이드 앱에서 오류를 고치기 위해 사용, 90일 보관). 로그인하거나 AI 코치를 사용할 때 인터넷을 통해 전송되고, 위 목적이 끝나거나 삭제할 때까지 보관돼요.</li>
</ul>
<ul><li><b>Formspree, Inc.</b> (미국) — 'AI로 채우기' 요청을 관리자 이메일로 전달. 메일 전송 목적이 끝나면 Formspree의 보관 정책에 따라 처리돼요.</li></ul>
<p>위 외에는 다른 곳에 정보를 팔거나 제공하지 않아요.</p>
<h3>7. 삭제 방법과 이용자 권리</h3>
<ul>
<li><b>계정 삭제(탈퇴)</b>: MY → 계정 → "계정 삭제(탈퇴)"를 누르면 계정과 클라우드 기록이 모두 지워져요. 앱이 없어도 <a href="https://mynameisinsung-source.github.io/fitness/delete-account.html" target="_blank" rel="noopener">계정 삭제 페이지</a>에서 같은 구글 계정으로 로그인해 지울 수 있어요.</li>
<li><b>백업 파일</b>: MY → 백업 / 불러오기로 만든 파일은 이용자의 기기·저장소에만 저장돼요.</li>
<li><b>기기 기록 삭제</b>: 앱을 지우거나 브라우저의 사이트 데이터를 지우면 기기 안의 기록이 지워져요.</li>
<li>몸무게 기록은 MY → 몸무게 기록에서 하나씩 지울 수 있어요.</li>
<li>AI 코치 동의는 아래 버튼으로 언제든 철회할 수 있어요.</li>
</ul>
<h3>8. 문의</h3>
<p>궁금한 점은 앱 배포 페이지(GitHub)의 Issues로 남겨주세요.</p>
<h3>9. 사용한 오픈 자료</h3>
<p>AI 코치와 'AI로 채우기'는 답을 더 정확하게 하려고 앱 안에 들어 있는 <b>wger 운동 데이터베이스</b>(<a href="https://wger.de" target="_blank" rel="noopener">wger.de</a>, wger 기여자들)의 운동 이름·근육·기구·동작 설명을 참고해요. 이 자료는 <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener">CC BY-SA 4.0</a> 조건으로 쓰며, 설명을 짧게 줄여 넣었어요. 기기 밖으로 이용자 정보를 보내지 않아요.</p>
<h3>10. 변경</h3>
<p>내용이 바뀌면 이 화면과 앱 업데이트 안내(변경사항)로 알려드려요.</p>
${aiConsent()?`<button class="btn sub" data-a="consentoff">AI 코치 정보 전달 동의 철회</button>`:''}
</div>`;
}
const consentHtml=(next)=>`<div class="h2">AI 코치를 쓰기 전에 확인해주세요</div>
<p class="mu" style="margin-top:6px">답변을 만들기 위해 아래 내용이 <b>Google의 AI 서비스</b>로 전달돼요.</p>
<div class="card" style="background:var(--sf2)"><div class="li">입력한 질문</div><div class="li">선택한 운동의 최근 기록(중량·횟수·RIR·세트 사이 시간)</div><div class="li">기록에 적은 <b>메모(통증 등)</b></div><div class="li">입력한 프로필: 키·몸무게·나이·성별, 경력·목표·강도·기구, <b>통증·부상 부위</b></div></div>
<p class="mu">이름·이메일은 보내지 않아요. 전달된 내용은 Google이 서비스 개선에 사용할 수 있어요. AI 답변은 참고용이며 의료적 조언이 아니에요.</p>
<button class="lnk" data-a="termsgo">이용약관 및 개인정보 처리방침 보기</button>
<button class="btn" data-a="${next?next():'consenton'}">동의하고 계속하기</button><button class="btn ghost" data-a="shx">취소</button>`;

/* ===== 시트(모달) ===== */
const openSheet=h=>{$('#sheet').innerHTML=`<div class="sh">${h}</div>`;$('#sheet').hidden=false};
const closeSheet=()=>{$('#sheet').hidden=true;$('#sheet').innerHTML=''};
$('#sheet').addEventListener('click',e=>{if(e.target===$('#sheet'))closeSheet()});
let MS=null;
function manualHtml(){
  return `<div class="h2">직접 기록 추가</div><label for="msd">날짜</label><input type="date" id="msd" data-i="msd" value="${esc(MS.date)}">
<label for="mse">운동 이름</label><input id="mse" data-i="mse" list="exlist" value="${esc(MS.ex)}" placeholder="예: 벤치프레스" autocomplete="off"><datalist id="exlist">${Object.keys(CAT).map(n=>`<option value="${esc(n)}">`).join('')}</datalist>
<label>세트 (중량 kg · 횟수 · RIR)</label>${MS.sets.map((s,i)=>`<div class="srow"><span class="mu" style="text-align:center">${i+1}</span><input inputmode="decimal" data-i="ms" data-n="${i}" data-k="w" placeholder="kg" value="${esc(s.w)}"><input inputmode="numeric" data-i="ms" data-n="${i}" data-k="r" placeholder="횟수" value="${esc(s.r)}"><input data-i="ms" data-n="${i}" data-k="rir" placeholder="RIR" value="${esc(s.rir)}"><button class="x" data-a="msdel" data-p="${i}" aria-label="세트 삭제">✕</button></div>`).join('')}
<button class="btn sub" data-a="msadd" style="margin-top:4px">+ 세트 추가</button>
<label for="msn">피드백</label><textarea id="msn" data-i="msn" placeholder="컨디션, 자세, 다음에 바꿀 점">${esc(MS.note)}</textarea>
<button class="btn" data-a="mssave">저장</button><button class="btn ghost" data-a="shx">닫기</button>`;
}
function profileHtml(){
  const f=(id,l,v,t)=>`<label for="${id}">${l}</label><input id="${id}" ${t||''} value="${esc(v)}">`;
  return `<div class="h2">프로필 편집</div>${f('pn','이름',ST.name)}${f('ph','키 (cm)',ST.height,'inputmode="decimal"')}${f('pw','몸무게 (kg)',ST.weight,'inputmode="decimal"')}${f('pa','나이 (선택)',ST.age,'inputmode="numeric"')}
<label for="psx">성별 (선택)</label><select id="psx">${['','남성','여성','밝히지 않음'].map(x=>`<option value="${x}"${ST.sex===x?' selected':''}>${x||'선택 안 함'}</option>`).join('')}</select>
<button class="btn" data-a="psave">저장</button><button class="btn ghost" data-a="shx">닫기</button>`;
}
/* 내 운동 설정: 항목마다 맞는 방식으로 바로 바꿔요 */
const GOALS=[['근육 증가','근비대 · 중량과 볼륨을 늘려요'],['체지방 감량','칼로리 소모 · 짧은 휴식'],['체력 향상','지구력 · 전신 컨디션'],['건강 유지','부상 없이 꾸준하게']];
let SE=null;
function seHtml(){
  const k=SE.k;
  if(k==='goal')return `<div class="h2">운동 목표</div><div class="card" style="padding:4px 14px;margin-top:12px">${GOALS.map(([g,d])=>`<button class="lrow ${ST.goal===g?'on':''}" data-a="seset" data-p="${g}"><span class="ck">${ic('check')}</span><span class="sp"><b style="font-size:15px">${g}</b><div class="mu">${d}</div></span></button>`).join('')}</div><button class="btn ghost" data-a="shx">닫기</button>`;
  if(k==='week')return `<div class="h2">주 운동 횟수</div><div class="mu" style="margin:4px 0 12px">일주일에 며칠 운동하나요?</div><div class="chips" style="justify-content:space-between">${[1,2,3,4,5,6,7].map(n=>`<button class="chip ${ST.perWeek===n?'on':''}" style="flex:1;text-align:center;padding:12px 0" data-a="seset" data-p="${n}">${n}</button>`).join('')}</div><button class="btn ghost" data-a="shx">닫기</button>`;
  if(k==='rest'||k==='mins'){
    const c=k==='rest'?{t:'기본 휴식 시간',min:30,max:300,step:30,u:'초',v:SE.v,d:'운동마다 따로 정한 휴식 시간이 없을 때 써요. 30초 단위로 조절해요.'}:{t:'운동 가능 시간',min:20,max:180,step:10,u:'분',v:SE.v,d:'홈의 예상 시간, 운동 시간 피드백에 써요.'};
    return `<div class="h2">${c.t}</div><div class="mu" style="margin-top:4px">${c.d}</div>
<div class="slv"><input type="number" id="sen" data-i="sen" inputmode="numeric" min="${c.min}" max="${c.max}" step="${c.step}" value="${c.v}"><span>${c.u}${k==='rest'?` <span class="mu" id="sefm">(${fmtSec(c.v)})</span>`:''}</span></div>
<input type="range" id="ser" data-i="ser" min="${c.min}" max="${c.max}" step="${c.step}" value="${c.v}" class="rng">
<div class="row mu" style="justify-content:space-between;font-size:12px"><span>${c.min}${c.u}</span><span>${c.max}${c.u}</span></div>
<button class="btn" data-a="sesave">저장</button><button class="btn ghost" data-a="shx">닫기</button>`;
  }
  const lst=(t,arr,curv)=>`<div class="h2">${t}</div><div class="card" style="padding:4px 14px;margin-top:12px">${arr.map(([g,d])=>`<button class="lrow ${curv===g?'on':''}" data-a="seset" data-p="${g}"><span class="ck">${ic('check')}</span><span class="sp"><b style="font-size:15px">${g}</b>${d?`<div class="mu">${d}</div>`:''}</span></button>`).join('')}</div><button class="btn ghost" data-a="shx">닫기</button>`;
  if(k==='inten')return lst('운동 강도',INTENS,ST.intensity);
  if(k==='exp')return lst('운동 경력',EXPS.map(x=>[x,'']),ST.exp);
  if(k==='painp')return `<div class="h2">통증·부상 부위</div><div class="mu" style="margin-top:4px">AI 코치가 이 부위에 무리가 덜 가는 쪽으로 답해요.</div><div class="chips" style="margin-top:12px">${PAINS.map(x=>`<button class="chip ${SE.v.includes(x)?'on':''}" data-a="sepain" data-p="${x}">${x}</button>`).join('')}</div><button class="btn" data-a="sesave">저장</button><button class="btn ghost" data-a="shx">닫기</button>`;
  if(k==='focus')return `<div class="h2">중점 부위</div><div class="mu" style="margin-top:4px">더 키우고 싶은 부위를 ${FOCUS_MAX}개까지 골라요. 기본 루틴에서 이 부위의 주간 세트를 목표 범위 위쪽까지 채우고, 운동 순서도 앞쪽에 둬요.</div><div class="chips" style="margin-top:12px">${FOCUS.map(x=>`<button class="chip ${SE.v.includes(x)?'on':''}" data-a="sefocus" data-p="${x}">${x}</button>`).join('')}</div>${ST.rt&&ST.rt.d?'<div class="mu" style="font-size:12px;margin-top:10px">지금은 직접 고친 루틴을 쓰고 있어요. 루틴 편집의 \'기본 루틴으로 바꾸기\'를 누르면 반영돼요.</div>':''}<button class="btn" data-a="sesave">저장</button><button class="btn ghost" data-a="shx">닫기</button>`;
  if(k==='dislike')return `<div class="h2">싫어하는 운동</div><div class="mu" style="margin-top:4px">대체 운동을 추천할 때 빼고 골라요. 쉼표로 구분해요.</div><input id="sed" style="margin-top:12px" value="${esc(ST.dislike)}" placeholder="예: 풀업, 바벨 로우"><button class="btn" data-a="sesave">저장</button><button class="btn ghost" data-a="shx">닫기</button>`;
  return '';
}
const backupHtml=()=>`<div class="h2">백업 / 불러오기</div><p class="mu">${AUTH?'구글 계정으로 자동 동기화되고 있어요. 따로 파일로 보관하고 싶을 때 써요.':'게스트는 기록이 이 기기에만 저장돼요. 기기를 바꾸거나 앱을 지우기 전에 백업해두세요.'} 기록·피드백·설정·몸무게가 압축 파일 하나에 담겨요.</p>
<button class="btn" data-a="bkdo">백업하기 (압축 파일 저장)</button><button class="btn sub" data-a="bkimp">불러오기 (백업 파일 선택)</button><button class="btn ghost" data-a="shx">닫기</button>`;

/* ===== 동작 크게 보기 (시작 ↔ 끝 자세를 부드럽게 반복) ===== */
let LB=null;
function lbHtml(){
  const n=LB.n,im=EXIMG[EXMAP[n]],m=musOf(n);
  const cls=LB.mode==='0'?'s0':LB.mode==='1'?'s1':LB.pause?'ps':'';
  return `<div class="lbh"><b class="sp" style="font-size:17px">${esc(n)}</b><button class="ib" data-a="lbx" aria-label="닫기"><svg class="i" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>
<div class="lbv ${cls}" style="--spd:${LB.slow?'4.2s':'2.6s'}"><img class="a" src="${ps(im[0])}" alt="${esc(n)} 시작 자세"><img class="b" src="${ps(im[1])}" alt="${esc(n)} 끝 자세"></div>
<div class="lbc"><button class="chip ${LB.mode==='a'?'on':''}" data-a="lbm" data-p="a">${LB.mode==='a'&&!LB.pause?'일시정지':'재생'}</button><button class="chip ${LB.slow?'on':''}" data-a="lbs">느리게</button><button class="chip ${LB.mode==='0'?'on':''}" data-a="lbm" data-p="0">시작 자세</button><button class="chip ${LB.mode==='1'?'on':''}" data-a="lbm" data-p="1">끝 자세</button></div>
<div class="lbm">${figM(m[0],m[1])}<div class="sp"><div class="mu">주 자극</div><b>${esc(musL(m[0])||'-')}</b>${m[1].length?`<div class="mu" style="margin-top:4px">보조: ${esc(musL(m[1]))}</div>`:''}</div></div>`;
}
function lbOpen(n){
  if(!EXIMG[EXMAP[n]])return;
  LB={n,mode:'a',pause:false,slow:false};
  let el=$('#lb');if(!el){el=document.createElement('div');el.id='lb';el.setAttribute('role','dialog');el.setAttribute('aria-label','동작 보기');document.body.appendChild(el);el.addEventListener('click',e=>{if(e.target===el)lbClose()})}
  el.innerHTML=lbHtml();el.hidden=false;
}
const lbDraw=()=>{const el=$('#lb');if(el&&LB)el.innerHTML=lbHtml()};
function lbClose(){const el=$('#lb');if(el){el.hidden=true;el.innerHTML=''}LB=null}

/* ===== 운동 직접 추가 ===== */
let CE=null;
const EQ_PICK=['덤벨','바벨','스미스 머신','케이블','벤치','풀업 바','밴드','머신'];
function ceOpen(n){
  const x=(ST.custom||[]).find(c=>c.n===n);
  CE=x?JSON.parse(JSON.stringify(Object.assign({mus:[[],[]],eq:'',days:[]},x))):{n:'',g:'가슴',mus:[[],[]],eq:'',sets:3,kg:'',desc:'',days:[]};
  CE.orig=x?x.n:null;CE.days=x?daysOf(x.n):[];openSheet(ceHtml());
}
function ceHtml(){
  const eqs=CE.eq?CE.eq.split('+'):[];
  const ms=m=>CE.mus[0].includes(m)?'p1':CE.mus[1].includes(m)?'p2':'';
  return `<div class="h2">${CE.orig?'운동 편집':'운동 추가'}</div>
<label for="cen">운동 이름</label><input id="cen" data-i="cen" value="${esc(CE.n)}" placeholder="예: 레그 프레스" autocomplete="off">
${CE.orig?'':`<div class="card" style="background:var(--sf2);margin:10px 0 0"><label for="cex" style="margin-top:0">어떤 운동인지 설명 <span class="mu">(선택)</span></label><textarea id="cex" data-i="cex" style="min-height:60px" placeholder="예: 케이블 머신에서 양손을 모아 가슴 앞으로 당기는 운동">${esc(CE.x||'')}</textarea>
<button class="btn sub" data-a="ceai" id="ceaib" style="margin-top:8px">AI로 채우기</button>${aiLeftEl()}<div class="mu" style="font-size:12px;margin-top:6px">AI가 부위·자극 근육·기구·추천 세트를 채워줘요. 동작 그림이 들어간 정식 운동으로 추가될 수 있게 앱 관리자에게도 요청이 전달돼요.</div></div>`}
<label>부위</label><div class="chips">${['가슴','등','어깨','팔','복근','하체','기타'].map(g=>`<button class="chip ${CE.g===g?'on':''}" data-a="ceg" data-p="${g}">${g}</button>`).join('')}</div>
<label>자극 부위 <span class="mu">(한 번 누르면 주 자극, 두 번은 보조, 세 번은 해제)</span></label>
<div style="display:grid;grid-template-columns:1fr 132px;gap:10px;align-items:start"><div class="chips">${MUSL.map(([m,l])=>`<button class="chip ${ms(m)}" data-a="cem" data-p="${m}">${l}</button>`).join('')}</div>${figM(CE.mus[0],CE.mus[1],'bigfig')}</div>
<label>기구 <span class="mu">(선택 안 하면 맨몸)</span></label><div class="chips">${EQ_PICK.map(k=>`<button class="chip ${eqs.includes(k)?'on':''}" data-a="ceq" data-p="${k}">${k}</button>`).join('')}</div>
<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px"><div><label for="ces">기본 세트 수</label><input id="ces" data-i="ces" inputmode="numeric" value="${esc(CE.sets)}"></div><div><label for="cek">기본 중량 (kg)</label><input id="cek" data-i="cek" inputmode="decimal" value="${esc(CE.kg)}" placeholder="맨몸이면 비워두기"></div></div>
<label for="ced">추천 세트·메모</label><input id="ced" data-i="ced" value="${esc(CE.desc)}" placeholder="예: 3세트 × 10~12회 · RIR 2">
<label>루틴에 넣을 요일 <span class="mu">(선택)</span></label><div class="chips">${[1,2,3,4,5,6,0].map(d=>`<button class="chip ${CE.days.includes(d)?'on':''}" data-a="ced" data-p="${d}">${DAYS[d]}</button>`).join('')}</div>
<button class="btn" data-a="cesave">저장</button><button class="btn ghost" data-a="shx">닫기</button>`;
}
function ceSave(){
  const n=CE.n.trim();
  if(!n){toast('운동 이름을 입력해주세요');return}
  if(BUILTIN.has(n)||(n!==CE.orig&&(ST.custom||[]).some(c=>c.n===n))){toast('이미 있는 운동 이름이에요');return}
  const x={n,g:CE.g,mus:CE.mus,eq:CE.eq,sets:Math.max(1,num(CE.sets)||3),kg:String(CE.kg).trim()===''?'':num(CE.kg),desc:CE.desc.trim(),days:[]};
  const was=CE.orig?daysOf(CE.orig):[],want=CE.days.slice();
  const rtChange=CE.orig&&CE.orig!==n&&was.length||want.length!==was.length||want.some(d=>!was.includes(d));
  const r=rtChange?rtEdit():null;
  if(!rtChange&&!(ST.rt&&ST.rt.d))x.days=was; // 루틴을 아직 저장하지 않았다면 예전 방식대로 운동에 요일을 남겨요
  ST.custom=(ST.custom||[]).filter(c=>c.n!==CE.orig&&c.n!==n);ST.custom.push(x);
  if(r){[0,1,2,3,4,5,6].forEach(g=>{const L=r.d[g].i.filter(v=>v!==CE.orig&&v!==n);if(want.includes(g)){const k=r.d[g].i.indexOf(CE.orig);if(k>=0&&k<=L.length)L.splice(k,0,n);else L.push(n)}r.d[g].i=L;if(L.length&&!r.d[g].f)r.d[g].f=DAYS[g]+'요일 운동'});ST.rt={lg:r.lg,d:r.d};planNotifSync()}
  if(CE.orig&&CE.orig!==n&&ST.restBy&&ST.restBy[CE.orig]){ST.restBy[n]=ST.restBy[CE.orig];delete ST.restBy[CE.orig]}
  saveST();buildCat();closeSheet();
  if(CE.orig&&CE.orig!==n&&cur().v==='detail')cur().p={n};
  render();toast(CE.orig?'운동을 수정했어요':'운동을 추가했어요');CE=null;
}
