/* 把反向字卡模块接到本版：它需要的挂载点、资料与发送接口 */
const customEmojis=[],customPokes=[];
const reverseOn=()=>!!window.ReverseCards?.isEnabled();
window._rcSessionStorageKey=k=>k+'_'+(window.SESSION_ID||'');
const toChat=m=>({id:m.id,sender:m.who==='me'?'user':sender(m).name,text:m.text,timestamp:new Date(m.at),image:m.img&&media(m.img),status:m.who==='me'?(m.read?'read':'sent'):'received',...m.x});
Object.defineProperty(window,'messages',{get:()=>typeof D!=='undefined'&&D.msgs?D.msgs.filter(m=>m.c===thread()).map(toChat):[]});
addMessage=m=>{const{id,sender:from,text,timestamp,image,status,...x}=m,mine=from==='user';
  const n={id:id||Date.now()+Math.random(),at:+new Date(timestamp)||Date.now(),c:thread(),who:mine?'me':'ta',text:text||'',img:image||undefined,seen:mine?undefined:view==='chat',x};
  D.msgs.push(n);fresh.add(n.id);save('msgs');if(view==='chat')refreshChat()};
const renderMessages=()=>{if(view==='chat')refreshChat()},throttledSaveData=()=>save('msgs'),playSound=()=>beep(),showModal=m=>{m.style.display='flex'};
const DOMElements={get chatContainer(){return document.querySelector('#app .scroll')||document.body},get messageInput(){return document.getElementById('message-input')},get imageInput(){return null},
  me:{statusText:document.createElement('span')},partner:{avatar:document.createElement('div'),name:document.createElement('span')}};
window.simulateReply=()=>reply(thread());
window.sendMessage=text=>{const i=document.getElementById('message-input'),v=(typeof text==='string'?text:i.value).trim();if(!v)return;i.value='';push({who:'me',text:v});beep()};
window._rcGetMessageFilters=()=>({userSent:true,systemInterference:true,dreamDeleted:true,...D.s.filters});
window._rcSetMessageFilter=(k,v)=>{set('filters',{...window._rcGetMessageFilters(),[k]:v});if(view==='chat')refreshChat()};
const shown=m=>{const f=window._rcGetMessageFilters();return !(m.x?.deletedBy==='dream'&&!f.dreamDeleted)&&!((m.x?.systemInterference||m.x?.systemTakeover)&&!f.systemInterference)&&!(m.who==='me'&&!m.x?.systemTakeover&&!f.userSent)};
const rcLabel=m=>m.x?.systemTakeover?'系统顶号':m.x?.systemInterference?'系统干预':m.x?.ghostMessage?'幽灵讯息':'';
// 模块的资料存在 localStorage；另存一份进本版资料库，备份时一起带走
function mirrorRc(){const o={};for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(/^rc_/.test(k))o[k]=localStorage.getItem(k)}const s=JSON.stringify(o);if(s!=='{}'&&s!==JSON.stringify(D.tw.rcLocal)){D.tw.rcLocal=o;save('tw')}}
(function(){
  const host=el('div',{id:'rc-host',hidden:true},el('div',{className:'input-area-wrapper'},el('div',{className:'rc-input'},el('textarea',{id:'message-input',rows:1}),btn(el('i',{className:'fas fa-paper-plane'}),()=>window.sendMessage(),'b'))));
  const theme=el('button',{id:'theme-toggle',hidden:true});
  const lib=el('div',{id:'custom-replies-modal',className:'modal'},el('div',{className:'modal-content'},el('div',{className:'modal-title',id:'cr-modal-title'}),el('div',{className:'modal-main-view'}),btn('关闭',()=>{lib.style.display='none'},'chip')));
  document.body.append(host,el('div',{hidden:true},theme),lib);
  let session,ticks=0;
  const start=setInterval(()=>{
    if(!(typeof D!=='undefined'&&D&&D.s&&window.SESSION_ID))return;clearInterval(start);
    if(!Object.keys(localStorage).some(k=>/^rc_/.test(k)))Object.entries(D.tw.rcLocal||{}).forEach(([k,v])=>localStorage.setItem(k,v));
    session=window.SESSION_ID;document.body.append(el('script',{src:'reverse/reverse-cards.js'}));
    setInterval(()=>{const on=view==='chat'&&reverseOn();host.hidden=!on;document.body.classList.toggle('rc-on',on);
      if(window.SESSION_ID!==session){session=window.SESSION_ID;dispatchEvent(new Event('rcSessionReady'))}if(++ticks%40===0)mirrorRc()},250);
  },300);
})();
