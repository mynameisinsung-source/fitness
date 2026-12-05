/* 아이콘 · 근육 그림 */
/* ===== 아이콘·그림 ===== */
const ICO={
home:'<path d="M3 11l9-8 9 8v10a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
ex:'<path d="M6.5 6.5v11M17.5 6.5v11M3 9v6M21 9v6M6.5 12h11"/>',
log:'<path d="M5 21v-8M12 21V4M19 21V9"/>',
rv:'<path d="M4 5h16v11H9l-5 4z"/>',
my:'<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/>',
back:'<path d="M15 5l-7 7 7 7"/>',chev:'<path d="M9 5l7 7-7 7"/>',
bell:'<path d="M6 16v-5a6 6 0 1 1 12 0v5l2 2H4zM10 21h4"/>',
clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
list:'<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
play:'<path d="M8 5l11 7-11 7z"/>',pause:'<path d="M8 5v14M16 5v14"/>',
check:'<path d="M5 12l5 5 9-10"/>',gauge:'<path d="M4 18a8 8 0 1 1 16 0"/><path d="M12 18l4-5"/>',
cloud:'<path d="M7 18h10a4 4 0 0 0 .6-7.96A6 6 0 0 0 6.2 9.1 4.5 4.5 0 0 0 7 18z"/>',
sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
sync:'<path d="M20 12a8 8 0 0 1-14 5.3M4 12a8 8 0 0 1 14-5.3M18 3v4h-4M6 21v-4h4"/>'};
const ic=n=>'<svg class="i" viewBox="0 0 24 24" aria-hidden="true">'+ICO[n]+'</svg>';
const FRONT=new Set(['chest','front-deltoids','biceps','abs','obliques','forearm','quads','adductors']),LEGS=new Set(['quads','hamstrings','glutes','adductors','calves']);
function figSide(pri,sec2){
  /* 주 자극이 더 많이 보이는 쪽(앞/뒤) 하나만, 하체 운동이 아니면 상체만 크게 */
  const P=new Set(pri),S=new Set(sec2),f=pri.filter(m=>FRONT.has(m)).length,bk=pri.filter(m=>!FRONT.has(m)).length;
  const side=f>=bk?'f':'b',legs=[...P,...S].some(m=>LEGS.has(m));
  const col=m=>P.has(m)?'var(--mc)':S.has(m)?'rgba(255,90,95,.42)':'var(--bd)';
  const g=BODY[side].map(([m,pts])=>pts.map(p=>`<polygon points="${p}" fill="${col(m)}" stroke="var(--sf2)" stroke-width="8" stroke-linejoin="round"/>`).join('')).join('');
  return `<svg viewBox="${legs?'-40 0 1080 2000':'-60 180 1120 980'}" aria-hidden="true">${g}</svg>`;
}
const thumb=(n,c)=>{const id=EXMAP[n],im=id&&EXIMG[id];if(im)return `<img class="th ${c||''}" src="${ps(im[1])}" alt="">`;const m=musOf(n);return `<div class="th fg ${c||''}">${figSide(m[0],m[1])}</div>`};
/* 근육 이름표 */
const MUSL=[['chest','가슴'],['front-deltoids','어깨(앞·옆)'],['back-deltoids','어깨(뒤)'],['trapezius','승모근'],['upper-back','등(광배)'],['lower-back','허리'],['biceps','이두'],['triceps','삼두'],['forearm','전완'],['abs','복근'],['obliques','옆구리'],['glutes','엉덩이'],['quads','허벅지 앞'],['hamstrings','허벅지 뒤'],['adductors','허벅지 안쪽'],['calves','종아리']];
/* 예전 루틴에만 있는 운동의 자극 부위: [주 자극, 보조]. 나머지는 사전(EXD)에서 와요 */
const MUS={
'벤치프레스(스미스)':[['chest'],['front-deltoids','triceps']],'덤벨 플라이 또는 케이블 플라이':[['chest'],['front-deltoids']],'시티드 덤벨 또는 스미스 숄더프레스':[['front-deltoids'],['triceps','trapezius']],'덤벨 리어델트 플라이':[['back-deltoids'],['trapezius','upper-back']],'리어델트 플라이 또는 페이스 풀':[['back-deltoids'],['trapezius','upper-back']],'스미스머신 바벨로우':[['upper-back','trapezius'],['back-deltoids','biceps','lower-back']],'JM 프레스 또는 케이블 푸시다운':[['triceps'],[]]};
const GMUS={'가슴':['chest'],'등':['upper-back'],'어깨':['front-deltoids','back-deltoids'],'팔':['biceps','triceps'],'복근':['abs'],'하체':['quads','glutes','hamstrings']};
const musL=ms=>ms.map(m=>(MUSL.find(x=>x[0]===m)||[0,m])[1]).join(' · ');
function musOf(n){
  const c=CAT[n];
  if(c&&c.mus&&(c.mus[0].length||c.mus[1].length))return c.mus;
  if(MUS[n])return MUS[n];
  return[(c&&GMUS[c.g])||[],[]];
}
function figM(pri,sec2,cls){
  const P=new Set(pri),S=new Set(sec2);
  const col=m=>P.has(m)?'var(--mc)':S.has(m)?'rgba(255,90,95,.42)':'var(--bd)';
  const draw=arr=>arr.map(([m,pts])=>pts.map(p=>`<polygon points="${p}" fill="${col(m)}" stroke="var(--sf)" stroke-width="6" stroke-linejoin="round"/>`).join('')).join('');
  return `<svg class="${cls||''}" viewBox="0 0 2100 2000" role="img" aria-label="자극 부위"><g>${draw(BODY.f)}</g><g transform="translate(1100 0)">${draw(BODY.b)}</g></svg>`;
}
function fig(names){
  const pri=new Set(),sec2=new Set();names.forEach(n=>{const m=musOf(n);m[0].forEach(x=>pri.add(x));m[1].forEach(x=>sec2.add(x))});
  return figM([...pri],[...sec2].filter(x=>!pri.has(x)),'fig');
}
function spark(vals){
  if(!vals.length)return '';
  const mn=Math.min(...vals),mx=Math.max(...vals),rg=(mx-mn)||1,W=96,H=30,P=4;
  const pts=vals.map((v,i)=>[vals.length===1?W/2:P+i*(W-2*P)/(vals.length-1),H-P-(v-mn)/rg*(H-2*P)]);
  const l=pts[pts.length-1];
  return `<svg class="spark" viewBox="0 0 ${W} ${H}" aria-hidden="true">${pts.length>1?`<polyline fill="none" stroke="var(--ac)" stroke-width="2" stroke-linejoin="round" points="${pts.map(p=>p.map(x=>r2(x)).join(',')).join(' ')}"/>`:''}<circle cx="${r2(l[0])}" cy="${r2(l[1])}" r="3" fill="var(--ac)"/></svg>`;
}
