// 新しいキャンバスゲーム共通の道具（画面の拡大縮小・音・ベスト記録・文字）
window.K=(()=>{
const cv=document.getElementById('cv'),cx=cv.getContext('2d');
const K={cv,cx,GW:360,GH:640,s:1,ox:0,oy:0,W:0,H:0,t:0};
const rs=()=>{const d=Math.min(2,devicePixelRatio||1);K.W=innerWidth;K.H=innerHeight;cv.width=K.W*d;cv.height=K.H*d;cx.setTransform(d,0,0,d,0,0);K.s=Math.min(K.W/K.GW,K.H/K.GH);K.ox=(K.W-K.GW*K.s)/2;K.oy=(K.H-K.GH*K.s)/2};
addEventListener('resize',rs);rs();
let ac;
K.unlock=()=>{try{ac=ac||new AudioContext()}catch(e){}};
K.beep=(f,d=.08,t='square',v=.05,sl=0)=>{if(!ac)return;const n=ac.currentTime,o=ac.createOscillator(),g=ac.createGain();o.type=t;o.frequency.setValueAtTime(f,n);if(sl)o.frequency.exponentialRampToValueAtTime(Math.max(30,f+sl),n+d);g.gain.setValueAtTime(v,n);g.gain.exponentialRampToValueAtTime(1e-4,n+d);o.connect(g).connect(ac.destination);o.start(n);o.stop(n+d)};
K.fan=()=>[523,659,784].forEach((f,i)=>setTimeout(()=>K.beep(f,.1,'triangle',.06),i*80));
K.best=key=>({get:()=>{try{return+localStorage.getItem(key)||0}catch(e){return 0}},set:v=>{try{localStorage.setItem(key,v)}catch(e){}}});
K.pt=e=>[(e.clientX-K.ox)/K.s,(e.clientY-K.oy)/K.s];
// キャンバス上のタップだけ拾う（もどる・ログインボタンは除く）
K.on=(ev,fn)=>addEventListener(ev,e=>{if(ev.startsWith('pointer')&&ev!=='pointerup'&&ev!=='pointermove'&&e.target!==cv)return;fn(e)});
K.begin=bg=>{cx.fillStyle=bg;cx.fillRect(0,0,K.W,K.H);cx.save();cx.translate(K.ox,K.oy);cx.scale(K.s,K.s)};
K.end=()=>cx.restore();
K.T=(s,y,z,c='#fff',x=K.GW/2,al='center')=>{cx.font=`${z}px "Mochiy Pop One"`;cx.fillStyle=c;cx.textAlign=al;cx.fillText(s,x,y)};
K.panel=(y,h,c='rgba(30,30,50,.82)')=>{cx.fillStyle=c;cx.beginPath();cx.roundRect(30,y,300,h,22);cx.fill()};
// タイトル／結果画面（lines: 説明文の配列）
K.title=(name,lines,best,c)=>{K.panel(130,300,c);K.T(name,190,28);lines.forEach((l,i)=>K.T(l,235+i*24,14));K.T('タップでスタート',235+lines.length*24+36,20);if(best)K.T(best,235+lines.length*24+70,14)};
K.over=(head,score,best,c)=>{K.panel(150,260,c);K.T(head,210,26);K.T(score,280,40);K.T(best,322,16);K.T('タップでもう一回',375,18)};
K.loop=(update,draw)=>{let last=performance.now();const f=n=>{const dt=Math.min(.033,(n-last)/1000);last=n;K.t+=dt;update(dt);draw();requestAnimationFrame(f)};requestAnimationFrame(f)};
return K;
})();
