'use strict';
const DEF={s:{min:2,max:8,auto:false,aMin:10,aMax:60,seen:false,seenP:30,quote:true,quoteP:20,join:false,notify:false,sound:true,rand:false,group:false,theme:'auto',showName:true,showAv:true,time:true,read:true,readText:'已讀',typing:'對方正在輸入…',size:16,font:'',fontUrl:'',css:'',cssUrl:'',me:'我',ta:'對方',meAv:'',taAv:'',bg:''},cards:[],groups:[{n:'預設',off:false}],msgs:[],members:[],sounds:[],meta:{next:0,due:0}};
let D,db,view='home',cur='全部',q='',sort='new',picked=null,typing=false,timer;
const $=s=>document.querySelector(s),rnd=a=>a[Math.random()*a.length|0],between=(a,b)=>Math.min(a,b)+Math.random()*Math.abs(b-a),chance=p=>Math.random()*100<p;
function el(t,a={},...kids){const e=document.createElement(t);for(const k in a){if(k in e)e[k]=a[k];else e.setAttribute(k,a[k])}e.append(...kids.flat().filter(x=>x||x===0));return e}
const P={back:'M15 5l-7 7 7 7',chat:'M21 11.5a8.5 8.5 0 01-12.6 7.4L3 21l2-5.4A8.5 8.5 0 1121 11.5z',card:'M4 7h13v13H4zM7 4h13v13',bell:'M6 16V10a6 6 0 0112 0v6l2 2H4zM10 21h4',look:'M12 3a9 9 0 100 18c2 0 2-2 1-3s0-3 2-3h3c2 0 3-1 3-3 0-5-4-9-9-9zM7.5 11h.01M10 7h.01M15 7.5h.01',group:'M9 11a4 4 0 100-8 4 4 0 000 8zM2 21c0-8 14-8 14 0M17 4a4 4 0 010 7M18 15c3 0 4 3 4 6',data:'M4 6c0-4 16-4 16 0s-16 4-16 0v12c0 4 16 4 16 0V6M4 12c0 4 16 4 16 0',send:'M22 2L11 13M22 2l-7 20-4-9-9-4z',speak:'M4 10v4M8 6v12M12 3v18M16 7v10M20 10v4',plus:'M12 5v14M5 12h14',more:'M5 12h.01M12 12h.01M19 12h.01'};
const icon=n=>{const s=el('span');s.innerHTML=`<svg viewBox="0 0 24 24"><path d="${P[n]}"/></svg>`;return s.firstChild};
const btn=(c,fn,f)=>el('button',{type:'button',className:f||'chip',onclick:fn},c);
function open(){return new Promise((ok,no)=>{const r=indexedDB.open('ditto-own',1);r.onupgradeneeded=()=>r.result.createObjectStore('kv');r.onsuccess=()=>ok(db=r.result);r.onerror=()=>no(r.error)})}
const tx=(m,f)=>new Promise((ok,no)=>{const t=db.transaction('kv',m),r=f(t.objectStore('kv'));t.oncomplete=()=>ok(r.result);t.onerror=t.onabort=()=>no(t.error)});
const save=(...ks)=>Promise.all(ks.map(k=>tx('readwrite',o=>o.put(D[k],k)))).catch(()=>toast('儲存失敗，空間可能不足'));
function toast(t){const e=$('#toast');e.textContent=t;e.className='on';setTimeout(()=>e.className='',1800)}
function sheet(...kids){const s=$('#sheet');s.replaceChildren(el('div',{},kids));s.hidden=false;s.onclick=e=>{if(e.target===s)close()}}
const close=()=>$('#sheet').hidden=true;
function ask(title,val,done,multi){const i=el(multi?'textarea':'input',{value:val,rows:8});sheet(el('label',{className:'field'},title,i),btn('儲存',()=>{close();if(i.value.trim())done(i.value.trim())}))}
function file(accept,done,asText){el('input',{type:'file',accept,onchange:e=>{const f=e.target.files[0];if(!f)return;const r=new FileReader();r.onload=()=>done(r.result,f.name);asText?r.readAsText(f):r.readAsDataURL(f)}}).click()}
function download(name,text){const a=el('a',{href:URL.createObjectURL(new Blob([text])),download:name});a.click();setTimeout(()=>URL.revokeObjectURL(a.href),9e3)}
/* 聊天 */
function pool(){const off=new Set(D.groups.filter(g=>g.off).map(g=>g.n));return D.cards.filter(c=>!c.off&&!off.has(c.g))}
function compose(){const p=pool();if(!D.s.join||p.length<2)return rnd(p).t;const a=[...p].sort(()=>Math.random()-.5).slice(0,2+(Math.random()<.4));return a.map(c=>c.t).join(rnd([' ','，','～','… ','！',' ♡ ']))}
function beep(){if(!D.s.sound)return;const l=D.sounds.filter(x=>x.on);if(l.length){new Audio((D.s.rand?rnd(l):l[0]).src).play().catch(()=>{});return}
 try{const c=beep.c||=new AudioContext(),o=c.createOscillator(),g=c.createGain();o.frequency.value=880;g.gain.setValueAtTime(.08,c.currentTime);g.gain.exponentialRampToValueAtTime(.001,c.currentTime+.18);o.connect(g).connect(c.destination);o.start();o.stop(c.currentTime+.2)}catch{}}
async function notify(name,body){if(!D.s.notify||!document.hidden||window.Notification?.permission!=='granted')return;const r=await navigator.serviceWorker?.getRegistration();r?r.showNotification(name,{body}):new Notification(name,{body})}
function push(m){D.msgs.push({id:Date.now()+Math.random(),at:Date.now(),...m});save('msgs');if(view==='chat')render()}
function reply(){if(!pool().length)return toast('字卡庫沒有可用的字卡');const n=1+(Math.random()*3|0);for(let i=0;i<n;i++){
 const m={who:'ta',text:compose()};if(D.s.group&&D.members.length)m.by=rnd(D.members).id;
 const mine=D.msgs.slice(-40).filter(x=>x.who==='me').slice(-10);if(i===0&&D.s.quote&&mine.length&&chance(D.s.quoteP))m.q=rnd(mine).text;
 D.msgs.forEach(x=>{if(x.who==='me')x.read=true});push(m);beep();notify(sender(m).name,m.text)}}
function trigger(){if(D.meta.due)return;if(D.s.seen&&chance(D.s.seenP)){D.msgs.forEach(x=>{if(x.who==='me')x.read=true});save('msgs');return render()}
 D.meta.due=Date.now()+between(D.s.min,D.s.max)*1000;save('meta');tick()}
function plan(){D.meta.next=D.s.auto?Date.now()+between(D.s.aMin,D.s.aMax)*60000:0;save('meta')}
function tick(){const n=Date.now(),m=D.meta;if(m.due&&n>=m.due){m.due=0;save('meta');reply()}if(D.s.auto&&m.next&&n>=m.next){plan();if(pool().length)reply()}
 const t=!!m.due;if(t!==typing){typing=t;const e=$('.typing');if(e)e.textContent=t?D.s.typing:''}}
function send(text){if(!text.trim())return;push({who:'me',text:text.trim()});beep()}
const sender=m=>m.who==='me'?{name:D.s.me,av:D.s.meAv}:D.members.find(x=>x.id===m.by)||{name:D.s.ta,av:D.s.taAv};
function addCards(text,group){const have=new Set(D.cards.map(c=>c.t));let n=0;for(let line of text.split(/\r?\n/)){line=line.trim();const g=line.match(/^【(.+)】$/);if(g){group=g[1].trim();continue}if(!line||have.has(line))continue;
 if(!D.groups.some(x=>x.n===group))D.groups.push({n:group,off:false});D.cards.push({id:Date.now()+Math.random(),t:line,g:group,off:false});have.add(line);n++}save('cards','groups');return n}
function menu(m,row){const meta=row.querySelector('.meta');if(D.s.time&&meta)meta.hidden=false;
 sheet(el('div',{className:'chips'},m.who==='me'&&btn('加入字卡庫',()=>ask('修改後加入',m.text,v=>toast(addCards(v,D.groups[0].n)?'已加入':'字卡已存在'),true)),
 D.s.time&&btn('只看時間',close),btn('刪除這則',()=>{D.msgs=D.msgs.filter(x=>x!==m);save('msgs');close();render()})))}
function chat(){const s=D.s,list=el('div',{className:'scroll'});if(s.bg)list.style.backgroundImage=`url("${s.bg}")`;
 for(const m of D.msgs.slice(-300)){const w=sender(m),mine=m.who==='me',av=el('i',{className:'av'});if(w.av)av.style.backgroundImage=`url("${w.av}")`;
  const row=el('div',{className:'row'+(mine?' me':'')});const note=mine&&s.read&&m.read?s.readText:'';
  row.append(...[s.showAv&&av,el('div',{className:'col'},s.showName&&el('small',{className:'meta'},w.name),m.q&&el('div',{className:'quote'},m.q),
  btn(m.text,()=>menu(m,row),'bubble'),el('small',{className:'meta',hidden:true},new Date(m.at).toLocaleString('zh-Hant',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'})),note&&el('small',{className:'meta'},note))].filter(Boolean));list.append(row)}
 const input=el('input',{enterKeyHint:'send',value:chat.draft||'',oninput:()=>chat.draft=input.value,onkeydown:e=>{if(e.key==='Enter'&&!e.isComposing)go()}});
 const go=()=>{const v=input.value;chat.draft='';input.value='';send(v)};
 const av=el('i',{className:'av'});if(s.taAv)av.style.backgroundImage=`url("${s.taAv}")`;
 setTimeout(()=>list.scrollTop=list.scrollHeight);
 return [head(s.group?'群聊':s.ta,s.showAv&&av),list,el('div',{className:'typing'},typing?s.typing:''),el('footer',{},btn(icon('speak'),trigger,'b'),input,btn(icon('send'),go,'b'))]}
const head=(t,...x)=>el('header',{},btn(icon('back'),()=>{view='home';picked=null;render()},'b'),x,el('h2',{},t));
/* 字卡庫 */
function cards(){const list=el('div'),shown=()=>{let a=D.cards.filter(c=>(cur==='全部'||c.g===cur)&&c.t.includes(q));return sort==='az'?a.sort((x,y)=>x.t.localeCompare(y.t,'zh')):a.reverse()};
 const done=()=>{save('cards','groups');close();render()};
 const moveTo=ids=>sheet(el('div',{className:'chips'},D.groups.map(g=>btn(g.n,()=>{D.cards.forEach(c=>{if(ids.has(c.id))c.g=g.n});picked=null;done()}))));
 const one=c=>sheet(el('div',{className:'chips'},btn('編輯',()=>ask('字卡',c.t,v=>{if(D.cards.some(x=>x!==c&&x.t===v))return toast('字卡已存在');c.t=v;done()})),btn('移動',()=>moveTo(new Set([c.id]))),btn(c.off?'取消屏蔽':'屏蔽',()=>{c.off=!c.off;done()}),btn('刪除',()=>{D.cards=D.cards.filter(x=>x!==c);done()})));
 const draw=()=>list.replaceChildren(...shown().map(c=>btn([picked&&el('b',{},picked.has(c.id)?'●':'○'),el('span',{},c.t),el('small',{className:'meta'},c.g)],()=>{if(!picked)return one(c);picked.has(c.id)?picked.delete(c.id):picked.add(c.id);draw()},'item'+(c.off?' off':''))));
 draw();const g=D.groups.find(x=>x.n===cur);
 const bulk=fn=>{if(!picked.size)return toast('尚未選取');fn()};
 const tools=picked?[btn('全選',()=>{shown().forEach(c=>picked.add(c.id));draw()}),btn('移動',()=>bulk(()=>moveTo(picked))),btn('屏蔽／恢復',()=>bulk(()=>{D.cards.forEach(c=>{if(picked.has(c.id))c.off=!c.off});done()})),btn('刪除',()=>bulk(()=>{D.cards=D.cards.filter(c=>!picked.has(c.id));picked=null;done()})),btn('完成',()=>{picked=null;render()})]
 :[btn('新增',()=>ask('每行一張，【分組名稱】切換分組','',v=>{toast(`新增 ${addCards(v,g?g.n:D.groups[0].n)} 張`);render()},true)),btn('批量管理',()=>{picked=new Set();render()}),btn(sort==='new'?'最新':'筆畫／字母',()=>{sort=sort==='new'?'az':'new';render()}),
 btn('匯入',()=>file('.txt',t=>{toast(`匯入 ${addCards(t,D.groups[0].n)} 張`);render()},true)),btn('匯出',()=>download('字卡庫.txt',D.groups.map(x=>`【${x.n}】\n`+D.cards.filter(c=>c.g===x.n).map(c=>c.t).join('\n')).join('\n'))),
 g&&btn(g.off?'恢復分組':'屏蔽分組',()=>{g.off=!g.off;done()}),g&&D.groups.length>1&&btn('刪除分組',()=>{if(confirm('連同字卡一起刪除？')){D.groups=D.groups.filter(x=>x!==g);D.cards=D.cards.filter(c=>c.g!==g.n);cur='全部';done()}})];
 return [head('字卡庫'),el('div',{className:'scroll'},el('input',{className:'search',placeholder:'搜尋',value:q,oninput:e=>{q=e.target.value;draw()}}),
 el('div',{className:'chips'},['全部',...D.groups.map(x=>x.n)].map(n=>btn(n,()=>{cur=n;render()},'chip'+(n===cur?' on':''))),btn('＋',()=>ask('分組名稱','',v=>{if(v!=='全部'&&!D.groups.some(x=>x.n===v))D.groups.push({n:v,off:false});done()}))),el('div',{className:'chips'},tools),list)]}
/* 設定 */
function set(k,v){D.s[k]=v;save('s');if(['auto','aMin','aMax'].includes(k))plan();theme()}
const sw=(k,t)=>el('label',{className:'field sw'},t,el('input',{type:'checkbox',checked:D.s[k],onchange:async e=>{const on=e.target.checked;if(k==='notify'&&on&&(!window.Notification||await Notification.requestPermission()!=='granted')){e.target.checked=false;return toast('系統未允許通知（iPhone 需先加到主畫面）')}set(k,on)}}));
const fld=(k,t,type='text')=>el('label',{className:'field'},t,el(type==='area'?'textarea':'input',{...(type!=='area'&&{type}),value:D.s[k],onchange:e=>set(k,type==='number'?Math.max(0,+e.target.value||0):e.target.value)}));
const pic=(k,t)=>el('div',{className:'chips'},btn('上傳'+t,()=>file('image/*',v=>{set(k,v);toast('已更新')})),btn('清除'+t,()=>set(k,'')));
const pair=(...x)=>el('div',{className:'pair'},x);
const pages={
 reply:['回覆',()=>[pair(fld('min','最短延遲（秒）','number'),fld('max','最長延遲（秒）','number')),sw('auto','主動發訊息'),pair(fld('aMin','最短間隔（分）','number'),fld('aMax','最長間隔（分）','number')),pair(sw('seen','已讀不回'),fld('seenP','機率 %','number')),pair(sw('quote','引用回覆'),fld('quoteP','機率 %','number')),pair(sw('join','連句'),sw('notify','通知'))]],
 look:['外觀',()=>[el('label',{className:'field'},'主題',el('select',{onchange:e=>set('theme',e.target.value)},[['auto','跟隨系統'],['light','日'],['dark','夜']].map(([v,t])=>el('option',{value:v,selected:D.s.theme===v},t)))),pair(sw('showName','名稱'),sw('showAv','頭像'),sw('time','點擊看時間'),sw('read','已讀')),pair(fld('me','我的名稱'),fld('ta','對方名稱')),pic('meAv','我的頭像'),pic('taAv','對方頭像'),pic('bg','聊天背景'),pair(fld('readText','已讀文字'),fld('typing','輸入中文字')),pair(fld('size','字體大小','number'),fld('font','字體名稱')),fld('fontUrl','字體檔案網址'),fld('css','自訂 CSS（氣泡用 .bubble、.me .bubble）','area'),fld('cssUrl','CSS 網址')]],
 group:['群聊',()=>[sw('group','開啟群聊'),D.members.map(m=>el('div',{className:'item'},el('i',{className:'av',style:m.av?`background-image:url("${m.av}")`:''}),el('span',{},m.name),btn('名稱',()=>ask('名稱',m.name,v=>{m.name=v;save('members');render()})),btn('頭像',()=>file('image/*',v=>{m.av=v;save('members');render()})),btn('刪除',()=>{D.members=D.members.filter(x=>x!==m);save('members');render()}))),btn([icon('plus')],()=>ask('群員名稱','',v=>{D.members.push({id:Date.now(),name:v,av:''});save('members');render()}))]],
 sound:['音效',()=>[pair(sw('sound','音效'),sw('rand','隨機播放')),D.sounds.map(x=>el('div',{className:'item'+(x.on?'':' off')},el('span',{},x.name),btn('試聽',()=>new Audio(x.src).play()),btn(x.on?'停用':'啟用',()=>{x.on=!x.on;save('sounds');render()}),btn('刪除',()=>{D.sounds=D.sounds.filter(y=>y!==x);save('sounds');render()}))),btn('上傳音效',()=>file('audio/*',(src,name)=>{D.sounds.push({src,name,on:true});save('sounds');render()}))]],
 data:['資料',()=>[el('div',{className:'chips'},btn('全部匯出',()=>download('ditto-backup.json',JSON.stringify({app:'ditto-own',v:1,data:D}))),
 btn('全部匯入',()=>file('.json',async t=>{try{const j=JSON.parse(t);if(j.app!=='ditto-own'||!Object.keys(DEF).every(k=>j.data[k]))throw 0;if(!confirm('會覆蓋目前資料，繼續？'))return;await tx('readwrite',o=>{let r;for(const k in DEF)r=o.put(j.data[k],k);return r});location.reload()}catch{toast('匯入失敗，檔案格式不符')}},true)),
 btn('清空聊天',()=>{if(confirm('刪除所有訊息？')){D.msgs=[];D.meta.due=0;save('msgs','meta');toast('已刪除')}}),btn('重置全部',async()=>{if(confirm('所有資料將永久刪除')){await tx('readwrite',o=>o.clear());location.reload()}}))]]};
function theme(){const s=D.s,r=document.documentElement;r.classList.toggle('dark',s.theme==='dark'||s.theme==='auto'&&matchMedia('(prefers-color-scheme:dark)').matches);r.style.setProperty('--size',(s.size||16)+'px');
 let css=s.cssUrl?`@import url(${JSON.stringify(s.cssUrl)});\n`:'';if(s.fontUrl)css+=`@font-face{font-family:UserFont;src:url(${JSON.stringify(s.fontUrl)})}`;
 const f=s.fontUrl?'UserFont':s.font;if(f)css+=`:root{--font:${JSON.stringify(f)},"Songti SC","SimSun","Noto Serif SC",serif}`;$('#user-css').textContent=css+s.css}
function render(){const a=$('#app'),old=a.querySelector('.scroll')?.scrollTop;theme();
 if(view==='home'){a.replaceChildren(el('nav',{className:'home'},[['chat','聊天','chat'],['cards','字卡庫','card'],['reply','回覆','speak'],['look','外觀','look'],['group','群聊','group'],['sound','音效','bell'],['data','資料','data']].map(([v,t,i])=>btn([el('b',{},icon(i)),t],()=>{view=v;render()},'ico'))));return}
 a.replaceChildren(...view==='chat'?chat():view==='cards'?cards():[head(pages[view][0]),el('div',{className:'scroll'},pages[view][1]())]);
 if(view!=='chat'&&old)a.querySelector('.scroll').scrollTop=old}
(async()=>{try{await open();D={};for(const k in DEF){const v=await tx('readonly',o=>o.get(k));D[k]=v??structuredClone(DEF[k])}D.s={...DEF.s,...D.s};
 if(D.s.auto&&!D.meta.next)plan();render();setInterval(tick,500);matchMedia('(prefers-color-scheme:dark)').onchange=theme;navigator.storage?.persist?.();navigator.serviceWorker?.register('sw.js').catch(()=>{})}catch{toast('無法開啟本機儲存')}})();
