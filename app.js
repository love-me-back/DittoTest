'use strict';
const DEF={s:{min:2,max:8,auto:false,aMin:10,aMax:60,seen:false,seenP:30,quote:true,quoteP:20,join:false,notify:false,sound:true,rand:false,group:false,theme:'auto',showName:true,showAv:true,time:true,read:true,readText:'已讀',typing:'夢角正在輸入…',size:13,font:'',fontUrl:'',css:'',cssUrl:'',palette:'霧砂',cur:'',me:'我',ta:'夢角',meAv:'',taAv:'',bg:''},cards:[],groups:[],msgs:[],members:[],contacts:[],sounds:[],meta:{next:0,due:0},milk:null,tw:{}};
/* 每組：背景,卡片,文字,我的泡,我的字,對方泡,對方字 */
const PAL={霧砂:['d9d9dc e8e8ea 20282a 646060 ffffff a89789 20282a','20282a 2d3639 dadadc a89789 20282a 646060 ffffff'],
霧砂二:['8d909b d9d9dc 171d1f 20282a ffffff d9d9dc 20282a','646060 767272 f2f2f2 8d909b 171d1f 20282a ffffff'],
晴雨:['d0e1f5 ffffff 1f332e 3d6b57 ffffff ffffff 1f332e','000000 242c33 d3dfdd 2f4a47 d3dfdd 242c33 d3dfdd'],
社團室:['ebe9e4 f6f5f2 342d25 4f532c ffffff d9cfba 342d25','242c33 3b4950 dfe6e8 94a4ab 242c33 3b4950 dfe6e8'],
灰紫:['c9c8cd e8e8ea 25241d a5aec3 25241d b7a8ab 25241d','25241d 35342c e4e2e2 a99da0 25241d 666466 ffffff'],
灰紫二:['a5aec3 cbcace 25241d 25241d ffffff cbcace 25241d','666466 77757a f2f2f2 a5aec3 25241d 25241d ffffff']};
let role='me',D,db,view='home',cur='全部',q='',sort='new',picked=null,typing=false,timer;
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
function push(m){D.msgs.push({id:Date.now()+Math.random(),at:Date.now(),c:thread(),...m});const x=D.msgs.at(-1);if(x.who==='ta')x.seen=view==='chat'&&x.c===thread()&&!document.hidden;fresh.add(x.id);save('msgs');if(view==='chat')refreshChat();else if(view==='list')render()}
function reply(c=thread(),quiet){const ids=(c==='group'?friends().filter(x=>x.group).map(x=>x.id):who(c)?[c]:[]).filter(id=>pool(id).length);if(!ids.length){if(!quiet)toast('夢角的字卡庫沒有可用的字卡');return}
 const n=1+(Math.random()*3|0),line=D.meta.q||=[];let t=Math.max(Date.now(),...line.filter(x=>x.c===c).map(x=>x.at));
 const mine=D.msgs.filter(x=>x.c===c&&x.who==='me').slice(-10);
 for(let i=0;i<n;i++){const r=rnd(ids),m={who:'ta',c,text:compose(r)};if(c==='group')m.by=r;
  if(i===0&&D.s.quote&&mine.length&&chance(D.s.quoteP))m.q=rnd(mine).text;
  // 停頓（不顯示輸入中）→ 打字（字越多越久，偶爾猶豫一下）→ 送出
  const show=t+(i?500+Math.random()*2000:0),typed=(i?900:500)+Math.random()*1300+Math.min(m.text.length*90,3200)+(chance(18)?1200+Math.random()*1800:0);
  t=show+typed;line.push({c,m,show,at:t})}
 read(c);save('meta','msgs');tick()}
function deliver(n){if(window._rcUserTurn?.())return;const line=D.meta.q||[],i=line.findIndex(x=>x.at<=n);if(i<0)return;const [x]=line.splice(i,1);
 // 網頁被暫停過的話，後面的訊息順延，回來仍是一則一則出現
 const late=n-x.at;if(late>1000)line.forEach(y=>{if(y.c===x.c){y.show+=late;y.at+=late}});save('meta');
 if(x.c!=='group'&&!who(x.c))return;read(x.c);
 push(x.m);if(!line.some(y=>y.c===x.c)&&x.c===thread())window._rcDreamDone?.();beep();notify(sender(x.m).name,x.m.text)}
const dots=()=>{const t=(D.s.typing||'').replace(/[….。．\s]+$/,'');return t||D.s.typing?[el('span',{className:'wave'},[...t].map((ch,i)=>el('i',{style:`animation-delay:${i*.09}s`},ch===' '?'\u00a0':ch))),el('span',{className:'dots'},el('b'),el('b'),el('b'))]:[]};
const read=c=>D.msgs.forEach(x=>{if(x.c===c&&x.who==='me')x.read=true});
function trigger(){if(D.meta.due)return;D.meta.auto=false;
 D.meta.to=thread();D.meta.due=Date.now()+between(D.s.min,D.s.max)*1000;save('meta');tick()}
function plan(){D.meta.next=D.s.auto?Date.now()+between(D.s.aMin,D.s.aMax)*60000:0;save('meta')}
function tick(){const n=Date.now(),m=D.meta;if(m.due&&n>=m.due){m.due=0;save('meta');if(m.auto&&D.s.seen&&chance(D.s.seenP)){read(m.to);save('msgs');if(view==='chat')refreshChat()}else if(m.to===thread())window.simulateReply();else reply(m.to)}
 D.contacts.forEach(c=>{if(!c.ok&&n>=c.at){c.ok=true;D.s.cur||=c.id;save('contacts','s');toast(c.name+' 通過了你的好友申請');if(view==='book')render()}});if(D.s.auto&&m.next&&n>=m.next){plan();reply(thread(),true)}
 deliver(n);const t=!window._rcUserTurn?.()&&((!!m.due&&m.to===thread())||(m.q||[]).some(x=>x.c===thread()&&x.show<=Date.now()&&x.at>Date.now()));if(t!==typing){typing=t;const e=$('.typing');if(e)e.replaceChildren(...(t?dots():[]));const l=$('.scroll');if(view==='chat'&&t&&l)l.scrollTop=l.scrollHeight}}
// 每次发送后重新倒数，时间到梦角自动回复（反向模式由字卡模块安排）
function send(text){if(!text.trim())return;push({who:'me',text:text.trim()});beep();if(window.reverseOn?.())return;D.meta.to=thread();D.meta.due=Date.now()+between(D.s.min,Math.max(D.s.min,D.s.max))*1000;D.meta.auto=true;save('meta')}
const sender=m=>m.who==='me'?{name:D.s.me,av:D.s.meAv}:who(m.by||m.c)||{name:D.s.ta,av:D.s.taAv};
function addCards(text,group,r){const have=new Set(D.cards.filter(c=>c.r===r).map(c=>c.t));let n=0;groupsOf(r);for(let line of text.split(/\r?\n/)){line=line.trim();const g=line.match(/^【(.+)】$/);if(g){group=g[1].trim();continue}if(!line||have.has(line))continue;
 if(!D.groups.some(x=>x.r===r&&x.n===group))D.groups.push({n:group,off:false,r});D.cards.push({id:Date.now()+Math.random(),t:line,g:group,r,off:false});have.add(line);n++}save('cards','groups');return n}
function menu(m,row){const meta=row.querySelector('.meta');if(D.s.time&&meta)meta.hidden=false;
 sheet(el('div',{className:'chips'},btn('复制',()=>copyMessage(m)),btn('转寄',()=>forward(m)),m.who==='me'&&btn('加入字卡庫',()=>ask('修改後加入',m.text,v=>sheet(el('div',{className:'chips'},groupsOf('me').map(g=>btn(g.n,()=>{close();toast(addCards(v,g.n,'me')?'已加入我的字卡庫':'字卡已存在')})))),true)),
 D.s.time&&btn('只看時間',close),btn('刪除這則',()=>{D.msgs=D.msgs.filter(x=>x!==m);save('msgs');close();refreshChat()})))}
const stamp=at=>{const d=new Date(at),t=d.toTimeString().slice(0,5);return d.toDateString()===new Date().toDateString()?t:`${d.getMonth()+1}/${d.getDate()}`};
function rooms(){const last=id=>D.msgs.findLast(m=>m.c===id),all=friends().map(c=>({id:c.id,c}));if(friends().some(c=>c.group))all.push({id:'group',c:{name:'群聊'}});
 all.sort((a,b)=>(last(b.id)?.at||0)-(last(a.id)?.at||0));
 return [head('聊天'),el('div',{className:'scroll'},all.map(({id,c})=>{const m=last(id),n=D.msgs.filter(x=>x.c===id&&x.seen===false).length;
  return btn([face(c,'av xl'),el('span',{},el('b',{},c.name),el('small',{className:'meta one'},m?m.text||(m.img?'[圖片]':''):'')),m?el('span',{className:'side'},el('small',{className:'meta'},stamp(m.at)),n?el('em',{},n):el('small',{className:'meta'},m.who==='me'?(m.read?'已讀':'未讀'):'已讀')):''],
  ()=>{D.s.group=id==='group';if(!D.s.group)D.s.cur=id;save('s');view='chat';render()},'item room')}))]}
function chat(){const s=D.s,list=el('div',{className:'scroll'});if(D.msgs.some(m=>m.c===thread()&&m.seen===false)){D.msgs.forEach(m=>{if(m.c===thread())delete m.seen});save('msgs')}if(s.bg)list.style.backgroundImage=`url("${s.bg}")`;
 const all=D.msgs.filter(x=>x.c===thread()&&(!window.shown||shown(x))),at=focusId===null?-1:all.findIndex(x=>x.id===focusId),from=at<0?Math.max(0,all.length-300):Math.max(0,Math.min(at-20,all.length-300));
 for(const m of all.slice(from,from+300)){const w=sender(m),mine=m.who==='me',av=el('i',{className:'av'});if(w.av)av.style.backgroundImage=`url("${w.av}")`;
  if(m.x?.deletedBy==='dream'){list.append(el('small',{className:'meta sys'},(who(m.c)?.name||'梦角')+' 删除了一条消息'));continue}
  if(m.raw?.sender==='system'){list.append(el('small',{className:'meta sys'},m.text));continue}
  const row=el('div',{className:'row'+(mine?' me':'')+(fresh.has(m.id)?' rise':'')});if(fresh.has(m.id))setTimeout(()=>fresh.delete(m.id),900);if(m.id===focusId)row.classList.add('hitrow');const note=mine&&s.read&&m.read?s.readText:'';
  row.append(...[s.showAv&&av,el('div',{className:'col'},s.showName&&el('small',{className:'meta'},w.name),m.fwd&&el('small',{className:'meta'},'↪ 转寄'),window.rcLabel?.(m)&&el('small',{className:'meta'},rcLabel(m)),m.q&&el('div',{className:'quote'},m.q),
  btn([picture(m),m.text||(m.img?'':m.raw?.type==='music-invite'?'[聽歌邀請]':'')].filter(Boolean),()=>menu(m,row),'bubble'),el('small',{className:'meta',hidden:true},new Date(m.at).toLocaleString('zh-Hant',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'})),note&&el('small',{className:'meta'},note))].filter(Boolean));list.append(row)}
 const input=el('input',{enterKeyHint:'send',value:chat.draft||'',oninput:()=>chat.draft=input.value,onkeydown:e=>{if(e.key==='Enter'&&!e.isComposing)go()}});
 const go=()=>launch(input,input.value);
 const c=who(s.cur),av=face(c||{});
 setTimeout(()=>{const hit=list.querySelector('.hitrow');if(hit){hit.scrollIntoView({block:'center'});focusId=null}else list.scrollTop=list.scrollHeight});
 const top=head(s.group?'群聊':c?.name||'聊天',s.showAv&&!s.group&&av);top.classList.add('chathead');top.append(...chatTools());
 return [top,list,el('div',{className:'typing','ariaLive':'polite'},typing?dots():[]),el('footer',{},btn(icon('speak'),trigger,'b'),input,btn(icon('send'),go,'b'))]}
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
function cards(){if(!roles().includes(role))role='me';const gs=groupsOf(role);if(cur!=='全部'&&!gs.some(x=>x.n===cur))cur='全部';
 const list=el('div'),shown=()=>{const a=D.cards.filter(c=>c.r===role&&(cur==='全部'||c.g===cur)&&c.t.includes(q));return sort==='az'?a.sort((x,y)=>x.t.localeCompare(y.t,'zh')):a.reverse()};
 const done=()=>{save('cards','groups');close();render()};
 const moveTo=ids=>sheet(roles().map(r=>[el('h3',{},roleName(r)),el('div',{className:'chips'},groupsOf(r).map(g=>btn(g.n,()=>{let skip=0;D.cards.filter(c=>ids.has(c.id)).forEach(c=>{if(D.cards.some(x=>x!==c&&x.r===r&&x.t===c.t))return skip++;c.r=r;c.g=g.n});picked=null;done();if(skip)toast(`${skip} 張重複，未移動`)})))]));
 const one=c=>sheet(el('div',{className:'chips'},btn('編輯',()=>ask('字卡',c.t,v=>{if(D.cards.some(x=>x!==c&&x.r===role&&x.t===v))return toast('字卡已存在');c.t=v;done()})),btn('移動',()=>moveTo(new Set([c.id]))),btn(c.off?'取消屏蔽':'屏蔽',()=>{c.off=!c.off;done()}),btn('刪除',()=>{D.cards=D.cards.filter(x=>x!==c);done()})));
 const draw=()=>list.replaceChildren(...shown().map(c=>btn([picked&&el('b',{},picked.has(c.id)?'●':'○'),el('span',{},c.t),el('small',{className:'meta'},c.g)].filter(Boolean),()=>{if(!picked)return one(c);picked.has(c.id)?picked.delete(c.id):picked.add(c.id);draw()},'item'+(c.off?' off':''))));
 draw();const g=gs.find(x=>x.n===cur),first=(g||gs[0]).n,bulk=fn=>picked.size?fn():toast('尚未選取');
 const tools=picked?[btn('全選',()=>{shown().forEach(c=>picked.add(c.id));draw()}),btn('移動',()=>bulk(()=>moveTo(picked))),btn('屏蔽／恢復',()=>bulk(()=>{D.cards.forEach(c=>{if(picked.has(c.id))c.off=!c.off});done()})),btn('刪除',()=>bulk(()=>{D.cards=D.cards.filter(c=>!picked.has(c.id));picked=null;done()})),btn('完成',()=>{picked=null;render()})]
 :[btn('新增',()=>ask('每行一張，【分組名稱】切換分組','',v=>{toast(`新增 ${addCards(v,first,role)} 張`);render()},true)),btn('批量管理',()=>{picked=new Set();render()}),btn(sort==='new'?'最新':'筆畫／字母',()=>{sort=sort==='new'?'az':'new';render()}),
 btn('匯入',()=>file('.txt',t=>{toast(`匯入 ${addCards(t,first,role)} 張`);render()},true)),btn('匯出',()=>download(`${roleName(role)}-字卡庫.txt`,gs.map(x=>`【${x.n}】\n`+D.cards.filter(c=>c.r===role&&c.g===x.n).map(c=>c.t).join('\n')).join('\n'))),
 g&&btn(g.off?'恢復分組':'屏蔽分組',()=>{g.off=!g.off;done()}),g&&gs.length>1&&btn('刪除分組',()=>{if(confirm('連同字卡一起刪除？')){D.groups=D.groups.filter(x=>x!==g);D.cards=D.cards.filter(c=>c.r!==role||c.g!==g.n);done()}})].filter(Boolean);
 const chip=(t,on,fn)=>btn(t,fn,'chip'+(on?' on':''));
 return [head('字卡庫',btn('回覆設定',()=>{view='reply';render()})),el('div',{className:'scroll'},
 el('div',{className:'chips'},roles().map(r=>chip(roleName(r),r===role,()=>{role=r;cur='全部';picked=null;render()}))),el('input',{className:'search',placeholder:'搜尋',value:q,oninput:e=>{q=e.target.value;draw()}}),
 el('div',{className:'chips'},['全部',...gs.map(x=>x.n)].map(n=>chip(n,n===cur,()=>{cur=n;picked=null;render()})),btn('＋',()=>ask('分組名稱','',v=>{if(v!=='全部'&&!gs.some(x=>x.n===v))D.groups.push({n:v,off:false,r:role});done()}))),el('div',{className:'chips'},tools),list)]}
/* 備份 */
const PARTS={tw:'Twitto',s:'設定與外觀',contacts:'聯絡人',msgs:'聊天記錄',sounds:'音效'};
function choose(items,label,done){const boxes=items.map(([k,t])=>[k,el('input',{type:'checkbox',checked:true}),t]);
 sheet(el('label',{className:'field sw'},'全選',el('input',{type:'checkbox',checked:true,onchange:e=>boxes.forEach(b=>b[1].checked=e.target.checked)})),boxes.map(([,i,t])=>el('label',{className:'field sw'},t,i)),
 btn(label,()=>{const k=boxes.filter(b=>b[1].checked).map(b=>b[0]);if(!k.length)return toast('尚未選取');close();done(k)}))}
const exportData=()=>choose([...Object.entries(PARTS),...roles().map(r=>['lib:'+r,roleName(r)+'的字卡庫'])],'匯出',keys=>{const out={app:'ditto-own',v:2,contacts:D.contacts,has:keys,libs:{}};
 for(const k of keys){if(k.startsWith('lib:')){const r=k.slice(4);out.libs[r]={name:roleName(r),groups:D.groups.filter(g=>g.r===r),cards:D.cards.filter(c=>c.r===r)}}else if(k!=='contacts')out[k]=D[k]}
 download('ditto-backup.json',JSON.stringify(out))});
const importData=()=>file('.json',async t=>{try{const b=JSON.parse(t.replace(/^\uFEFF/,''));if(isMilk(b))return await importMilk(b);if(b.app!=='ditto-own')throw 0;
 if(b.v===1){if(!confirm('舊版備份會覆蓋全部資料，繼續？'))return;await tx('readwrite',o=>{let r;for(const k in DEF)r=o.put(b.data[k]??structuredClone(DEF[k]),k);return r});return location.reload()}
 if(b.v!==2||!Array.isArray(b.has))throw 0;
 choose(b.has.map(k=>[k,PARTS[k]||b.libs[k.slice(4)].name+'的字卡庫']),'匯入並覆蓋所選',async keys=>{const map={me:'me',group:'group'};
  const link=id=>{if(map[id])return map[id];const c=b.contacts.find(x=>x.id===id);if(!c)return id;const own=who(id)||D.contacts.find(x=>x.name===c.name);if(!own)D.contacts.push(c);return map[id]=own?own.id:id};
  if(keys.includes('contacts'))b.contacts.forEach(c=>{const id=link(c.id);Object.assign(who(id),c,{id})});
  if(keys.includes('s'))D.s={...DEF.s,...b.s,cur:link(b.s.cur)};
  if(keys.includes('sounds'))D.sounds=b.sounds;
  if(keys.includes('msgs'))D.msgs=b.msgs.map(m=>({...m,c:link(m.c),by:m.by&&link(m.by)}));
  for(const k of keys.filter(k=>k.startsWith('lib:'))){const lib=b.libs[k.slice(4)],r=link(k.slice(4));D.groups=D.groups.filter(g=>g.r!==r).concat(lib.groups.map(g=>({...g,r})));D.cards=D.cards.filter(c=>c.r!==r).concat(lib.cards.map(c=>({...c,r})))}
  D.meta.due=0;await save(...Object.keys(DEF));location.reload()})}catch{toast('匯入失敗，檔案格式不符')}},true);
/* 設定 */
function set(k,v){D.s[k]=v;save('s');if(['auto','aMin','aMax'].includes(k))plan();theme()}
const sw=(k,t)=>el('label',{className:'field sw'},t,el('input',{type:'checkbox',checked:D.s[k],onchange:async e=>{const on=e.target.checked;if(k==='notify'&&on&&(!window.Notification||await Notification.requestPermission()!=='granted')){e.target.checked=false;return toast('系統未允許通知（iPhone 需先加到主畫面）')}set(k,on)}}));
const fld=(k,t,type='text')=>el('label',{className:'field'},t,el(type==='area'?'textarea':'input',{...(type!=='area'&&{type}),value:D.s[k],onchange:e=>set(k,type==='number'?Math.max(0,+e.target.value||0):e.target.value)}));
const pic=(k,t)=>el('div',{className:'chips'},btn('上傳'+t,()=>file('image/*',v=>{set(k,v);toast('已更新')})),btn('清除'+t,()=>set(k,'')));
const pair=(...x)=>el('div',{className:'pair'},x);
const pages={
 reply:['回覆',()=>[pair(fld('min','最短延遲（秒）','number'),fld('max','最長延遲（秒）','number')),sw('auto','主動發訊息'),pair(fld('aMin','最短間隔（分）','number'),fld('aMax','最長間隔（分）','number')),pair(sw('seen','已讀不回'),fld('seenP','機率 %','number')),pair(sw('quote','引用回覆'),fld('quoteP','機率 %','number')),pair(sw('join','連句'),sw('notify','通知'))]],
 look:['外觀設定',()=>[el('div',{className:'chips'},Object.keys(PAL).map(n=>btn(n,()=>{set('palette',n);render()},'chip'+(D.s.palette===n?' on':''))),btn('音效設定',()=>{view='sound';render()})),el('label',{className:'field'},'主題',el('select',{onchange:e=>set('theme',e.target.value)},[['auto','跟隨系統'],['light','日'],['dark','夜']].map(([v,t])=>el('option',{value:v,selected:D.s.theme===v},t)))),pair(sw('showName','名稱'),sw('showAv','頭像'),sw('time','點擊看時間'),sw('read','已讀')),fld('me','我的名稱'),pic('meAv','我的頭像'),pic('bg','聊天背景'),pair(fld('readText','已讀文字'),fld('typing','輸入中文字')),pair(fld('size','字體大小','number'),fld('font','字體名稱')),fld('fontUrl','字體檔案網址'),fld('css','自訂 CSS（氣泡用 .bubble、.me .bubble）','area'),fld('cssUrl','CSS 網址')]],
 sound:['音效',()=>[pair(sw('sound','音效'),sw('rand','隨機播放')),D.sounds.map(x=>el('div',{className:'item'+(x.on?'':' off')},el('span',{},x.name),btn('試聽',()=>new Audio(x.src).play()),btn(x.on?'停用':'啟用',()=>{x.on=!x.on;save('sounds');render()}),btn('刪除',()=>{D.sounds=D.sounds.filter(y=>y!==x);save('sounds');render()}))),btn('上傳音效',()=>file('audio/*',(src,name)=>{D.sounds.push({src,name,on:true});save('sounds');render()}))]],
 data:['資料',()=>[el('div',{className:'chips'},btn('匯出',exportData),btn('匯入',importData),btn('匯出 Milk 格式',exportMilk),
 btn('清空聊天',()=>{if(confirm('刪除所有訊息？')){D.msgs=[];D.meta.due=0;D.meta.q=[];save('msgs','meta');toast('已刪除')}}),btn('重置全部',async()=>{if(confirm('所有資料將永久刪除')){await tx('readwrite',o=>o.clear());location.reload()}}))]]};
function theme(){const s=D.s,r=document.documentElement;r.classList.toggle('dark',s.theme==='dark'||s.theme==='auto'&&matchMedia('(prefers-color-scheme:dark)').matches);r.style.setProperty('--size',(s.size||13)+'px');
 let css=s.cssUrl?`@import url(${JSON.stringify(s.cssUrl)});\n`:'';const c=(PAL[s.palette]||PAL.霧砂)[r.classList.contains('dark')?1:0].split(' ');
 css+=':root,:root.dark{'+['bg','soft','fg','me','meFg','ta','taFg'].map((k,i)=>`--${k}:#${c[i]}`).join(';')+'}';if(s.fontUrl)css+=`@font-face{font-family:UserFont;src:url(${JSON.stringify(s.fontUrl)})}`;
 const f=s.fontUrl?'UserFont':s.font;if(f)css+=`:root{--font:${JSON.stringify(f)},"Songti SC","SimSun","Noto Serif SC",serif}`;$('#user-css').textContent=css+s.css}
function render(){const a=$('#app'),old=a.querySelector('.scroll')?.scrollTop;theme();
 if(view==='home'){const d=new Date(),p=n=>String(n).padStart(2,'0'),c=who(D.s.cur);
  a.replaceChildren(el('div',{className:'top'},el('div',{},el('time',{id:'clock'},`${p(d.getHours())}:${p(d.getMinutes())}`),el('small',{},`${d.getFullYear()}.${p(d.getMonth()+1)}.${p(d.getDate())}`)),
   btn(c?.name||'＋',()=>friends().length?sheet(friends().map(x=>person(x,()=>{close();talk(x.id)}))):(view='book',render()),'pill')),
  homeScreen(),
  el('div',{className:'sign'},el('span',{},'DITTO'),el('i',{},'in my dreams')));return}
 a.replaceChildren(...view==='chat'?chat():view==='cards'?cards():view==='book'?book():view==='list'?rooms():[head(pages[view][0]),el('div',{className:'scroll'},pages[view][1]())]);
 if(view!=='chat'&&old)a.querySelector('.scroll').scrollTop=old}
(async()=>{try{await open();D={};for(const k in DEF){const v=await tx('readonly',o=>o.get(k));D[k]=v??structuredClone(DEF[k])}D.s={...DEF.s,...D.s};if(!D.s.v13){if(D.s.size===16)D.s.size=13;D.s.v13=1;await save('s')}
 if(!D.contacts.length){D.contacts=[{id:'c0',name:D.s.ta==='對方'?'夢角':D.s.ta,av:D.s.taAv,ok:true},...D.members.map(m=>({...m,ok:true,group:true}))];D.members=[]}
 D.contacts.forEach(c=>{if(c.name==='對方')c.name='夢角'});if(D.s.typing==='對方正在輸入…')D.s.typing='夢角正在輸入…';
 const F=friends().length?friends():D.contacts;D.s.cur||=F[0].id;D.msgs.forEach(m=>m.c||=D.s.group?'group':F[0].id);
 const oc=D.cards.filter(c=>!c.r),og=D.groups.filter(g=>!g.r);if(oc.length||og.length){D.cards=D.cards.filter(c=>c.r);D.groups=D.groups.filter(g=>g.r);for(const f of F){D.cards.push(...oc.map((c,i)=>({...c,id:f.id+'-'+i,r:f.id})));D.groups.push(...og.map(g=>({...g,r:f.id})))}}
 await save('contacts','members','s','msgs','cards','groups');
 setInterval(()=>{const t=$('#clock');if(t){const v=new Date().toTimeString().slice(0,5);if(t.textContent!==v)render()}},1000);if(D.s.auto&&!D.meta.next)plan();render();setInterval(tick,250);matchMedia('(prefers-color-scheme:dark)').onchange=theme;navigator.storage?.persist?.();navigator.serviceWorker?.register('sw.js').catch(()=>{})}catch{toast('無法開啟本機儲存')}})();
