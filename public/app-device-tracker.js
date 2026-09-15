(()=>{
const K="lceDeviceIdV1",S="lceTrackedSessionV1";
if(sessionStorage.getItem(S))return;
sessionStorage.setItem(S,"1");

let id=localStorage.getItem(K);
if(!id){
  id=crypto.randomUUID?.()||Date.now()+"-"+Math.random();
  localStorage.setItem(K,id);
}

const ua=navigator.userAgent||"";
const plat=navigator.platform||"";
const ipad=/iPad/i.test(ua)||(plat==="MacIntel"&&navigator.maxTouchPoints>1);

let platform="Desktop/Other",deviceType="Desktop/Other";

if(/iPhone/i.test(ua)){platform="Apple";deviceType="iPhone";}
else if(ipad){platform="Apple";deviceType="iPad";}
else if(/Android/i.test(ua)){
  platform="Android";
  deviceType=/Mobile/i.test(ua)?"Android Phone":"Android Tablet";
}
else if(/Macintosh|Mac OS X/i.test(ua)){
  platform="Apple";
  deviceType="Mac";
}

const installed=
  matchMedia?.("(display-mode: standalone)")?.matches||
  navigator.standalone===true;

fetch("/api/app-device",{
  method:"POST",
  headers:{"content-type":"application/json"},
  body:JSON.stringify({deviceId:id,platform,deviceType,installedApp:!!installed}),
  keepalive:true
}).catch(()=>{});
})();