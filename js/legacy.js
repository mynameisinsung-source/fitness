/* 옛 데이터 정리: 예전 이름으로 남은 기록을 운동 사전 이름으로 바꿔요 (별칭은 data/exercises.js의 EX_ALIAS).
   기기마다, 그리고 동기화·불러오기로 기록이 들어올 때마다 돌아요. 이미 바뀐 기록은 그대로 둬요. */
const exName=n=>EX_ALIAS[n]||n;
/* 개발자 본인의 예전 고정 루틴 (v2.10.0 전): 요일: [이름, 메모, [운동]]. 이 루틴으로 기록한 사람이 루틴을 저장한 적 없으면 이걸 저장해 줘요 */
const RT_OLD={
1:["어깨 + 상부 가슴","두통이 있으면 무리하지 말고 운동 중단. 갑작스럽거나 심한 운동성 두통은 진료 필요.",["인클라인 덤벨 레터럴 레이즈","인클라인 스미스 머신 벤치프레스","스미스 머신 숄더프레스","덤벨 리어델트 플라이","라잉 레그 레이즈"]],
2:["등 너비(수직 당기기) + 이두","케이블 로우는 금요일(수평 당기기)로 이동",["풀업","랫풀다운","스미스머신 바벨로우","케이블 풀오버","인클라인 덤벨컬","해머컬"]],
3:["가슴 + 삼두","",["벤치프레스(스미스)","인클라인 덤벨 프레스","덤벨 플라이 또는 케이블 플라이","JM 프레스","오버헤드 케이블 삼두 익스텐션","라잉 레그 레이즈"]],
4:["어깨 + 후면 삼각근","케이블 레터럴 레이즈는 케이블 각도 제약으로 우선 제외",["인클라인 덤벨 레터럴 레이즈","시티드 덤벨 또는 스미스 숄더프레스","리어델트 플라이","덤벨 레터럴 레이즈"]],
5:["등 두께(수평 당기기) + 풀업 보완","기구 자리 상황에 따라 순서 변경 가능",["풀업","바벨 로우","체스트 서포티드 덤벨 로우","케이블 로우","라잉 레그 레이즈"]],
6:["상부 가슴 + 어깨 + 팔 보완","숄더프레스는 주 2회(월 메인/목 가볍게)로 제한. 왼쪽 어깨 통증이 반복되면 해당 동작은 중단하고 후면 어깨·팔 위주로 조정.",["인클라인 덤벨 프레스","인클라인 덤벨 레터럴 레이즈","리어델트 플라이 또는 페이스 풀","인클라인 덤벨컬","JM 프레스 또는 케이블 푸시다운"]],
0:["상체 가벼운 보완 (후면 어깨 + 팔)","프레스·풀업 등 큰 근육 운동은 제외. 흉추 회전 및 광배/가슴/후면 어깨 스트레칭, 가벼운 걷기 15~20분(선택). 왼쪽 어깨 통증이 남아 있으면 후면 어깨도 가동범위를 줄이거나 생략.",["밴드 풀어파트","리어델트 플라이","페이스 풀","해머컬","케이블 푸시다운"]]};
const RT_CUT='2026-12-04';
const RT_OLDN=new Set(Object.values(RT_OLD).flatMap(x=>x[2].map(exName)));
let lgC={n:-1,v:false};
function logsLegacy(){if(lgC.n!==logs.length)lgC={n:logs.length,v:logs.some(l=>l.date<RT_CUT&&RT_OLDN.has(exName(l.ex)))};return lgC.v}
function rtOld(){const d={};Object.entries(RT_OLD).forEach(([g,[f,m,i]])=>{d[g]={f,m,i:[...new Set(i.map(exName))]}});return{d}}
/* 이름 바꾸기. 설정은 시각(u)을 안 바꾸고 저장해요: 동기화 전 새 기기가 클라우드 설정을 덮어쓰지 않게 (기기마다 같은 결과라 괜찮아요) */
function migrate(){
  const ren=o=>{if(!o)return o;const r={};let c=false;Object.keys(o).forEach(k=>{const n=exName(k);if(n!==k)c=true;r[n]=o[k]});return c?r:o};
  const s0=JSON.stringify(ST);
  if(!(ST.rt&&ST.rt.d)&&logsLegacy())ST.rt=rtOld();
  if(ST.rt&&ST.rt.d){delete ST.rt.lg;Object.values(ST.rt.d).forEach(d=>{d.i=[...new Set(d.i.map(exName))];if(d.p)d.p=ren(d.p)})}
  ST.restBy=ren(ST.restBy);ST.targets=ren(ST.targets);
  if(ST.extra&&Array.isArray(ST.extra.list))ST.extra.list=[...new Set(ST.extra.list.map(exName))];
  if(JSON.stringify(ST)!==s0)try{localStorage.setItem(K_ST,JSON.stringify(ST))}catch(e){}
  if(logs.some(l=>exName(l.ex)!==l.ex)){try{localStorage.setItem(K_LOG+'-before-rename',JSON.stringify(logs))}catch(e){}logs.forEach(l=>{l.ex=exName(l.ex)});sv(K_LOG,logs)}
  if(Object.values(RV).some(r=>r&&exName(r.hardest)!==r.hardest)){Object.values(RV).forEach(r=>{if(r&&r.hardest)r.hardest=exName(r.hardest)});sv(K_RV,RV)}
  if(SS&&Array.isArray(SS.ex)&&SS.ex.some(e=>exName(e.n)!==e.n)){SS.ex.forEach(e=>{e.n=exName(e.n)});saveSS()}
}
