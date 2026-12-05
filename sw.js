const C="age-calc-v36",F=["./","./index.html","./manifest.json","./privacy.html","./icon-192.png","./icon-512.png","./icon-48.png","./icon-180.png","./icon-maskable-192.png","./icon-maskable-512.png"];
self.addEventListener("install",e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(F)))});
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener("fetch",e=>{if(e.request.method!=="GET")return;
if(e.request.mode==="navigate"){e.respondWith(new Promise(res=>{const t=setTimeout(()=>caches.match("./index.html",{ignoreSearch:true}).then(h=>h&&res(h)),3000);fetch(e.request).then(r=>{clearTimeout(t);if(r&&r.ok){const c=r.clone();caches.open(C).then(x=>x.put(e.request,c))}res(r)}).catch(()=>{clearTimeout(t);caches.match(e.request,{ignoreSearch:true}).then(h=>res(h||caches.match("./index.html",{ignoreSearch:true})))})}));return}
e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(hit=>{const net=fetch(e.request).then(r=>{if(r&&r.ok){const c=r.clone();caches.open(C).then(x=>x.put(e.request,c))}return r}).catch(()=>hit);return hit||net}))});

/* ---- birthday notifications ---- */
const idb=()=>new Promise((res,rej)=>{const r=indexedDB.open("age-db",1);r.onupgradeneeded=()=>r.result.createObjectStore("kv");r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)});
const kget=async k=>{try{const d=await idb();const v=await new Promise(res=>{const q=d.transaction("kv").objectStore("kv").get(k);q.onsuccess=()=>res(q.result);q.onerror=()=>res(undefined)});d.close();return v}catch(e){return undefined}};
const kset=async(k,v)=>{try{const d=await idb();await new Promise(r=>{const t=d.transaction("kv","readwrite");t.objectStore("kv").put(v,k);t.oncomplete=r;t.onerror=r;t.onabort=r});d.close()}catch(e){}};
const bnum=n=>String(n).replace(/\d/g,c=>"০১২৩৪৫৬৭৮৯"[c]);
async function check(){
if(!(await kget("on")))return;
const list=(await kget("ppl"))||[],lang=(await kget("lang"))||"bn",now=new Date(),Y=now.getFullYear(),leap=new Date(Y,1,29).getMonth()===1,sent=(await kget("sent"))||{};
let ch=false;
for(const p of list){
const d=(p.m===1&&p.d===29&&!leap)?28:p.d;
if(now.getMonth()!==p.m||now.getDate()!==d)continue;
const key=Y+"|"+p.n+"|"+p.m+"|"+p.d;
if(sent[key])continue;
const age=Y-p.y,bn=lang==="bn";
await self.registration.showNotification(bn?"🎂 আজ "+p.n+"-এর জন্মদিন!":"🎂 It's "+p.n+"'s birthday today!",{body:bn?bnum(age)+" বছর পূর্ণ হলো। শুভেচ্ছা জানাতে ভুলবেন না 🎉":"Turns "+age+" today. Don't forget to wish them 🎉",icon:"icon-192.png",badge:"icon-48.png",tag:"bday-"+key,vibrate:[120,60,120]});
sent[key]=1;ch=true}
if(ch){for(const k of Object.keys(sent))if(!k.startsWith(Y+"|"))delete sent[k];await kset("sent",sent)}}
self.addEventListener("periodicsync",e=>{if(e.tag==="bday")e.waitUntil(check())});
self.addEventListener("message",e=>{if(e.data==="check")e.waitUntil(check())});
self.addEventListener("notificationclick",e=>{e.notification.close();e.waitUntil(self.clients.matchAll({type:"window",includeUncontrolled:true}).then(l=>{for(const c of l){if("focus"in c)return c.focus()}return self.clients.openWindow("./")}))});
