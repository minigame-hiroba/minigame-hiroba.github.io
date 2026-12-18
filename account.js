// 会員（Googleログイン）・ニックネーム・スコア送信・ランキングの共通部品
// ゲームページでは、ベストスコアが localStorage に保存された瞬間をとらえて、ログイン中ならサーバーにも送る。
(()=>{
// ゲームID: [localStorageのキー, 1=大きいほど良い/-1=小さいほど良い, 単位, 値の取り出し方(省略可), 表示の仕方(省略可)]
const SC={
 nyan:['nyanBest',1,'秒',v=>JSON.parse(v).t],block:['blockBest',1,'点'],stack:['towerBest',1,'段'],cat2048:['n2048',1,'点'],
 flap:['penB',1,'点'],breakout:['boB',1,'点'],snake:['snB',1,'点'],sushi:['sushiB',1,'点'],shooter:['shB',1,'点'],ninja:['ninB',1,'点'],
 frog:['frogB',1,'m'],whack:['moleB',1,'点'],stroop:['stroopB',1,'点'],numtouch:['ntB0',-1,'秒',null,v=>(v/1000).toFixed(2)],
 memory:['memB',-1,'手'],mines:['msB0',-1,'秒'],rhythm:['rhB',1,'点'],catch:['fcB',1,'点'],hitblow:['hbB',-1,'回'],simon:['simB',1,'レベル'],
 match3:['m3B',1,'点'],td:['tdB',1,'ウェーブ'],bowling:['bowlB',1,'点'],highway:['hwB',1,'点'],math:['mathB',1,'点'],pinball:['pinB',1,'点'],
 kingyo:['kinB',1,'点'],daruma:['darB',1,'ステージ'],kaidan:['kaidanB',1,'段'],merge:['mergeB',1,'点'],balance:['balB',1,'秒',null,v=>(v/10).toFixed(1)],lifting:['liftB',1,'回'],highlow:['hlB',1,'連続'],dots:['dotsB',1,'個'],zigzag:['zigB',1,'点'],colorswitch:['csB',1,'点'],cave:['caveB',1,'m'],pittari:['pitB',1,'ステージ'],yokero:['yokeB',1,'点'],fukurama:['fukuB',1,'点'],hurdle:['hurB',1,'本'],marubatsu:['mbB',1,'連勝'],arrows:['arrB',1,'こ'],kioku:['kiokuB',1,'けた'],puchi:['puchiB',-1,'秒',null,v=>(v/1000).toFixed(2)],dice21:['d21B',1,'連勝'],archery:['arcB',1,'点'],tataite:['tatB',1,'連続'],blockfit:['bfB',1,'点'],hammer:['hamB',1,'m',null,v=>(v/10).toFixed(1)],hitofude:['hfB',1,'ステージ'],kotoba:['kotoB',1,'こ'],kabeuchi:['kbB',1,'回'],onigokko:['oniB',1,'★'],hanabi:['hnB',1,'点'],kazuate:['kzB',1,'問'],wani:['waniB',1,'点'],panel:['pnB',1,'ステージ'],ochiblock:['obB',1,'点'],doteat:['deB',1,'点'],crossy:['crB',1,'マス'],todofuken:['tdfB',1,'問'],speed:['spB',1,'連勝'],suika:['swB',1,'点'],tenbin:['tbB',1,'ステージ'],kotobaate:['kaB',1,'問'],idle:['oniSave',1,'個',v=>Math.round(Math.log10(1+Math.max(0,JSON.parse(v).tot))*1e5),v=>{const n=Math.round(Math.pow(10,v/1e5)-1);for(const[d,u]of[[1e16,'京'],[1e12,'兆'],[1e8,'億'],[1e4,'万']])if(n>=d)return(n/d).toFixed(n/d<100?2:1).replace(/\.?0+$/,'')+u;return n.toLocaleString()}],nawatobi:['nawaB',1,'回'],takoyaki:['takoB',1,'円'],shateki:['shaB',1,'点'],
 danmaku:['dmB',1,'秒',null,v=>(+v).toFixed(1)],hayauchi:['gunB',1,'人抜き'],hoops:['hoopB',1,'点'],drive:['drvB',1,'km'],bubble:['bubB',1,'点'],
 acchi:['acchiB',1,'連勝'],balloon:['balB',1,'点'],pakupaku:['pakuB',1,'cm'],asteroid:['astB',1,'点'],shiritori:['shiriB',1,'点'],
 lines:['linesB',1,'点'],iroawase:['iroB',1,'点'],stop10:['s10B',-1,'秒差',null,v=>(+v).toFixed(3)],renda:['rendaB',1,'回'],hannou:['reactB',-1,'ミリ秒'],
 // 同じゲームの別モード（6番目＝そのゲームのページ名）
 numtouchs:['ntB1',-1,'秒',null,v=>(v/1000).toFixed(2),'numtouch'],minesm:['msB1',-1,'秒',null,null,'mines'],minesh:['msB2',-1,'秒',null,null,'mines']
};
const NAMES={nyan:'ニャンダフル・サバイバー',block:'ブロックぽん',stack:'てっぺんタワー',cat2048:'にゃん合体',flap:'ペンギン・パタパタ',breakout:'ブロックくずしDX',snake:'はらぺこヘビ',sushi:'回転すしタイピング',shooter:'スターシューター',ninja:'にんじゃラン',frog:'ぴょんぴょんカエル',kaidan:'かいだんダッシュ',merge:'フルーツがったい',balance:'ぼうバランス',lifting:'リフティング',highlow:'ハイ＆ロー',dots:'ドットつなぎ',zigzag:'ジグザグ',colorswitch:'カラースイッチ',cave:'どうくつヘリ',pittari:'ぴったんこストップ',yokero:'おちものよけ',fukurama:'ギリギリふくらまし',hurdle:'ハードルジャンプ',marubatsu:'まるばつ',arrows:'やじるしラッシュ',kioku:'すうじおぼえ',puchi:'ぷちぷちタイムアタック',dice21:'ダイス21',archery:'アーチェリー',tataite:'たたいてかぶって',blockfit:'ブロックはめ',hammer:'ハンマー投げ',hitofude:'ひとふでぬり',kotoba:'ことばならべ',kabeuchi:'かべうち',onigokko:'おにごっこ',hanabi:'はなびドーン',kazuate:'かずあて',wani:'ワニのは',panel:'パネルおぼえ',ochiblock:'おちブロック',doteat:'ドットイーター',crossy:'どうろわたり',todofuken:'都道府県クイズ',speed:'スピード',suika:'すいかわり',tenbin:'てんびんパズル',kotobaate:'ことばあて',idle:'おにぎり工場（つくった数）',whack:'もぐらポン',stroop:'いろ判定',numtouch:'数字タッチ（ふつう）',memory:'しんけいすいじゃく',mines:'地雷さがし（初級）',rhythm:'おとタップ',catch:'フルーツキャッチ',hitblow:'ヒット&ブロー',simon:'おぼえてピカッ',match3:'ほうせきパズル',td:'おしろ防衛',bowling:'ボウリング',highway:'ハイウェイ',math:'計算バトル',pinball:'ピンボール',kingyo:'金魚すくい',daruma:'だるまさんがころんだ',nawatobi:'大なわとび',takoyaki:'たこ焼き屋さん',shateki:'射的',danmaku:'弾幕よけ',hayauchi:'早撃ちガンマン',hoops:'フリースロー',drive:'サンセットドライブ',bubble:'あわあわシューター',acchi:'あっち向いてホイ',balloon:'ふうせんパーン',pakupaku:'おさかなパクパク',asteroid:'いん石ハンター',shiritori:'しりとりバトル',lines:'カラーライン',iroawase:'いろあわせ',stop10:'10秒ストップ',renda:'連打王',hannou:'反応速度テスト',numtouchs:'数字タッチ（シャッフル）',minesm:'地雷さがし（中級）',minesh:'地雷さがし（上級）'};
const MAXV=10000000;
const ROOT=location.pathname.includes('/games/')?'../':'';
const gid=(location.pathname.match(/games\/([a-z0-9]+)\.html/)||[])[1];
const confs=gid?Object.keys(SC).filter(g=>(SC[g][5]||g)===gid):[],conf=confs.length>0;
const rawSet=Storage.prototype.setItem;
const lsGet=k=>{try{return localStorage.getItem(k)}catch(e){return null}};
const lsSet=(k,v)=>{try{rawSet.call(localStorage,k,v)}catch(e){}};
const cfgOk=()=>window.FIREBASE_CONFIG&&window.FIREBASE_CONFIG.apiKey&&!/X{4}/.test(window.FIREBASE_CONFIG.apiKey);
const parseV=(g,raw)=>{const c=SC[g];if(raw==null||raw==='')return null;let v;try{v=c[3]?c[3](raw):+raw}catch(e){return null}return Number.isFinite(v)&&v>=0&&v<MAXV?v:null};
const better=(g,a,b)=>b==null||(SC[g][1]>0?a>b:a<b);
const fmt=(g,v)=>(SC[g][4]?SC[g][4](v):v)+SC[g][2];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

// ---- ニックネームのチェック（悪口・個人情報っぽいものをはじく）----
const NG=['しね','ころす','ころせ','きえろ','ばか','あほ','くず','かす','ぶす','でぶ','はげ','きもい','うざい','ちんこ','ちんぽ','まんこ','おっぱい','せっくす','えっち','れいぷ','きちがい','がいじ','しょうがい','ちょん','しなじん','fuck','shit','bitch','sex','porn','nigger','nigga','kill','die','penis','pussy','dick','死ね','殺','氏ね','糞','障害','池沼','在日','大麻','麻薬','まやく','覚醒剤','覚せい剤','かくせいざい','こかいん','へろいん','ますかっと','脱法','危険ドラッグ','weed','cocaine','heroin','drug','marijuana'];
const norm=s=>s.normalize('NFKC').toLowerCase().replace(/[\s\-_・.。、,!！?？~〜ー]/g,'').replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-0x60));
const nameError=n=>{n=n.trim();if(!n)return'名前を入れてください';if([...n].length>12)return'12文字までにしてください';
 if(/https?:|www\.|\.com|\.jp|@/i.test(n))return'URLやメールアドレスは使えません';if(/\d{5,}/.test(n.normalize('NFKC')))return'長い数字は使えません（電話番号などの個人情報を守るため）';
 const m=norm(n);if(NG.some(w=>m.includes(norm(w))))return'その名前は使えません。別の名前にしてね';return''};

// ---- Firebase（会員用。オンライン対戦とは別のアプリとして動かす）----
let fb=null,fbP=null;
const loadFb=()=>fbP||(fbP=(async()=>{if(!cfgOk())throw new Error('cfg');const base='https://www.gstatic.com/firebasejs/10.12.2/';
 const[app,auth,db]=await Promise.all([import(base+'firebase-app.js'),import(base+'firebase-auth.js'),import(base+'firebase-database.js')]);
 const a=app.initializeApp(window.FIREBASE_CONFIG,'acct');fb={auth:auth.getAuth(a),db:db.getDatabase(a),A:auth,...db};return fb})());

const A=window.Account={user:null,name:null,ready:false,_best:{},SC,NAMES,fmt,better,parseV,loadFb,_cb:[],
 onChange(f){this._cb.push(f);f(this)},_emit(){this._cb.forEach(f=>f(this))},
 async start(){if(!cfgOk()){this.ready=true;this._emit();return}
  if(lsGet('mh_acct')!=='1'){this.ready=true;this._emit();return}await this._watch()},
 async _watch(){const F=await loadFb();if(this._w)return;this._w=1;
  await new Promise(res=>{F.A.onAuthStateChanged(F.auth,async u=>{this.user=u&&!u.isAnonymous?u:null;this.name=null;this._best={};
   if(this.user){try{const s=await F.get(F.ref(F.db,`users/${u.uid}`));this.name=s.val()&&s.val().name||null}catch(e){}}
   this.ready=true;this._emit();if(this.user&&!this.name)this.askName(true);else if(this.user)this.syncAll();res()})})},
 async login(){if(!cfgOk()){toast('ログインはまだ準備中です');return}
  try{const F=await loadFb();await this._watch();lsSet('mh_acct','1');await F.A.signInWithPopup(F.auth,new F.A.GoogleAuthProvider())}
  catch(e){if(e&&e.code==='auth/popup-closed-by-user')return;
   if(e&&(e.code==='auth/popup-blocked'||e.code==='auth/operation-not-supported-in-this-environment')){const F=await loadFb();return F.A.signInWithRedirect(F.auth,new F.A.GoogleAuthProvider())}
   toast('ログインできませんでした。少し待ってもう一度ためしてね')}},
 async logout(){const F=await loadFb();await F.A.signOut(F.auth);lsSet('mh_acct','0');toast('ログアウトしました')},
 async setName(n){const F=await loadFb(),u=this.user;n=n.trim();await F.set(F.ref(F.db,`users/${u.uid}`),{name:n,t:Date.now()});this.name=n;
  // ランキングに出ている名前もまとめて変える
  await Promise.all(Object.keys(SC).map(async g=>{const r=F.ref(F.db,`scores/${g}/${u.uid}`);const s=await F.get(r);if(s.exists())await F.update(r,{n})}));
  this._emit();this.syncAll()},
 // この端末に残っているベスト記録を、まとめてランキングへ
 async syncAll(){if(!this.user||!this.name)return;for(const g of Object.keys(SC)){const v=parseV(g,lsGet(SC[g][0]));if(v!=null)await this.submit(g,v,true)}},
 async submit(g,v,quiet){if(!this.user||!this.name||v==null)return;try{const F=await loadFb(),r=F.ref(F.db,`scores/${g}/${this.user.uid}`);
  if(g in this._best&&!better(g,v,this._best[g]))return;const s=await F.get(r),old=s.val();if(old&&!better(g,v,old.s)){this._best[g]=old.s;return}
  await F.set(r,{s:v,n:this.name,t:Date.now()});this._best[g]=v;
  if(!quiet){const rk=await this.rank(g,v);toast(`ランキングに記録しました！ ${fmt(g,v)}${rk?`（${rk}位）`:''}`)}}catch(e){}},
 async top(g,n=100){const F=await loadFb(),q=F.query(F.ref(F.db,`scores/${g}`),F.orderByChild('s'),SC[g][1]>0?F.limitToLast(n):F.limitToFirst(n));
  const s=await F.get(q),L=[];s.forEach(c=>{L.push({uid:c.key,...c.val()})});if(SC[g][1]>0)L.reverse();return L},
 async rank(g,v){try{const L=await this.top(g);let r=1;for(const e of L){if(better(g,e.s,v))r++;else break}return r<=L.length+1&&r<=100?r:0}catch(e){return 0}},
 async remove(){const F=await loadFb(),u=this.user;if(!u)return;if(window.Friends)await window.Friends.purge();
  await Promise.all(Object.keys(SC).map(g=>F.remove(F.ref(F.db,`scores/${g}/${u.uid}`)).catch(()=>{})));await F.remove(F.ref(F.db,`users/${u.uid}`)).catch(()=>{});
  try{await u.delete()}catch(e){await F.A.signOut(F.auth)}lsSet('mh_acct','0');toast('会員情報と記録を消しました')},
 askName(first){modal(`<h3>${first?'ようこそ！ ニックネームを決めてね':'ニックネームを変える'}</h3>
  <p>ランキングに表示される名前です（12文字まで）。本名や学校名など、自分がわかる情報は入れないでね。</p>
  <input id="mhN" maxlength="12" value="${esc(this.name||'')}" placeholder="例：ねこまる" autocomplete="off"><p class="err" id="mhE"></p>
  <div class="row"><button class="pri" id="mhOK">決定</button>${first?'':'<button id="mhX">やめる</button>'}</div>`,
  m=>{const go=async()=>{const n=m.querySelector('#mhN').value,er=nameError(n);if(er){m.querySelector('#mhE').textContent=er;return}
    m.querySelector('#mhOK').disabled=true;try{await this.setName(n);close();toast(`「${n.trim()}」で登録しました`)}catch(e){m.querySelector('#mhE').textContent='保存できませんでした。もう一度ためしてね';m.querySelector('#mhOK').disabled=false}};
   m.querySelector('#mhOK').onclick=go;m.querySelector('#mhN').onkeydown=e=>{if(e.key==='Enter')go()};const x=m.querySelector('#mhX');if(x)x.onclick=close;m.querySelector('#mhN').focus()},!first)},
 menu(){if(!this.user)return this.login();modal(`<h3>${esc(this.name||'')} さん</h3><p>Googleアカウントでログイン中です。ベスト記録が自動でランキングに送られます。</p>
  <div class="col"><a class="btn" href="${ROOT}ranking.html">ランキングを見る</a><a class="btn" href="${ROOT}friends.html">👫 フレンド</a><button id="mhRn">ニックネームを変える</button><button id="mhLo">ログアウト</button><button id="mhDel" class="warn">退会する（記録も消す）</button><button id="mhX">閉じる</button></div>`,
  m=>{m.querySelector('#mhRn').onclick=()=>{close();this.askName(false)};m.querySelector('#mhLo').onclick=()=>{close();this.logout()};m.querySelector('#mhX').onclick=close;
   m.querySelector('#mhDel').onclick=()=>{close();modal(`<h3>本当に退会しますか？</h3><p>ランキングの記録とニックネームがすべて消えます。元には戻せません（この端末に残っているベスト記録はそのままです）。</p>
    <div class="row"><button class="warn" id="mhY">退会する</button><button id="mhX">やめる</button></div>`,m2=>{m2.querySelector('#mhX').onclick=close;m2.querySelector('#mhY').onclick=()=>{close();this.remove()}},true)}},true)}
};

// ---- 画面の部品（ダイアログ・おしらせ・ゲーム画面の小さなバッジ）----
const css=`.mh-m{position:fixed;inset:0;background:#0007;display:grid;place-items:center;z-index:9999;padding:16px;font-family:"Zen Maru Gothic","Zen Kaku Gothic New",system-ui,sans-serif}
.mh-m .bx{background:light-dark(#fff,#26231d);color:light-dark(#222,#f2ece0);border-radius:16px;padding:20px;width:min(92vw,380px);box-shadow:0 10px 30px #0006;color-scheme:light dark}
.mh-m h3{margin:0 0 8px;font-size:19px}.mh-m p{margin:0 0 12px;font-size:14px;line-height:1.6;opacity:.85}.mh-m .err{color:#e0453a;opacity:1;min-height:1.2em;margin:6px 0}
.mh-m input{width:100%;font:inherit;font-size:17px;padding:10px 12px;border-radius:10px;border:2px solid #d63c3c;background:transparent;color:inherit;box-sizing:border-box}
.mh-m .row{display:flex;gap:8px;flex-wrap:wrap}.mh-m .col{display:grid;gap:8px}
.mh-m button,.mh-m .btn{font:inherit;font-size:15px;font-weight:700;border:0;border-radius:10px;padding:10px 14px;min-height:44px;cursor:pointer;background:#8883;color:inherit;text-align:center;text-decoration:none}
.mh-m .pri,.mh-m .btn{background:#d63c3c;color:#fff}.mh-m .warn{background:transparent;color:#e0453a;border:2px solid #e0453a}
.mh-t{position:fixed;left:50%;bottom:18px;transform:translateX(-50%);background:#222e;color:#fff;padding:10px 16px;border-radius:99px;font:700 14px system-ui,sans-serif;z-index:10000;max-width:92vw;text-align:center}
.mh-b{position:fixed;left:98px;bottom:8px;z-index:9000;display:flex;align-items:center;gap:2px;background:#000a;color:#fff;border-radius:99px;font:700 12px system-ui,sans-serif;padding:2px;opacity:.85}
.mh-b a,.mh-b button{color:#fff;background:none;border:0;font:inherit;padding:6px 9px;cursor:pointer;text-decoration:none;border-radius:99px;min-height:30px}.mh-b a:hover,.mh-b button:hover{background:#fff2}`;
const st=document.createElement('style');st.textContent=css;(document.head||document.documentElement).appendChild(st);
let modalEl=null;const close=()=>{if(modalEl){modalEl.remove();modalEl=null}};
function modal(html,bind,closable){close();modalEl=document.createElement('div');modalEl.className='mh-m';modalEl.innerHTML=`<div class="bx" role="dialog" aria-modal="true">${html}</div>`;
 if(closable)modalEl.addEventListener('click',e=>{if(e.target===modalEl)close()});document.body.appendChild(modalEl);bind&&bind(modalEl)}
let tt;function toast(t){let e=document.querySelector('.mh-t');if(!e){e=document.createElement('div');e.className='mh-t';document.body.appendChild(e)}e.textContent=t;e.hidden=false;clearTimeout(tt);tt=setTimeout(()=>e.hidden=true,3500)}
A.toast=toast;A.modal=modal;A.close=close;

// ゲームページ：ベスト記録が保存されたらランキングへ
const dT={};if(conf){Storage.prototype.setItem=function(k,v){rawSet.call(this,k,v);if(this!==localStorage)return;for(const g of confs)if(k===SC[g][0]){const n=parseV(g,String(v));if(n!=null){clearTimeout(dT[g]);dT[g]=setTimeout(()=>A.submit(g,n),1500)}}}}

const badge=()=>{if(!conf||!cfgOk())return;let b=document.querySelector('.mh-b');if(!b){b=document.createElement('div');b.className='mh-b';document.body.appendChild(b)}
 b.innerHTML=`<a href="${ROOT}ranking.html?g=${gid}">🏆 ランキング</a>`+(A.user?`<button data-a="m">${esc(A.name||'…')}</button>`:'<button data-a="l">ログイン</button>');
 b.onclick=e=>{const a=e.target.closest('button');if(!a)return;a.dataset.a==='l'?A.login():A.menu()}};
const boot=()=>{A.onChange(()=>{badge()});A.start();
 if(cfgOk()&&!window.Friends){const s=document.createElement('script');s.src=ROOT+'friends.js?v=1';document.head.appendChild(s)}};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
