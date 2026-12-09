// フレンド機能（account.js から読み込まれる）
// フレンドコード＋承認でフレンドになる。フレンドの記録を見る・対戦にさそう・スタンプでひとことを送る。
// データ：pub/{uid}={n:名前,c:コード}  fcode/{コード}=uid  freq/{相手}/{自分}=時刻  friends/{uid}/{相手}=true
//         inv/{相手}/{自分}={g:ゲーム,m:ゲーム名,c:合言葉,t}  msg/{相手}/{自分}={k:スタンプ番号,t}
(()=>{
const A=window.Account;if(!A||window.Friends)return;
const ROOT=location.pathname.includes('/games/')?'../':'';
const STAMPS=['👋 やあ！','👍 ナイス！','🎉 おめでとう！','😆 たのしかった！','🔥 まけないぞ！','🙏 ありがとう！','🎮 あそぼう！','😮 すごい！','😢 くやしい…','💤 またね','⭐ 記録こうしん！','🤝 よろしく！'];
const CH='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ls=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){return null}};
const FR=window.Friends={STAMPS,ready:false,code:null,list:{},reqs:{},_cb:[],_un:[],uid:null,
 onChange(f){this._cb.push(f);f(this)},_emit(){this._cb.forEach(f=>{try{f(this)}catch(e){}})},
 async _F(){return A.loadFb()},
 // ログインしてニックネームがあるとき：プロフィールとコードを用意して、申請・フレンド・さそい・スタンプを見はる
 async _boot(){const u=A.user;if(!u||!A.name){this._stop();return}if(this.uid===u.uid){this._prof();return}
  this._stop();this.uid=u.uid;const F=await this._F();await this._prof();
  const on=(p,f)=>this._un.push(F.onValue(F.ref(F.db,p),s=>f(s.val()||{}),()=>{}));
  on(`freq/${u.uid}`,v=>{const old=this.reqs;this.reqs={};const ids=Object.keys(v);
   Promise.all(ids.map(async id=>{this.reqs[id]={t:v[id],n:await this.nameOf(id)}})).then(()=>{
    const nw=ids.filter(id=>!old[id]&&Date.now()-v[id]<86400000);if(nw.length&&this.ready)A.toast(`👫 ${this.reqs[nw[0]].n} からフレンド申請がきたよ`);this._emit()})});
  on(`friends/${u.uid}`,v=>{const ids=Object.keys(v);Promise.all(ids.map(async id=>[id,{n:await this.nameOf(id)}])).then(a=>{this.list=Object.fromEntries(a);this.ready=true;this._emit()})});
  on(`inv/${u.uid}`,v=>{for(const[id,x]of Object.entries(v))this._invite(id,x)});
  on(`msg/${u.uid}`,v=>{const seen=+ls('mhMsgT')||0;let mx=seen;for(const[id,x]of Object.entries(v)){if(!x||x.t<=seen)continue;mx=Math.max(mx,x.t);
    if(Date.now()-x.t<86400000)this.nameOf(id).then(n=>{A.toast(`💬 ${n}：${STAMPS[x.k]||''}`);this._log(n,x)})}if(mx>seen)ls('mhMsgT',mx)})},
 _stop(){this._un.forEach(f=>{try{f()}catch(e){}});this._un=[];this.uid=null;this.list={};this.reqs={};this.code=null;this.ready=false;this._emit()},
 _log(n,x){let L=[];try{L=JSON.parse(ls('mhMsgL'))||[]}catch(e){}L.unshift({n,k:x.k,t:x.t});ls('mhMsgL',JSON.stringify(L.slice(0,20)));this._emit()},
 recent(){try{return JSON.parse(ls('mhMsgL'))||[]}catch(e){return[]}},
 _names:{},async nameOf(id){if(this._names[id])return this._names[id];try{const F=await this._F(),s=await F.get(F.ref(F.db,`pub/${id}/n`));return this._names[id]=s.val()||'だれか'}catch(e){return'だれか'}},
 async _prof(){const F=await this._F(),u=A.user;if(!u||!A.name)return;const r=F.ref(F.db,`pub/${u.uid}`);let p=(await F.get(r)).val();
  if(!p||!p.c){for(let k=0;k<8;k++){const c=Array.from({length:6},()=>CH[Math.random()*CH.length|0]).join('');
    try{await F.set(F.ref(F.db,`fcode/${c}`),u.uid);p={n:A.name,c};await F.set(r,p);break}catch(e){}}}
  else if(p.n!==A.name){p.n=A.name;await F.set(r,p).catch(()=>{})}
  if(p&&p.c){this.code=p.c;this._names[u.uid]=A.name;this._emit()}},
 async request(code){const F=await this._F(),u=A.user;code=String(code||'').toUpperCase().replace(/[^A-Z0-9]/g,'');
  if(code.length!==6)return'6文字のフレンドコードを入れてね';if(code===this.code)return'それはあなたのコードだよ';
  const id=(await F.get(F.ref(F.db,`fcode/${code}`))).val();if(!id)return'そのコードの人は見つかりませんでした';
  if(this.list[id])return'もうフレンドだよ';
  if(this.reqs[id]){await this.accept(id);return''}
  await F.set(F.ref(F.db,`freq/${id}/${u.uid}`),Date.now());return''},
 async accept(id){const F=await this._F(),me=A.user.uid;await F.update(F.ref(F.db),{[`friends/${me}/${id}`]:true,[`friends/${id}/${me}`]:true,[`freq/${me}/${id}`]:null})},
 async decline(id){const F=await this._F();await F.remove(F.ref(F.db,`freq/${A.user.uid}/${id}`))},
 async unfriend(id){const F=await this._F(),me=A.user.uid;await F.update(F.ref(F.db),{[`friends/${me}/${id}`]:null,[`friends/${id}/${me}`]:null})},
 async stamp(id,k){const F=await this._F();await F.set(F.ref(F.db,`msg/${id}/${A.user.uid}`),{k,t:Date.now()})},
 async invite(id,g,m,c){const F=await this._F();await F.set(F.ref(F.db,`inv/${id}/${A.user.uid}`),{g,m:String(m||'').slice(0,30),c,t:Date.now()})},
 // 退会のとき：自分のフレンド情報をまとめて消す
 async purge(){const F=await this._F(),me=A.user&&A.user.uid;if(!me)return;const up={};
  // まとめて消すとルールで止められるので、1件ずつのパスにして消す
  for(const p of['friends','freq','inv','msg']){try{const v=(await F.get(F.ref(F.db,`${p}/${me}`))).val()||{};for(const id of Object.keys(v)){up[`${p}/${me}/${id}`]=null;if(p==='friends')up[`friends/${id}/${me}`]=null}}catch(e){}}
  if(this.code)up[`fcode/${this.code}`]=null;up[`pub/${me}`]=null;await F.update(F.ref(F.db),up).catch(()=>{});this._stop()},
 _shown:{},_invite(id,x){if(!x||Date.now()-x.t>600000||this._shown[id+x.t])return;this._shown[id+x.t]=1;
  this.nameOf(id).then(n=>A.modal(`<h3>🎮 さそわれたよ！</h3><p><b>${esc(n)}</b> から「${esc(x.m||x.g)}」の対戦にさそわれました。</p>
   <div class="row"><button class="pri" id="fiY">参加する</button><button id="fiN">あとで</button></div>`,m=>{
   const del=async()=>{try{const F=await this._F();await F.remove(F.ref(F.db,`inv/${A.user.uid}/${id}`))}catch(e){}};
   m.querySelector('#fiN').onclick=()=>{A.close();del()};
   m.querySelector('#fiY').onclick=async()=>{await del();location.href=`${ROOT}games/${x.g}.html#pw=${encodeURIComponent(x.c)}`;if(location.pathname.endsWith(`/${x.g}.html`))location.reload()}},true))},
 // フレンドを選ぶ画面（対戦にさそうとき）
 pick(title,done){const ids=Object.keys(this.list);
  if(!ids.length){A.modal(`<h3>フレンドがいません</h3><p>フレンドページでコードを交換してね。</p><div class="row"><a class="btn" href="${ROOT}friends.html">フレンドページへ</a><button id="fpX">閉じる</button></div>`,m=>m.querySelector('#fpX').onclick=A.close,true);return}
  A.modal(`<h3>${esc(title)}</h3><div class="col">${ids.map(id=>`<button data-id="${id}">👤 ${esc(this.list[id].n)}</button>`).join('')}<button id="fpX">閉じる</button></div>`,m=>{
   m.querySelector('#fpX').onclick=A.close;m.querySelectorAll('[data-id]').forEach(b=>b.onclick=async()=>{b.disabled=true;try{await done(b.dataset.id);b.textContent='✅ '+this.list[b.dataset.id].n+'（さそったよ）'}catch(e){b.textContent='送れませんでした';b.disabled=false}})},true)},
 stampPicker(id){A.modal(`<h3>${esc((this.list[id]||{}).n||'')} にスタンプ</h3><div class="row">${STAMPS.map((s,k)=>`<button data-k="${k}">${s}</button>`).join('')}</div><div class="row" style="margin-top:8px"><button id="fsX">閉じる</button></div>`,m=>{
  m.querySelector('#fsX').onclick=A.close;m.querySelectorAll('[data-k]').forEach(b=>b.onclick=async()=>{try{await this.stamp(id,+b.dataset.k);A.close();A.toast('スタンプを送ったよ')}catch(e){A.toast('送れませんでした')}})},true)}
};
A.onChange(()=>{if(A.ready)FR._boot()});
})();
