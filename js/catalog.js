/* 운동 카탈로그 · 루틴 · 처방 규칙 · 기록 계산 · 리뷰 규칙 */
/* ===== 운동 카탈로그 ===== */
/* 운동별 기구. 사전(EXD)·LIBX에 있는 운동은 거기서 채워요. 여기엔 예전 루틴에만 있는 이름만 남겨요 */
const EQR={
'덤벨 리어델트 플라이':'덤벨','스미스머신 바벨로우':'스미스 머신','벤치프레스(스미스)':'스미스 머신','덤벨 플라이 또는 케이블 플라이':'덤벨+벤치|케이블','시티드 덤벨 또는 스미스 숄더프레스':'덤벨+벤치|스미스 머신','리어델트 플라이 또는 페이스 풀':'덤벨|케이블|밴드','JM 프레스 또는 케이블 푸시다운':'바벨+벤치|스미스 머신|케이블'};
/* 기본 루틴 템플릿용으로 더한 운동 [이름, 기구, 세트, 추천 세트, 주 자극, 보조 자극, 그림 id] */
const LIBX=[
['바벨 백 스쿼트','바벨',3,'3세트 × 6~10회 · RIR 2',['quads','glutes'],['adductors','hamstrings','lower-back']],
['레그 프레스','머신',3,'3세트 × 10~12회 · RIR 2',['quads','glutes'],['hamstrings']],
['고블릿 스쿼트','덤벨',3,'3세트 × 10~15회 · RIR 2',['quads','glutes'],['abs']],
['맨몸 스쿼트','',3,'3세트 × 15~20회',['quads','glutes'],['hamstrings']],
['루마니안 데드리프트','바벨|덤벨',3,'3세트 × 8~10회 · RIR 2 · 허리를 곧게',['hamstrings','glutes'],['lower-back']],
['힙 쓰러스트','바벨+벤치|덤벨+벤치',3,'3세트 × 10~12회 · RIR 2',['glutes'],['hamstrings']],
['글루트 브릿지','',3,'3세트 × 15~20회',['glutes'],['hamstrings']],
['런지','',3,'3세트 × 다리별 10~12회 · 덤벨을 들면 더 힘들어요',['quads','glutes'],['hamstrings','adductors']],
['레그 컬','머신',3,'3세트 × 10~15회 · RIR 1~2',['hamstrings'],['calves']],
['레그 익스텐션','머신',3,'3세트 × 12~15회 · RIR 1~2',['quads'],[]],
['카프 레이즈','',3,'3세트 × 15~20회',['calves'],[]],
['바벨 벤치프레스','바벨+벤치',3,'3세트 × 6~10회 · RIR 2',['chest'],['front-deltoids','triceps'],'0078'],
['덤벨 벤치프레스','덤벨+벤치',3,'3세트 × 8~12회 · RIR 2',['chest'],['front-deltoids','triceps']],
['체스트 프레스 머신','머신',3,'3세트 × 10~12회 · RIR 2',['chest'],['front-deltoids','triceps']],
['푸시업','',3,'3세트 × 할 수 있는 만큼 (힘들면 무릎 대고)',['chest','triceps'],['front-deltoids','abs']],
['바벨 오버헤드 프레스','바벨',3,'3세트 × 6~10회 · RIR 2',['front-deltoids'],['triceps','trapezius']],
['덤벨 숄더프레스','덤벨',3,'3세트 × 8~12회 · RIR 2',['front-deltoids'],['triceps','trapezius'],'0038'],
['원암 덤벨 로우','덤벨',3,'3세트 × 팔별 10~12회 · RIR 2',['upper-back','trapezius'],['biceps','back-deltoids']],
['밴드 로우','밴드',3,'3세트 × 15~20회',['upper-back'],['biceps','back-deltoids']],
['덤벨 컬','덤벨',3,'3세트 × 10~12회',['biceps'],['forearm']],
['바벨 컬','바벨',3,'3세트 × 8~12회',['biceps'],['forearm']],
['덤벨 오버헤드 익스텐션','덤벨',3,'3세트 × 10~12회',['triceps'],[]],
['밴드 푸시다운','밴드',3,'3세트 × 15~20회',['triceps'],[]],
['플랭크','',3,'3세트 × 30~60초',['abs'],['obliques']],
['크런치','',3,'3세트 × 15~20회',['abs'],['obliques']]];
LIBX.forEach(x=>{EQR[x[0]]=x[1];if(x[6])EXMAP[x[0]]=x[6]});
const EXI={};EXD.forEach(x=>{const inj={};(x[6].match(/[가-힣]+[X△]/g)||[]).forEach(t=>inj[t.slice(0,-1)]=t.slice(-1));EXI[x[0]]={n:x[0],part:x[1],sub:x[2],tier:x[3],fat:x[4],diff:x[5],inj,eq:x[7],alts:x[8],mus:[x[9],x[10]]};EQR[x[0]]=x[7]});
/* 그림이 같은 운동은 같은 그림을 써요 */
[['스미스 머신 벤치프레스','0078'],['스미스 머신 로우','0026'],['덤벨 플라이','0056'],['인클라인 덤벨 컬','0214'],['클로즈그립 랫풀다운','0096'],['어시스트 풀업','0087'],['친업','0087']].forEach(([n,id])=>{if(!EXMAP[n])EXMAP[n]=id});
const TIER_N={S:0,A:1,B:2,C:3},DIFF_N={'초':1,'중':2,'상':3};
const tierOf=n=>EXI[n]?EXI[n].tier:'';
/* 아픈 부위 기준: X 빼기, △ 조심(세트 줄이고 RIR 1 더 남기기). 사전에 없는 운동은 예전 규칙(PAIN_AVOID)에 걸리면 X */
function injOf(n,pains){let r='';(pains||[]).forEach(pn=>{const e=EXI[n];const v=e?e.inj[pn]||'':(PAIN_AVOID[pn]&&PAIN_AVOID[pn].test(n)?'X':'');if(v==='X')r='X';else if(v==='△'&&r!=='X')r='△'});return r}
/* 경력별로 고를 수 있는 난이도: 처음이면 초, 1년 미만(또는 미설정)은 초·중, 1년 이상은 전부 */
const diffMax=P=>P.exp==='처음이에요'?1:(!P.exp||P.exp==='1년 미만')?2:3;
const diffOf=n=>EXI[n]?DIFF_N[EXI[n].diff]:(/^바벨 /.test(n)?2:1);
const fatOf=n=>EXI[n]?EXI[n].fat:(exKind(n)==='big'?4:exKind(n)==='acc'?3:1);
const PRULES=[['복근',/레그 레이즈|플랭크|크런치/],['하체',/스쿼트|레그 프레스|데드리프트|힙 쓰러스트|브릿지|런지|레그 컬|레그 익스텐션|카프/],['어깨',/레터럴|숄더프레스|오버헤드 프레스|리어델트|페이스 풀|풀어파트/],['이두',/컬/],['삼두',/JM|푸시다운|삼두|익스텐션/],['등',/풀업|랫풀|로우|풀오버/],['가슴',/벤치프레스|덤벨 프레스|플라이|푸시업|체스트 프레스/]];
const partOf=n=>{const r=PRULES.find(q=>q[1].test(n));return r?r[0]:''};
const grp=n=>{const p=partOf(n);return p==='이두'||p==='삼두'?'팔':p};
const CAT={};
const BUILTIN=new Set(LIBX.map(x=>x[0]).concat(EXD.map(x=>x[0])));[1,2,3,4,5,6,0].forEach(g=>RT0[g].i.forEach(x=>BUILTIN.add(x[0])));
/* 예전 루틴 운동의 추천 세트 문구에는 개발자 본인의 중량(예: 50kg)이 들어 있어서, 예전 루틴을 쓰는 사람에게만 그대로 보여주고 다른 사람에게는 중량을 뺀 문구를 보여줘요 */
const genDesc=d=>String(d||'').replace(/^[\d.~]+kg( 기준)? · /,'').replace(/ · \d+회 달성 시 [\d.~]+kg$/,'').replace(/ · [^·]*kg[^·]*$/,'').replace(' · 월요일보다 가볍게','');
function buildCat(){
  Object.keys(CAT).forEach(k=>delete CAT[k]);
  const lg=rtLegacy();
  [1,2,3,4,5,6,0].forEach(g=>RT0[g].i.forEach(x=>{if(!CAT[x[0]])CAT[x[0]]=lg?{n:x[0],kg:x[1],sets:x[2],desc:x[3]}:{n:x[0],kg:'',sets:x[2],desc:genDesc(x[3])}}));
  LIBX.forEach(x=>{CAT[x[0]]={n:x[0],kg:'',sets:x[2],desc:x[3],mus:[x[4],x[5]]}});
  Object.values(CAT).forEach(c=>{c.p=partOf(c.n);c.g=grp(c.n)});
  EXD.forEach(x=>{const e=EXI[x[0]],c=CAT[x[0]]||(CAT[x[0]]={n:x[0],kg:'',sets:3,desc:''});c.mus=e.mus;c.g=e.part;c.p=e.part==='팔'?(/삼두/.test(e.sub)?'삼두':/이두|상완근/.test(e.sub)?'이두':'팔'):e.part;c.tier=e.tier});
  (ST.custom||[]).forEach(x=>{if(!x||!x.n||BUILTIN.has(x.n))return;CAT[x.n]={n:x.n,kg:x.kg===''?'':num(x.kg),sets:num(x.sets)||3,desc:x.desc||'',p:x.g||'기타',g:x.g||'기타',mus:x.mus||[[],[]],custom:true};EQR[x.n]=x.eq||''});
}

/* ===== 요일별 루틴 =====
   ST.rt = {lg, d:{0~6:{f:제목, m:메모, i:[운동 이름]}}} — 사용자가 루틴을 고치거나 템플릿을 고르면 저장돼요.
   ST.rt가 없으면: 이 버전 전부터 예전 고정 루틴으로 기록한 사람은 예전 루틴, 아니면 프로필 답(주 횟수·시간·기구·통증)으로 고른 기본 루틴을 보여줘요.
   (저장하지 않고 그때그때 계산해요. 새 기기에서 동기화 전에 설정을 덮어쓰지 않게) */
const RT_CUT='2026-12-04';
const RT0N=new Set();[1,2,3,4,5,6,0].forEach(g=>RT0[g].i.forEach(x=>RT0N.add(x[0])));
let lgC={n:-1,v:false};
function logsLegacy(){if(lgC.n!==logs.length)lgC={n:logs.length,v:logs.some(l=>l.date<RT_CUT&&RT0N.has(l.ex))};return lgC.v}
const rtLegacy=()=>ST.rt&&ST.rt.d?!!ST.rt.lg:logsLegacy();
function rtLegacyBase(){const d={};[0,1,2,3,4,5,6].forEach(g=>{d[g]={f:RT0[g].f,m:RT0[g].m||'',i:RT0[g].i.map(x=>x[0])}});return{lg:1,d}}
/* 규칙 기반 기본 루틴: 슬롯마다 후보를 앞에서부터 보고, 가진 기구로 할 수 있고 아프거나 싫은 운동이 아닌 첫 운동을 골라요 */
const PAIN_AVOID={'목':/오버헤드 프레스|숄더프레스/,'어깨':/오버헤드 프레스|숄더프레스|JM|풀오버|바벨 벤치프레스|풀업/,'팔꿈치':/JM|삼두|덤벨 오버헤드 익스텐션|바벨 컬/,'손목':/바벨 컬|푸시업|JM/,'허리':/바벨 백 스쿼트|루마니안|바벨 로우|바벨 오버헤드/,'무릎':/스쿼트|런지|레그 익스텐션|레그 프레스/,'발목':/런지|카프|스쿼트/};
/* 슬롯마다 후보를 운동 사전의 티어 순서(S → A → B → C)로 적어 뒀어요. 앞에서부터 기구·부상·난이도·피로도 조건에 맞는 첫 운동을 골라요 */
const SL={
 sq:['핵 스쿼트','레그 프레스','바벨 백 스쿼트','스미스 머신 스쿼트','프론트 스쿼트','고블릿 스쿼트','박스 스쿼트','맨몸 스쿼트'],
 sq2:['레그 프레스','불가리안 스플릿 스쿼트','고블릿 스쿼트','스미스 머신 스쿼트','리버스 런지','런지','스텝업','맨몸 스쿼트'],
 hinge:['루마니안 데드리프트','덤벨 루마니안 데드리프트','힙 쓰러스트','싱글 레그 루마니안 데드리프트','굿모닝','글루트 브릿지'],
 glute:['힙 쓰러스트','불가리안 스플릿 스쿼트','케이블 킥백','힙 어브덕션','글루트 브릿지'],
 lunge:['불가리안 스플릿 스쿼트','리버스 런지','런지','스텝업','레그 익스텐션','맨몸 스쿼트'],
 curl:['시티드 레그 컬','라잉 레그 컬','노르딕 컬','싱글 레그 루마니안 데드리프트','글루트 브릿지'],
 ext:['레그 익스텐션','불가리안 스플릿 스쿼트','리버스 런지','스텝업'],
 calf:['카프 레이즈','시티드 카프 레이즈'],
 hpush:['덤벨 벤치프레스','스미스 머신 벤치프레스','바벨 벤치프레스','체스트 프레스 머신','딥스','푸시업','무릎 푸시업'],
 ipush:['인클라인 덤벨 프레스','인클라인 스미스 머신 벤치프레스','인클라인 체스트 프레스 머신','인클라인 바벨 벤치프레스','디클라인 푸시업','덤벨 벤치프레스','푸시업','무릎 푸시업'],
 vpush:['머신 숄더프레스','덤벨 숄더프레스','스미스 머신 숄더프레스','바벨 오버헤드 프레스','랜드마인 프레스','아놀드 프레스','파이크 푸시업'],
 vpull:['풀업','랫풀다운','어시스트 풀업','친업','클로즈그립 랫풀다운','인버티드 로우','원암 덤벨 로우','밴드 로우'],
 hpull:['체스트 서포티드 덤벨 로우','케이블 로우','시티드 머신 로우','원암 덤벨 로우','T바 로우','바벨 로우','스미스 머신 로우','펜들레이 로우','인버티드 로우','밴드 로우'],
 pullover:['클로즈그립 랫풀다운','케이블 풀오버','원암 덤벨 로우','덤벨 풀오버','밴드 풀어파트'],
 lat:['덤벨 레터럴 레이즈','케이블 레터럴 레이즈','인클라인 덤벨 레터럴 레이즈','머신 레터럴 레이즈','밴드 레터럴 레이즈'],
 rear:['리버스 펙덱','리어델트 플라이','페이스 풀','밴드 풀어파트'],
 fly:['케이블 크로스오버','펙덱 플라이','덤벨 플라이','로우 투 하이 케이블 플라이','인클라인 덤벨 플라이','푸시업'],
 bi:['인클라인 덤벨컬','프리처 컬','바벨 컬','덤벨 컬','케이블 컬','밴드 컬','컨센트레이션 컬'],
 bi2:['해머컬','프리처 컬','인클라인 덤벨컬','케이블 컬','덤벨 컬','밴드 컬'],
 tri:['케이블 푸시다운','오버헤드 케이블 삼두 익스텐션','덤벨 오버헤드 익스텐션','라잉 트라이셉스 익스텐션','클로즈그립 벤치프레스','밴드 푸시다운','다이아몬드 푸시업','덤벨 킥백','벤치 딥스'],
 tri2:['오버헤드 케이블 삼두 익스텐션','덤벨 오버헤드 익스텐션','라잉 트라이셉스 익스텐션','케이블 푸시다운','밴드 푸시다운','덤벨 킥백'],
 core:['케이블 크런치','행잉 레그 레이즈','앱 롤아웃','데드버그','크런치','플랭크','리버스 크런치'],
 core2:['행잉 레그 레이즈','팔로프 프레스','데드버그','리버스 크런치','라잉 레그 레이즈','사이드 플랭크']};
const DT={
 fa:['전신 A',['sq','hpush','vpull','hinge','vpush','core','bi','tri']],
 fb:['전신 B',['hinge','ipush','hpull','sq2','vpush','core2','lat','bi2']],
 fc:['전신 C',['sq','vpush','vpull','glute','ipush','lat','core','tri']],
 up:['상체',['hpush','vpull','vpush','hpull','lat','bi','tri','rear']],
 up2:['상체 B',['ipush','hpull','vpull','vpush','rear','bi2','tri2','lat']],
 lo:['하체 + 복근',['sq','hinge','lunge','curl','calf','core','ext']],
 lo2:['하체 B + 복근',['hinge','sq2','glute','ext','calf','core2','curl']],
 push:['밀기 (가슴·어깨·삼두)',['hpush','vpush','ipush','lat','tri','tri2','fly']],
 pull:['당기기 (등·이두)',['vpull','hpull','pullover','rear','bi','bi2','core']],
 legs:['하체 + 복근',['sq','hinge','lunge','curl','ext','calf','core']]};
const WEEK={1:{3:'fa'},2:{1:'fa',4:'fb'},3:{1:'fa',3:'fb',5:'fc'},4:{1:'up',2:'lo',4:'up2',5:'lo2'},5:{1:'up',2:'lo',4:'push',5:'pull',6:'legs'},6:{1:'push',2:'pull',3:'legs',4:'push',5:'pull',6:'legs'}};
/* ===== 루틴 규칙 (연구 근거) — 공용 기준 ROUTINE_RULES(아래 '운동 처방 공용 기준')를 피드백 규칙과 같이 써요 =====
   - 부위별 주간 직접 세트 수: 경력에 따라 처음~1년 6~10, 1~3년 10~16, 3년+ 12~20 (Schoenfeld 2017 용량-반응 메타분석)
   - 각 부위 주 2회 이상 (Schoenfeld 2016 빈도 메타분석)
   - 반복: 복합 6~10 · 보조 8~12 · 고립 12~20 (6~30회 범위 근비대 비슷, Schoenfeld 2017) / 감량·체력 목표는 조금 높게
   - 한계까지 남길 횟수(RIR): 가볍게 3 · 보통 1~2 · 강하게 0~1, 처음이면 복합 운동은 2~3
   - 휴식: 복합 2~3분 · 고립 60~90초 (Schoenfeld 2016 휴식 연구) */
/* 루틴 쪽 세부값 (공용 기준 ROUTINE_RULES에서 정하지 않은 것) */
const RT_RULES={
  smallRatio:0.6,                    // 팔·종아리·복근 주간 세트는 큰 부위의 60% (복합 운동에서 간접 자극을 받아서)
  maxSets:{big:5,acc:5,iso:4},startSets:{big:3,acc:2,iso:2},
  setWork:40,exSetup:60,warmup:300,  // 시간 계산(초): 세트당 동작 시간, 운동 바꾸는 시간, 준비운동
  /* 하루 피로도 = 운동 피로도(1~5) × 세트 × 강도 배수. 한계에 가까이 할수록 세트당 피로와 회복 시간이 커져요 (Pareja-Blanco 2017, Morán-Navarro 2017)
     강하게: 피로도 4~5 운동은 하루 1개, 그 운동은 RIR 1 이상 남겨요. 강도 배수·하루 한도는 코칭 기준값이에요 */
  fatMul:{'가볍게':0.8,'보통':1,'강하게':1.2},fatCap:55,heavyMax:{'가볍게':2,'보통':2,'강하게':1}
};
const fatMulOf=P=>RT_RULES.fatMul[P.intensity]||1;
const dayFat=(names,p,P)=>names.reduce((a,n)=>a+fatOf(n)*((p[n]||{}).s||0),0)*fatMulOf(P||ST);
const fatLv=f=>f>=4?'높음':f>=3?'보통':'낮음'; // 운동별 피로도 표시: 1~2 낮음 · 3 보통 · 4~5 높음
const expOf=P=>ROUTINE_RULES.sets[P.exp]?P.exp:'1년 미만';
const isNov=P=>expOf(P)==='처음이에요'||expOf(P)==='1년 미만';
const goalK=g=>g==='체지방 감량'||g==='체력 향상'?'fit':g==='건강 유지'?'hlth':'hyp';
const kindOf=n=>exKind(n);
/* 주간 세트를 세는 부위 (주 자극 근육 기준) */
const VG={chest:'가슴','upper-back':'등',trapezius:'등','front-deltoids':'어깨','back-deltoids':'어깨',quads:'허벅지 앞',glutes:'엉덩이·허벅지 뒤',hamstrings:'엉덩이·허벅지 뒤',biceps:'이두',triceps:'삼두',calves:'종아리',abs:'복근'};
const VG_BIG=['가슴','등','어깨','허벅지 앞','엉덩이·허벅지 뒤'],VG_SMALL=['이두','삼두','종아리','복근'];
const vgOf=n=>[...new Set(musOf(n)[0].map(m=>VG[m]).filter(Boolean))];
const vg2Of=n=>{const a=vgOf(n);return [...new Set(musOf(n)[1].map(m=>VG[m]).filter(Boolean))].filter(x=>!a.includes(x))}; // 보조 자극 부위는 0.5세트로 세요
function vgTarget(P){const [lo,hi]=ROUTINE_RULES.sets[expOf(P)],o={};VG_BIG.forEach(g=>o[g]=[lo,hi]);VG_SMALL.forEach(g=>o[g]=[Math.round(lo*RT_RULES.smallRatio),Math.round(hi*RT_RULES.smallRatio)]);return o}
/* 운동 하나의 처방: 세트·반복·RIR·휴식 */
function rxFor(n,P,sets){
  P=P||ST;const k=kindOf(n),gk=goalK(P.goal);
  let [lo,hi]=ROUTINE_RULES.reps[k];
  if(gk==='fit')[lo,hi]={big:[8,12],acc:[10,15],iso:[15,20]}[k];     // 감량·체력: 반복 조금 높게
  else if(gk==='hlth'&&k==='big')lo=8;
  if(isNov(P)&&k==='big'&&lo<8){lo=8;hi=Math.max(hi,12)}               // 처음이면 큰 운동도 조금 가볍게
  let reps=lo+'~'+hi;
  if(/플랭크/.test(n))reps='30~60초';else if(/런지|원암/.test(n))reps=(/런지/.test(n)?'다리별 ':'팔별 ')+reps;
  const ri=ROUTINE_RULES.rir[P.intensity]||ROUTINE_RULES.rir['보통'];
  let rir=ri[0]===ri[1]?String(ri[0]):ri[0]+'~'+ri[1];if(isNov(P)&&k==='big'&&ri[1]<3)rir='2~3';else if(fatOf(n)>=4&&ri[0]<1)rir='1~2'; // 피로도 높은 운동은 한계까지 가지 않아요
  const rr=ROUTINE_RULES.rest[k];let rest=gk==='hyp'?Math.round((rr[0]+rr[1])/2/15)*15:rr[0]; // 근비대는 범위 가운데, 감량·체력은 짧은 쪽
  if(fatOf(n)>=4)rest=rr[1];                                            // 피로도 4~5(스쿼트·데드리프트 등)는 길게 쉬어요
  const o={s:sets||RT_RULES.startSets[k],r:reps,rir,rest};
  if(injOf(n,P.pain)==='△'){o.c=1;o.rir=rir.replace(/\d+/g,d=>String(+d+1))} // 아픈 부위에 조심할 운동: RIR 1 더 남기고 세트를 늘리지 않아요
  return o;
}
const rxTxt=x=>`${x.s}세트 × ${/초$/.test(x.r)?x.r:x.r+'회'} · RIR ${x.rir} · 휴식 ${fmtSec(x.rest)}${x.c?' · 아픈 부위 조심':''}`;
const descFor=(g,n)=>{const x=dayRx(g,n);return x?rxTxt(x):((CAT[n]||{}).desc||'')};
const dayRx=(g,n)=>{const d=rtDay(g),x=d.p&&d.p[n];if(x)return x;return rtLegacy()?null:rxFor(n,ST,(CAT[n]&&CAT[n].custom&&CAT[n].sets)||null)};
const exTime=x=>x.s*(x.rest+RT_RULES.setWork)+RT_RULES.exSetup;
const dayTime=(names,p)=>RT_RULES.warmup+names.reduce((a,n)=>a+exTime(p[n]),0);
/* 주간 세트 수 집계 */
function weekVol(r,gs){const o={};[...VG_BIG,...VG_SMALL].forEach(g=>o[g]=0);[0,1,2,3,4,5,6].forEach(g=>{const d=r.d[g];if(!d)return;d.i.forEach(n=>{const x=(d.p&&d.p[n])||(gs?gs(g,n):null);if(!x)return;vgOf(n).forEach(v=>{if(v in o)o[v]+=x.s});vg2Of(n).forEach(v=>{if(v in o)o[v]+=x.s/2})})});return o}
function rtTemplate(P){
  P=P||ST;const R=RT_RULES;
  const n=Math.max(1,Math.min(6,num(P.perWeek)||3)),mins=num(P.mins)||60,budget=mins*60;
  const cnt=Math.max(3,Math.min(8,Math.round(mins/12)));
  const eq=P.equip||EQ_ALL,pains=(P.pain||[]).filter(x=>PAIN_AVOID[x]);
  const dis=String(P.dislike||'').split(/[,،、\n]/).map(x=>x.trim()).filter(Boolean);
  const dmax=diffMax(P),painL=P.pain||[];
  const base=nm=>okEq(nm,eq)&&injOf(nm,painL)!=='X'&&!dis.some(x=>nm.includes(x)||x.includes(nm));
  /* 슬롯 후보 + 그 후보들의 대체 운동(사전)을 뒤에 붙여요. X는 늘 빼고, 1차: 경력에 맞는 난이도 · 하루에 피로도 4~5 운동은 강도에 따라 1~2개까지 → 2차: 난이도 한 단계 위까지 → 3차: 피로도 제한도 풀기 */
  const candOf=sl=>{const a=SL[sl].slice();SL[sl].forEach(x=>((EXI[x]||{}).alts||[]).forEach(y=>{if(!a.includes(y))a.push(y)}));return a};
  const hmax=R.heavyMax[P.intensity]||2;
  const pickFor=(sl,used)=>{const heavy=used.filter(x=>fatOf(x)>=4).length,c=candOf(sl).filter(x=>!used.includes(x)&&base(x));
    const tests=[x=>diffOf(x)<=dmax&&(heavy<hmax||fatOf(x)<4),x=>diffOf(x)<=dmax+1&&(heavy<hmax||fatOf(x)<4),x=>diffOf(x)<=dmax+1];
    for(const t of tests){const f=c.filter(t);if(!f.length)continue;const tn=x=>TIER_N[tierOf(x)]??4,t0=tn(f[0]);return f.find(x=>SL[sl].includes(x)&&tn(x)===t0&&injOf(x,painL)==='')||f[0]}return null}; // 같은 티어 안에서는 △ 없는 운동을 먼저
  const d={};[0,1,2,3,4,5,6].forEach(g=>{d[g]={f:'',m:'',i:[],p:{}}});
  const days=Object.keys(WEEK[n]).map(Number);
  days.forEach(g=>{
    const [title,slots]=DT[WEEK[n][g]],used=[],p={};
    for(const sl of slots){if(used.length>=cnt)break;const pick=pickFor(sl,used);if(pick){used.push(pick);p[pick]=rxFor(pick,P)}}
    used.sort((a,b)=>fatOf(b)-fatOf(a)); // 피로도가 큰 운동부터 (같으면 슬롯 순서대로)
    while(used.length>2&&(dayTime(used,p)>budget||dayFat(used,p,P)>R.fatCap)){const x=used.pop();delete p[x]} // 시간이나 하루 피로도가 넘치면 뒤쪽(작은) 운동부터 빼요
    d[g]={f:title,m:'',i:used,p};
  });
  /* 부위별 주간 목표(범위 아래쪽~가운데)에 모자란 만큼 세트를 더해요. 시간 안에서, 운동당 최대 세트까지만 */
  const tgt=vgTarget(P),aim=g=>Math.round((tgt[g][0]+tgt[g][1])/2);
  const r={lg:0,auto:1,d};
  for(let guard=0;guard<200;guard++){
    const v=weekVol(r),need=Object.keys(tgt).filter(g=>v[g]<aim(g)).sort((a,b)=>(v[a]/aim(a))-(v[b]/aim(b)));
    let done=false;
    for(const g of need){
      const cand=[];days.forEach(dg=>d[dg].i.forEach(nm=>{const x=d[dg].p[nm];if(vgOf(nm).includes(g)&&!x.c&&x.s<R.maxSets[kindOf(nm)]&&dayTime(d[dg].i,d[dg].p)+x.rest+R.setWork<=budget&&dayFat(d[dg].i,d[dg].p,P)+fatOf(nm)*fatMulOf(P)<=R.fatCap&&!vgOf(nm).some(o=>o!==g&&v[o]>=tgt[o][1]*1.25))cand.push([dg,nm,x])}));
      if(!cand.length)continue;
      cand.sort((a,b)=>a[2].s-b[2].s||dayTime(d[a[0]].i,d[a[0]].p)-dayTime(d[b[0]].i,d[b[0]].p));
      cand[0][2].s++;done=true;break;
    }
    if(!done)break;
  }
  return r;
}
function routine(){
  if(ST.rt&&ST.rt.d)return ST.rt;
  const r=rtLegacy()?rtLegacyBase():rtTemplate();
  (ST.custom||[]).forEach(x=>(x&&x.days||[]).forEach(g=>{const day=r.d[g];if(day&&!day.i.includes(x.n))day.i.push(x.n)})); // 예전 버전에서 운동 추가할 때 고른 요일
  return r;
}
const rtDay=g=>routine().d[g]||{f:'',m:'',i:[],p:{}};
const dayTitle=g=>{const x=rtDay(g);return x.f||(x.i.length?DAYS[g]+'요일 운동':'쉬는 날')};
const daysOf=n=>[1,2,3,4,5,6,0].filter(g=>rtDay(g).i.includes(n));
/* 루틴을 고치기 시작하면 지금 보이는 루틴을 그대로 저장해요 */
function rtSave(r){ST.rt=JSON.parse(JSON.stringify({lg:r.lg?1:0,d:r.d}));saveST();buildCat();if(typeof planNotifSync==='function')planNotifSync()}
const rtEdit=()=>{const r=routine();return JSON.parse(JSON.stringify({lg:r.lg?1:0,d:r.d}))};
buildCat();
const groups=()=>['가슴','등','어깨','팔','복근','하체','기타'].filter(g=>Object.values(CAT).some(c=>c.g===g));
const eqNow=()=>ST.todayEquip&&ST.todayEquip.date===today()?ST.todayEquip.list:ST.equip;
const okEq=(n,list)=>{const r=EQR[n];if(!r)return true;return r.split('|').some(a=>a.split('+').every(k=>list.includes(k)))};
const eqLabel=n=>{const r=EQR[n];return r==null?'':r===''?'맨몸':r.split('|').map(a=>a.replace(/\+/g,'·')).join(' 또는 ')};
const isDb=n=>/덤벨/.test(n)&&!/스미스/.test(n);

/* ===== 운동 처방 공용 기준 (루틴·피드백 공통) ===== */
const ROUTINE_RULES={
  sets:{'처음이에요':[6,10],'1년 미만':[6,10],'1~3년':[10,16],'3년 이상':[12,20]},
  freq:2,
  reps:{big:[6,10],acc:[8,12],iso:[12,20]},
  rir:{'가볍게':[3,3],'보통':[1,2],'강하게':[0,1]},
  rest:{big:[120,180],acc:[120,180],iso:[60,90]}
};
/* 운동 종류: big 큰 복합 운동, acc 보조 복합 운동, iso 고립 운동 */
const exKind=n=>/스쿼트|데드리프트|레그 프레스|랙 풀|굿모닝/.test(n)&&!/맨몸|고블릿|박스|불가리안|싱글 레그/.test(n)||/바벨|스미스/.test(n)&&/벤치프레스|오버헤드 프레스|숄더프레스|로우/.test(n)?'big':/스쿼트|런지|스텝업|힙 쓰러스트|데드리프트|벤치프레스|덤벨 프레스|체스트 프레스|푸시업|숄더프레스|오버헤드 프레스|아놀드 프레스|랜드마인 프레스|풀업|친업|랫풀|로우|JM/.test(n)||/딥스/.test(n)&&!/벤치 딥스/.test(n)?'acc':'iso';

/* ===== 기록 계산 ===== */
const cmpD=(a,b)=>a.date<b.date?1:a.date>b.date?-1:b.id-a.id;
const vol=ss=>ss.reduce((a,s)=>a+num(s.w)*num(s.r),0);
const maxW=ss=>Math.max(0,...ss.map(s=>num(s.w)));
const wtxt=s=>num(s.w)?r2(num(s.w))+'kg':'맨몸';
const bestSet=ss=>ss.slice().sort((x,y)=>num(y.w)-num(x.w)||num(y.r)-num(x.r))[0];
const bestTxt=ss=>{const b=bestSet(ss);return wtxt(b)+' × '+num(b.r)};
const logCount=n=>logs.filter(l=>l.ex===n).length;
function exOn(n,date){const a=logs.filter(l=>l.ex===n&&l.date===date);return a.length?{ex:n,date,sets:a.flatMap(l=>l.sets),note:a.map(l=>l.note).filter(Boolean).join(' / ')}:null}
function prevOn(n,date){const ds=[...new Set(logs.filter(l=>l.ex===n&&l.date<date).map(l=>l.date))].sort();return ds.length?exOn(n,ds[ds.length-1]):null}
function lastLog(n){const ds=[...new Set(logs.filter(l=>l.ex===n).map(l=>l.date))].sort();return ds.length?exOn(n,ds[ds.length-1]):null}
const dayEx=date=>[...new Set(logs.filter(l=>l.date===date).map(l=>l.ex))].map(n=>exOn(n,date));
const rirList=ss=>ss.map(s=>s.rir).filter(v=>v!==''&&v!=null&&!isNaN(parseFloat(v))).map(parseFloat);
/* ===== 피드백 규칙 (근거는 피드백 화면 맨 아래 '분석 기준과 근거'에 있어요) =====
   - 증량: 목표 반복 범위의 위쪽을 모든 세트에서 채우면 2~10% 증량 (ACSM 2009, 더블 프로그레션)
   - 강도: 선호 강도(ST.intensity)의 목표 RIR 기준. 근비대는 한계에 가까울수록 조금 유리, 근력은 RIR 범위가 넓어도 비슷 (Robinson 2024)
   - 휴식: 60초보다 짧으면 근비대에 불리, 90초 넘으면 차이가 작음 (Singer 2024). 길게 쉬는 건 문제 삼지 않아요
   - 주간 세트: 부위별 경력에 따른 권장 범위 (ROUTINE_RULES.sets, Schoenfeld 2017 · ACSM 2026) */
const rxOf=n=>{const k=exKind(n);return{k,reps:ROUTINE_RULES.reps[k],rir:ROUTINE_RULES.rir[ST.intensity]||ROUTINE_RULES.rir['보통'],rest:ROUTINE_RULES.rest[k]}};
const rirTxt=r=>r[0]===r[1]?'RIR '+r[0]:`RIR ${r[0]}~${r[1]}`;
/* 증량 폭: 상체 약 2.5%, 하체 약 5% (ACSM 2009의 2~10% 안에서 작게), 원판·덤벨 단위로 맞추고 최소 한 단위 */
const stepOf=n=>isDb(n)?2:2.5;
const incOf=(n,w)=>{const st=stepOf(n),p=grp(n)==='하체'?0.05:0.025;return Math.max(st,Math.round(w*p/st)*st)};
function suggest(e){
  const x=rxOf(e.ex),[lo,hi]=x.reps,w=maxW(e.sets);
  const ws=e.sets.filter(s=>num(s.w)===w&&num(s.r)>0);
  if(!ws.length)return{t:'세트의 횟수를 함께 기록하면 다음 목표를 제안해드려요.',w};
  const minR=Math.min(...ws.map(s=>num(s.r))),rs=rirList(ws),mr=rs.length?Math.min(...rs):null;
  const tip=rs.length?'':' RIR(한계까지 남은 횟수)도 기록하면 더 정확해져요.';
  if(!w){
    if(minR>hi)return{t:`모든 세트를 ${hi}회 넘게 했어요. 더 어려운 동작으로 바꾸거나 무게를 더해보세요.`+tip,w};
    return{t:`세트마다 1~2회씩 늘려 ${hi}회까지 채워보세요 (지금 최소 ${minR}회).`+tip,w};
  }
  const inc=incOf(e.ex,w);
  const big=inc/w>0.1?` 한 번에 ${Math.round(inc/w*100)}% 무거워져서 횟수가 꽤 줄 수 있어요.`:'';
  if(minR>=hi&&(mr==null||mr>=x.rir[0]))return{t:`모든 세트를 ${hi}회 이상 해냈어요. 다음엔 ${r2(w)}kg → ${r2(w+inc)}kg으로 올리고 ${lo}회부터 다시 늘려보세요.`+big+tip,w:w+inc,up:true};
  if(minR>=hi)return{t:`횟수는 채웠지만 한계까지 갔어요(RIR ${mr}). 같은 ${r2(w)}kg에서 ${rirTxt(x.rir)} 남기고 ${hi}회를 해내면 올려보세요.`,w};
  if(mr!=null&&minR>=lo&&mr>=x.rir[1]+2)return{t:`목표 강도(${rirTxt(x.rir)})보다 여유가 많았어요(최소 RIR ${mr}). ${r2(w)}kg → ${r2(w+inc)}kg으로 올려보세요.`,w:w+inc,up:true};
  if(minR<lo-2){const dn=Math.max(0,w-incOf(e.ex,w));return{t:`목표 범위(${lo}~${hi}회)보다 횟수가 많이 적었어요. ${r2(w)}kg → ${r2(dn)}kg으로 낮춰 ${lo}회 이상 채워보세요.`+tip,w:dn}}
  if(minR<lo)return{t:`같은 ${r2(w)}kg에서 모든 세트 ${lo}회 이상을 먼저 목표로 해보세요 (목표 ${lo}~${hi}회).`+tip,w};
  return{t:`목표 범위(${lo}~${hi}회) 안이에요. 같은 ${r2(w)}kg에서 세트마다 1회씩 늘려 ${hi}회를 채우면 올려보세요.`+(mr!=null&&mr<x.rir[0]?` 마지막 세트는 ${rirTxt(x.rir)} 정도 남기세요.`:'')+tip,w};
}
/* 세트 완료 시각(t)으로 세트 사이 시간과 강도 변화를 봐요 */
const gaps=ss=>{const g=[];for(let i=1;i<ss.length;i++){if(ss[i].t&&ss[i-1].t){const d=(ss[i].t-ss[i-1].t)/1000;if(d>5&&d<900)g.push(d)}}return g};
const fmtSec=s=>{s=Math.round(s);return s>=60?Math.floor(s/60)+'분'+(s%60?' '+(s%60)+'초':''):s+'초'};
function timeFeedback(e,good,warn){
  const g=gaps(e.sets);if(!g.length)return null;
  const avg=g.reduce((a,b)=>a+b,0)/g.length,x=rxOf(e.ex);
  /* 세트 완료 간격 = 세트 수행 시간(약 40초) + 휴식 */
  const rest=Math.max(0,avg-40);
  const f=e.sets[0],l=e.sets[e.sets.length-1],sameW=num(f.w)===num(l.w);
  const drop=num(f.r)>0?(num(f.r)-num(l.r))/num(f.r):0;
  const rf=parseFloat(f.rir),rl=parseFloat(l.rir),rirDrop=!isNaN(rf)&&!isNaN(rl)?rf-rl:0;
  const short=rest<x.rest[0]*0.75;
  if(sameW&&drop>=0.3){
    if(short)warn.push(`${e.ex}: 같은 중량에서 횟수가 ${num(f.r)}회 → ${num(l.r)}회로 크게 줄었어요. 세트 사이 휴식(약 ${fmtSec(rest)})이 짧았어요. 이 운동은 ${fmtSec(x.rest[0])}~${fmtSec(x.rest[1])} 쉬어보세요.`);
    else warn.push(`${e.ex}: 같은 중량에서 횟수가 ${num(f.r)}회 → ${num(l.r)}회로 크게 줄었어요. 충분히 쉬었는데도 줄었으니 첫 세트를 너무 한계까지 하지 않았는지 보고, 필요하면 중량을 조금 낮춰보세요.`);
  }else if(sameW&&e.sets.length>=3&&drop<=0.1)good.push(`${e.ex}: 마지막 세트까지 횟수를 유지했어요 (세트 사이 평균 ${fmtSec(avg)}).`);
  else if(short&&rest<60&&x.k!=='iso')warn.push(`${e.ex}: 세트 사이 휴식이 약 ${fmtSec(rest)}로 짧았어요. 1분보다 짧게 쉬면 근육 성장에 조금 불리해요. ${fmtSec(x.rest[0])} 이상 쉬어보세요.`);
  if(rirDrop>=3)warn.push(`${e.ex}: RIR이 첫 세트 ${f.rir}에서 마지막 세트 ${l.rir}까지 빠르게 떨어졌어요. 첫 세트에서 힘을 조금 아끼거나 조금 더 쉬어보세요.`);
  return{avg,rest};
}
/* 최근 기록 흐름: 같은 운동의 날짜별 최고 예상 1RM(맨몸은 최고 횟수) */
function trendOf(n,date){
  const ds=[...new Set(logs.filter(l=>l.ex===n&&l.date<=date).map(l=>l.date))].sort().slice(-4);
  return ds.map(d=>{const ss=exOn(n,d).sets,e=best1rm(ss);return e||Math.max(0,...ss.map(s=>num(s.r)))});
}
const weekSets=(date,g)=>{const wk=mondayOf(pd(date));return setsByGroup(logs.filter(l=>l.date>=dstr(wk)&&l.date<=date)).reduce((a,[k,v])=>k===g?v:a,0)};
function analyze(date){
  const exs=dayEx(date),good=[],warn=[],sug=[];
  let full=0,noRir=false;
  exs.forEach(e=>{
    const p=prevOn(e.ex,date),c=CAT[e.ex],mw=maxW(e.sets),v=vol(e.sets),x=rxOf(e.ex);
    if(c&&e.sets.length>=c.sets)full++;
    if(c&&e.sets.length<c.sets)warn.push(`${e.ex}: 계획(${c.sets}세트)보다 ${e.sets.length}세트만 기록했어요.`);
    if(p){
      const pm=maxW(p.sets),pv=vol(p.sets);
      const pb=prBefore(e.ex,date),be=best1rm(e.sets);
      if(pb&&mw>pb.w)good.push(`${e.ex}: 개인 최고 중량 경신 (${r2(pb.w)}kg → ${r2(mw)}kg)`);
      else if(pb&&pb.e&&be>pb.e+0.05)good.push(`${e.ex}: 예상 1RM 개인 최고 경신 (${r1(pb.e)}kg → ${r1(be)}kg)`);
      else if(mw>pm)good.push(`${e.ex}: 최고 중량을 ${r2(pm)}kg에서 ${r2(mw)}kg으로 올렸어요.`);
      else if(v>pv)good.push(`${e.ex}: 총 볼륨(중량×횟수)이 지난번보다 ${r2(v-pv)}kg 늘었어요.`);
      else if(pv>0&&v<pv*0.9)warn.push(`${e.ex}: 총 볼륨(중량×횟수)이 지난번보다 ${r2(pv-v)}kg 줄었어요. 컨디션과 잠, 휴식을 확인해보세요.`);
      /* 정체·하락: 최근 4번 기록의 흐름 */
      const tr=trendOf(e.ex,date);
      if(tr.length>=3&&tr[tr.length-1]<tr[tr.length-2]*0.97&&tr[tr.length-2]<tr[tr.length-3]*0.97)warn.push(`${e.ex}: 최근 두 번 연속 기록이 떨어졌어요. 피로가 쌓였을 수 있으니 이번 주는 세트를 절반쯤 줄여 가볍게 해보세요.`);
      else if(tr.length===4&&tr[3]<=Math.max(tr[0],tr[1],tr[2]))warn.push(`${e.ex}: 최근 4번 동안 기록(예상 1RM)이 오르지 않았어요. 반복 범위를 바꾸거나, 주간 세트를 1~2개 늘리거나, 비슷한 다른 운동으로 바꿔보세요.`);
    }
    const rs=rirList(e.sets);
    if(!rs.length)noRir=true;
    else{
      const mn=Math.min(...rs),mx=Math.max(...rs);
      if(mn===0&&x.k==='big'&&x.rir[0]>=1)warn.push(`${e.ex}: 큰 복합 운동에서 한계(RIR 0)까지 간 세트가 있었어요. 한계까지 가도 근육 성장 이득은 작고 자세가 무너지기 쉬워요. ${rirTxt(x.rir)} 남기고 끝내보세요.`);
      else if(mn>=x.rir[1]+2)warn.push(`${e.ex}: 모든 세트에 여유가 많았어요(최소 RIR ${mn}). 근육 성장은 한계에 가까울수록 유리해요. 목표는 ${rirTxt(x.rir)}이에요.`);
      else if(mn>=x.rir[0]&&mx<=x.rir[1]+1)good.push(`${e.ex}: 목표 강도(${rirTxt(x.rir)}) 근처로 잘 조절했어요.`);
    }
    const tf=timeFeedback(e,good,warn);if(tf)e.gap=tf.avg;
    sug.push(Object.assign({ex:e.ex},suggest(e)));
  });
  if(exs.length&&full===exs.length)good.unshift('계획한 세트를 모두 채웠어요.');
  const wk=mondayOf(pd(date)),we=new Date(wk);we.setDate(we.getDate()+6);
  const wn=new Set(logs.filter(l=>l.date>=dstr(wk)&&l.date<=dstr(we)).map(l=>l.date)).size;
  if(wn>=3)good.push(`이번 주 ${wn}번째 운동이에요. 꾸준함이 보여요.`);
  /* 부위별 주간 세트 (월요일부터 이 날까지) */
  const sr=ROUTINE_RULES.sets[ST.exp]||ROUTINE_RULES.sets['1년 미만'],wd=(pd(date).getDay()+6)%7;
  [...new Set(exs.map(e=>(CAT[e.ex]&&CAT[e.ex].g)||grp(e.ex)||'기타'))].filter(g=>g!=='기타'&&g!=='복근').forEach(g=>{
    const n=weekSets(date,g);
    if(n>=sr[0]&&n<=sr[1])good.push(`이번 주 ${g} ${n}세트로 권장 범위(${sr[0]}~${sr[1]}세트)에 들어왔어요.`);
    else if(n>sr[1]*1.3)warn.push(`이번 주 ${g}만 ${n}세트를 했어요. 권장(${sr[0]}~${sr[1]}세트)보다 많아서 늘린 만큼 효과가 커지지는 않아요. 회복이 더딘지 살펴보세요.`);
    else if(n<sr[0]&&wd>=5)warn.push(`이번 주 ${g}는 ${n}세트였어요. 권장(주 ${sr[0]}세트 이상)보다 적어요. 다음 주에 ${g} 운동을 조금 더 넣어보세요.`);
  });
  const rv=RV[date],notes=exs.map(e=>e.note).join(' ')+' '+(rv?rv.note:'');
  if(rv&&rv.pain==='심함')warn.unshift('심한 통증이 있었어요. 해당 동작은 중단하고, 계속되면 진료를 받아보세요.');
  else if((rv&&rv.pain==='약간')||/통증|아프|두통/.test(notes))warn.push('통증이 기록됐어요. 반복되면 해당 동작을 줄이거나 중단하고, 계속되면 진료를 받아보세요.');
  if(rv&&rv.sec&&ST.mins){
    const m=Math.round(rv.sec/60);
    if(m>ST.mins*1.25)warn.push(`운동 시간이 ${m}분으로 목표(${ST.mins}분)보다 길었어요. 시간이 부족하면 운동 개수를 줄이거나 고립 운동끼리 번갈아(슈퍼세트) 해보세요.`);
    else if(m>=ST.mins*0.75)good.push(`운동 시간 ${m}분으로 목표(${ST.mins}분)에 맞췄어요.`);
  }
  if(noRir)warn.push('일부 운동에 RIR이 없어요. 함께 기록하면 증량 시점을 더 정확히 볼 수 있어요.');
  if(!good.length)good.push('운동 기록을 꾸준히 남기고 있어요.');
  return{exs,good:good.slice(0,6),warn:warn.slice(0,8),sug,rv};
}
function mondayOf(d){const m=new Date(d);m.setDate(m.getDate()-((m.getDay()+6)%7));return m}

/* ===== 예상 1RM · 개인 최고기록 · 부위별 세트 · 연속 기록 ===== */
/* 예상 1RM: Epley 공식 (중량 × (1 + 횟수/30)). 12회를 넘으면 오차가 커서 계산하지 않아요 */
const e1rm=s=>{const w=num(s.w),r=num(s.r);if(!w||!r||r>12)return 0;return r===1?w:w*(1+r/30)};
const best1rm=ss=>Math.max(0,...ss.map(e1rm));
const r1=v=>String(Math.round(v*10)/10);
/* 이 운동의 지금까지 최고 기록 (date 이전 날짜의 기록만) */
function prBefore(n,date){
  const ls=logs.filter(l=>l.ex===n&&l.date<date);
  if(!ls.length)return null;
  const ss=ls.flatMap(l=>l.sets);
  return{w:maxW(ss),e:best1rm(ss)};
}
/* 세트 하나가 개인 최고기록인지: 예전 기록이 있을 때만 알려줘요 (첫 기록은 PR로 치지 않아요) */
function prCheck(n,date,set,todaySets){
  const pb=prBefore(n,date);if(!pb)return null;
  const prevT=todaySets||[],w=num(set.w),e=e1rm(set);
  const bw=Math.max(pb.w,maxW(prevT)),be=Math.max(pb.e,best1rm(prevT));
  if(w>0&&w>bw)return{k:'w',t:`최고 중량 ${r2(bw)}kg → ${r2(w)}kg`};
  if(e>0&&be>0&&e>be+0.05)return{k:'e',t:`예상 1RM ${r1(be)}kg → ${r1(e)}kg`};
  return null;
}
/* 부위별 세트 수 (주동근 기준). 맨몸 등 중량 0도 세트로 세요 */
function setsByGroup(ls){
  const o={};ls.forEach(l=>{const g=(CAT[l.ex]&&CAT[l.ex].g)||grp(l.ex)||'기타';o[g]=(o[g]||0)+l.sets.length});
  return Object.entries(o).sort((a,b)=>b[1]-a[1]);
}
/* 연속 기록: 운동한 주가 몇 주 이어졌는지, 주 목표(ST.perWeek)를 채운 주가 몇 주 이어졌는지 */
function streaks(){
  const days=new Set(logs.map(l=>l.date)),wk={};
  days.forEach(d=>{const k=dstr(mondayOf(pd(d)));wk[k]=(wk[k]||0)+1});
  const goal=Math.max(1,+ST.perWeek||1);
  const run=ok=>{let m=mondayOf(pd(today())),n=0;
    if(!ok(wk[dstr(m)]||0))m.setDate(m.getDate()-7); // 이번 주는 아직 진행 중이라 못 채웠어도 끊긴 걸로 보지 않아요
    while(ok(wk[dstr(m)]||0)){n++;m.setDate(m.getDate()-7)}
    return n};
  return{weeks:run(c=>c>0),goal:run(c=>c>=goal),goalN:goal,thisWeek:wk[dstr(mondayOf(pd(today())))]||0};
}
function calHtml(a){
  const f=pd(a),y=f.getFullYear(),mo=f.getMonth(),n=new Date(y,mo+1,0).getDate(),lead=(f.getDay()+6)%7;
  const days=new Set(logs.map(l=>l.date)),t=today();
  let h=['월','화','수','목','금','토','일'].map(x=>`<div class="h">${x}</div>`).join('')+'<div></div>'.repeat(lead);
  for(let i=1;i<=n;i++){const d=dstr(new Date(y,mo,i));h+=`<div class="d ${days.has(d)?'on':''} ${d===t?'t':''}">${i}</div>`}
  return `<div class="card"><div class="cal">${h}</div></div>`;
}
