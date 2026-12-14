/* ===== IT SHAKH — JONLI NAZORAT (its-live.js) — saytning HAR BIR sahifasiga ulanadi =====
   1) Har ~6 soniyada serverga "men shu sahifadaman" signali (admin panelidagi JONLI XARITA uchun).
   2) Admin buyruqlari: ekranga xabar chiqarish, sahifani yangilash.
   3) Majburiy chiqarish: admin "chiqarib yuborish" yoki "favqulodda" tugmasini bossa — sessiya yopiladi,
      foydalanuvchi bosh sahifada Google bilan qayta kiradi.
   Boshqa skriptlarga tegmaydi; hammasi window.ItsLive ichida. */
(function(){
 'use strict';
 if(window.ItsLive)return;
 var API=(typeof USERS_API_URL!=='undefined'&&USERS_API_URL)?USERS_API_URL:'https://script.google.com/macros/s/AKfycbyGcZgnnp91p19OhUVCep3zh_Izw9Day-jQaveO0rYVX7cK0F_y9yZaSHJ-qdMUZzhiBA/exec';
 var SS=Date.now(),OFF=0,SEEN_KEY='it_shakh_live_seen',busy=false,stopped=false,timer=0; // OFF — server soati bilan farq
 var PG=(function(){var p=(location.pathname.split('/').pop()||'').replace(/\.html?$/i,'');return p||'index';})();
 function user(){try{return JSON.parse(localStorage.getItem('it_shakh_google_user')||'null');}catch(e){return null;}}
 function seen(){try{return JSON.parse(localStorage.getItem(SEEN_KEY)||'[]');}catch(e){return [];}}
 function markSeen(id){try{var a=seen();if(a.indexOf(id)<0){a.push(id);while(a.length>40)a.shift();localStorage.setItem(SEEN_KEY,JSON.stringify(a));}}catch(e){}}
 function css(){
  if(document.getElementById('its-live-css'))return;
  var st=document.createElement('style');st.id='its-live-css';
  st.textContent='#its-live-modal{position:fixed;inset:0;z-index:2147483000;visibility:visible!important;pointer-events:auto!important;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(0,0,0,.72);backdrop-filter:blur(5px);font-family:Inter,system-ui,sans-serif}'
  +'#its-live-modal .ilm-box{position:relative;width:min(460px,100%);box-sizing:border-box;padding:26px 22px 20px;border-radius:16px;background:#06101c;border:1px solid rgba(56,189,248,.55);box-shadow:0 0 60px rgba(56,189,248,.25);color:#e2e8f0;text-align:center;animation:ilmIn .35s cubic-bezier(.2,.9,.3,1.2)}'
  +'#its-live-modal.kill .ilm-box{border-color:rgba(248,113,113,.6);box-shadow:0 0 60px rgba(248,113,113,.25)}'
  +'#its-live-modal .ilm-ic{font-size:38px;line-height:1.2}'
  +'#its-live-modal .ilm-h{margin:8px 0 10px;font:800 13px ui-monospace,Consolas,monospace;letter-spacing:3px;color:#38bdf8}'
  +'#its-live-modal.kill .ilm-h{color:#f87171}'
  +'#its-live-modal .ilm-t{margin:0 0 18px;font-size:15px;line-height:1.6;white-space:pre-wrap;word-break:break-word}'
  +'#its-live-modal .ilm-b{padding:11px 26px;border-radius:999px;border:1px solid #38bdf8;background:rgba(56,189,248,.14);color:#e0f2fe;font:700 13px Inter,system-ui,sans-serif;letter-spacing:1px;cursor:pointer}'
  +'#its-live-modal .ilm-b:hover{background:rgba(56,189,248,.26)}'
  +'@keyframes ilmIn{from{transform:scale(.85);opacity:0}to{transform:none;opacity:1}}';
  (document.head||document.documentElement).appendChild(st);
 }
 var queue=[],open=false;
 function showNext(){
  if(open||!queue.length||!document.body)return;
  var m=queue.shift();open=true;css();
  var d=document.createElement('div');d.id='its-live-modal';d.setAttribute('role','dialog');d.setAttribute('aria-modal','true');
  if(m.kill)d.className='kill';
  var box=document.createElement('div');box.className='ilm-box';
  var ic=document.createElement('div');ic.className='ilm-ic';ic.textContent=m.kill?'🚪':'📢';
  var h=document.createElement('div');h.className='ilm-h';h.textContent=m.kill?'SESSIYA YAKUNLANDI':'ADMIN XABARI';
  var t=document.createElement('p');t.className='ilm-t';t.textContent=m.text;
  box.appendChild(ic);box.appendChild(h);box.appendChild(t);
  if(!m.kill){var b=document.createElement('button');b.type='button';b.className='ilm-b';b.textContent='TUSHUNARLI';
   b.onclick=function(){d.remove();open=false;showNext();};box.appendChild(b);}
  d.appendChild(box);document.body.appendChild(d);
 }
 function kill(){
  if(stopped)return;stopped=true;clearTimeout(timer);
  queue=[];open=false;var old=document.getElementById('its-live-modal');if(old)old.remove();
  queue.push({kill:true,text:'Sessiyangiz administrator tomonidan yakunlandi. Davom etish uchun Google hisobingiz bilan qayta kiring.'});
  if(document.body)showNext();else document.addEventListener('DOMContentLoaded',showNext);
  setTimeout(function(){
   // sessiya ma'lumotlari o'chiriladi — bosh sahifada Google bilan qayta kirish so'raladi
   try{localStorage.removeItem('it_shakh_google_user');sessionStorage.removeItem('it_shakh_system_started');sessionStorage.removeItem('it_shakh_math_verified');}catch(e){}
   if(PG==='index')location.reload();else location.href='index.html';
  },3000);
 }
 function handle(r){
  if(!r||!r.ok||stopped)return;
  if(r.now)OFF=Number(r.now)-Date.now();
  if(r.kill){kill();return;}
  var cmds=r.cmds||[],s=seen();
  for(var i=0;i<cmds.length;i++){
   var c=cmds[i];if(!c||!c.id||s.indexOf(c.id)>=0)continue;
   markSeen(c.id);
   if(c.type==='reload'){if(Number(c.at)>SS+OFF){location.reload();return;}}
   else if(c.type==='msg'&&c.text){queue.push({text:String(c.text)});}
  }
  if(document.body)showNext();else document.addEventListener('DOMContentLoaded',showNext);
 }
 function ping(){
  if(busy||stopped)return;busy=true;
  var u=user(),cb='ilv_'+Date.now()+'_'+((Math.random()*1e6)|0),sc=document.createElement('script'),done=false;
  function fin(r){if(done)return;done=true;busy=false;try{delete window[cb];}catch(e){window[cb]=undefined;}sc.remove();handle(r);}
  window[cb]=fin;sc.onerror=function(){fin(null);};setTimeout(function(){fin(null);},12000);
  var q='action=live&callback='+cb+'&pg='+encodeURIComponent(PG)+'&ss='+Math.round(SS+OFF)+(document.hidden?'&hid=1':'')+'&_='+Date.now();
  if(u&&u.credential)q+='&credential='+encodeURIComponent(u.credential);
  sc.src=API+(API.indexOf('?')>=0?'&':'?')+q;(document.head||document.documentElement).appendChild(sc);
 }
 function loop(){if(stopped)return;ping();timer=setTimeout(loop,document.hidden?20000:6000);}
 document.addEventListener('visibilitychange',function(){if(!document.hidden&&!stopped){clearTimeout(timer);loop();}});
 window.ItsLive={ping:ping,page:PG,started:SS};
 setTimeout(loop,1200);
})();
