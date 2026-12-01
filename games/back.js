// すべてのゲーム共通：左下の「もどる」ボタン（トップページへ）
(()=>{
// data-pos で位置を変えられる（bl=左下〈標準〉, tl=左上, tr=右上）。左下に操作ボタンがあるゲーム用
const pos=(document.currentScript&&document.currentScript.dataset.pos)||'bl',P={bl:'left:8px;bottom:8px',tl:'left:8px;top:8px',tr:'right:8px;top:8px'}[pos]||'left:8px;bottom:8px';
const add=()=>{if(document.querySelector('.mh-home'))return;
 const st=document.createElement('style');
 st.textContent='.mh-home{position:fixed;'+P+';z-index:9001;display:inline-flex;align-items:center;justify-content:center;width:84px;min-height:34px;box-sizing:border-box;background:#000a;color:#fff!important;border-radius:99px;font:700 12px system-ui,sans-serif;text-decoration:none!important;opacity:.85;-webkit-tap-highlight-color:transparent}.mh-home:hover{opacity:1}';
 document.head.appendChild(st);
 const a=document.createElement('a');a.className='mh-home';a.href='../';a.textContent='◀ もどる';a.title='ゲーム一覧にもどる';
 // ゲーム側の画面タップ・キー操作に反応しないようにする
 ['pointerdown','pointerup','mousedown','mouseup','touchstart','touchend','keydown'].forEach(ev=>a.addEventListener(ev,e=>e.stopPropagation()));
 document.body.appendChild(a)};
if(document.body)add();else document.addEventListener('DOMContentLoaded',add);
})();
