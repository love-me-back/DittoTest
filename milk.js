/* 備份互通：讀寫 chatapp-backup-v4 格式的 JSON。
   本版沒有的功能資料整份原樣保存，匯出時放回去，來回不遺失。 */
const MK={type:'chatapp-backup-v4',prefix:'CHAT_APP_V3_'};
const isMilk=b=>b&&b.type===MK.type&&b.localforage;
const parse=v=>{if(typeof v!=='string')return v;try{return JSON.parse(v)}catch{return v}};
const media=(v,store)=>v&&v.__mRef?(store||D.milk?.mediaStore||{})[v.__mRef]||'':typeof v==='string'?v:'';
async function importMilk(b){
  const L=b.localforage,pre=b.appPrefix||MK.prefix,list=parse(L[pre+'sessionList'])||[];
  const ids=[...new Set([...list.map(s=>s.id),...Object.keys(L).filter(k=>k.startsWith(pre)&&k.endsWith('_chatMessages')).map(k=>k.slice(pre.length,-13))])];
  if(!ids.length)return toast('檔案裡沒有聊天資料');
  if(!confirm(`讀到 ${ids.length} 個聊天室。匯入後，相同聊天室的內容會以檔案為準，繼續？`))return;
  const get=(id,k)=>parse(L[pre+id+'_'+k]);let off=parse(b.localStorage?.disabledReplyItems)||[];off=new Set(Array.isArray(off)?off:[]);
  const blank=D.contacts.find(c=>c.id==='c0'&&!D.msgs.some(m=>m.c==='c0')&&!D.cards.some(x=>x.r==='c0'));
  if(blank)D.contacts=D.contacts.filter(c=>c!==blank);
  for(const id of ids){
    const set=get(id,'chatSettings')||{},name=set.partnerName||list.find(s=>s.id===id)?.name||'夢角';
    const old=who(id),c={id,name,av:media(get(id,'partnerAvatar'),b.mediaStore),ok:true,group:old?.group||false};
    old?Object.assign(old,c):D.contacts.push(c);
    D.msgs=D.msgs.filter(m=>m.c!==id);D.cards=D.cards.filter(x=>x.r!==id);D.groups=D.groups.filter(g=>g.r!==id);
    for(const m of get(id,'chatMessages')||[]){
      const x={id:m.id,at:Date.parse(m.timestamp)||Date.now(),c:id,who:m.sender==='user'?'me':'ta',text:m.text||'',raw:m};
      if(m.image)x.img=m.image;if(m.replyTo?.text)x.q=m.replyTo.text;if(m.status==='read')x.read=true;D.msgs.push(x);
    }
    const groups=get(id,'customReplyGroups')||[],of=new Map(),texts=new Set(get(id,'customReplies')||[]);
    for(const g of groups){D.groups.push({n:g.name,off:!!g.disabled,r:id});for(const t of g.items||[]){texts.add(t);if(!of.has(t))of.set(t,g.name)}}
    if([...texts].some(t=>!of.has(t))&&!groups.some(g=>g.name==='預設'))D.groups.push({n:'預設',off:false,r:id});
    let i=0;for(const t of texts)if(typeof t==='string')D.cards.push({id:id+'-'+i++,t,g:of.get(t)||'預設',r:id,off:off.has(t)});
  }
  const cur=ids.includes(b.sessionId)?b.sessionId:ids[0],set=get(cur,'chatSettings')||{};
  if(set.myName)D.s.me=set.myName;const mine=media(get(cur,'myAvatar'),b.mediaStore);if(mine)D.s.meAv=mine;
  for(const[k,v]of Object.entries(b.localStorage||{}))if(/^rc_/.test(k))localStorage.setItem(k,typeof v==="string"?v:JSON.stringify(v));
  D.s.cur=cur;D.s.group=false;D.meta.due=0;D.meta.q=[];D.milk={...b,imported:ids};
  try{await Promise.all(Object.keys(DEF).map(k=>tx('readwrite',o=>o.put(D[k],k))));location.reload()}
  catch{toast('匯入失敗：儲存空間可能不足');setTimeout(()=>location.reload(),2000)}
}
function exportMilk(){
  const raw=D.milk,pre=raw?.appPrefix||MK.prefix,now=new Date().toISOString();
  const out=raw?{...raw,localforage:{...raw.localforage},localStorage:{...raw.localStorage},timestamp:now}
    :{type:MK.type,formatVersion:4,appName:'ChatApp',timestamp:now,appPrefix:pre,mediaStore:{},localforage:{},localStorage:{},
      modules:{inclMsgs:true,inclSet:true,inclCustom:true,inclAnn:false,inclThemes:false,inclDg:false,inclStickers:false}};
  delete out.imported;const L=out.localforage,list=friends(),gone=(raw?.imported||[]).filter(id=>!who(id));
  for(const k of Object.keys(L))if(gone.some(id=>k.startsWith(pre+id+'_')))delete L[k];
  const offAll=new Set(),onAll=new Set();
  for(const c of list){
    const key=k=>pre+c.id+'_'+k,set=parse(L[key('chatSettings')])||{};
    L[key('chatSettings')]={...set,partnerName:c.name,myName:D.s.me};
    if(c.av&&c.av!==media(parse(L[key('partnerAvatar')])))L[key('partnerAvatar')]=c.av;
    if(D.s.meAv&&D.s.meAv!==media(parse(L[key('myAvatar')])))L[key('myAvatar')]=D.s.meAv;
    L[key('chatMessages')]=D.msgs.filter(m=>m.c===c.id).map(m=>m.raw?{...m.raw,text:m.raw.text===undefined?undefined:m.text}
      :{id:m.id,sender:m.who==='me'?'user':c.name,text:m.text,timestamp:new Date(m.at).toISOString(),image:null,status:m.who==='me'?(m.read?'read':'sent'):'received',favorited:false,note:null,replyTo:m.q?{text:m.q}:null,type:'normal'});
    const cards=D.cards.filter(x=>x.r===c.id),before=parse(L[key('customReplyGroups')])||[];
    cards.forEach(x=>(x.off?offAll:onAll).add(x.t));
    // 沿用原顺序与重复归属：一张字卡在多个分组时不丢
    const byText=new Map(cards.map(x=>[x.t,x])),first=new Map();before.forEach(g=>(g.items||[]).forEach(t=>{if(!first.has(t))first.set(t,g.name)}));
    const replies=parse(L[key('customReplies')])||[],known=new Set([...replies,...first.keys()]);
    L[key('customReplies')]=[...replies.filter(t=>byText.has(t)),...cards.filter(x=>!known.has(x.t)).map(x=>x.t)];
    L[key('customReplyGroups')]=D.groups.filter(g=>g.r===c.id&&(g.n!=='預設'||before.some(o=>o.name==='預設'))).map((g,i)=>{
      const o=before.find(o=>o.name===g.n)||{id:Date.now()+i,color:'#8a8a8a'};
      const kept=(o.items||[]).filter(t=>byText.has(t)&&(byText.get(t).g===g.n||first.get(t)!==g.n)),had=new Set(o.items||[]);
      return{...o,name:g.n,disabled:!!g.off,items:[...kept,...cards.filter(x=>x.g===g.n&&!had.has(x.t)).map(x=>x.t)]}});
  }
  const sessions=parse(L[pre+'sessionList'])||[];
  L[pre+'sessionList']=list.map(c=>({createdAt:Date.now(),...sessions.find(s=>s.id===c.id),id:c.id,name:sessions.find(s=>s.id===c.id)?.name||c.name}));
  out.sessionId=list.some(c=>c.id===D.s.cur)?D.s.cur:list[0]?.id;L[pre+'lastSessionId']=out.sessionId;
  const off=new Set(parse(out.localStorage.disabledReplyItems)||[]);onAll.forEach(t=>off.delete(t));offAll.forEach(t=>off.add(t));
  out.localStorage.disabledReplyItems=JSON.stringify([...off]);
  download(`ditto-milk格式-${now.slice(0,10)}.json`,JSON.stringify(out));
}
const picture=m=>{const src=media(m.img);return src?el('img',{src,className:'pic',alt:'圖片'}):null};
