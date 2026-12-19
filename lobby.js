/* =========================================================================
   Croquis PM · Lobby en vivo (sobre MQTT / EMQX)

   Un computador es el HOST: tiene el croquis verdadero. Los demás se unen
   con un link o QR. Cada cambio viaja al host, el host lo numera y lo
   reenvía a todos, y todos lo aplican en ese mismo orden (igual que hará
   la versión institucional con las filas numeradas de SharePoint).

   - Cifrado de extremo a extremo (AES-GCM 256). La clave va en el link
     después del "#", que el navegador nunca envía: el broker solo ve
     datos ilegibles.
   - Sin mensajes retenidos: nada queda guardado en el broker.
   - El transporte está aislado en este archivo; cambiar EMQX por
     SharePoint es reemplazar esta pieza, no la app.
   ========================================================================= */
(()=>{'use strict';
const LOBBY_VER=2;
const BROKER='wss://broker.emqx.io:8084/mqtt';
const MQTT_URLS=['https://unpkg.com/mqtt@5/dist/mqtt.min.js','https://cdn.jsdelivr.net/npm/mqtt@5/dist/mqtt.min.js'];
const K_SESS='croquisPM.lobby.v1', K_ME='croquisPM.lobbyMe.v1', K_BACKUP='croquisPM.lobbyBackup.v1';
const COLS=['units','shapes','marks','log'], SCAL=['title','address','startedAt','center','alarm','icbs','efea','sim','phase','studyMode','studyShow','clave','fuegoConf'];
const HB_MS=4000, PING_MS=10000, LITE_MS=60000, LV2_MS=30000, LV2_GONE_MS=95000, HOST_LOST_MS=15000, GUEST_GONE_MS=35000, LITE_GONE_MS=150000, HIST_MAX=3000;
/* nivel 1 = modo liviano: no pregunta por el host cada 10 s (solo avisa que sigue cada 60 s), no recibe el chat y no figura uno por uno en la lista */
const C=()=>window.__croquis;
const $=s=>document.querySelector(s);
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const LSget=k=>{try{return localStorage.getItem(k);}catch(e){return null;}};
const LSset=(k,v)=>{try{localStorage.setItem(k,v);}catch(e){}};
const LSdel=k=>{try{localStorage.removeItem(k);}catch(e){}};
const rid=n=>{const a=new Uint8Array(n);crypto.getRandomValues(a);return [...a].map(b=>b.toString(36).padStart(2,'0')).join('').slice(0,n*1.5|0);};

/* ---------- utilidades de bytes y cifrado ---------- */
const b64u={enc:u=>btoa(String.fromCharCode(...u)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,''),
  dec:s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')+'==='.slice((s.length+3)%4)),c=>c.charCodeAt(0))};
async function streamBytes(u,ts){const s=new Blob([u]).stream().pipeThrough(ts);return new Uint8Array(await new Response(s).arrayBuffer());}
const deflate=u=>streamBytes(u,new CompressionStream('deflate-raw'));
const inflate=u=>streamBytes(u,new DecompressionStream('deflate-raw'));
async function sha256hex(t){const h=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(t));return [...new Uint8Array(h)].map(b=>b.toString(16).padStart(2,'0')).join('');}
async function importKey(raw){return crypto.subtle.importKey('raw',raw,'AES-GCM',false,['encrypt','decrypt']);}
async function seal(key,obj){
  const z=await deflate(new TextEncoder().encode(JSON.stringify(obj)));
  const iv=crypto.getRandomValues(new Uint8Array(12));
  const ct=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},key,z));
  const out=new Uint8Array(12+ct.length);out.set(iv,0);out.set(ct,12);return out;}
async function open_(key,u){
  const iv=u.slice(0,12),ct=u.slice(12);
  const z=new Uint8Array(await crypto.subtle.decrypt({name:'AES-GCM',iv},key,ct));   // falla si no es de la sala (autenticado)
  return JSON.parse(new TextDecoder().decode(await inflate(z)));}

/* ---------- huella del estado (para verificar que todos ven lo mismo) ---------- */
function stable(v){if(v===null||typeof v!=='object')return JSON.stringify(v);if(Array.isArray(v))return '['+v.map(stable).join(',')+']';
  return '{'+Object.keys(v).sort().filter(k=>v[k]!==undefined).map(k=>JSON.stringify(k)+':'+stable(v[k])).join(',')+'}';}
function fnv(s){let h=0x811c9dc5;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,0x01000193);}return (h>>>0).toString(16);}
function stateHash(st){let s='';for(const c of COLS){const a=(st[c]||[]).filter(x=>x&&x.id!=null).slice().sort((x,y)=>String(x.id)<String(y.id)?-1:1);s+=c+'|'+a.map(stable).join('\n')+'#';}
  for(const k of SCAL)s+=k+'='+stable(st[k]==null?null:st[k])+';';return fnv(s);}
function syncPart(st){const o={};for(const c of COLS)o[c]=st[c]||[];for(const k of SCAL)o[k]=st[k]==null?null:st[k];return o;}

/* ---------- diferencias: qué cambió desde la última sincronización ---------- */
let synced=null;   // {cols:{units:Map(id→json)}, scal:{k:json}}
function snapshot(st){const s={cols:{},scal:{}};for(const c of COLS){const m=new Map();for(const it of st[c]||[])if(it&&it.id!=null)m.set(String(it.id),JSON.stringify(it));s.cols[c]=m;}
  for(const k of SCAL)s.scal[k]=JSON.stringify(st[k]==null?null:st[k]);return s;}
function diff(st){if(!synced)return null;const op={};let any=false;
  for(const c of COLS){const prev=synced.cols[c],seen=new Set(),up=[];
    for(const it of st[c]||[]){if(!it||it.id==null)continue;const id=String(it.id),j=JSON.stringify(it);seen.add(id);if(prev.get(id)!==j){up.push(JSON.parse(j));prev.set(id,j);}}
    const del=[...prev.keys()].filter(id=>!seen.has(id));del.forEach(id=>prev.delete(id));
    if(up.length){(op.u=op.u||{})[c]=up;any=true;}if(del.length){(op.d=op.d||{})[c]=del;any=true;}}
  for(const k of SCAL){const j=JSON.stringify(st[k]==null?null:st[k]);if(synced.scal[k]!==j){(op.k=op.k||{})[k]=JSON.parse(j);synced.scal[k]=j;any=true;}}
  return any?op:null;}
function applyOp(st,op){
  for(const c of COLS){const up=op.u&&op.u[c],del=op.d&&op.d[c];if(!up&&!del)continue;let a=st[c]||(st[c]=[]);
    if(del){const D=new Set(del.map(String));a=st[c]=a.filter(x=>!(x&&D.has(String(x.id))));}
    if(up)for(const it of up){const i=a.findIndex(x=>x&&String(x.id)===String(it.id));const v=JSON.parse(JSON.stringify(it));if(i>=0)a[i]=v;else a.push(v);}}
  if(op.k)for(const k in op.k)st[k]=op.k[k];}
const opSize=op=>JSON.stringify(op).length;

/* ---------- sesión ---------- */
let S=null;        // sesión activa
const stats={sent:0,recv:0,bytesOut:0,bytesIn:0,reconnects:0,rtt:null,rttAvg:null,opsOut:0,opsIn:0,hashOk:null,lastHb:0,lastErr:'',started:0,mismatch:0,lat:[]};
function me(){let m=null;try{m=JSON.parse(LSget(K_ME)||'null');}catch(e){}if(!m)m={};if(!m.cid){m.cid='c'+rid(8);LSset(K_ME,JSON.stringify(m));}return m;}
function saveMe(name,cargo,lv){const m=me();m.name=name;m.cargo=cargo;if(lv)m.level=lv;LSset(K_ME,JSON.stringify(m));return m;}
/* niveles (sistema de honor: cada uno declara el suyo al entrar) */
const LV_TXT={1:'Voluntario',2:'Capitán u oficial a cargo',3:'Puesto de mando (DPOCI / Telecom)'};
const LV_DESC={1:'Ve el mapa en escala territorial.',2:'Mapa territorial y estructural, bitácora y chat.',3:'Todas las funciones: edita el croquis, formularios.'};
function lvHTML(cur){cur=+cur||1;return `<div class="lb-lv">${[1,2,3].map(l=>`<label><input type="radio" name="lbLv" value="${l}" ${l===cur?'checked':''}><span><b>${LV_TXT[l]}</b></span></label>`).join('')}</div><p class="lb-note">Elige según tu función en este llamado; cada uno responde por lo que declara.</p>`;}
const lvPick=()=>+((document.querySelector('input[name=lbLv]:checked')||{}).value||1);
const lvOf=r=>+(r&&r.lv)||3;
function saveSess(){if(!S)return;LSset(K_SESS,JSON.stringify({role:S.role,key:S.keyStr,seq:S.seq,created:S.created,title:S.title||''}));}
function linkFor(keyStr){return location.origin+location.pathname+'#lobby='+keyStr+(studyOn()?'&e=1':'');}

let mqttLoading=null;
function loadMqtt(){if(window.mqtt)return Promise.resolve();if(mqttLoading)return mqttLoading;
  mqttLoading=new Promise((res,rej)=>{let i=0;const next=()=>{if(i>=MQTT_URLS.length){mqttLoading=null;return rej(new Error('No se pudo cargar la librería MQTT (¿sin internet?)'));}
    const s=document.createElement('script');s.src=MQTT_URLS[i++];s.onload=()=>window.mqtt?res():next();s.onerror=()=>{s.remove();next();};document.head.appendChild(s);};next();});
  return mqttLoading;}

async function start(role,keyStr,opts){
  opts=opts||{};
  if(S)stop(true);
  const m=me();
  const key=await importKey(b64u.dec(keyStr));
  const base='cpm1/'+(await sha256hex('croquis-pm:'+keyStr)).slice(0,40);
  S={role,keyStr,key,base,tHost:base+'/h',tAll:base+'/a',tChat:base+'/c',tMe:base+'/u/'+m.cid,viewers:new Map(),counts:null,cid:m.cid,name:m.name||'',cargo:m.cargo||'',
     seq:opts.seq||0,hist:[],roster:new Map(),pending:[],n:0,lastN:new Map(),inQ:Promise.resolve(),outQ:Promise.resolve(),
     status:'conectando',created:opts.created||Date.now(),hostInfo:null,joined:role==='host',timers:[],closed:false,title:opts.title||'',
     lv:role==='host'?3:(+opts.lv||+m.level||1)};
  try{C().setReadOnly(S.lv<3?S.lv:0);}catch(e){}
  Object.assign(stats,{sent:0,recv:0,bytesOut:0,bytesIn:0,reconnects:0,rtt:null,rttAvg:null,opsOut:0,opsIn:0,hashOk:null,lastHb:0,lastErr:'',started:Date.now(),mismatch:0,lat:[]});
  chatLoad();
  if(role==='host'){synced=snapshot(C().state);S.roster.set(S.cid,{name:S.name,cargo:S.cargo,role:'host',lv:3,last:Date.now()});}
  else synced=null;   // el invitado espera el croquis del host
  saveSess();
  document.body.classList.add('lobby-on');ui();
  try{await loadMqtt();}catch(e){stats.lastErr=e.message;S.status='error';ui();C().toast(e.message);return;}
  if(!S)return;
  const cl=window.mqtt.connect(opts.broker||window.__LOBBY_BROKER||BROKER,{clientId:'cpm_'+S.cid+'_'+rid(3),clean:true,keepalive:20,reconnectPeriod:2500,connectTimeout:9000,protocolVersion:4});
  S.cl=cl;
  cl.on('connect',()=>{if(!S||S.cl!==cl)return;
    cl.subscribe(role==='host'?[S.tHost]:[S.tAll,S.tMe].concat(S.lv>=2?[S.tChat]:[]),{qos:1},err=>{if(err){stats.lastErr='suscripción: '+err.message;return;}
      S.status='en vivo';ui();
      if(role==='host')send('a',{t:'hb',s:S.seq,h:stateHash(C().state),n:nOnline(),nl:lvCounts(),title:C().state.title||'',host:{name:S.name,cargo:S.cargo},v:LOBBY_VER,l2:1,tm:Date.now()});
      else send('h',{t:'hello',cid:S.cid,name:S.name,cargo:S.cargo,lv:S.lv,have:synced?S.seq:-1,v:LOBBY_VER});});});
  cl.on('reconnect',()=>{if(!S)return;stats.reconnects++;S.status='reconectando';ui();});
  cl.on('offline',()=>{if(!S)return;S.status='sin conexión';ui();});
  cl.on('close',()=>{if(!S||S.closed)return;if(S.status==='en vivo'){S.status='reconectando';ui();}});
  cl.on('error',e=>{stats.lastErr=String(e&&e.message||e);ui();});
  cl.on('message',(topic,payload)=>{if(!S||S.cl!==cl)return;const u=new Uint8Array(payload);stats.recv++;stats.bytesIn+=u.length;
    S.inQ=S.inQ.then(()=>open_(S.key,u)).then(msg=>handle(msg),e=>{stats.lastErr='mensaje descartado (no es de esta sala)';}).catch(e=>{console.warn('lobby',e);stats.lastErr=String(e.message||e);});});
  const T=(f,ms)=>S.timers.push(setInterval(f,ms));
  if(role==='host'){
    T(()=>{if(S.status!=='en vivo')return;const now=Date.now();let ch=false;
      for(const [cid,r] of S.roster)if(cid!==S.cid&&now-r.last>(lvOf(r)===2?LV2_GONE_MS:GUEST_GONE_MS)){S.roster.delete(cid);ch=true;}
      for(const [cid,r] of S.viewers)if(now-r.last>LITE_GONE_MS){S.viewers.delete(cid);ch=true;}
      if(ch)sendRoster();
      send('a',{t:'hb',s:S.seq,h:stateHash(C().state),n:nOnline(),nl:lvCounts(),title:C().state.title||'',host:{name:S.name,cargo:S.cargo},v:LOBBY_VER,l2:1,tm:now});ui();},HB_MS);
  }else{
    let lastPing=0;
    T(()=>{const now=Date.now();
      if(S.joined&&S.status==='en vivo')for(const p of S.pending)if(now-p.tm>8000&&(!p.rs||now-p.rs>8000)){p.rs=now;send('h',{t:'op',cid:S.cid,n:p.n,op:p.op});}if((S.status==='en vivo'||S.status==='sin señal del host')&&now-lastPing>=(S.lv<2?LITE_MS:lite2()?LV2_MS:PING_MS)-500){lastPing=now;send('h',S.lv<2||lite2()?{t:'ping',cid:S.cid,lite:1}:{t:'ping',cid:S.cid,tm:now,seq:S.seq});}
      if(S.joined&&stats.lastHb&&Date.now()-stats.lastHb>HOST_LOST_MS&&S.status==='en vivo'){S.status='sin señal del host';ui();}},PING_MS);
  }
  T(()=>{if(S&&synced)flush();},1500);   // red de seguridad: cambios que no pasaron por commit
}
function stop(silent){
  if(!S)return;S.closed=true;S.timers.forEach(clearInterval);try{S.cl&&S.cl.end(true);}catch(e){}
  try{C().setReadOnly(0);}catch(e){}
  S=null;synced=null;LSdel(K_SESS);document.body.classList.remove('lobby-on','lobby-live');chatOpen=false;unread=0;const cp=$('#lbChat');if(cp)cp.remove();ui();
}

/* ---------- envío (en orden) ---------- */
function send(dir,msg){if(!S||!S.cl)return;const cl=S.cl,topic=dir==='h'?S.tHost:dir==='c'?S.tChat:dir.startsWith('u:')?S.base+'/u/'+dir.slice(2):S.tAll,key=S.key;
  S.outQ=S.outQ.then(()=>seal(key,msg)).then(u=>{stats.sent++;stats.bytesOut+=u.length;cl.publish(topic,u,{qos:1,retain:false});}).catch(e=>{stats.lastErr='envío: '+(e.message||e);});}
const lite2=()=>S&&S.lv===2&&S.hostL2;   // nivel 2: presencia liviana (el host nuevo lo anuncia en su latido)
function lvCounts(){if(!S||S.role!=='host')return S&&S.counts||null;const c=[S.viewers.size,0,0];for(const r of S.roster.values()){const l=lvOf(r);if(l>=2)c[l-1]++;}return c;}
let rosterT=null;
function sendRoster(){clearTimeout(rosterT);rosterT=setTimeout(()=>{if(S&&S.role==='host')send('a',{t:'roster',list:[...S.roster].filter(([,r])=>lvOf(r)>=3).map(([cid,r])=>({cid,name:r.name,cargo:r.cargo,role:r.role,lv:lvOf(r)})),nl:lvCounts()});},400);}   // agrupa entradas seguidas

/* ---------- cambios locales ---------- */
function stampLog(op){   // la bitácora registra quién hizo cada cambio
  const L=op&&op.u&&op.u.log;if(!L||!S)return;const st=C().state,who=(S.name||'?')+(S.cargo?' · '+S.cargo:'');
  for(const e of L)if(!e.by){e.by=who;const x=(st.log||[]).find(y=>y&&String(y.id)===String(e.id));if(x)x.by=who;}
  if(synced)for(const e of L){synced.cols.log.set(String(e.id),JSON.stringify((st.log||[]).find(y=>y&&String(y.id)===String(e.id))||e));}}
function flush(){
  if(!S||!synced||S.handing)return;   // durante el traspaso no se numera nada: lo hecho se envía después al nuevo host
  const op=diff(C().state);if(!op)return;stampLog(op);stats.opsOut++;
  if(S.role==='host'){const s=++S.seq;push({s,by:S.cid,n:0,op});send('a',{t:'seq',s,by:S.cid,n:0,op,tm:Date.now()});saveSess();}
  else{const n=++S.n;S.pending.push({n,op,tm:Date.now()});if(S.joined&&S.status!=='reconectando'&&S.status!=='sin conexión')send('h',{t:'op',cid:S.cid,n,op});}
  ui();}
function push(e){S.hist.push(e);if(S.hist.length>HIST_MAX)S.hist.splice(0,S.hist.length-HIST_MAX);}

/* ---------- rastro de cambios de otros: la posición anterior queda transparente 30 s ---------- */
const GH_T={units:'unit',marks:'mark',shapes:'shape'};
function whoName(cid){if(!S||!cid)return '';const r=S.roster&&S.roster.get(cid);if(r)return r.name||'';
  const x=(S.rosterList||[]).find(y=>y.cid===cid);if(x)return x.name||'';return S.hostInfo&&S.hostInfo.name||'';}
function ghostPre(entries){   // entries: [{op,by}] de otros; guarda cómo estaban antes
  const st=C().state,pre=[];
  for(const {op,by} of entries)for(const c in GH_T){
    const ids=[...((op.u&&op.u[c])||[]).map(x=>String(x.id)),...((op.d&&op.d[c])||[]).map(String)];
    for(const id of ids){const old=(st[c]||[]).find(x=>x&&String(x.id)===id);if(old)pre.push({c,id,old:JSON.parse(JSON.stringify(old)),by});}}
  return pre;}
function ghostPost(pre){
  if(!pre.length||!C().liveGhosts)return;const st=C().state,J=JSON.stringify,out=[],done=new Set();
  for(const p of pre.reverse()){const key=p.c+p.id;if(done.has(key))continue;done.add(key);
    const cur=(st[p.c]||[]).find(x=>x&&String(x.id)===p.id),t=GH_T[p.c],by=whoName(p.by);
    if(t==='shape'){if(!cur||J(cur.coords)!==J(p.old.coords))out.push({t,id:p.old.id,kind:p.old.kind,from:p.old.coords,gone:!cur,by});continue;}
    if(!p.old.pos)continue;
    if(!cur)out.push({t,id:p.old.id,from:p.old.pos,item:p.old,gone:true,by});
    else if(cur.pos&&J(cur.pos)!==J(p.old.pos))out.push({t,id:p.old.id,from:p.old.pos,item:p.old,by});}
  if(out.length)C().liveGhosts(out);}

/* ---------- aplicar cambios remotos ---------- */
/* modo estudio: solo instructor (host) y jugadores; todos los jugadores con facultades de nivel 3 */
const studyOn=()=>{try{return !!(C().state&&C().state.studyMode);}catch(e){return false;}};
function studyUpgrade(){if(!S||S.role==='host'||!studyOn()||S.lv>=3)return;S.lv=3;try{C().setReadOnly(0);}catch(e){}
  send('h',{t:'hello',cid:S.cid,name:S.name,cargo:S.cargo,lv:3,have:S.seq,v:LOBBY_VER});C().toast('Modo estudio: participas como jugador');}
function applyRemote(ops){   // ops: lista de op (en orden)
  const st=C().state;
  for(const op of ops)applyOp(st,op);
  C().applyExternal();
  synced=snapshot(C().state);   // lo derivado (lados, conexiones) se recalcula igual en todos
  studyUpgrade();
}

/* ---------- mensajes ---------- */
function handle(m){
  if(!S||!m||!m.t)return;
  if(S.role==='host')return hostHandle(m);
  return guestHandle(m);
}
function hostHandle(m){
  if(m.t==='handoff_ok'){if(S.handing&&m.from===S.handing.to){clearTimeout(S.handT);const key=S.keyStr,nm=m.host&&m.host.name||'';
    const op=synced&&diff(C().state);   // lo que cambié durante el traspaso
    stop(true);
    start('guest',key,{lv:3}).then(()=>{if(S&&op){S.pending.push({n:++S.n,op,tm:Date.now()});}C().toast('Le pasaste el host a '+nm+'. Sigues conectado como nivel 3.',null,6000);});}return;}
  const r=m.cid&&S.roster.get(m.cid);if(r)r.last=Date.now();
  if(m.t==='hello'&&studyOn())m.lv=3;   // en estudio no hay niveles
  if(m.t==='chat'){if(!r){send('u:'+m.cid,{t:'rejoin',to:m.cid});return;}if(lvOf(r)<2&&!studyOn())return;
    const msg=Object.assign({},m.m,{cid:m.cid,name:r.name||'Sin nombre',cargo:r.cargo||''});delete msg.pend;   // el nombre lo pone el host (el que usó al entrar)
    chatAdd(msg);send('c',{t:'chat',m:msg});return;}
  if(m.t==='hello'&&(+m.lv||3)<2){   // nivel 1: solo ve
    const isNew=!S.viewers.has(m.cid);S.viewers.set(m.cid,{name:m.name||'Sin nombre',cargo:m.cargo||'',last:Date.now()});S.roster.delete(m.cid);
    flush();
    if(m.have>=0&&S.hist.length&&m.have>=S.hist[0].s-1&&m.have<=S.seq)send('u:'+m.cid,{t:'batch',to:m.cid,ops:S.hist.filter(e=>e.s>m.have),s:S.seq});
    else send('u:'+m.cid,{t:'welcome',to:m.cid,s:S.seq,st:syncPart(C().state),host:{name:S.name,cargo:S.cargo},v:LOBBY_VER,role:'visor'});
    if(isNew)sendRoster();ui();return;}
  if(m.t==='ping'&&m.lite){if(r)return;const v=S.viewers.get(m.cid);if(v)v.last=Date.now();else send('u:'+m.cid,{t:'rejoin',to:m.cid});return;}
  if(m.t==='hello'){
    const isNew=!S.roster.has(m.cid);S.viewers.delete(m.cid);
    S.roster.set(m.cid,{name:m.name||'Sin nombre',cargo:m.cargo||'',role:'editor',lv:Math.min(3,Math.max(1,+m.lv||3)),last:Date.now()});
    flush();   // que el estado del host esté al día antes de mandarlo
    if(S.chat.length)setTimeout(()=>{if(S)send('u:'+m.cid,{t:'chatlog',to:m.cid,list:S.chat.slice(-100)});},300);
    if(m.have>=0&&S.hist.length&&m.have>=S.hist[0].s-1&&m.have<=S.seq)send('u:'+m.cid,{t:'batch',to:m.cid,ops:S.hist.filter(e=>e.s>m.have),s:S.seq});
    else send('u:'+m.cid,{t:'welcome',to:m.cid,s:S.seq,st:syncPart(C().state),host:{name:S.name,cargo:S.cargo},v:LOBBY_VER,role:'editor'});
    sendRoster();if(isNew)C().toast('Se unió '+(m.name||'alguien')+(m.cargo?' · '+m.cargo:''));ui();return;}
  if(m.t==='op'){
    if(!S.roster.has(m.cid)){send('u:'+m.cid,{t:'rejoin',to:m.cid});return;}   // el host se reinició: que vuelva a saludar
    if(lvOf(S.roster.get(m.cid))<3&&!studyOn())return;   // niveles 1 y 2 solo ven
    const last=S.lastN.get(m.cid)||0;if(m.n<=last)return;S.lastN.set(m.cid,m.n);
    flush();
    stats.opsIn++;const s=++S.seq;push({s,by:m.cid,n:m.n,op:m.op});
    {const pre=ghostPre([{op:m.op,by:m.cid}]);applyRemote([m.op]);ghostPost(pre);}
    send('a',{t:'seq',s,by:m.cid,n:m.n,op:m.op,tm:Date.now()});saveSess();ui();return;}
  if(m.t==='need'){
    flush();
    if(m.from>=0&&S.hist.length&&m.from>=S.hist[0].s-1)send('u:'+m.cid,{t:'batch',to:m.cid,ops:S.hist.filter(e=>e.s>m.from),s:S.seq});
    else send('u:'+m.cid,{t:'welcome',to:m.cid,s:S.seq,st:syncPart(C().state),host:{name:S.name,cargo:S.cargo},v:LOBBY_VER,role:'editor'});return;}
  if(m.t==='ping'){if(!r){send('u:'+m.cid,{t:'rejoin',to:m.cid});return;}send('u:'+m.cid,{t:'pong',to:m.cid,tm:m.tm});return;}
  if(m.t==='bye'){if(S.roster.delete(m.cid)|S.viewers.delete(m.cid)){sendRoster();C().toast('Salió '+(m.name||'alguien'));ui();}return;}
}
function guestHandle(m){
  if(m.to&&m.to!==S.cid)return;
  if(m.t==='welcome'){
    const local=C().state;
    if(!S.joined&&!S.backedUp){LSset(K_BACKUP,JSON.stringify({at:Date.now(),state:local}));S.backedUp=true;}
    C().replaceState(m.st);S.seq=m.s;S.needAt=0;S.hostInfo=m.host;S.joined=true;stats.lastHb=Date.now();
    synced=snapshot(C().state);studyUpgrade();
    // lo que hice sin conexión vuelve a enviarse sobre el croquis del host
    const pend=S.pending;S.pending=[];if(pend.length){for(const p of pend)applyOp(C().state,p.op);C().applyExternal();flush();}
    S.status='en vivo';saveSess();ui();
    if(m.v!==LOBBY_VER)C().toast('El host usa otra versión del lobby; actualicen ambos la página.');
    else C().toast('Conectado al lobby'+(m.host&&m.host.name?' de '+m.host.name:''));return;}
  if(m.t==='handoff'){takeOver(m);return;}
  if(m.t==='newhost'){if(S.hostInfo&&S.hostInfo.name===m.host.name)return;S.hostInfo=m.host;stats.lastHb=Date.now();C().toast('Nuevo host del lobby: '+(m.host.name||'')+(m.host.cargo?' · '+m.host.cargo:''),null,5000);ui();return;}
  if(m.t==='chat'){chatAdd(m.m);return;}
  if(m.t==='chatlog'){(m.list||[]).forEach(x=>chatAdd(x,true));return;}
  if(!S.joined)return;
  if(m.t==='seq'){
    if(m.s<=S.seq)return;
    if(m.s>S.seq+1){askNeed(S.seq);return;}
    applyStep([m]);return;}
  if(m.t==='batch'){const ops=(m.ops||[]).filter(e=>e.s>S.seq).sort((a,b)=>a.s-b.s);
    if(ops.length&&ops[0].s!==S.seq+1){S.needAt=0;askNeed(-1);return;}
    S.needAt=0;
    if(ops.length)applyStep(ops);S.status='en vivo';
    const pend=S.pending.filter(p=>!p.sentAfter);for(const p of pend)send('h',{t:'op',cid:S.cid,n:p.n,op:p.op});ui();return;}
  if(m.t==='hb'){stats.lastHb=Date.now();S.hostL2=!!m.l2;S.hostInfo=m.host;S.hostN=m.n;if(m.nl)S.counts=m.nl;S.title=m.title;if(S.status==='sin señal del host')S.status='en vivo';
    if(m.s===S.seq&&!S.pending.length){const ok=stateHash(C().state)===m.h;stats.hashOk=ok;
      if(!ok){stats.mismatch++;if(stats.mismatch>=2){stats.mismatch=0;S.needAt=0;askNeed(-1);}}else stats.mismatch=0;}
    else if(m.s>S.seq&&!S.pending.length)askNeed(S.seq);
    ui();return;}
  if(m.t==='pong'){const rtt=Date.now()-m.tm;stats.rtt=rtt;stats.rttAvg=stats.rttAvg==null?rtt:Math.round(stats.rttAvg*.7+rtt*.3);ui();return;}
  if(m.t==='roster'){S.rosterList=m.list;if(m.nl)S.counts=m.nl;ui();return;}
  if(m.t==='rejoin'){send('h',{t:'hello',cid:S.cid,name:S.name,cargo:S.cargo,lv:S.lv,have:S.seq,v:LOBBY_VER});return;}
  if(m.t==='close'){const t=C().state.title;stop(true);C().toast('El host cerró el lobby. Tu copia del croquis queda en este aparato'+(t?' ('+t+')':'')+'.',null,8000);return;}
}
function applyStep(list){
  // aplica en el orden del host (incluidos los míos) y vuelve a poner encima lo mío aún no confirmado
  flushPendingLocal();
  const st=C().state,ops=[];
  for(const e of list){ops.push(e.op);S.seq=e.s;stats.opsIn++;
    if(e.by===S.cid){S.pending=S.pending.filter(p=>p.n!==e.n);}
    else if(e.tm){const d=Date.now()-e.tm;if(d>=0&&d<60000){stats.lat.push(d);if(stats.lat.length>30)stats.lat.shift();}}}
  for(const p of S.pending)ops.push(p.op);
  const pre=ghostPre(list.filter(e=>e.by!==S.cid).map(e=>({op:e.op,by:e.by})));
  applyRemote(ops);ghostPost(pre);saveSess();ui();
}
/* ---------- traspaso del host (p. ej. del computador personal al del K-3) sin que nadie se desconecte ----------
   El host deja de numerar y le pasa al elegido el croquis numerado, la lista de conectados y el chat. Los demás siguen
   enviando al mismo canal: ahora lo escucha el nuevo host. Lo que se envió justo en el cambio se reenvía solo. */
function transferHost(cid){if(studyOn()){C().toast('No se puede pasar el host durante el modo estudio');return;}
  if(!S||S.role!=='host'||S.handing)return;const r=S.roster.get(cid);if(!r||lvOf(r)<3){C().toast('Solo se puede pasar el host a alguien de nivel 3');return;}
  flush();S.handing={to:cid,at:Date.now()};
  S.cl.unsubscribe(S.tHost);S.cl.subscribe(S.tMe,{qos:1});
  send('u:'+cid,{t:'handoff',to:cid,from:S.cid,s:S.seq,hist:S.hist.slice(-500),created:S.created,title:C().state.title||'',
    roster:[...S.roster].filter(([c])=>c!==cid).map(([c,x])=>[c,{name:x.name,cargo:x.cargo,lv:lvOf(x)}]),viewers:[...S.viewers].map(([c,x])=>[c,{name:x.name,cargo:x.cargo}]),
    lastN:[...S.lastN],chat:(S.chat||[]).slice(-150)});
  C().toast('Pasando el host a '+r.name+'…');ui();
  S.handT=setTimeout(()=>{if(S&&S.handing){S.handing=null;S.cl.subscribe(S.tHost,{qos:1});C().toast('No hubo respuesta: sigues siendo el host');ui();}},10000);
}
async function takeOver(m){
  if(!S||S.role==='host')return;
  if(m.s>S.seq){const miss=(m.hist||[]).filter(e=>e.s>S.seq).sort((a,b)=>a.s-b.s);if(miss.length&&miss[0].s===S.seq+1)applyStep(miss);}
  if(S.seq!==m.s){C().toast('No se pudo tomar el host: el croquis no estaba al día');return;}
  flushPendingLocal();const pend=S.pending.slice(),key=S.keyStr,from=m.from;
  stop(true);
  await start('host',key,{seq:m.s,created:m.created,title:m.title});
  if(!S)return;
  S.hist=(m.hist||[]).slice();S.lastN=new Map(m.lastN||[]);
  for(const [c,x] of m.roster||[])S.roster.set(c,{name:x.name,cargo:x.cargo,role:'editor',lv:x.lv,last:Date.now()});
  S.roster.set(from,Object.assign(S.roster.get(from)||{name:'',cargo:''},{role:'editor',lv:3,last:Date.now()}));
  for(const [c,x] of m.viewers||[])S.viewers.set(c,{name:x.name,cargo:x.cargo,last:Date.now()});
  for(const x of m.chat||[])chatAdd(x,true);
  for(const p of pend){const s=++S.seq;push({s,by:S.cid,n:0,op:p.op});send('a',{t:'seq',s,by:S.cid,n:0,op:p.op,tm:Date.now()});}   // lo mío que aún no tenía número
  synced=snapshot(C().state);
  send('u:'+from,{t:'handoff_ok',from:S.cid,host:{name:S.name,cargo:S.cargo}});
  send('a',{t:'newhost',cid:S.cid,host:{name:S.name,cargo:S.cargo}});
  sendRoster();saveSess();ui();C().toast('Ahora eres el host del lobby',null,5000);
}
function askNeed(from){const t=Date.now();if(S.needAt&&t-S.needAt<3000)return;S.needAt=t;send('h',{t:'need',cid:S.cid,from});}
function flushPendingLocal(){if(synced)flush();}

/* ---------- interfaz ---------- */
function css(){if($('#lobbyCss'))return;const s=document.createElement('style');s.id='lobbyCss';s.textContent=`
#lobbyPill{display:inline-flex;align-items:center;gap:6px;border:0;border-radius:8px;padding:5px 10px;font:800 11px/1.1 var(--fb,system-ui);letter-spacing:.06em;text-transform:uppercase;cursor:pointer;background:#495057;color:#fff;white-space:nowrap}
#lobbyPill .dot{width:8px;height:8px;border-radius:50%;background:#adb5bd}
#lobbyPill.live{background:#15803d}#lobbyPill.live .dot{background:#86efac;animation:lbPulse 1.6s infinite}
#lobbyPill.warn{background:#c2410c}#lobbyPill.warn .dot{background:#fed7aa}
#lobbyPill.bad{background:#b91c1c}#lobbyPill.bad .dot{background:#fecaca}
#lobbyPill small{font-weight:600;text-transform:none;letter-spacing:0;opacity:.9}
@keyframes lbPulse{50%{opacity:.35}}
body.lobby-live #top{box-shadow:inset 0 -3px 0 #16a34a}
/* dentro de un lobby el croquis ya se comparte en vivo: no se usan la copia para celular ni el paso por QR */
body.lobby-on #shareMenu [data-share=phone],body.lobby-on #shareMenu [data-share=qrrecv],body.lobby-on #shareMenu [data-share=qrsend]{display:none!important}
.lb-grid{display:grid;grid-template-columns:auto 1fr;gap:4px 14px;font-size:13px}.lb-grid b{font-weight:700}
.lb-row{display:flex;gap:10px;align-items:flex-start;flex-wrap:wrap}
.lb-link{display:flex;gap:6px;margin:6px 0}.lb-link input{flex:1;min-width:0;font:12px ui-monospace,monospace}
.lb-roster{margin:4px 0 0;padding:0;list-style:none;font-size:13px}.lb-roster li{padding:3px 0;border-bottom:1px solid rgba(128,128,128,.2)}
.lb-roster .r{font-size:11px;font-weight:800;text-transform:uppercase;opacity:.7;margin-left:6px}
.lb-in{display:grid;grid-template-columns:auto 1fr;gap:6px 10px;align-items:center;margin:8px 0}
.lb-note{font-size:12px;opacity:.8}
.lb-lv{display:flex;flex-direction:column;gap:6px;margin:10px 0 4px}.lb-lv label{display:flex;gap:8px;align-items:flex-start;border:1px solid rgba(128,128,128,.35);border-radius:8px;padding:7px 9px;cursor:pointer}
.lb-lv label:has(input:checked){border-color:#1d6fe8;background:rgba(29,111,232,.08)}.lb-lv input{margin-top:3px}.lb-lv b{display:block;font-size:13px}.lb-lv small{display:block;font-size:12px;opacity:.8}
.lb-lvc{display:inline-block;font-size:12px;font-weight:700;border-radius:6px;padding:1px 6px;margin-right:3px;background:rgba(128,128,128,.15)}
.lb-ho{font-size:13px;font-weight:800;padding:5px 11px;margin-left:8px;border-radius:7px;cursor:pointer;background:#1d6fe8;color:#fff;border:0;box-shadow:0 1px 3px rgba(0,0,0,.3)}.lb-ho:hover{background:#1558c0}
.lb-hoh{margin-top:10px;padding:8px 10px;border:2px solid #1d6fe8;border-radius:8px;background:rgba(29,111,232,.08);font-size:13px;line-height:1.35}.lb-hoh b{display:block;color:#1d6fe8;margin-bottom:2px}
.lb-lvd summary{cursor:pointer;font-size:13px;font-weight:700;margin:4px 0}
.lb-ok{color:#15803d;font-weight:800}.lb-bad{color:#b91c1c;font-weight:800}
#lobbyChat{display:inline-flex;align-items:center;gap:5px;border:1.5px solid var(--line,#ccc);border-radius:8px;padding:4px 10px;font:800 12px/1.1 var(--fb,system-ui);cursor:pointer;background:var(--panel,#fff);color:var(--ink,#111);margin-left:6px}
#lobbyChat b{background:#dc2626;color:#fff;border-radius:9px;padding:1px 6px;font-size:11px}
#lbChat{position:fixed;right:10px;top:120px;bottom:96px;width:340px;z-index:70;display:flex;flex-direction:column;background:var(--panel,#fff);color:var(--ink,#111);border:1px solid var(--line,#ccc);border-radius:12px;box-shadow:0 8px 28px rgba(0,0,0,.28);overflow:hidden}
#lbChat .lc-h{display:flex;align-items:center;gap:4px;padding:10px 12px;border-bottom:1px solid var(--line,#ccc);font-size:14px}#lbChat .lc-h span{color:var(--muted,#666);font-size:12px;flex:1}
#lbChat .lc-x{border:0;background:none;font-size:16px;cursor:pointer;color:inherit}
#lbChat .lc-list{flex:1;overflow:auto;padding:10px;display:flex;flex-direction:column;gap:8px}
#lbChat .lc-m{max-width:86%;align-self:flex-start;background:rgba(128,128,128,.14);border-radius:10px;padding:6px 9px}
#lbChat .lc-m.me{align-self:flex-end;background:rgba(29,111,232,.16)}#lbChat .lc-m.pend{opacity:.6}
#lbChat .lc-who{font-size:12px;font-weight:800}#lbChat .lc-who i{font-style:normal;font-weight:600;opacity:.75}#lbChat .lc-who span{font-weight:500;opacity:.65;margin-left:4px}
#lbChat .lc-x2{font-size:14px;white-space:pre-wrap;word-break:break-word;margin-top:2px}
#lbChat .lc-a{display:flex;gap:6px;margin-top:4px}#lbChat .lc-a button{font-size:11px;padding:2px 6px;border-radius:5px;border:1px solid var(--line,#ccc);background:none;color:inherit;cursor:pointer}
#lbChat .lc-in{display:flex;gap:6px;padding:8px;border-top:1px solid var(--line,#ccc);align-items:center}#lbChat .lc-in input[type=text]{flex:1;min-width:0;font-size:16px}
#lbChat .lc-pin{display:flex;align-items:center;gap:2px;font-size:16px;cursor:pointer}#lbChat .lc-hint{font-size:11px;color:var(--muted,#666);padding:0 10px 6px}
#lbChat .lc-empty{font-size:13px;color:var(--muted,#666);text-align:center;margin:30px 10px}
.lc-ping{width:26px;height:26px;border-radius:50%;border:4px solid #1d6fe8;box-shadow:0 0 0 4px rgba(255,255,255,.9);animation:lbPulse 1s infinite}
#lbChat .lc-pin{border:1.5px solid var(--line,#ccc);background:none;border-radius:8px;padding:4px 7px;cursor:pointer}#lbChat .lc-pin.on{border-color:#1d6fe8;background:rgba(29,111,232,.15)}
#lbChat .lc-hint a{color:#1d6fe8;font-weight:700}
.lc-mine{animation:none;background:rgba(29,111,232,.25);cursor:grab}
body.lc-picking .maplibregl-canvas-container canvas{cursor:crosshair!important}
#lcPickBar{position:fixed;left:50%;top:76px;transform:translateX(-50%);z-index:75;display:flex;gap:10px;align-items:center;background:#1d6fe8;color:#fff;font:700 14px/1.2 var(--fb,system-ui);padding:9px 12px;border-radius:10px;box-shadow:0 6px 20px rgba(0,0,0,.3);max-width:calc(100vw - 20px)}
#lcPickBar button{background:#fff;color:#1d6fe8;border:0;border-radius:6px;padding:5px 10px;font-weight:800;cursor:pointer}
@media (max-width:900px){#lbChat{left:0;right:0;width:auto;top:auto;bottom:0;height:62vh;border-radius:14px 14px 0 0}#lobbyChat{padding:4px 8px}}
`;document.head.appendChild(s);}
function pill(){let p=$('#lobbyPill');if(!p){const ref=document.querySelector('#top .clock');if(!ref)return null;p=document.createElement('button');p.id='lobbyPill';p.title='Lobby en vivo';p.onclick=()=>openPanel();ref.parentNode.insertBefore(p,ref);}return p;}
function nOnline(){if(!S)return 0;if(S.role==='host')return S.roster.size+S.viewers.size;const c=S.counts;return c?c[0]+c[1]+c[2]:(S.hostN||(S.rosterList?S.rosterList.length:1));}
/* host: mantener la pantalla encendida; en tablet o celular, un aviso corto una sola vez */
let wl=null,wlOn=false,wlTold=false;
function hostAwake(on){if(on===wlOn)return;wlOn=on;
  if(on){const get=()=>{if(!wlOn||wl||document.visibilityState!=='visible'||!navigator.wakeLock)return;navigator.wakeLock.request('screen').then(l=>{wl=l;l.addEventListener('release',()=>{wl=null;});}).catch(()=>{});};
    get();if(!hostAwake._v){hostAwake._v=1;document.addEventListener('visibilitychange',()=>{if(wlOn)setTimeout(()=>{if(!wl&&wlOn&&document.visibilityState==='visible'&&navigator.wakeLock)navigator.wakeLock.request('screen').then(l=>{wl=l;l.addEventListener('release',()=>{wl=null;});}).catch(()=>{});},300);});}
    if(!wlTold&&matchMedia('(pointer:coarse)').matches){wlTold=true;C().toast('Eres host: no bloquees la pantalla ni cambies de app',null,7000);}}
  else if(wl){wl.release().catch(()=>{});wl=null;}}
function ui(){css();const p=pill();if(!p)return;
  let cls='',txt;
  if(!S)txt='<span class="dot"></span>Práctica <small>· sin conexión</small>';
  else{const st=S.status,n=nOnline();
    if(st==='en vivo'&&(S.role==='host'||S.joined)){cls='live';txt=`<span class="dot"></span>En vivo <small>· ${S.role==='host'?'host · ':''}${n} conectado${n===1?'':'s'}</small>`;}
    else if(st==='sin señal del host'){cls='bad';txt='<span class="dot"></span>Sin señal del host';}
    else if(st==='error'){cls='bad';txt='<span class="dot"></span>Error de conexión';}
    else{cls='warn';txt=`<span class="dot"></span>${st==='conectando'||!S.joined?'Conectando…':st==='sin conexión'?'Sin conexión':'Reconectando…'}${S.pending&&S.pending.length?` <small>· ${S.pending.length} por enviar</small>`:''}`;}}
  p.className=cls;p.innerHTML=txt;
  {const nn=$('#lcN');if(nn&&S){const k=nOnline();nn.textContent=` · ${k} conectado${k===1?'':'s'}`;}}
  const cb=chatBtn();if(cb){cb.style.display=S&&(S.role==='host'||S.joined)?'':'none';cb.innerHTML='Chat'+(unread?`<b>${unread}</b>`:'');}
  document.body.classList.toggle('lobby-live',!!S&&cls==='live');
  hostAwake(!!S&&S.role==='host');
  if(panelOpen&&$('#lbPanel'))renderPanel();}

/* ---------- chat del lobby (cifrado igual que el croquis; nombre = el que cada uno usó al entrar) ---------- */
const CHAT_MAX=300;let chatOpen=false,unread=0;
const K_CHAT=b=>'croquisPM.lobbyChat.'+b;
function chatLoad(){try{S.chat=JSON.parse(LSget(K_CHAT(S.base))||'[]')||[];}catch(e){S.chat=[];}}
function chatSave(){if(S)LSset(K_CHAT(S.base),JSON.stringify(S.chat.slice(-CHAT_MAX)));}
function chatAdd(msg,quiet){if(!S||!msg||!msg.id||!msg.x)return;
  const i=S.chat.findIndex(x=>x.id===msg.id);
  if(i>=0)S.chat[i]=Object.assign({},msg,{pend:false});
  else{S.chat.push(msg);S.chat.sort((a,b)=>a.tm-b.tm);
    if(msg.cid!==S.cid&&!quiet&&!chatOpen&&S.lv>=2){unread++;C().toast('💬 '+(msg.name||'Alguien')+': '+String(msg.x).slice(0,90));}}
  if(S.chat.length>CHAT_MAX)S.chat.splice(0,S.chat.length-CHAT_MAX);
  chatSave();chatRender();ui();}
function chatSend(text,at){text=String(text||'').trim();if(!text||!S)return false;
  const as=S.role==='host'&&studyOn()&&$('#lcAs')?$('#lcAs').value.trim():'';
  const msg={id:S.cid+'-'+Date.now().toString(36)+rid(2),cid:S.cid,name:as||S.name||'Sin nombre',cargo:as?'':(S.cargo||''),...(as?{as:1}:{}),x:text.slice(0,500),tm:Date.now()};if(at)msg.at=at;
  if(S.role==='host'){chatAdd(msg);send('c',{t:'chat',m:msg});}
  else{chatAdd(Object.assign({pend:true},msg));send('h',{t:'chat',cid:S.cid,m:msg});}
  return true;}
function chatBtn(){let b=$('#lobbyChat');if(!b){const p=$('#lobbyPill');if(!p)return null;b=document.createElement('button');b.id='lobbyChat';b.title='Chat del lobby';b.onclick=()=>chatToggle();p.parentNode.insertBefore(b,p.nextSibling);}return b;}
function chatToggle(open){chatOpen=open==null?!chatOpen:open;let el=$('#lbChat');
  if(!chatOpen){if(el)el.remove();pinCancel();pinClear();ui();return;}
  unread=0;ui();
  if(!el){el=document.createElement('div');el.id='lbChat';el.innerHTML=`<div class="lc-h"><b>Chat del lobby</b><span id="lcN"></span><button class="lc-x" title="Cerrar">✕</button></div><div class="lc-list" id="lcList"></div>
    <div class="lc-in"><button class="lc-pin" id="lcPin" title="Marcar un punto en el mapa para adjuntarlo">📍</button><input id="lcTxt" type="text" maxlength="500" autocomplete="off" placeholder="Mensaje para todos…"><button id="lcGo" class="pri">Enviar</button></div>
    <div class="lc-hint" id="lcHint"></div>`+(S.role==='host'&&studyOn()?`<div class="lc-as"><label>Hablar como</label><input id="lcAs" list="lcAsL" placeholder="${esc(S.name||'Instructor')} (tú)" autocomplete="off"><datalist id="lcAsL">${['Central','Instructor',...(C().state.units||[]).map(u=>'Oficial a cargo '+u.code)].map(x=>`<option value="${esc(x)}">`).join('')}</datalist></div>`:'');document.body.appendChild(el);
    if($('#lcAs'))$('#lcAs').addEventListener('keydown',e=>e.stopPropagation());
    el.querySelector('.lc-x').onclick=()=>chatToggle(false);
    const go=()=>{const t=$('#lcTxt');if(chatSend(t.value,chatAt)){t.value='';pinClear();}};
    $('#lcGo').onclick=go;$('#lcTxt').addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Enter')go();});
    $('#lcPin').onclick=()=>pinPick();
    $('#lcHint').onclick=e=>{if(e.target.closest('a'))e.preventDefault();if(e.target.closest('[data-pin=x]'))pinClear();if(e.target.closest('[data-pin=go]')&&chatAt)chatFly(chatAt,true);};
    $('#lcList').onclick=e=>{const b=e.target.closest('[data-lc]');if(!b)return;const msg=S&&S.chat.find(x=>x.id===b.dataset.id);if(!msg)return;
      if(b.dataset.lc==='map'&&msg.at)chatFly(msg.at);
      if(b.dataset.lc==='log'){const st=C().state,L=st.log||(st.log=[]);if(L.some(x=>x.chat===msg.id)){C().toast('Ya está en la bitácora');return;}
        L.push({id:'c'+rid(8),t:msg.tm,t0:Date.now(),c:'man',x:'Chat · '+msg.name+(msg.cargo?' ('+msg.cargo+')':'')+': '+msg.x,m:1,chat:msg.id,...(msg.at?{p:msg.at}:{})});C().commit();C().toast('Anotado en la bitácora');}};
    if(!matchMedia('(max-width:900px)').matches)setTimeout(()=>$('#lcTxt')&&$('#lcTxt').focus(),50);}
  chatRender();}
/* 📍 marcar un punto: se esconde el chat, se toca el mapa y vuelve con el punto adjunto */
let chatAt=null,pinMk=null,pinOn=null;
function pinMarker(at){const m=C().map;if(pinMk)pinMk.setLngLat(at);else{const d=document.createElement('div');d.className='lc-ping lc-mine';d.title='Punto que se adjuntará al mensaje (puedes arrastrarlo)';
  pinMk=new maplibregl.Marker({element:d,draggable:true}).setLngLat(at).addTo(m);pinMk.on('dragend',()=>{const l=pinMk.getLngLat();chatAt=[+l.lng.toFixed(6),+l.lat.toFixed(6)];});}}
function pinHint(){const h=$('#lcHint');if(!h)return;h.innerHTML=chatAt?'📍 Punto marcado en el mapa · <a href="#" data-pin="go">ver</a> · <a href="#" data-pin="x">quitar</a>':'';const b=$('#lcPin');if(b)b.classList.toggle('on',!!chatAt);}
function pinClear(){chatAt=null;if(pinMk){pinMk.remove();pinMk=null;}pinHint();}
function pinCancel(){if(!pinOn)return;try{C().map.off('click',pinOn);}catch(e){}pinOn=null;document.body.classList.remove('lc-picking');const b=$('#lcPickBar');if(b)b.remove();const c=$('#lbChat');if(c)c.style.display='';}
function pinPick(){const m=C().map;pinCancel();try{C().setMode&&C().setMode('select');}catch(e){}
  const c=$('#lbChat');if(c)c.style.display='none';document.body.classList.add('lc-picking');
  const bar=document.createElement('div');bar.id='lcPickBar';bar.innerHTML='<span>📍 Toca el mapa donde quieres marcar el punto</span><button>Cancelar</button>';document.body.appendChild(bar);
  bar.querySelector('button').onclick=()=>pinCancel();
  pinOn=e=>{const at=[+e.lngLat.lng.toFixed(6),+e.lngLat.lat.toFixed(6)];pinCancel();chatAt=at;pinMarker(at);pinHint();const t=$('#lcTxt');if(t&&!matchMedia('(max-width:900px)').matches)t.focus();};
  m.once('click',pinOn);}
let chatMk=null;
function chatFly(at,keep){const m=C().map;m.flyTo({center:at,zoom:Math.max(m.getZoom(),18)});if(keep)return;
  try{if(chatMk)chatMk.remove();const d=document.createElement('div');d.className='lc-ping';chatMk=new maplibregl.Marker({element:d}).setLngLat(at).addTo(m);setTimeout(()=>{if(chatMk){chatMk.remove();chatMk=null;}},8000);}catch(e){}
  if(matchMedia('(max-width:900px)').matches)chatToggle(false);}
const hm=t=>{const d=new Date(t);return String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0');};
function chatRender(){const L=$('#lcList');if(!L||!S)return;const n=nOnline();const nn=$('#lcN');if(nn)nn.textContent=` · ${n} conectado${n===1?'':'s'}`;
  const atEnd=L.scrollHeight-L.scrollTop-L.clientHeight<40;
  L.innerHTML=S.chat.length?S.chat.map(x=>{const mine=x.cid===S.cid;return `<div class="lc-m${mine?' me':''}${x.pend?' pend':''}">
    <div class="lc-who">${mine&&x.as?esc(x.name)+' <b class="lc-astag" title="Lo escribiste tú con otro nombre (solo tú ves esta marca)">🎭 tú</b>':esc(mine?'Tú':x.name||'Sin nombre')}${x.cargo&&!mine?` <i>${esc(x.cargo)}</i>`:''} <span>${hm(x.tm)}${x.pend?' · enviando…':''}</span></div>
    <div class="lc-x2">${esc(x.x)}</div>
    <div class="lc-a">${x.at?`<button data-lc="map" data-id="${esc(x.id)}">📍 Ver en el mapa</button>`:''}${S.lv>=3?`<button data-lc="log" data-id="${esc(x.id)}" title="Copiar a la bitácora del incidente">→ Bitácora</button>`:''}</div></div>`;}).join('')
    :'<p class="lc-empty">Todavía no hay mensajes. Lo que escribas lo ven todos los del lobby, con tu nombre.</p>';
  if(atEnd||L._n!==S.chat.length)L.scrollTop=L.scrollHeight;L._n=S.chat.length;}

let panelOpen=false,panelT=null;
function openPanel(){
  panelOpen=true;
  C().openModal('Lobby en vivo','<div id="lbPanel"></div>',[{label:'Cerrar',fn:()=>{panelOpen=false;clearInterval(panelT);}}]);
  renderPanel(true);clearInterval(panelT);panelT=setInterval(()=>{if(!$('#lbPanel')){panelOpen=false;clearInterval(panelT);return;}renderPanel();},1000);
}
function fmtB(n){return n<1024?n+' B':n<1048576?(n/1024).toFixed(1)+' KB':(n/1048576).toFixed(2)+' MB';}
function ago(t){if(!t)return '—';const s=Math.round((Date.now()-t)/1000);return s<2?'recién':s<60?`hace ${s} s`:`hace ${Math.round(s/60)} min`;}
let lastPanelKey='';
function renderPanel(force){
  const el=$('#lbPanel');if(!el)return;const m=me();
  if(!S){
    if(!force&&lastPanelKey==='idle')return;lastPanelKey='idle';
    el.innerHTML=`<p style="margin-top:0">Varios aparatos trabajan sobre <b>el mismo croquis en vivo</b>. Este computador puede ser el <b>host</b> (tiene el croquis verdadero) o unirse al lobby de otro.</p>
    <div class="lb-in"><label for="lbName">Nombre</label><input id="lbName" value="${esc(m.name||'')}" placeholder="ej: J. Pérez">
    <label for="lbCargo">Cargo</label><input id="lbCargo" value="${esc(m.cargo||'')}" placeholder="ej: Capitán 3ª Cía."></div>
    <div class="lb-row"><button class="pri" id="lbCreate">Crear lobby con este croquis</button></div>
    <p class="lb-note">Quien crea el lobby queda como <b>nivel 3 · puesto de mando</b>. Para unirte a un lobby abre el link o escanea el QR que muestra el host. También puedes pegar el link aquí:</p>
    <details class="lb-lvd"><summary>Tu nivel al unirte</summary>${lvHTML(m.level)}</details>
    <div class="lb-link"><input id="lbJoinUrl" placeholder="https://…#lobby=…"><button id="lbJoin">Unirme</button></div>
    <p class="lb-note">Todo viaja cifrado de extremo a extremo; el servidor de mensajes (EMQX público) no puede leer el croquis y no guarda nada.</p>`;
    const nm=()=>{const n=$('#lbName').value.trim(),c=$('#lbCargo').value.trim();if(!n){C().toast('Escribe tu nombre');$('#lbName').focus();return null;}return saveMe(n,c);};
    $('#lbCreate').onclick=()=>{if(!nm())return;createLobby();};
    $('#lbJoin').onclick=()=>{if(!nm())return;saveMe($('#lbName').value.trim(),$('#lbCargo').value.trim(),lvPick());const v=$('#lbJoinUrl').value.trim(),k=(v.match(/#lobby=([A-Za-z0-9_-]{20,})/)||[])[1]||(/^[A-Za-z0-9_-]{40,}$/.test(v)?v:null);
      if(!k){C().toast('El link no parece de un lobby');return;}joinLobby(k);};
    return;}
  const link=linkFor(S.keyStr);
  const key='live|'+S.role;
  if(force||lastPanelKey!==key){lastPanelKey=key;
    el.innerHTML=`<div class="lb-row"><div style="flex:1;min-width:240px">
      <div class="lb-grid" id="lbStat"></div>
      ${S.role==='host'?`<p class="lb-note" style="margin:10px 0 2px">Link para unirse (quien lo tenga puede entrar: compártelo solo con tu equipo)</p>
      <div class="lb-link"><input id="lbLink" readonly value="${esc(link)}"><button id="lbCopy">Copiar</button></div>`:''}
      <div class="lb-hoh" id="lbHoHint" style="display:none"></div><div style="font-weight:800;margin-top:10px">Niveles 2 y 3</div><ul class="lb-roster" id="lbRoster"></ul>
      <details style="margin-top:10px"><summary style="cursor:pointer;font-weight:800">Diagnóstico</summary><div class="lb-grid" id="lbDiag" style="margin-top:6px"></div></details>
      </div>${S.role==='host'?'<div id="lbQR" style="width:200px"></div>':''}</div>
      <div class="lb-row" style="margin-top:12px">${S.role==='host'?'<button class="danger" id="lbEnd">Cerrar lobby para todos</button>':'<button id="lbLeave">Salir del lobby</button>'}${S.role!=='host'&&LSget(K_BACKUP)?'<button id="lbRestore" title="Vuelve al croquis que tenías antes de unirte">Recuperar mi croquis anterior</button>':''}</div>`;
    if(S.role==='host'){$('#lbCopy').onclick=()=>{const i=$('#lbLink');i.select();(navigator.clipboard?navigator.clipboard.writeText(link):Promise.reject()).then(()=>C().toast('Link copiado'),()=>{document.execCommand('copy');C().toast('Link copiado');});};
      C().loadQRLib().then(()=>{const q=$('#lbQR');if(q){q.innerHTML='';const cv=C().drawQR(link,200);cv.style.width='200px';cv.style.height='200px';q.appendChild(cv);q.insertAdjacentHTML('beforeend','<div class="lb-note" style="text-align:center">Escanéalo con la cámara del teléfono</div>');}}).catch(()=>{});
      $('#lbEnd').onclick=()=>{C().openModal('Cerrar lobby','<p>Todos los conectados quedarán desconectados. Cada uno conserva una copia del croquis en su aparato.</p>',[{label:'Cancelar'},{label:'Cerrar lobby',cls:'danger',fn:()=>{endLobby();}}]);};}
    else{$('#lbLeave').onclick=()=>{leaveLobby();};const rb=$('#lbRestore');if(rb)rb.onclick=restoreBackup;}}
  const live=S.status==='en vivo';
  const lat=stats.lat.length?Math.round(stats.lat.reduce((a,b)=>a+b,0)/stats.lat.length):null;
  $('#lbStat').innerHTML=`<span>Estado</span><b class="${live?'lb-ok':'lb-bad'}">${esc(S.status)}</b>
    <span>Rol</span><b>${S.role==='host'?'Host (este aparato tiene el croquis verdadero)':'Invitado'}</b>
    ${S.role!=='host'?`<span>Host</span><b>${esc(S.hostInfo?(S.hostInfo.name||'')+(S.hostInfo.cargo?' · '+S.hostInfo.cargo:''):'—')}</b>`:''}
    <span>Tú</span><b>${esc(S.name)}${S.cargo?' · '+esc(S.cargo):''}</b>`;
  const nl=lvCounts();
  $('#lbStat').innerHTML+=nl?`<span>Conectados</span><b>${nl[0]+nl[1]+nl[2]} · <span class="lb-lvc">nivel 1: ${nl[0]}</span> <span class="lb-lvc">nivel 2: ${nl[1]}</span> <span class="lb-lvc">nivel 3: ${nl[2]}</span></b>`:'';
  const list=S.role==='host'?[...S.roster].map(([cid,r])=>({cid,name:r.name,cargo:r.cargo,role:r.role,lv:lvOf(r),last:r.last})):(S.rosterList||[]);
  $('#lbRoster').innerHTML=list.map(r=>`<li>${esc(r.name)}${r.cargo?' · '+esc(r.cargo):''}<span class="r">${studyOn()?(r.role==='host'?'instructor':'jugador'):(r.role==='host'?'host · ':'')+'nivel '+lvOf(r)}</span>${r.cid===S.cid?' <span class="lb-note">(tú)</span>':''}${S.role==='host'&&r.cid!==S.cid&&lvOf(r)>=3&&!S.handing&&!studyOn()?` <button class="lb-ho" data-ho="${esc(r.cid)}">⇄ Pasar host</button>`:''}${S.role==='host'&&r.cid!==S.cid?` <span class="lb-note">· ${ago(r.last)}</span>`:''}</li>`).join('')+(S.role!=='host'&&nl&&nl[1]?`<li class="lb-note">${nl[1]} de nivel 2${S.lv===2?' (contándote a ti)':''} · la lista con nombres la ve el host</li>`:'')||'<li class="lb-note">Nadie más aún</li>';
  {const hh=$('#lbHoHint');if(hh){const canHo=S.role==='host'&&!S.handing&&!studyOn();hh.style.display=canHo?'':'none';
    if(canHo){const el=list.filter(r=>r.cid!==S.cid&&lvOf(r)>=3).length;hh.innerHTML=el?`<b>⇄ Pasar el host</b> Entrega el control del lobby a otro puesto de mando sin cortar la conexión: usa el botón azul junto a su nombre.`:`<b>⇄ Pasar el host</b> Para entregarle el control del lobby a otro aparato, esa persona tiene que unirse como <i>Puesto de mando (DPOCI / Telecom)</i>; entonces aparece el botón junto a su nombre.`;}}}
  $('#lbRoster').onclick=e=>{const b=e.target.closest('[data-ho]');if(!b||!S)return;const r=S.roster.get(b.dataset.ho);if(!r)return;
    C().openModal('Pasar el host',`<p style="margin-top:0">El croquis verdadero pasará al aparato de <b>${esc(r.name)}</b>${r.cargo?' · '+esc(r.cargo):''}. Nadie se desconecta: este aparato sigue en el lobby como nivel 3.</p><p class="lb-note">Úsalo, por ejemplo, para pasar el lobby de un computador personal al del puesto de mando.</p>`,
      [{label:'Cancelar'},{label:'Pasar host',cls:'pri',fn:()=>{transferHost(b.dataset.ho);}}]);};
  $('#lbDiag').innerHTML=`<span>Servidor</span><b>${esc((window.__LOBBY_BROKER||BROKER).replace('wss://',''))}</b>
    <span>Cambios en orden</span><b>n° ${S.seq}</b>
    ${S.role!=='host'?`<span>Ida y vuelta al host</span><b>${stats.rtt==null?'—':stats.rtt+' ms'}${stats.rttAvg!=null?' (prom. '+stats.rttAvg+' ms)':''}</b>
    <span>Demora de cambios ajenos</span><b>${lat==null?'—':lat+' ms (prom. últimos '+stats.lat.length+')'}</b>
    <span>Último latido del host</span><b>${ago(stats.lastHb)}</b>
    <span>Mismo croquis que el host</span><b class="${stats.hashOk===false?'lb-bad':stats.hashOk?'lb-ok':''}">${stats.hashOk==null?'—':stats.hashOk?'sí, verificado':'no, resincronizando'}</b>
    <span>Por enviar</span><b>${S.pending.length}</b>`:''}
    <span>Cambios enviados / recibidos</span><b>${stats.opsOut} / ${stats.opsIn}</b>
    <span>Mensajes enviados / recibidos</span><b>${stats.sent} / ${stats.recv}</b>
    <span>Datos enviados / recibidos</span><b>${fmtB(stats.bytesOut)} / ${fmtB(stats.bytesIn)}</b>
    <span>Reconexiones</span><b>${stats.reconnects}</b>
    <span>Conectado desde</span><b>${new Date(stats.started).toLocaleTimeString('es-CL')}</b>
    ${stats.lastErr?`<span>Último aviso</span><b class="lb-note">${esc(stats.lastErr)}</b>`:''}`;
}

/* ---------- acciones ---------- */
function newKey(){const a=new Uint8Array(32);crypto.getRandomValues(a);return b64u.enc(a);}
async function createLobby(){C().flushCommit&&C().flushCommit();await start('host',newKey());C().toast('Lobby creado. Comparte el link o el QR.');renderPanel(true);}
async function joinLobby(keyStr){if(S&&S.keyStr===keyStr){openPanel();return;}await start('guest',keyStr);renderPanel(true);}
function endLobby(){if(!S)return;send('a',{t:'close'});const s=S;setTimeout(()=>{if(S===s)stop(true);},600);C().toast('Lobby cerrado');}
function leaveLobby(){if(!S)return;send('h',{t:'bye',cid:S.cid,name:S.name});const s=S;setTimeout(()=>{if(S===s)stop(true);C().toast('Saliste del lobby. Tu copia del croquis queda en este aparato.');},500);}
function restoreBackup(){let b=null;try{b=JSON.parse(LSget(K_BACKUP)||'null');}catch(e){}if(!b)return;
  C().openModal('Recuperar croquis anterior','<p>Saldrás del lobby y volverás al croquis que tenías antes de unirte.</p>',[{label:'Cancelar'},{label:'Salir y recuperar',fn:()=>{if(S)send('h',{t:'bye',cid:S.cid,name:S.name});setTimeout(()=>{stop(true);C().replaceState(b.state);LSdel(K_BACKUP);C().toast('Croquis anterior recuperado');},400);}}]);}

function joinFromHash(keyStr,est){
  const m=me();
  C().openModal('Unirse al lobby',`<p style="margin-top:0">Te invitaron a un <b>lobby en vivo</b>. Al unirte verás el croquis del host y tus cambios le llegarán a todos.</p>
    <div class="lb-in"><label for="lbName">Nombre</label><input id="lbName" value="${esc(m.name||'')}" placeholder="ej: J. Pérez">
    <label for="lbCargo">Cargo</label><input id="lbCargo" value="${esc(m.cargo||'')}" placeholder="ej: Teniente 1° 7ª Cía."></div>
    ${est?'<p class="lb-note"><b>Modo estudio:</b> entras como <b>jugador</b>, con todas las facultades sobre el croquis de práctica.</p>':lvHTML(m.level)}
    <p class="lb-note">El croquis que tenías en este aparato se guarda y puedes recuperarlo al salir.</p>`,
    [{label:'Cancelar'},{label:'Unirme',cls:'pri',fn:()=>{const n=$('#lbName').value.trim();if(!n){C().toast('Escribe tu nombre');return false;}saveMe(n,$('#lbCargo').value.trim(),est?3:lvPick());joinLobby(keyStr);}}]);
  setTimeout(()=>{const i=$('#lbName');if(i&&!i.value)i.focus();},50);
}

/* ---------- API para la app ---------- */
window.Lobby={
  get active(){return !!S;},
  get role(){return S?S.role:null;},
  onCommit(){if(S&&synced)flush();},
  open:openPanel,
  _debug:{get S(){return S;},stats,stateHash,diff:()=>synced&&diff(C().state)},
};

/* ---------- arranque ---------- */
function boot(){
  if(!C()||!C().applyExternal){setTimeout(boot,200);return;}
  ui();
  const h=location.hash.match(/^#lobby=([A-Za-z0-9_-]{20,})/),est=/[&]e=1/.test(location.hash);
  if(h){history.replaceState(null,'',location.pathname+location.search);
    let sv=null;try{sv=JSON.parse(LSget(K_SESS)||'null');}catch(e){}
    if(sv&&sv.key===h[1]){start(sv.role,sv.key,{seq:sv.role==='host'?sv.seq:0,created:sv.created,title:sv.title});return;}
    joinFromHash(h[1],est);return;}
  let sv=null;try{sv=JSON.parse(LSget(K_SESS)||'null');}catch(e){}
  if(sv&&sv.key){start(sv.role,sv.key,{seq:sv.role==='host'?sv.seq:0,created:sv.created,title:sv.title});
    C().toast(sv.role==='host'?'Retomando tu lobby como host':'Reconectando al lobby…');}
}
window.addEventListener('beforeunload',()=>{if(S&&S.role!=='host'&&S.cl){try{flush();}catch(e){}}});
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
