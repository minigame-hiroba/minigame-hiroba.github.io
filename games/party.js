// 2〜4人のオンライン部屋（すごろく・連打王・10秒ストップ・反応速度テスト・あっち向いてホイ）
// ランダム参加または合言葉で集まり、ホストが「スタート」。手（数値）とスタンプと記録をやりとりする。
(()=>{
const STAMPS=['よろしく！','ナイス！','うーん…','まいった','ありがとう！'];
const COLORS=['#e53935','#1e63d6','#2e9e45','#f59f00'];
const cfgOk=()=>window.FIREBASE_CONFIG&&window.FIREBASE_CONFIG.apiKey&&!/X{4}/.test(window.FIREBASE_CONFIG.apiKey);
let fb=null;
const loadFb=async()=>{if(fb)return fb;const base='https://www.gstatic.com/firebasejs/10.12.2/';
 const[app,auth,db]=await Promise.all([import(base+'firebase-app.js'),import(base+'firebase-auth.js'),import(base+'firebase-database.js')]);
 const a=app.initializeApp(window.FIREBASE_CONFIG,'party'),au=auth.initializeAuth(a,{persistence:auth.inMemoryPersistence});
 const cred=await auth.signInAnonymously(au);fb={db:db.getDatabase(a),uid:cred.user.uid,...db};return fb};
const sha=async s=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s)))].map(b=>b.toString(16).padStart(2,'0')).join('').slice(0,24);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const myName=()=>{const A=window.Account;return A&&A.user&&A.name?A.name:''};

const css=`.mhp{width:min(94vw,520px);background:var(--card,light-dark(#fff,#26231d));color:inherit;border-radius:12px;padding:10px;display:grid;gap:8px;font-size:15px;box-shadow:0 2px 6px #0002;box-sizing:border-box;color:light-dark(#2a2418,#f2ece0);text-shadow:none;font-family:"Zen Kaku Gothic New",system-ui,sans-serif;font-weight:500}
.mhp .mhp-r{display:flex;gap:8px;flex-wrap:wrap;align-items:center}.mhp b{flex:1;min-width:7em;font:inherit;font-weight:700;color:inherit;display:block;text-shadow:none}
.mhp button,.mhp input{font:inherit;font-size:15px;border-radius:10px;min-height:42px;padding:8px 14px}
.mhp button{background:#1f6b3a;color:#fff;border:0;cursor:pointer}.mhp button:disabled{opacity:.45;cursor:default}
.mhp input{border:2px solid #1f6b3a;width:9em;background:transparent;color:inherit}
.mhp .mhp-msg{margin:0;font-weight:700;min-height:1.2em}.mhp .mhp-note{margin:0;font-size:12px;opacity:.7}
.mhp .mhp-st button{background:transparent;color:inherit;border:2px solid #1f6b3a;font-size:13px;padding:5px 10px;min-height:36px}
.mhp .mhp-pl{display:flex;gap:6px;flex-wrap:wrap}.mhp .mhp-pl span{display:inline-flex;align-items:center;gap:4px;padding:3px 10px;border-radius:99px;background:#8882;font-size:14px;font-weight:700}
.mhp .mhp-pl i{width:12px;height:12px;border-radius:50%;display:inline-block}.mhp .mhp-pl .mhp-me{outline:2px solid currentColor}.mhp .mhp-pl .mhp-gone{opacity:.4;text-decoration:line-through}
.mhp .mhp-bb{display:inline-block;margin-left:4px;background:#ffd23f;color:#3a2a0a;border-radius:12px;padding:0 8px;font-size:12px;animation:ptp .2s}
.mhp table{border-collapse:collapse;width:100%}.mhp td{padding:4px 6px;border-bottom:1px solid #8883}.mhp td:first-child{width:3em;font-weight:700}
@keyframes ptp{from{transform:scale(.5)}}[hidden]{display:none!important}
.mhp.mhp-f{position:fixed;top:54px;right:8px;z-index:60;max-height:calc(100vh - 64px);overflow:auto;box-shadow:0 4px 16px #0006}
.mhp-tg{position:fixed;top:8px;right:8px;z-index:61;font:700 14px "Zen Kaku Gothic New",system-ui,sans-serif;border:0;border-radius:99px;padding:9px 14px;background:#1f6b3a;color:#fff;box-shadow:0 2px 8px #0005;cursor:pointer;max-width:70vw;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}`;

const P=window.Party={active:false,seat:-1,players:[],STAMPS,COLORS,
 // opts: {game, max, after, title, onStart(info), onMove(i, seat), onLeft(seat), onCpu(), onExit(), race:{dir:1|-1, fmt(v), onRound()}}
 mount(o){this.o=o;const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
  const d=document.createElement('div');d.className='mhp';const mx=o.max||4;
  d.innerHTML=`<div class="mhp-menu"><div class="mhp-r"><b>オンライン（2〜${mx}人）</b><button data-a="rand">ランダムで参加</button></div>
  <div class="mhp-r"><b>友だちと</b><input maxlength="20" placeholder="合言葉" autocomplete="off"><button data-a="pass">合言葉で集まる</button></div>
  <div class="mhp-r"><b>フレンドと</b><button data-a="fr">フレンドをさそう</button></div>
  <p class="mhp-note">知らない人とは、決まったスタンプでだけやりとりできます。</p></div>
  <div class="mhp-room" hidden><div class="mhp-r"><b class="mhp-ttl">部屋</b><button data-a="start" hidden>スタート</button><button data-a="inv" hidden>フレンドをさそう</button><button data-a="quit">やめる</button></div>
  <div class="mhp-pl"></div><div class="mhp-r mhp-st" hidden>${STAMPS.map((s,k)=>`<button data-s="${k}">${s}</button>`).join('')}</div><div class="mhp-res"></div></div>
  <p class="mhp-msg"></p>`;
  this.el=d;if(o.float){d.classList.add('mhp-f');d.hidden=true;const t=document.createElement('button');t.className='mhp-tg';t.textContent='👥 オンライン対戦';if(o.pos)t.style.cssText=o.pos;document.body.append(d,t);this.tg=t;
   t.onclick=()=>{d.hidden=!d.hidden;this.tgText()};['pointerdown','pointerup','pointermove','mousedown','mouseup','touchstart','touchend','keydown','keyup'].forEach(ev=>{d.addEventListener(ev,e=>e.stopPropagation());t.addEventListener(ev,e=>e.stopPropagation())})}
  else (o.after||document.body.lastElementChild).insertAdjacentElement('afterend',d);
  d.querySelector('input').addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Enter')this.pass()});
  d.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const a=b.dataset.a;
   if(a==='rand')this.rand();else if(a==='pass')this.pass();else if(a==='quit')this.quit();else if(a==='start')this.start();else if(a==='again')this.again();else if(a==='fr')this.friend();else if(a==='inv')this.invite();
   else if(b.dataset.s!=null&&this.net)this.net.push('stamps',{s:+b.dataset.s})});
  if(!cfgOk())this.msg('※ オンラインは準備中です。いまは1人で遊べます。');
  // フレンド機能（ログイン・さそい）のため、まだなければ account.js を読み込む
  if(cfgOk()&&!window.Account){const s=document.createElement('script');s.src='../account.js?v=3';document.head.appendChild(s)}
  // フレンドからのさそい（#pw=合言葉）で開いたら、その部屋へ自動で入る
  const m=location.hash.match(/[#&]pw=([^&]+)/);if(m&&cfgOk()){d.querySelector('input').value=decodeURIComponent(m[1]);history.replaceState(null,'',location.pathname+location.search);
   if(this.tg){d.hidden=false;this.tgText()}setTimeout(()=>this.pass(),400)}},
 // フレンドをさそう：ランダムな合言葉で部屋を作り、選んだフレンドに知らせる
 async friend(){const A=window.Account;if(!A){this.msg('少し待ってからもう一度押してね');return}
  if(!A.user){A.toast('フレンドをさそうには、ログインしてね');A.login();return}
  if(!window.Friends){this.msg('少し待ってからもう一度押してね');return}
  const C='abcdefghjkmnpqrstuvwxyz23456789';this.el.querySelector('input').value='f'+Array.from({length:9},()=>C[Math.random()*C.length|0]).join('');
  await this.pass();if(this.room)this.invite()},
 invite(){const F=window.Friends,p=this.pw;if(!F||!p)return;const t=(document.title||'').split('｜')[0];
  F.pick('さそうフレンドをえらんでね',id=>F.invite(id,this.o.game,t,p))},
 msg(t){this.el.querySelector('.mhp-msg').textContent=t;this.tgText(t)},
 tgText(t){if(!this.tg)return;if(!this.el.hidden){this.tg.textContent='✕ とじる';return}this.tg.textContent=t&&!this.active?'👥 '+t:this.active?'👥 対戦中（スタンプ）':this.room?'👥 部屋で待機中':'👥 オンライン対戦'},
 busy(on){this.el.querySelectorAll('.mhp-menu button').forEach(b=>b.disabled=on)},
 view(v){this.el.querySelector('.mhp-menu').hidden=v!=='menu';this.el.querySelector('.mhp-room').hidden=v==='menu'},
 nameOf(seat){const p=this.players.find(p=>p.s===seat);return p?(p.n||`プレイヤー${seat+1}`):'?'},
 renderPlayers(){const pl=this.el.querySelector('.mhp-pl');pl.innerHTML=this.players.map(p=>`<span class="${p.uid===fb.uid?'mhp-me':''} ${p.gone?'mhp-gone':''}" data-seat="${p.s}"><i style="background:${COLORS[p.s]}"></i>${esc(p.n||`プレイヤー${p.s+1}`)}${p.uid===fb.uid?'（あなた）':''}<em class="mhp-sb"></em></span>`).join('')},
 bubble(seat,t){const e=this.el.querySelector(`.mhp-pl [data-seat="${seat}"] .mhp-sb`);if(!e)return;e.innerHTML=`<span class="mhp-bb">${t}</span>`;if(this.tg&&this.el.hidden){this.tg.textContent=`💬 ${this.nameOf(seat)}：${t}`;clearTimeout(this._tt);this._tt=setTimeout(()=>this.tgText(),3000)}clearTimeout(e._t);e._t=setTimeout(()=>e.innerHTML='',3000)},
 send(i){if(this.net)this.net.push('moves',{i})},
 result(v){if(this.net&&this.active)this.net.set(`results/${this.round}/${fb.uid}`,v)},
 end(){if(this.net)this.net.set('over',true);this.msg('対戦おわり！「やめる」で1人用にもどります');if(this.tg)setTimeout(()=>{if(this.room){this.el.hidden=false;this.tgText()}},1800)},
 async connect(){if(!cfgOk()){this.msg('オンラインはまだ準備中です');return null}this.busy(true);this.msg('接続中…');
  try{return await loadFb()}catch(e){this.busy(false);this.msg('サーバーにつながりませんでした');return null}},
 // 部屋に入る（players に自分を追加）。席番号は空いている一番小さい番号
 async enter(id,asHost){const F=fb,R=F.ref(F.db,`parties/${id}/players`);let seat=-1;
  const r=await F.runTransaction(R,cur=>{cur=cur||{};if(cur[F.uid]){seat=cur[F.uid].s;return cur}const used=Object.values(cur).map(p=>p.s);
   if(used.length>=(this.o.max||4))return;for(let s=0;s<4;s++)if(!used.includes(s)){seat=s;break}cur[F.uid]={n:myName(),s:seat};return cur});
  if(!r.committed||seat<0)return false;
  this.room=id;this.seat=seat;this.active=false;this.round=0;const unsub=[];this.unsub=unsub;
  F.onDisconnect(F.ref(F.db,`parties/${id}/players/${F.uid}`)).remove();
  this.view('room');this.busy(false);this.el.querySelector('.mhp-ttl').textContent=asHost?'部屋（あなたがホスト）':'部屋';
  unsub.push(F.onValue(R,s=>{const v=s.val()||{};if(this.active){this.players.forEach(p=>{if(!v[p.uid]&&!p.gone){p.gone=true;this.o.onLeft&&this.o.onLeft(p.s);this.msg(`${p.n||'プレイヤー'+(p.s+1)}が退出しました`)}});this.renderPlayers();return}
   this.players=Object.entries(v).map(([uid,p])=>({uid,...p})).sort((a,b)=>a.s-b.s);this.renderPlayers();
   if(!v[F.uid]&&this.room){this.msg('部屋から外れました');this.quit(true);return}
   const sb=this.el.querySelector('[data-a=start]');sb.hidden=!this.isHost;sb.disabled=this.players.length<2;this.el.querySelector('[data-a=inv]').hidden=!this.pw||!window.Account||!window.Account.user;
   if(this.isHost&&this.players.length>=(this.o.max||4))this.start()}));
  unsub.push(F.onValue(F.ref(F.db,`parties/${id}/host`),s=>{this.isHost=s.val()===F.uid;const sb=this.el.querySelector('[data-a=start]');sb.hidden=!this.isHost;
   if(!s.val()&&this.room&&!this.active){this.msg('ホストがいなくなったので部屋を閉じました');this.quit(true)}}));
  unsub.push(F.onValue(F.ref(F.db,`parties/${id}/started`),s=>{if(s.val()&&!this.active)this.begin()}));
  unsub.push(F.onChildAdded(F.ref(F.db,`parties/${id}/stamps`),s=>{const v=s.val();if(!v||!(v.s in STAMPS))return;const p=this.players.find(p=>p.uid===v.by);if(p)this.bubble(p.s,STAMPS[v.s])}));
  this.net={push:(k,v)=>F.push(F.ref(F.db,`parties/${id}/${k}`),{...v,by:F.uid}).catch(()=>{}),set:(k,v)=>F.set(F.ref(F.db,`parties/${id}/${k}`),v).catch(()=>{})};
  this.msg(asHost?'仲間を待っています…（2人以上でスタートできます）':'ホストのスタートを待っています…');return true},
 async start(){if(!this.isHost||this.active||this.players.length<2)return;clearInterval(this.tk);const F=fb;
  await F.update(F.ref(F.db,`parties/${this.room}`),{seed:Math.floor(Math.random()*1e9),round:0,started:true})},
 async begin(){const F=fb;clearInterval(this.tk);const s=(await F.get(F.ref(F.db,`parties/${this.room}`))).val()||{};
  this.players=Object.entries(s.players||{}).map(([uid,p])=>({uid,...p})).sort((a,b)=>a.s-b.s);if(!this.players.find(p=>p.uid===F.uid))return this.quit(true);
  this.active=true;if(this.o.float)this.el.hidden=true;this.tgText();this.renderPlayers();this.el.querySelector('[data-a=start]').hidden=true;this.el.querySelector('[data-a=inv]').hidden=true;this.el.querySelector('.mhp-st').hidden=false;
  // 退出を知らせる（ゲーム開始後は players から自分を消す）
  this.unsub.push(F.onChildAdded(F.ref(F.db,`parties/${this.room}/moves`),m=>{const v=m.val();if(!v||!this.active)return;const p=this.players.find(p=>p.uid===v.by);if(p)this.o.onMove&&this.o.onMove(v.i,p.s,v.by===F.uid)}));
  if(this.o.race)this.watchRound();
  this.msg('スタート！');this.o.onStart({seat:this.seat,players:this.players,seed:s.seed||1,me:this.players.findIndex(p=>p.uid===F.uid)})},
 // 記録勝負：全員の記録がそろったら順位を出す
 watchRound(){const F=fb,rd=this.round;if(this._ru)this._ru();this.el.querySelector('.mhp-res').innerHTML='';
  this._ru=F.onValue(F.ref(F.db,`parties/${this.room}/results/${rd}`),s=>{if(rd!==this.round)return;const v=s.val()||{},alive=this.players.filter(p=>!p.gone);
   const got=alive.filter(p=>v[p.uid]!=null);const R=this.o.race;
   const rows=[...got].sort((a,b)=>R.dir>0?v[b.uid]-v[a.uid]:v[a.uid]-v[b.uid]);
   const done=got.length>=alive.length,better=(a,b)=>R.dir>0?a>b:a<b,rk=p=>1+got.filter(q=>better(v[q.uid],v[p.uid])).length;
   this.el.querySelector('.mhp-res').innerHTML=`<table>${rows.map((p,i)=>`<tr><td>${done?rk(p)+'位':'—'}</td><td><i style="display:inline-block;width:10px;height:10px;border-radius:50%;background:${COLORS[p.s]}"></i> ${esc(p.n||'プレイヤー'+(p.s+1))}${p.uid===F.uid?'（あなた）':''}</td><td>${esc(R.fmt(v[p.uid]))}</td></tr>`).join('')}
    ${alive.filter(p=>v[p.uid]==null).map(p=>`<tr><td>…</td><td>${esc(p.n||'プレイヤー'+(p.s+1))}</td><td>プレイ中</td></tr>`).join('')}</table>`+(done&&this.isHost?'<div class="mhp-r"><button data-a="again">もう一回勝負</button></div>':'');
   if(done&&rows.length){const top=rows.filter(p=>rk(p)===1),mi=top.some(p=>p.uid===F.uid);this.msg(top.length>1?(mi?'同点で1位！（引き分け）':'同点で1位が複数いました'):mi?'あなたが1位！':`${top[0].n||'プレイヤー'+(top[0].s+1)}の勝ち！`)}});
  this.unsub.push(()=>this._ru&&this._ru());
  if(!this._rw){this._rw=1;this.unsub.push(F.onValue(F.ref(F.db,`parties/${this.room}/round`),s=>{const r=s.val()||0;if(r!==this.round&&this.active){this.round=r;this.watchRound();this.msg('もう一回勝負！');this.o.race.onRound&&this.o.race.onRound()}}))}},
 again(){if(this.isHost&&this.net)this.net.set('round',this.round+1)},
 quit(silent){clearInterval(this.tk);this.pw=null;if(this.unsub)this.unsub.forEach(u=>u());this.unsub=null;this._rw=0;
  if(fb&&this.room){const F=fb;F.remove(F.ref(F.db,`parties/${this.room}/players/${F.uid}`)).catch(()=>{});F.onDisconnect(F.ref(F.db,`parties/${this.room}/players/${F.uid}`)).cancel();
   if(this.isHost&&!this.active)F.set(F.ref(F.db,`parties/${this.room}/host`),null).catch(()=>{})}
  const was=this.active;this.room=null;this.active=false;this.seat=-1;this.players=[];this.net=null;this.isHost=false;
  this.view('menu');this.busy(false);this.el.querySelector('.mhp-st').hidden=true;this.tgText();this.el.querySelector('.mhp-res').innerHTML='';if(!silent)this.msg('');
  this.o.onExit&&this.o.onExit(was)},
 async create(id,pub){const F=fb;await F.set(F.ref(F.db,`parties/${id}`),{host:F.uid,t:Date.now(),max:this.o.max||4,started:false});return this.enter(id,true)},
 // ランダム：公開中の部屋に入る。なければ自分で作って30秒待つ（2人以上いれば自動スタート、1人なら1人用へ）
 async rand(){this.pw=null;const F=await this.connect();if(!F)return;const game=this.o.game;
  try{const lobby=F.ref(F.db,`lobby/${game}_p`);const cur=(await F.get(lobby)).val();
   if(cur&&Date.now()-cur.t<40000){const rs=(await F.get(F.ref(F.db,`parties/${cur.room}`))).val();
    if(rs&&!rs.started&&rs.host&&Object.keys(rs.players||{}).length<(rs.max||4)&&await this.enter(cur.room,false))return}
   const id=F.push(F.ref(F.db,'parties')).key;await F.set(lobby,{uid:F.uid,room:id,t:Date.now()});await this.create(id,true);
   let sec=30;this.tk=setInterval(async()=>{sec--;if(this.active||!this.room){clearInterval(this.tk);return}
    if(sec%10===0)F.set(lobby,{uid:F.uid,room:id,t:Date.now()}).catch(()=>{});
    if(sec>0){this.msg(`仲間を待っています… ${sec}（${this.players.length}人）`);return}clearInterval(this.tk);
    F.runTransaction(lobby,c=>c&&c.room===id?null:c).catch(()=>{});
    if(this.players.length>=2)this.start();else{this.quit(true);this.msg('だれも来なかったので、1人で遊びます。');this.o.onCpu&&this.o.onCpu()}},1000)}
  catch(e){this.busy(false);this.msg('接続できませんでした。少し待ってもう一度ためしてね')}},
 // 合言葉：同じ合言葉の人が同じ部屋へ（合言葉そのものは保存しない）
 async pass(){const p=this.el.querySelector('input').value.trim();if(!p){this.msg('合言葉を入れてね');return}
  const F=await this.connect();if(!F)return;
  this.pw=p;try{const id='q_'+await sha(this.o.game+':'+p);const cur=(await F.get(F.ref(F.db,`parties/${id}`))).val();
   const dead=!cur||!cur.host||cur.over||Date.now()-(cur.t||0)>3600000||(cur.started&&!Object.keys(cur.players||{}).length);
   if(dead){await this.create(id,false);this.msg('仲間を待っています…（同じ合言葉を入れてもらってね）');return}
   if(cur.started){this.busy(false);this.msg('その部屋はもう始まっています。別の合言葉にしてね');return}
   if(!await this.enter(id,false)){this.busy(false);this.msg('その部屋はいっぱいです。別の合言葉にしてね')}}
  catch(e){this.busy(false);this.msg('接続できませんでした。少し待ってもう一度ためしてね')}}
};
})();
