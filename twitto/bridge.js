/* 让 Twitto 模块在新 Ditto 上运行：把它需要的资料与界面接到本版 */
var APP_PREFIX='tw_';
const ready=()=>typeof D!=='undefined'&&D&&D.s;
const lib=id=>ready()?pool(id).map(c=>c.t):[];
const libGroups=id=>ready()?D.groups.filter(g=>g.r===id).map(g=>({name:g.n,disabled:!!g.off,items:D.cards.filter(c=>c.r===id&&c.g===g.n&&!c.off).map(c=>c.t)})):[];
Object.defineProperties(window,{
  SESSION_ID:{get:()=>ready()?(who(D.s.cur)?.ok?D.s.cur:friends()[0]?.id):undefined},
  sessionList:{get:()=>ready()?friends().map(c=>({id:c.id,name:c.name,createdAt:0})):[]},
  settings:{get:()=>ready()?{get myName(){return D.s.me},set myName(v){set('me',v)},myStatus:D.s.myStatus||'',partnerName:who(window.SESSION_ID)?.name,replyDelayMin:D.s.min*1000,replyDelayMax:D.s.max*1000,typingIndicatorEnabled:true,typingText:D.s.typing}:{}},
  customReplies:{get:()=>lib(window.SESSION_ID)},
  customReplyGroups:{get:()=>libGroups(window.SESSION_ID)},
  stickerLibrary:{get:()=>[]}
});
function addMessage(m){D.msgs.push({id:m.id||Date.now()+Math.random(),at:+new Date(m.timestamp)||Date.now(),c:window.SESSION_ID,who:m.sender==='user'?'me':'ta',text:m.text||'',img:m.image||undefined,seen:m.sender==='user'?undefined:false});save('msgs')}
const localforage={
  async getItem(k){
    const m=k.match(/^tw_(.+?)_(chatSettings|partnerAvatar|myAvatar|customReplies|customReplyGroups|stickerLibrary|chatMessages)$/);
    if(!m)return ready()&&D.tw[k]?structuredClone(D.tw[k]):null;
    const [,id,f]=m;return f==='chatSettings'?{myName:D.s.me,partnerName:who(id)?.name}:f==='partnerAvatar'?who(id)?.av||null:f==='myAvatar'?D.s.meAv||null:f==='customReplies'?lib(id):f==='customReplyGroups'?libGroups(id):f==='chatMessages'?[]:null;
  },
  async setItem(k,v){
    const m=k.match(/^tw_(.+?)_chatMessages$/);
    if(m){for(const x of v)D.msgs.push({id:x.id,at:+new Date(x.timestamp),c:m[1],who:x.sender==='user'?'me':'ta',text:x.text||'',img:x.image||undefined,seen:x.sender==='user'?undefined:false});return save('msgs')}
    D.tw[k]=v;await save('tw');
  }
};
const showNotification=t=>toast(t);
window._rcTwLocked=()=>false;
function openTwitto(){
  if(!friends().length)return toast('先到通讯录添加梦角');
  const home=document.getElementById('ditto-home-screen');
  home.hidden=false;window.dittoTwitter();
}
{const home=document.getElementById('ditto-home-screen');new MutationObserver(()=>{home.hidden=!home.querySelector('.ditto-page')}).observe(home,{childList:true})}
