'use strict';
const DEF={s:{min:2,max:8,auto:false,aMin:10,aMax:60,seen:false,seenP:30,quote:true,quoteP:20,join:false,notify:false,keepAlive:false,sound:true,rand:false,group:false,theme:'auto',showName:true,showAv:true,time:true,read:true,readText:'已讀',typing:'夢角正在輸入…',size:13,font:'',fontUrl:'',css:'',cssUrl:'',palette:'霧砂',cur:'',me:'我',ta:'夢角',meAv:'',taAv:'',bg:''},cards:[],groups:[],msgs:[],members:[],contacts:[],sounds:[],meta:{next:0,due:0},milkArchive:{}};
/* 每組：背景,卡片,文字,我的泡,我的字,對方泡,對方字 */
const PAL={霧砂:['d9d9dc e8e8ea 20282a 646060 ffffff a89789 20282a','20282a 2d3639 dadadc a89789 20282a 646060 ffffff'],
霧砂二:['8d909b d9d9dc 171d1f 20282a ffffff d9d9dc 20282a','646060 767272 f2f2f2 8d909b 171d1f 20282a ffffff'],
晴雨:['d0e1f5 ffffff 1f332e 3d6b57 ffffff ffffff 1f332e','000000 242c33 d3dfdd 2f4a47 d3dfdd 242c33 d3dfdd'],
社團室:['ebe9e4 f6f5f2 342d25 4f532c ffffff d9cfba 342d25','242c33 3b4950 dfe6e8 94a4ab 242c33 3b4950 dfe6e8'],
灰紫:['c9c8cd e8e8ea 25241d a5aec3 25241d b7a8ab 25241d','25241d 35342c e4e2e2 a99da0 25241d 666466 ffffff'],
灰紫二:['a5aec3 cbcace 25241d 25241d ffffff cbcace 25241d','666466 77757a f2f2f2 a5aec3 25241d 25241d ffffff']};
let role='me',D,db,view='home',cur='全部',q='',sort='new',picked=null,typing=false,timer,expandedCardGroups=new Set();
const $=s=>document.querySelector(s),rnd=a=>a[Math.random()*a.length|0],between=(a,b)=>Math.min(a,b)+Math.random()*Math.abs(b-a),chance=p=>Math.random()*100<p;
function el(t,a={},...kids){const e=document.createElement(t);for(const k in a){if(k in e)e[k]=a[k];else e.setAttribute(k,a[k])}e.append(...kids.flat().filter(x=>x||x===0));return e}
const P={back:'M15 5l-7 7 7 7',chat:'M21 11.5a8.5 8.5 0 01-12.6 7.4L3 21l2-5.4A8.5 8.5 0 1121 11.5z',card:'M4 7h13v13H4zM7 4h13v13',bell:'M6 16V10a6 6 0 0112 0v6l2 2H4zM10 21h4',look:'M12 3a9 9 0 100 18c2 0 2-2 1-3s0-3 2-3h3c2 0 3-1 3-3 0-5-4-9-9-9zM7.5 11h.01M10 7h.01M15 7.5h.01',group:'M9 11a4 4 0 100-8 4 4 0 000 8zM2 21c0-8 14-8 14 0M17 4a4 4 0 010 7M18 15c3 0 4 3 4 6',data:'M4 6c0-4 16-4 16 0s-16 4-16 0v12c0 4 16 4 16 0V6M4 12c0 4 16 4 16 0',send:'M22 2L11 13M22 2l-7 20-4-9-9-4z',speak:'M4 10v4M8 6v12M12 3v18M16 7v10M20 10v4',plus:'M12 5v14M5 12h14',more:'M5 12h.01M12 12h.01M19 12h.01'};
const icon=n=>{const s=el('span');s.innerHTML=`<svg viewBox="0 0 24 24"><path d="${P[n]}"/></svg>`;return s.firstChild};
const btn=(c,fn,f)=>el('button',{type:'button',className:f||'chip',onclick:fn},c);
const S={chat:'M9 3C5 3 2 5.500 2 9c0 1.500.6 2.800 1.600 3.800L2.500 16l4-1.500c.8.300 1.600.5 2.500.5 4 0 7-2.500 7-6s-3-6-7-6zM17.500 9.500c-.2 4-3.7 7-8.300 7.200C10.500 18.700 12.800 20 15.500 20c.9 0 1.700-.2 2.500-.5l4 1.500-1.100-3.200c1-1 1.600-2.300 1.600-3.800 0-2.200-2-4-5-4.500z',
reply:'M12 4C6.500 4 2.500 7.300 2.500 11.500c0 1.800.8 3.500 2.100 4.800L3 21l5.500-2.500c1.100.3 2.300.5 3.500.5 5.500 0 9.500-3.300 9.500-7.500S17.500 4 12 4zM6.500 11.500a1.300 1.300 0 102.600 0 1.300 1.300 0 10-2.600 0zm4.200 0a1.300 1.300 0 102.600 0 1.300 1.300 0 10-2.600 0zm4.200 0a1.300 1.300 0 102.600 0 1.300 1.300 0 10-2.600 0z',
group:'M8.500 11a3.500 3.500 0 107 0 3.500 3.500 0 10-7 0zM6 21c0-8 12-8 12 0zM2.500 6a2.500 2.500 0 105 0 2.500 2.500 0 10-5 0zM16.500 6a2.500 2.500 0 105 0 2.500 2.500 0 10-5 0zM1 15c0-5 4-6 7-4.500L6 15zM23 15c0-5-4-6-7-4.500l2 4.500z',
look:'M12 2a10 10 0 100 20c3 0 2-2.500 1.500-3.500s0-3 2.500-3h3c2 0 3-1.500 3-3.500C22 6 17.500 2 12 2zM5 12.500a1.500 1.500 0 103 0 1.500 1.500 0 10-3 0zm2-5a1.500 1.500 0 103 0 1.500 1.500 0 10-3 0zm6-1a1.500 1.500 0 103 0 1.500 1.500 0 10-3 0z',
data:'M4 5c0-4 16-4 16 0s-16 4-16 0zM4 8c3 3 13 3 16 0v4c0 4-16 4-16 0zM4 15c3 3 13 3 16 0v4c0 4-16 4-16 0z'};
const solid=n=>{const s=icon('plus');s.classList.add('solid');s.firstChild.setAttribute('d',S[n]);return s};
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
const pool=r=>{const off=new Set(D.groups.filter(g=>g.r===r&&g.off).map(g=>g.n));return D.cards.filter(c=>c.r===r&&!c.off&&!off.has(c.g))};
const groupsOf=r=>{if(!D.groups.some(g=>g.r===r))D.groups.push({n:'預設',off:false,r});return D.groups.filter(g=>g.r===r)};
const roles=()=>['me',...friends().map(c=>c.id)],roleName=r=>r==='me'?D.s.me:who(r)?.name||'';
function compose(r){const p=pool(r);if(!D.s.join||p.length<2)return rnd(p).t;return [...p].sort(()=>Math.random()-.5).slice(0,2+(Math.random()<.4)).map(c=>c.t).join(rnd([' ','，','～','… ','！',' ♡ ']))}
function beep(){if(!D.s.sound)return;const l=D.sounds.filter(x=>x.on);if(l.length){new Audio((D.s.rand?rnd(l):l[0]).src).play().catch(()=>{});return}
 try{const c=beep.c||=new AudioContext(),o=c.createOscillator(),g=c.createGain();o.frequency.value=880;g.gain.setValueAtTime(.08,c.currentTime);g.gain.exponentialRampToValueAtTime(.001,c.currentTime+.18);o.connect(g).connect(c.destination);o.start();o.stop(c.currentTime+.2)}catch{}}
async function notify(name,body){if(!D.s.notify||!document.hidden||window.Notification?.permission!=='granted')return;const r=await navigator.serviceWorker?.getRegistration();r?r.showNotification(name,{body}):new Notification(name,{body})}
const friends=()=>D.contacts.filter(c=>c.ok),who=id=>D.contacts.find(c=>c.id===id),thread=()=>D.s.group?'group':D.s.cur;
const face=(c,f='av')=>el('i',{className:f,style:c.av?`background-image:url("${c.av}")`:''},c.av?'':(c.name||'')[0]||'');
function push(m){D.msgs.push({id:Date.now()+Math.random(),at:Date.now(),c:thread(),...m});const x=D.msgs.at(-1);if(x.who==='ta')x.seen=view==='chat'&&x.c===thread()&&!document.hidden;save('msgs');if(view==='chat'||view==='list')render()}
function reply(c=thread(),quiet){const ids=(c==='group'?friends().filter(x=>x.group).map(x=>x.id):who(c)?[c]:[]).filter(id=>pool(id).length);if(!ids.length){if(!quiet)toast('夢角的字卡庫沒有可用的字卡');return}
 const n=1+(Math.random()*3|0);for(let i=0;i<n;i++){
 const r=rnd(ids),m={who:'ta',c,text:compose(r)};if(c==='group')m.by=r;
 const mine=D.msgs.filter(x=>x.c===c&&x.who==='me').slice(-10);if(i===0&&D.s.quote&&mine.length&&chance(D.s.quoteP))m.q=rnd(mine).text;
 read(c);push(m);beep();notify(sender(m).name,m.text)}}
const read=c=>D.msgs.forEach(x=>{if(x.c===c&&x.who==='me')x.read=true});
function trigger(){if(D.meta.due)return;if(D.s.seen&&chance(D.s.seenP)){read(thread());save('msgs');return render()}
 D.meta.to=thread();D.meta.due=Date.now()+between(D.s.min,D.s.max)*1000;save('meta');tick()}
function plan(){D.meta.next=D.s.auto?Date.now()+between(D.s.aMin,D.s.aMax)*60000:0;save('meta')}
function tick(){const n=Date.now(),m=D.meta;if(m.due&&n>=m.due){m.due=0;save('meta');reply(m.to)}
 D.contacts.forEach(c=>{if(!c.ok&&n>=c.at){c.ok=true;D.s.cur||=c.id;save('contacts','s');toast(c.name+' 通過了你的好友申請');if(view==='book')render()}});if(D.s.auto&&m.next&&n>=m.next){plan();reply(thread(),true)}
 const t=!!m.due&&m.to===thread();if(t!==typing){typing=t;const e=$('.typing');if(e)e.textContent=t?D.s.typing:''}}
function send(text){if(!text.trim())return;push({who:'me',text:text.trim()});beep()}
const sender=m=>m.who==='me'?{name:D.s.me,av:D.s.meAv}:who(m.by||m.c)||{name:D.s.ta,av:D.s.taAv};
function addCards(text,group,r){const have=new Set(D.cards.filter(c=>c.r===r).map(c=>c.t));let n=0;groupsOf(r);for(let line of text.split(/\r?\n/)){line=line.trim();const g=line.match(/^【(.+)】$/);if(g){group=g[1].trim();continue}if(!line||have.has(line))continue;
 if(!D.groups.some(x=>x.r===r&&x.n===group))D.groups.push({n:group,off:false,r});D.cards.push({id:Date.now()+Math.random(),t:line,g:group,r,off:false});have.add(line);n++}save('cards','groups');return n}
function menu(m,row){const meta=row.querySelector('.meta');if(D.s.time&&meta)meta.hidden=false;
 sheet(el('div',{className:'chips'},m.who==='me'&&btn('加入字卡庫',()=>ask('修改後加入',m.text,v=>sheet(el('div',{className:'chips'},groupsOf('me').map(g=>btn(g.n,()=>{close();toast(addCards(v,g.n,'me')?'已加入我的字卡庫':'字卡已存在')})))),true)),
 D.s.time&&btn('只看時間',close),btn('刪除這則',()=>{D.msgs=D.msgs.filter(x=>x!==m);save('msgs');close();render()})))}
const stamp=at=>{const d=new Date(at),t=d.toTimeString().slice(0,5);return d.toDateString()===new Date().toDateString()?t:`${d.getMonth()+1}/${d.getDate()}`};
function rooms(){const last=id=>D.msgs.findLast(m=>m.c===id),all=friends().map(c=>({id:c.id,c}));if(friends().some(c=>c.group))all.push({id:'group',c:{name:'群聊'}});
 all.sort((a,b)=>(last(b.id)?.at||0)-(last(a.id)?.at||0));
 return [head('聊天'),el('div',{className:'scroll'},all.map(({id,c})=>{const m=last(id),n=D.msgs.filter(x=>x.c===id&&x.seen===false).length;
  return btn([face(c,'av xl'),el('span',{},el('b',{},c.name),el('small',{className:'meta one'},m?m.text:'')),m?el('span',{className:'side'},el('small',{className:'meta'},stamp(m.at)),n?el('em',{},n):el('small',{className:'meta'},m.who==='me'?(m.read?'已讀':'未讀'):'已讀')):''],
  ()=>{D.s.group=id==='group';if(!D.s.group)D.s.cur=id;save('s');view='chat';render()},'item room')}))]}
function chat(){const s=D.s,list=el('div',{className:'scroll'});if(D.msgs.some(m=>m.c===thread()&&m.seen===false)){D.msgs.forEach(m=>{if(m.c===thread())delete m.seen});save('msgs')}if(s.bg)list.style.backgroundImage=`url("${s.bg}")`;
 for(const m of D.msgs.filter(x=>x.c===thread()).slice(-300)){const w=sender(m),mine=m.who==='me',av=el('i',{className:'av'});if(w.av)av.style.backgroundImage=`url("${w.av}")`;
  const row=el('div',{className:'row'+(mine?' me':'')});const note=mine&&s.read&&m.read?s.readText:'';
  row.append(...[s.showAv&&av,el('div',{className:'col'},s.showName&&el('small',{className:'meta'},w.name),m.q&&el('div',{className:'quote'},m.q),
  btn(m.text,()=>menu(m,row),'bubble'),el('small',{className:'meta',hidden:true},new Date(m.at).toLocaleString('zh-Hant',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'})),note&&el('small',{className:'meta'},note))].filter(Boolean));list.append(row)}
 const input=el('input',{enterKeyHint:'send',value:chat.draft||'',oninput:()=>chat.draft=input.value,onkeydown:e=>{if(e.key==='Enter'&&!e.isComposing)go()}});
 const go=()=>{const v=input.value;chat.draft='';input.value='';send(v)};
 const c=who(s.cur),av=face(c||{});
 setTimeout(()=>list.scrollTop=list.scrollHeight);
 return [head(s.group?'群聊':c?.name||'聊天',s.showAv&&!s.group&&av),list,el('div',{className:'typing'},typing?s.typing:''),el('footer',{},btn(icon('speak'),trigger,'b'),input,btn(icon('send'),go,'b'))]}
const head=(t,...x)=>el('header',{},btn(icon('back'),()=>{view=view==='chat'?'list':'home';picked=null;render()},'b'),x,el('h2',{},t));
/* 通訊錄 */
const talk=id=>{D.s.cur=id;D.s.group=false;save('s');view='chat';render()};
const person=(c,fn,sub)=>btn([face(c,'av big'),el('span',{},el('b',{},c.name),sub&&el('small',{className:'meta'},sub))].filter(Boolean),fn,'item');
const edit=c=>sheet(el('div',{className:'chips'},btn('傳訊息',()=>{close();talk(c.id)}),btn('改名',()=>ask('名稱',c.name,v=>{c.name=v;save('contacts');render()})),btn('換頭像',()=>file('image/*',v=>{c.av=v;save('contacts');close();render()})),
 btn(c.group?'移出群聊':'加入群聊',()=>{c.group=!c.group;save('contacts');close();render()}),btn('刪除聯絡人',()=>{if(!confirm('連同對話和字卡庫一起刪除？'))return;D.contacts=D.contacts.filter(x=>x!==c);D.msgs=D.msgs.filter(m=>m.c!==c.id);D.cards=D.cards.filter(x=>x.r!==c.id);D.groups=D.groups.filter(x=>x.r!==c.id);if(D.s.cur===c.id)D.s.cur=friends()[0]?.id||'';save('contacts','msgs','cards','groups','s');close();render()})));
function addForm(){const name=el('input',{placeholder:'名稱',oninput:()=>pre.replaceChildren(face({name:name.value},'av big'),name.value)}),pre=el('div',{className:'item'}),hi=el('input',{value:`你好，我是${D.s.me}.`});
 sheet(el('label',{className:'field'},name),pre,el('label',{className:'field'},'驗證消息',hi),btn('發送好友申請',()=>{const n=name.value.trim();if(!n)return toast('請輸入名稱');D.contacts.push({id:'c'+Date.now(),name:n,av:'',hi:hi.value,ok:false,group:false,at:Date.now()+between(D.s.min,D.s.max)*1000});save('contacts');close();render();toast('好友申請已發送，待通過')}))}
function book(){const req=D.contacts.filter(c=>c.hi!==undefined);
 return [head('通訊錄'),el('div',{className:'scroll'},btn('新增聯絡人',addForm),req.length?el('h3',{},'新的朋友'):'',req.slice().reverse().map(c=>el('div',{className:'item'},el('span',{},el('b',{},c.name),el('small',{className:'meta'},c.hi)),el('small',{className:'meta'},c.ok?'已通過':'待通過'))),
 el('h3',{},'聯繫人'),friends().map(c=>person(c,()=>edit(c),c.group?'群聊成員':'')))]}
/* 字卡庫 */

function parseCardFile(raw,name){
 const ext=(name||'').toLowerCase();
 if(ext.endsWith('.txt')){let group='未分組',out=[];for(const line of String(raw).split(/\r?\n/)){const s=line.trim();if(!s)continue;const m=s.match(/^(?:【(.+?)】|\[(.+?)\]|#\s*(.+))$/);if(m){group=(m[1]||m[2]||m[3]).trim()||'未分組';continue}out.push({t:s,g:group})}return out}
 const b=JSON.parse(raw);let out=[];
 const add=(v,g)=>{if(typeof v==='string'&&v.trim())out.push({t:v.trim(),g:g||'未分組'});else if(v&&typeof v==='object'){const t=v.t??v.text??v.content??v.reply??v.value;if(typeof t==='string'&&t.trim())out.push({t:t.trim(),g:v.g??v.group??v.groupName??g??'未分組'})}};
 const groups=Array.isArray(b)?null:(b.groups||b.cardGroups||b.customReplyGroups);
 if(Array.isArray(groups)){for(const x of groups){const gn=x.name||x.n||x.title||'未分組';for(const c of (x.items||x.cards||x.replies||[]))add(c,gn)}}
 const cards=Array.isArray(b)?b:(b.cards||b.replies||b.customReplies||b.items||b.data?.cards||b.data?.replies);
 if(Array.isArray(cards))cards.forEach(x=>add(x,x?.group||x?.g||'未分組'));
 if(!out.length&&b&&typeof b==='object'&&!Array.isArray(b)){for(const [gn,items] of Object.entries(b)){if(Array.isArray(items))items.forEach(x=>add(x,gn))}}
 if(!out.length)throw Error('找不到可辨認的字卡內容或分組');return out;
}
function importCardsFile(r,defaultGroup){
 file('.json,.txt,application/json,text/plain', (raw,name)=>{
  let items;try{items=parseCardFile(raw,name)}catch(e){return toast('文件無法識別：'+e.message)}
  sheet(el('h3',{},`識別到 ${items.length} 張字卡`),el('p',{className:'meta'},`共 ${new Set(items.map(x=>x.g)).size} 個分組。選擇導入方式：`),
   btn('添加｜保留原有字卡',()=>{close();let n=0;for(const x of items){if(!D.cards.some(c=>c.r===r&&c.t===x.t)){if(!D.groups.some(g=>g.r===r&&g.n===x.g))D.groups.push({n:x.g,off:false,r});D.cards.push({id:Date.now()+Math.random(),t:x.t,g:x.g,r,off:false});n++}}save('cards','groups');toast(`新增 ${n} 張字卡`);render()}),
   btn('覆蓋｜取代目前字卡庫',()=>{sheet(el('p',{},'確定覆蓋此角色的全部字卡與分組？此操作無法自動復原。'),btn('確認覆蓋',()=>{D.cards=D.cards.filter(c=>c.r!==r);D.groups=D.groups.filter(g=>g.r!==r);for(const x of items){if(!D.groups.some(g=>g.r===r&&g.n===x.g))D.groups.push({n:x.g,off:false,r});D.cards.push({id:Date.now()+Math.random(),t:x.t,g:x.g,r,off:false})}save('cards','groups');close();toast(`已覆蓋為 ${items.length} 張字卡`);render()}),btn('取消',close))}));
 },true);
}
function cards(){if(!roles().includes(role))role='me';const gs=groupsOf(role);if(cur!=='全部'&&!gs.some(x=>x.n===cur))cur='全部';
 const list=el('div'),shown=()=>{const a=D.cards.filter(c=>c.r===role&&(cur==='全部'||c.g===cur)&&c.t.includes(q));return sort==='az'?a.sort((x,y)=>x.t.localeCompare(y.t,'zh')):a.reverse()};
 const done=()=>{save('cards','groups');close();render()};
 const moveTo=ids=>sheet(roles().map(r=>[el('h3',{},roleName(r)),el('div',{className:'chips'},groupsOf(r).map(g=>btn(g.n,()=>{let skip=0;D.cards.filter(c=>ids.has(c.id)).forEach(c=>{if(D.cards.some(x=>x!==c&&x.r===r&&x.t===c.t))return skip++;c.r=r;c.g=g.n});picked=null;done();if(skip)toast(`${skip} 張重複，未移動`)})))]));
 const one=c=>sheet(el('div',{className:'chips'},btn('編輯',()=>ask('字卡',c.t,v=>{if(D.cards.some(x=>x!==c&&x.r===role&&x.t===v))return toast('字卡已存在');c.t=v;done()})),btn('移動',()=>moveTo(new Set([c.id]))),btn(c.off?'取消屏蔽':'屏蔽',()=>{c.off=!c.off;done()}),btn('刪除',()=>{D.cards=D.cards.filter(x=>x!==c);done()})));
 const draw=()=>{
  const groupNames=gs.filter(x=>cur==='全部'||x.n===cur).map(x=>x.n);
  const sections=[];
  for(const name of groupNames){
   let all=D.cards.filter(c=>c.r===role&&c.g===name);
   let matches=all.filter(c=>c.t.includes(q));
   if(sort==='az')matches=matches.slice().sort((x,y)=>x.t.localeCompare(y.t,'zh'));else matches=matches.slice().reverse();
   const expanded=expandedCardGroups.has(`${role}::${name}`)||!!q;
   const visible=expanded?matches:matches.slice(0,20);
   const header=el('div',{className:'card-group-head'},el('b',{},name),el('small',{className:'meta'},`${all.length} 張字卡`));
   const body=el('div',{className:'card-group-items'},...visible.map(c=>btn([picked&&el('b',{},picked.has(c.id)?'●':'○'),el('span',{},c.t)].filter(Boolean),()=>{if(!picked)return one(c);picked.has(c.id)?picked.delete(c.id):picked.add(c.id);draw()},'item'+(c.off?' off':''))));
   const tail=matches.length>20?btn(expanded?'收起其餘字卡':`展開其餘 ${matches.length-20} 張`,()=>{const key=`${role}::${name}`;expanded?expandedCardGroups.delete(key):expandedCardGroups.add(key);draw()}):null;
   sections.push(el('section',{className:'card-group'},header,body,tail));
  }
  list.replaceChildren(...sections);
 };
 draw();const g=gs.find(x=>x.n===cur),first=(g||gs[0]).n,bulk=fn=>picked.size?fn():toast('尚未選取');
 const tools=picked?[btn('全選',()=>{shown().forEach(c=>picked.add(c.id));draw()}),btn('移動',()=>bulk(()=>moveTo(picked))),btn('屏蔽／恢復',()=>bulk(()=>{D.cards.forEach(c=>{if(picked.has(c.id))c.off=!c.off});done()})),btn('刪除',()=>bulk(()=>{D.cards=D.cards.filter(c=>!picked.has(c.id));picked=null;done()})),btn('完成',()=>{picked=null;render()})]
 :[btn('新增',()=>ask('每行一張，【分組名稱】切換分組','',v=>{toast(`新增 ${addCards(v,first,role)} 張`);render()},true)),btn('批量管理',()=>{picked=new Set();render()}),btn(sort==='new'?'最新':'筆畫／字母',()=>{sort=sort==='new'?'az':'new';render()}),
 btn('從文件導入',()=>importCardsFile(role,first)),btn('匯出',()=>download(`${roleName(role)}-字卡庫.txt`,gs.map(x=>`【${x.n}】\n`+D.cards.filter(c=>c.r===role&&c.g===x.n).map(c=>c.t).join('\n')).join('\n'))),
 g&&btn(g.off?'恢復分組':'屏蔽分組',()=>{g.off=!g.off;done()}),g&&gs.length>1&&btn('刪除分組',()=>{if(confirm('連同字卡一起刪除？')){D.groups=D.groups.filter(x=>x!==g);D.cards=D.cards.filter(c=>c.r!==role||c.g!==g.n);done()}})].filter(Boolean);
 const chip=(t,on,fn)=>btn(t,fn,'chip'+(on?' on':''));
 return [head('字卡庫',btn('回覆設定',()=>{view='reply';render()})),el('div',{className:'scroll'},
 el('div',{className:'chips'},roles().map(r=>chip(roleName(r),r===role,()=>{role=r;cur='全部';picked=null;render()}))),el('input',{className:'search',placeholder:'搜尋',value:q,oninput:e=>{q=e.target.value;draw()}}),
 el('div',{className:'chips'},['全部',...gs.map(x=>x.n)].map(n=>chip(n,n===cur,()=>{cur=n;picked=null;render()})),btn('＋',()=>ask('分組名稱','',v=>{if(v!=='全部'&&!gs.some(x=>x.n===v))D.groups.push({n:v,off:false,r:role});done()}))),el('div',{className:'chips'},tools),list)]}
/* 備份：Ditto 原生格式 + Milk V4 相容 */
const PARTS={s:'設定與外觀',contacts:'聯絡人',msgs:'聊天記錄',sounds:'音效',diary:'日記',milkExtras:'其他保留資料'};
function choose(items,label,done){
 // 使用明確的 DOM 節點組裝清單，避免把 label 元素轉成 [object HTMLLabelElement]。
 const rows=items.map(([key,title])=>{const input=el('input',{type:'checkbox',checked:true});const row=el('label',{className:'field sw'},String(title??key),input);return {key,input,row};});
 const all=el('input',{type:'checkbox',checked:true});
 all.onchange=()=>rows.forEach(x=>{x.input.checked=all.checked});
 rows.forEach(x=>x.input.onchange=()=>{all.checked=rows.every(y=>y.input.checked)});
 const panel=el('div',{className:'backup-choice'},el('label',{className:'field sw'},'全選',all),...rows.map(x=>x.row),btn(label,()=>{const keys=rows.filter(x=>x.input.checked).map(x=>x.key);if(!keys.length)return toast('尚未選取');close();done(keys)}));
 sheet(panel);
}
const milkPrefix='CHAT_APP_V3_';
const milkSuffixes=['anniversaries','chatMessages','chatSettings','customEmojis','customIntros','customMoodOptions','customMottos','customPokeGroups','customPokes','customReplies','customReplyGroups','customStatusGroups','customStatuses','envelopeData','moodCalendar','moodTrash','myAvatar','myStickerLibrary','partnerAvatar','stickerLibrary'];
function milkSessions(b){
 const lf=b.localforage||{}, ids=new Set();
 for(const k of Object.keys(lf)){const m=k.match(/^CHAT_APP_V3_(.+)_(chatSettings|chatMessages|customReplies|moodCalendar)$/);if(m)ids.add(m[1]);}
 const listed=Array.isArray(lf.CHAT_APP_V3_sessionList)?lf.CHAT_APP_V3_sessionList:[];
 return [...ids].map(id=>{const settings=lf[`${milkPrefix}${id}_chatSettings`]||{};const listedName=listed.find(x=>x.id===id)?.name;
  // partnerName 才是夢角名稱；sessionList.name 可能只是日期或會話標籤。
  const partner=String(settings.partnerName||settings.partner_name||settings.characterName||'').trim();
  const session=String(listedName||'').trim();
  const name=partner||session||'未命名夢角';
  return {id,name,settings,messages:lf[`${milkPrefix}${id}_chatMessages`]||[],
   replies:lf[`${milkPrefix}${id}_customReplies`]||[],groups:lf[`${milkPrefix}${id}_customReplyGroups`]||[],
   diary:lf[`${milkPrefix}${id}_moodCalendar`]||{},hasDiary:Object.hasOwn(lf,`${milkPrefix}${id}_moodCalendar`)};
 });
}
const makeId=s=>'milk_'+String(s).replace(/[^a-zA-Z0-9_-]/g,'_');
function ensureContact(name,id){
 let c=D.contacts.find(x=>x.id===id)||D.contacts.find(x=>x.name===name);
 if(!c){c={id,name:name||'Milk 夢角',ok:true};D.contacts.push(c)}
 else {c.name=name||c.name;c.ok=true}
 return c.id;
}
function milkItems(b){
 const ss=milkSessions(b),out=[];
 out.push(['milk:contacts','角色與聯絡人']);
 for(const s of ss){out.push([`milk:chat:${s.id}`,`聊天記錄｜${s.name}（${s.messages.length} 則）`]);
  out.push([`milk:cards:${s.id}`,`字卡庫｜${s.name}（${s.replies.length} 張）`]);
  if(s.hasDiary)out.push([`milk:diary:${s.id}`,`日記｜${s.name}`]);
 }
 out.push(['milk:extras','其他保留資料（表情包、狀態、信件、紀念日、外觀及媒體）']);
 return {ss,out};
}
function importMilk(b){
 const {ss,out}=milkItems(b);
 choose(out,'匯入所選資料',async keys=>{
  const mapping={};
  for(const s of ss)if(keys.some(k=>k.endsWith(':'+s.id)))mapping[s.id]=ensureContact(s.name,makeId(s.id));
  if(keys.includes('milk:contacts'))for(const s of ss)mapping[s.id]=ensureContact(s.name,makeId(s.id));
  for(const s of ss){
   const cid=mapping[s.id];if(!cid)continue;
   if(keys.includes(`milk:chat:${s.id}`)){
    D.msgs=D.msgs.filter(m=>m.c!==cid);
    for(const m of s.messages){
     const sender=String(m.sender??m.from??m.role??m.senderType??'').trim().toLowerCase();
     const myNames=[s.settings.myName,s.settings.userName,s.settings.my_name,'我','me','user','self','human','owner'].filter(Boolean).map(x=>String(x).trim().toLowerCase());
     const taNames=[s.settings.partnerName,s.settings.characterName,s.settings.partner_name,'夢角','assistant','character','partner','bot'].filter(Boolean).map(x=>String(x).trim().toLowerCase());
     let mine=!!(m.isUser===true||m.fromUser===true||m.isSelf===true||m.owner===true)||myNames.includes(sender);
     if(!mine&&taNames.includes(sender))mine=false;
     if(!sender&&typeof m.isUser==='boolean')mine=m.isUser;
     // 有些備份以 senderType/role 存放 user/assistant，亦支援數值型別的顯式旗標。
     if(['user','me','self','human','owner'].includes(sender))mine=true;
     if(['assistant','character','partner','bot','dreamcharacter','dream_character'].includes(sender))mine=false;
     const rawTime=m.timestamp??m.time??m.createdAt??m.at;
     const parsed=typeof rawTime==='number'?(rawTime<1e12?rawTime*1000:rawTime):Date.parse(rawTime||'');
     D.msgs.push({id:m.id||Date.now()+Math.random(),at:Number.isFinite(parsed)&&parsed?parsed:Date.now(),c:cid,who:mine?'me':'ta',text:String(m.text??m.content??m.message??''),read:m.status==='read'||m.read===true,q:m.replyTo||m.reply_to||undefined,milkType:m.type||'normal',milkNote:m.note??null,favorited:!!m.favorited});
    }
   }
   if(keys.includes(`milk:cards:${s.id}`)){
    D.cards=D.cards.filter(c=>c.r!==cid);D.groups=D.groups.filter(g=>g.r!==cid);
    const groups=Array.isArray(s.groups)?s.groups:[];
    const assigned=new Map();for(const g of groups)for(const item of (g.items||[]))assigned.set(String(item),g.name||'預設');
    const names=[...new Set([...groups.map(g=>g.name||'預設'),...s.replies.map(x=>assigned.get(String(x))||'預設')])];
    for(const n of names)D.groups.push({n,off:!!groups.find(g=>(g.name||'預設')===n)?.disabled,r:cid});
    for(const t of s.replies){const value=typeof t==='string'?t:String(t?.text??t?.content??'');if(value)D.cards.push({id:Date.now()+Math.random(),t:value,g:assigned.get(String(t))||'預設',r:cid,off:false});}
   }
   if(keys.includes(`milk:diary:${s.id}`)){D.milkArchive.diaries ||= {};D.milkArchive.diaries[s.id]=b.localforage[`${milkPrefix}${s.id}_moodCalendar`]||{};}
  }
  if(keys.includes('milk:extras')){D.milkArchive.base=b;D.milkArchive.importedAt=Date.now();}
  if(keys.includes('milk:contacts'))D.milkArchive.sessionNames=ss.map(s=>({id:s.id,name:s.name,contactId:mapping[s.id]||makeId(s.id)}));
  await save(...Object.keys(DEF));toast('備份匯入完成');location.reload();
 });
}
function importData(){
 file('.json,application/json',async t=>{try{const b=JSON.parse(t);
  if(b.type==='chatapp-backup-v4'&&b.formatVersion===4){importMilk(b);return}
  if(b.app==='ditto-own'&&b.v===4&&b.data){if(!confirm('這是全量備份。確定以備份內容完整恢復網站資料？'))return;D={...structuredClone(DEF),...b.data,s:{...DEF.s,...(b.data.s||{})}};await save(...Object.keys(DEF));toast('全量資料已恢復');location.reload();return}
  if(b.app==='ditto-own'&&[1,2,3].includes(b.v)){
   const libs=b.libs||{},items=(b.has||[]).map(k=>[k,k.startsWith('lib:')?(libs[k.slice(4)]?.name||'字卡庫')+'｜字卡庫':PARTS[k]||k]);
   if(!items.length)throw Error('備份沒有可匯入的類別');
   choose(items,'匯入所選資料',async keys=>{if(keys.includes('contacts'))D.contacts=Array.isArray(b.contacts)?b.contacts:[];if(keys.includes('s')&&b.s)D.s={...DEF.s,...b.s};if(keys.includes('sounds'))D.sounds=b.sounds||[];if(keys.includes('msgs'))D.msgs=b.msgs||[];if(keys.includes('diary'))D.milkArchive=b.milkArchive||D.milkArchive;for(const k of keys.filter(x=>x.startsWith('lib:'))){const r=k.slice(4),lib=libs[r];if(lib){D.groups=D.groups.filter(g=>g.r!==r).concat((lib.groups||[]).map(g=>({...g,r})));D.cards=D.cards.filter(c=>c.r!==r).concat((lib.cards||[]).map(c=>({...c,r})));}}await save(...Object.keys(DEF));toast('匯入完成');location.reload()});return;
  }
  // 通用 JSON 資料：接受完整 D、常見聊天/字卡欄位或字卡陣列
  const data=b.data&&typeof b.data==='object'?b.data:b;
  if(Array.isArray(data.cards)||Array.isArray(data.messages)||Array.isArray(data.contacts)||data.settings){
   const opts=[];if(Array.isArray(data.cards))opts.push(['cards','字卡庫']);if(Array.isArray(data.messages))opts.push(['msgs','聊天記錄']);if(Array.isArray(data.contacts))opts.push(['contacts','通訊錄']);if(data.settings||data.s)opts.push(['s','設定']);
   choose(opts,'選擇匯入資料',async keys=>{for(const k of keys){if(k==='cards'){D.cards=data.cards.map((c,i)=>({id:c.id||Date.now()+i,t:c.t??c.text??c.content??'',g:c.g??c.group??'未分組',r:c.r||role,off:!!c.off})).filter(c=>c.t);D.groups=[...new Set(D.cards.map(c=>c.g))].map(n=>({n,r:role,off:false}))}else if(k==='msgs')D.msgs=data.messages;else if(k==='contacts')D.contacts=data.contacts;else if(k==='s')D.s={...D.s,...(data.settings||data.s)}}await save(...Object.keys(DEF));toast('資料匯入完成');render()});return;
  }
  throw Error('無法辨認此 JSON 的資料結構');
 }catch(e){toast('匯入失敗：'+(e?.message||'格式不正確'))}},true);
}
function exportDitto(){
 const out={app:'ditto-own',v:4,createdAt:new Date().toISOString(),data:structuredClone(D)};
 download('ditto-full-backup.json',JSON.stringify(out));
}
function exportSelected(){
 const items=[['s','設定與外觀'],['contacts','通訊錄'],['msgs','聊天記錄'],['sounds','音效'],['diary','日記及保留資料'],...roles().map(r=>['lib:'+r,roleName(r)+'｜字卡庫'])];
 choose(items,'選擇要備份的資料',keys=>{const out={app:'ditto-own',v:3,createdAt:new Date().toISOString(),has:keys,libs:{}};for(const k of keys){if(k.startsWith('lib:')){const r=k.slice(4);out.libs[r]={name:roleName(r),groups:D.groups.filter(g=>g.r===r),cards:D.cards.filter(c=>c.r===r)}}else if(k==='diary')out.milkArchive=D.milkArchive||{};else out[k]=D[k]}download('ditto-selected-backup.json',JSON.stringify(out))});
}
function exportMilk(){
 const items=[];const contacts=friends();
 for(const c of contacts){items.push([`chat:${c.id}`,`聊天記錄｜${c.name}`],[`cards:${c.id}`,`字卡庫｜${c.name}`],[`diary:${c.id}`,`日記｜${c.name}`]);}
 items.push(['settings','設定與外觀'],['extras','其他資料（表情包、信件、紀念日、媒體）']);
 choose(items,'匯出 Milk 相容備份',keys=>{
  const base=D.milkArchive?.base?structuredClone(D.milkArchive.base):{type:'chatapp-backup-v4',formatVersion:4,appName:'ChatApp',timestamp:new Date().toISOString(),sessionId:'',appPrefix:milkPrefix,modules:{inclCustom:true,inclDg:true,inclAnn:true,inclMsgs:true,inclThemes:true,inclStickers:true,inclSet:true},mediaStore:{},localforage:{},localStorage:{}};
  const lf=base.localforage||(base.localforage={}), archivedLf=D.milkArchive?.base?.localforage||{};
  const oldNames=D.milkArchive?.sessionNames||[];
  const oldIds=[...new Set([...(lf.CHAT_APP_V3_sessionList||[]).map(x=>x.id),...oldNames.map(x=>x.id)])];
  for(const sid of oldIds)for(const suffix of milkSuffixes)delete lf[`${milkPrefix}${sid}_${suffix}`];
  let sessions=[];
  for(const c of contacts){const selected=keys.some(k=>k.endsWith(':'+c.id));if(!selected)continue;
   const old=oldNames.find(x=>x.contactId===c.id);
   const sid=old?.id||c.id.replace(/[^a-zA-Z0-9_-]/g,'_');sessions.push({id:sid,name:c.name,createdAt:Date.now()});
   const put=(suffix,val)=>lf[`${milkPrefix}${sid}_${suffix}`]=val;
   if(keys.includes(`chat:${c.id}`))put('chatMessages',D.msgs.filter(m=>m.c===c.id).map(m=>({id:m.id,sender:m.who==='me'?(D.s.me||'我'):c.name,text:m.text,timestamp:new Date(m.at).toISOString(),status:m.read?'read':'sent',favorited:!!m.favorited,type:m.milkType||'normal',note:m.milkNote??null,replyTo:m.q||null})));
   if(keys.includes(`cards:${c.id}`)){const gs=D.groups.filter(g=>g.r===c.id),cs=D.cards.filter(x=>x.r===c.id);put('customReplies',cs.map(x=>x.t));put('customReplyGroups',gs.map(g=>({id:Date.now()+Math.random(),name:g.n,color:'#777777',disabled:!!g.off,items:cs.filter(x=>x.g===g.n).map(x=>x.t)})));}
   if(keys.includes(`diary:${c.id}`))put('moodCalendar',D.milkArchive?.diaries?.[old?.id||sid]||{});
   if(keys.includes('settings'))put('chatSettings',{partnerName:c.name,myName:D.s.me||'我',isDarkMode:D.s.theme==='dark',soundEnabled:D.s.sound!==false,replyEnabled:true,fontSize:D.s.size||13});
   if(keys.includes('extras'))for(const suffix of milkSuffixes.filter(x=>!['chatMessages','chatSettings','customReplies','customReplyGroups','moodCalendar'].includes(x))){const val=archivedLf[`${milkPrefix}${sid}_${suffix}`];if(val!==undefined)put(suffix,val);}
   if(keys.includes('settings')){const media=(data,key)=>{if(!data)return null;const ref='ditto_'+sid+'_'+key;base.mediaStore[ref]=data;return {__mRef:ref};};if(D.s.meAv)put('myAvatar',media(D.s.meAv,'my'));if(c.av)put('partnerAvatar',media(c.av,'partner'));}
  }
  lf.CHAT_APP_V3_sessionList=sessions;lf.CHAT_APP_V3_lastSessionId=sessions[0]?.id||'';
  base.type='chatapp-backup-v4';base.formatVersion=4;base.appName='ChatApp';base.timestamp=new Date().toISOString();base.appPrefix=milkPrefix;base.sessionId=sessions[0]?.id||'';
  base.modules={inclCustom:keys.some(k=>k.startsWith('cards:')),inclDg:keys.some(k=>k.startsWith('diary:')),inclAnn:!!keys.includes('extras'),inclMsgs:keys.some(k=>k.startsWith('chat:')),inclThemes:!!keys.includes('settings'),inclStickers:!!keys.includes('extras'),inclSet:!!keys.includes('settings')};
  download('ditto-milk-compatible-v4.json',JSON.stringify(base));
 });
}
/* 設定 */
function set(k,v){D.s[k]=v;save('s');if(['auto','aMin','aMax'].includes(k))plan();theme()}
const sw=(k,t)=>el('label',{className:'field sw'},t,el('input',{type:'checkbox',checked:D.s[k],onchange:async e=>{const on=e.target.checked;if(k==='notify'&&on&&(!window.Notification||await Notification.requestPermission()!=='granted')){e.target.checked=false;return toast('系統未允許通知（iPhone 需先加到主畫面）')}if(k==='keepAlive'&&on){if(!navigator.wakeLock?.request){e.target.checked=false;return toast('此瀏覽器不支援螢幕喚醒鎖定')}try{window._dittoWake=await navigator.wakeLock.request('screen')}catch{e.target.checked=false;return toast('設備未允許保持喚醒')}}if(k==='keepAlive'&&!on){window._dittoWake?.release?.();window._dittoWake=null}set(k,on)}}));
const fld=(k,t,type='text')=>el('label',{className:'field'},t,el(type==='area'?'textarea':'input',{...(type!=='area'&&{type}),value:D.s[k],onchange:e=>set(k,type==='number'?Math.max(0,+e.target.value||0):e.target.value)}));
const pic=(k,t)=>el('div',{className:'chips'},btn('上傳'+t,()=>file('image/*',v=>{set(k,v);toast('已更新')})),btn('清除'+t,()=>set(k,'')));
const pair=(...x)=>el('div',{className:'pair'},x);
const pages={
 reply:['回覆',()=>[pair(fld('min','最短延遲（秒）','number'),fld('max','最長延遲（秒）','number')),sw('auto','主動發訊息'),pair(fld('aMin','最短間隔（分）','number'),fld('aMax','最長間隔（分）','number')),pair(sw('seen','已讀不回'),fld('seenP','機率 %','number')),pair(sw('quote','引用回覆'),fld('quoteP','機率 %','number')),pair(sw('join','連句'),sw('notify','通知'))]],
 look:['外觀設定',()=>[el('div',{className:'chips'},Object.keys(PAL).map(n=>btn(n,()=>{set('palette',n);render()},'chip'+(D.s.palette===n?' on':''))),btn('音效設定',()=>{view='sound';render()})),el('label',{className:'field'},'主題',el('select',{onchange:e=>set('theme',e.target.value)},[['auto','跟隨系統'],['light','日'],['dark','夜']].map(([v,t])=>el('option',{value:v,selected:D.s.theme===v},t)))),pair(sw('showName','名稱'),sw('showAv','頭像'),sw('time','點擊看時間'),sw('read','已讀')),fld('me','我的名稱'),pic('meAv','我的頭像'),pic('bg','聊天背景'),pair(fld('readText','已讀文字'),fld('typing','輸入中文字')),pair(fld('size','字體大小','number'),fld('font','字體名稱')),fld('fontUrl','字體檔案網址'),fld('css','自訂 CSS（氣泡用 .bubble、.me .bubble）','area'),fld('cssUrl','CSS 網址')]],
 sound:['音效',()=>[pair(sw('sound','音效'),sw('rand','隨機播放')),D.sounds.map(x=>el('div',{className:'item'+(x.on?'':' off')},el('span',{},x.name),btn('試聽',()=>new Audio(x.src).play()),btn(x.on?'停用':'啟用',()=>{x.on=!x.on;save('sounds');render()}),btn('刪除',()=>{D.sounds=D.sounds.filter(y=>y!==x);save('sounds');render()}))),btn('上傳音效',()=>file('audio/*',(src,name)=>{D.sounds.push({src,name,on:true});save('sounds');render()}))]],
 data:['資料管理',()=>[el('h3',{},'備份與恢復'),el('p',{className:'meta'},'備份文件會下載到設備；全量備份包含本網站目前保存的全部資料。'),el('div',{className:'chips'},btn('選擇資料備份',exportSelected),btn('全量備份',exportDitto),btn('導入備份',importData)),el('hr'),el('h3',{},'設備與通知'),sw('notify','允許通知（需授予系統權限）'),sw('keepAlive','保持螢幕喚醒（僅在頁面前景有效）'),el('p',{className:'meta'},'手機系統可能暫停背景網頁；網站無法自行申請永久後台執行權限，亦不會播放隱藏音訊冒充保活。通知權限不代表關閉網站後一定能收到推送。'),el('hr'),el('h3',{},'清除資料'),el('p',{className:'meta'},'清除後會刪除本網站本機保存的全部資料，並恢復初始狀態。'),btn('清除網站全部資料',async()=>{if(confirm('確定清除網站的所有資料？此操作無法復原。建議先下載全量備份。')){await tx('readwrite',o=>o.clear());location.reload()}})]]};
function theme(){const s=D.s,r=document.documentElement;r.classList.toggle('dark',s.theme==='dark'||s.theme==='auto'&&matchMedia('(prefers-color-scheme:dark)').matches);r.style.setProperty('--size',(s.size||13)+'px');
 let css=s.cssUrl?`@import url(${JSON.stringify(s.cssUrl)});\n`:'';const c=(PAL[s.palette]||PAL.霧砂)[r.classList.contains('dark')?1:0].split(' ');
 css+=':root,:root.dark{'+['bg','soft','fg','me','meFg','ta','taFg'].map((k,i)=>`--${k}:#${c[i]}`).join(';')+'}';if(s.fontUrl)css+=`@font-face{font-family:UserFont;src:url(${JSON.stringify(s.fontUrl)})}`;
 const f=s.fontUrl?'UserFont':s.font;if(f)css+=`:root{--font:${JSON.stringify(f)},"Songti SC","SimSun","Noto Serif SC",serif}`;$('#user-css').textContent=css+s.css}
function render(){const a=$('#app'),old=a.querySelector('.scroll')?.scrollTop;theme();
 if(view==='home'){const d=new Date(),p=n=>String(n).padStart(2,'0'),c=who(D.s.cur);
  a.replaceChildren(el('div',{className:'top'},el('div',{},el('time',{id:'clock'},`${p(d.getHours())}:${p(d.getMinutes())}`),el('small',{},`${d.getFullYear()}.${p(d.getMonth()+1)}.${p(d.getDate())}`)),
   btn(c?.name||'＋',()=>friends().length?sheet(friends().map(x=>person(x,()=>{close();talk(x.id)}))):(view='book',render()),'pill')),
  el('nav',{className:'home'},[['chat','聊天','chat'],['cards','字卡庫','reply'],['book','通訊錄','group'],['look','外觀設定','look'],['data','資料管理','data']].map(([v,t,i])=>btn([el('b',{},solid(i)),t],()=>{view=v==='chat'?(friends().length?'list':'book'):v;render()},'ico'))),
  el('div',{className:'sign'},el('span',{},'DITTO'),el('i',{},'in my dreams')));return}
 a.replaceChildren(...view==='chat'?chat():view==='cards'?cards():view==='book'?book():view==='list'?rooms():[head(pages[view][0]),el('div',{className:'scroll'},pages[view][1]())]);
 if(view!=='chat'&&old)a.querySelector('.scroll').scrollTop=old}
(async()=>{try{await open();D={};for(const k in DEF){const v=await tx('readonly',o=>o.get(k));D[k]=v??structuredClone(DEF[k])}D.s={...DEF.s,...D.s};if(!D.s.v13){if(D.s.size===16)D.s.size=13;D.s.v13=1;await save('s')}
 if(!D.contacts.length){D.contacts=[{id:'c0',name:D.s.ta==='對方'?'夢角':D.s.ta,av:D.s.taAv,ok:true},...D.members.map(m=>({...m,ok:true,group:true}))];D.members=[]}
 D.contacts.forEach(c=>{if(c.name==='對方')c.name='夢角'});if(D.s.typing==='對方正在輸入…')D.s.typing='夢角正在輸入…';
 const F=friends().length?friends():D.contacts;D.s.cur||=F[0].id;D.msgs.forEach(m=>m.c||=D.s.group?'group':F[0].id);
 const oc=D.cards.filter(c=>!c.r),og=D.groups.filter(g=>!g.r);if(oc.length||og.length){D.cards=D.cards.filter(c=>c.r);D.groups=D.groups.filter(g=>g.r);for(const f of F){D.cards.push(...oc.map((c,i)=>({...c,id:f.id+'-'+i,r:f.id})));D.groups.push(...og.map(g=>({...g,r:f.id})))}}
 await save('contacts','members','s','msgs','cards','groups');
 setInterval(()=>{const t=$('#clock');if(t){const v=new Date().toTimeString().slice(0,5);if(t.textContent!==v)render()}},1000);if(D.s.auto&&!D.meta.next)plan();render();setInterval(tick,500);matchMedia('(prefers-color-scheme:dark)').onchange=theme;navigator.storage?.persist?.();navigator.serviceWorker?.register('sw.js').catch(()=>{});document.addEventListener('visibilitychange',async()=>{if(!document.hidden&&D?.s?.keepAlive&&navigator.wakeLock&&!window._dittoWake){try{window._dittoWake=await navigator.wakeLock.request('screen')}catch{}}})}catch{toast('無法開啟本機儲存')}})();
