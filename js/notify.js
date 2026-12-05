/* 휴식 종료 알림 · 오류 보고 */
/* ===== 휴식 종료 알림 (안드로이드: 예약 알림 / 웹: 브라우저 알림) ===== */
const LN=()=>NATIVE&&window.Capacitor.Plugins.LocalNotifications;
let restWebT=0,lnReady=false,EXACT=null; // EXACT: 안드로이드 '알람 및 리마인더' 허용 여부 (null=아직 모름)
/* 정확한 시각 알림은 사용자가 설정에서 직접 허용했을 때만 써요. 허용 안 했으면 조금 늦을 수 있는 일반 예약 알림으로 보내요.
   (USE_EXACT_ALARM 권한은 Google Play에서 알람·캘린더 앱만 쓸 수 있어서 빼고, 사용자가 켜는 SCHEDULE_EXACT_ALARM만 써요) */
async function exactCheck(){
  const P=LN();if(!P||!P.checkExactNotificationSetting)return false;
  try{const r=await P.checkExactNotificationSetting();EXACT=r&&r.exact_alarm==='granted'}catch(e){EXACT=false}
  return EXACT;
}
async function restNotifPrep(){
  if(!ST.al.rest)return;
  try{
    const P=LN();
    if(P&&!lnReady){
      let st=await P.checkPermissions();if(st.display!=='granted')st=await P.requestPermissions();
      if(st.display==='granted'){await P.createChannel({id:'rest',name:'휴식 타이머',description:'휴식 시간이 끝나면 알려줘요',importance:5,vibration:true,visibility:1});lnReady=true}
    }else if(!P&&'Notification' in window&&Notification.permission==='default'){Notification.requestPermission().catch(()=>{})}
  }catch(e){}
}
async function restNotifSchedule(){
  if(!ST.al.rest||!SS||SS.fin||!SS.rest.run)return;
  const at=SS.rest.endAt;if(at-Date.now()<1500)return;
  const e=SS.ex[SS.idx],title='휴식 끝 · 다음 세트를 시작해요',body=`${e.n} · ${e.sets.length+1}세트째`;
  const P=LN();
  if(P){try{await restNotifPrep();await P.cancel({notifications:[{id:1001}]});const ex=await exactCheck();await P.schedule({notifications:[{id:1001,title,body,channelId:'rest',schedule:{at:new Date(at),allowWhileIdle:true},isExactNotification:ex,smallIcon:'ic_stat_rest',iconColor:'#22D6A5'}]})}catch(err){}return}
  if('Notification' in window&&Notification.permission==='granted'){
    clearTimeout(restWebT);
    restWebT=setTimeout(async()=>{try{const r=navigator.serviceWorker&&await navigator.serviceWorker.getRegistration();if(r)r.showNotification(title,{body,icon:'icons/icon-192.png',vibrate:[200,100,200],tag:'rest'});else new Notification(title,{body,icon:'icons/icon-192.png'})}catch(err){}},at-Date.now());
  }
}
/* 운동 예정 알림: 요일마다 그날 루틴을 정한 시각에 알려요 (안드로이드 앱) */
async function planNotifSync(){
  const P=LN();if(!P)return;
  try{
    await P.cancel({notifications:[1,2,3,4,5,6,7].map(i=>({id:2000+i}))});
    if(!ST.al.plan)return;
    let st=await P.checkPermissions();if(st.display!=='granted')st=await P.requestPermissions();if(st.display!=='granted')return;
    await P.createChannel({id:'plan',name:'운동 예정 알림',description:'정한 시간에 오늘 루틴을 알려줘요',importance:4,vibration:true,visibility:1});
    const [h,m]=(ST.al.planTime||'07:00').split(':').map(Number);
    const ns=[0,1,2,3,4,5,6].filter(d=>rtDay(d).i.length).map(d=>{const n=planNames(d),e=est(n,d);return{
      id:2001+d,channelId:'plan',smallIcon:'ic_stat_rest',iconColor:'#22D6A5',
      title:`오늘의 운동: ${dayTitle(d)}`,body:`${n.length}개 운동 · 약 ${e.m}분 · 앱을 열고 운동을 시작해보세요`,
      schedule:{on:{weekday:d+1,hour:h,minute:m},allowWhileIdle:true},isExactNotification:false}});
    if(ns.length)await P.schedule({notifications:ns});
  }catch(e){}
}
function restNotifCancel(){
  clearTimeout(restWebT);
  const P=LN();if(P)P.cancel({notifications:[{id:1001}]}).catch(()=>{});
}
document.addEventListener('visibilitychange',()=>{
  if(document.visibilityState==='hidden')restNotifSchedule();else{restNotifCancel();if(EXACT===false&&cur().v==='alarm')exactCheck().then(v=>{if(v&&cur().v==='alarm')render()})}
  if(document.visibilityState==='hidden')restNotifSchedule();else restNotifCancel();
  wakeSync();
});
/* 운동 중 화면 켜두기: 앱은 네이티브 KeepAwake 플러그인, PC(웹)는 Screen Wake Lock API.
   화면을 다른 앱으로 넘겼다 돌아오면 브라우저가 잠금을 풀어서 다시 요청해요 */
let WAKE_ON=false,wakeL=null;
function wakeSync(){
  const want=!!(ST.al.awake&&SS&&!SS.fin&&document.visibilityState==='visible');
  if(want===WAKE_ON)return;WAKE_ON=want;
  const K=NATIVE&&window.Capacitor.Plugins.KeepAwake;
  try{
    if(K){(want?K.keepAwake():K.allowSleep()).catch(()=>{});return}
    if(want){if(navigator.wakeLock)navigator.wakeLock.request('screen').then(l=>{wakeL=l;if(!WAKE_ON)l.release().catch(()=>{})}).catch(()=>{WAKE_ON=false})}
    else if(wakeL){wakeL.release().catch(()=>{});wakeL=null}
  }catch(e){}
}

/* ===== 오류 보고 (안드로이드 앱: Firebase Crashlytics) =====
   앱이 통째로 멈추는 네이티브 오류는 Crashlytics가 알아서 모으고, 화면(자바스크립트) 오류는 여기서 '치명적이지 않은 오류'로 보내요.
   같은 오류는 한 번만, 한 번 켤 때 최대 10개까지. 계정 경로(users/…)와 이메일은 지우고 보내요. PC(웹)에서는 보내지 않아요 */
const CRASH=()=>NATIVE&&window.Capacitor.Plugins.FirebaseCrashlytics;
const errSeen=new Set();
function reportErr(kind,e){
  try{
    const C=CRASH();if(!C||errSeen.size>=10)return;
    let msg=String(e&&(e.stack||e.message)||e||'unknown');
    msg=msg.replace(/users\/[A-Za-z0-9]+/g,'users/<uid>').replace(/[\w.+-]+@[\w-]+\.[\w.]+/g,'<email>').slice(0,1500);
    const key=kind+':'+msg.slice(0,200);if(errSeen.has(key))return;errSeen.add(key);
    C.recordException({message:'['+kind+'] '+msg}).catch(()=>{});
  }catch(_){}
}
window.addEventListener('error',ev=>reportErr('js',ev.error||ev.message+' @'+(ev.filename||'').split('/').pop()+':'+ev.lineno));
window.addEventListener('unhandledrejection',ev=>reportErr('promise',ev.reason));
if(CRASH())CRASH().setCustomKey({key:'app_version',value:APP_VERSION,type:'string'}).catch(()=>{});
