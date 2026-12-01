// オンライン対戦の共通部品（五目・四目・はさみ将棋・ミニしょうぎで使用）
// Firebase Realtime Database を使い、ランダム対戦／合言葉対戦／スタンプ／退出検知／CPU切り替えを行う。
(()=>{
const STAMPS=['よろしく！','ナイス！','うーん…','まいった','ありがとう！'];
const cfgOk=()=>window.FIREBASE_CONFIG&&window.FIREBASE_CONFIG.apiKey&&!/X{4}/.test(window.FIREBASE_CONFIG.apiKey);
let fb=null;
const loadFb=async()=>{if(fb)return fb;const base='https://www.gstatic.com/firebasejs/10.12.2/';
 const[app,auth,db]=await Promise.all([import(base+'firebase-app.js'),import(base+'firebase-auth.js'),import(base+'firebase-database.js')]);
 const a=app.initializeApp(window.FIREBASE_CONFIG),au=auth.initializeAuth(a,{persistence:auth.inMemoryPersistence});
 const cred=await auth.signInAnonymously(au);fb={db:db.getDatabase(a),uid:cred.user.uid,...db};return fb};
const sha=async s=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s)))].map(b=>b.toString(16).padStart(2,'0')).join('').slice(0,24);

const css=`.ol{width:min(94vw,520px);background:var(--card,light-dark(#fff,#26231d));color:inherit;border-radius:12px;padding:10px;display:grid;gap:8px;font-size:15px;box-shadow:0 2px 6px #0002}
.ol .r{display:flex;gap:8px;flex-wrap:wrap;align-items:center}.ol b{flex:1;min-width:7em}
.ol button,.ol input{font:inherit;font-size:15px;border-radius:10px;min-height:42px;padding:8px 14px}
.ol button{background:#1f6b3a;color:#fff;border:0;cursor:pointer}.ol button:disabled{opacity:.45;cursor:default}
.ol input{border:2px solid #1f6b3a;width:9em;background:transparent;color:inherit}
.ol .msg{margin:0;font-weight:700;min-height:1.2em}.ol .note{margin:0;font-size:12px;opacity:.7}
.ol .st button{background:transparent;color:inherit;border:2px solid #1f6b3a;font-size:13px;padding:5px 10px;min-height:36px}
.ol .bb{display:inline-block;margin-left:6px;background:#ffd23f;color:#3a2a0a;border-radius:12px;padding:1px 9px;font-size:13px;animation:olp .2s}
@keyframes olp{from{transform:scale(.5)}}button:disabled{opacity:.45;cursor:default}[hidden]{display:none!important}`;

const O=window.Online={active:false,side:0,STAMPS,
 // opts: {game, after(要素), onStart(side 1=先手/2=後手), onMove(m), onLeft(), onCpu(), onExit()}
 mount(opts){this.o=opts;const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
  const d=document.createElement('div');d.className='ol';d.innerHTML=`
  <div class="menu"><div class="r"><b>オンライン対戦</b><button data-a="rand">ランダム対戦</button></div>
  <div class="r"><b>友だちと</b><input maxlength="20" placeholder="合言葉" autocomplete="off"><button data-a="pass">合言葉で対戦</button></div>
  <p class="note">知らない人とは、決まったスタンプでだけやりとりできます。</p></div>
  <div class="live" hidden><div class="r"><b>オンライン対戦中</b><span>あなた<span class="bm"></span></span><span>相手<span class="bo"></span></span><button data-a="quit">やめる</button></div>
  <div class="r st">${STAMPS.map((s,k)=>`<button data-s="${k}">${s}</button>`).join('')}</div></div>
  <p class="msg"></p>`;
  (opts.after||document.body.lastElementChild).insertAdjacentElement('afterend',d);this.el=d;
  d.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
   if(b.dataset.a==='rand')this.rand();else if(b.dataset.a==='pass')this.pass();else if(b.dataset.a==='quit')this.quit();else if(b.dataset.s!=null&&this.net)this.net.stamp(+b.dataset.s)});
  if(!cfgOk())this.msg('※ オンライン対戦は準備中です。いまはCPU対戦で遊べます。')},
 msg(t){this.el.querySelector('.msg').textContent=t},
 busy(on){this.el.querySelectorAll('.menu button').forEach(b=>b.disabled=on)},
 bubble(cls,t){const e=this.el.querySelector(cls);e.innerHTML=`<span class="bb">${t}</span>`;clearTimeout(e._t);e._t=setTimeout(()=>e.innerHTML='',3000)},
 send(m){if(this.net)this.net.send(m)},
 end(){if(this.net)this.net.end()},
 quit(){if(this.net){this.net.leave();this.net=null}this.active=false;this.side=0;this.el.querySelector('.menu').hidden=false;this.el.querySelector('.live').hidden=true;this.msg('');this.o.onExit&&this.o.onExit()},
 async connect(){if(!cfgOk()){this.msg('オンライン対戦はまだ準備中です');return null}this.busy(true);this.msg('接続中…');
  try{return await loadFb()}catch(e){this.busy(false);this.msg('サーバーにつながりませんでした');return null}},
 join(roomId,role){const F=fb,unsub=[];let gone=false;this.active=true;this.side=role==='host'?1:2;
  this.el.querySelector('.menu').hidden=true;this.el.querySelector('.live').hidden=false;this.busy(false);
  this.msg(this.side===1?'対戦開始！ あなたが先手です':'対戦開始！ あなたは後手です');
  const left=F.ref(F.db,`rooms/${roomId}/left/${role}`);F.onDisconnect(left).set(true);
  this.o.onStart(this.side);
  unsub.push(F.onChildAdded(F.ref(F.db,`rooms/${roomId}/moves`),s=>{const v=s.val();if(v&&v.by!==F.uid&&this.active)this.o.onMove(v.i)}));
  unsub.push(F.onChildAdded(F.ref(F.db,`rooms/${roomId}/stamps`),s=>{const v=s.val();if(v&&v.s in STAMPS)this.bubble(v.by===F.uid?'.bm':'.bo',STAMPS[v.s])}));
  const other=role==='host'?'guest':'host';
  unsub.push(F.onValue(F.ref(F.db,`rooms/${roomId}/left/${other}`),s=>{if(s.val()&&!gone&&this.active){gone=true;this.msg('相手が退出しました');this.o.onLeft&&this.o.onLeft()}}));
  this.net={send:i=>F.push(F.ref(F.db,`rooms/${roomId}/moves`),{i,by:F.uid}),stamp:k=>F.push(F.ref(F.db,`rooms/${roomId}/stamps`),{s:k,by:F.uid}),
   end:()=>F.set(F.ref(F.db,`rooms/${roomId}/over`),true).catch(()=>{}),
   leave:()=>{unsub.forEach(u=>u());F.set(left,true).catch(()=>{});F.onDisconnect(left).cancel()}}},
 // ランダム対戦：lobby に1人分の待ち枠を置き、来た人と組む。20秒だれも来なければCPU戦へ
 async rand(){const F=await this.connect();if(!F)return;const game=this.o.game;
  try{const lobby=F.ref(F.db,`lobby/${game}`),myRoom=F.push(F.ref(F.db,'rooms')).key;let taken=null;
   await F.set(F.ref(F.db,`rooms/${myRoom}`),{host:F.uid,t:Date.now()});
   await F.runTransaction(lobby,cur=>{taken=null;if(cur&&cur.uid!==F.uid&&Date.now()-cur.t<30000){taken=cur;return null}return{uid:F.uid,room:myRoom,t:Date.now()}});
   if(taken){await F.remove(F.ref(F.db,`rooms/${myRoom}`)).catch(()=>{});await F.update(F.ref(F.db,`rooms/${taken.room}`),{guest:F.uid});this.join(taken.room,'guest');return}
   let sec=20,matched=false;this.msg(`相手をさがしています… ${sec}`);
   const off=F.onValue(F.ref(F.db,`rooms/${myRoom}/guest`),s=>{if(s.val()&&!matched){matched=true;clearInterval(tk);off();this.join(myRoom,'host')}});
   const tk=setInterval(async()=>{sec--;if(matched)return;if(sec>0){this.msg(`相手をさがしています… ${sec}`);return}clearInterval(tk);
    await F.runTransaction(lobby,cur=>cur&&cur.uid===F.uid?null:cur);
    const g2=(await F.get(F.ref(F.db,`rooms/${myRoom}/guest`))).val();if(g2||matched)return;off();F.remove(F.ref(F.db,`rooms/${myRoom}`)).catch(()=>{});
    this.busy(false);this.msg('相手が見つからなかったので、CPUと対戦します。');this.o.onCpu&&this.o.onCpu()},1000)}
  catch(e){this.busy(false);this.msg('接続できませんでした。少し待ってもう一度ためしてね')}},
 // 合言葉対戦：合言葉から部屋番号を作る（合言葉そのものは保存しない）
 async pass(){const p=this.el.querySelector('input').value.trim();if(!p){this.msg('合言葉を入れてね');return}
  const F=await this.connect();if(!F)return;
  try{const id='p_'+await sha(this.o.game+':'+p),R=F.ref(F.db,`rooms/${id}`);
   const r=await F.runTransaction(R,cur=>{const now=Date.now();if(!cur||cur.over||now-(cur.t||0)>3600000||(cur.left&&(cur.left.host||cur.left.guest)))return{host:F.uid,t:now};
    if(cur.host===F.uid||cur.guest===F.uid)return cur;if(!cur.guest){cur.guest=F.uid;return cur}return});
   const v=r.snapshot.val();if(!r.committed||!v){this.busy(false);this.msg('その部屋はいっぱいです。別の合言葉にしてね');return}
   if(v.guest===F.uid){this.join(id,'guest');return}
   this.msg('友だちが同じ合言葉を入れるのを待っています…');
   const off=F.onValue(F.ref(F.db,`rooms/${id}/guest`),s=>{if(s.val()){off();this.join(id,'host')}})}
  catch(e){this.busy(false);this.msg('接続できませんでした。少し待ってもう一度ためしてね')}}
};
})();
