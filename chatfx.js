/* 聊天室：进出场动效、复制／转寄、搜索、视频通话、快捷键 */
const fresh=new Set();let busy=false,focusId=null;
// 发送：输入框的字从右往左逐字抽走，气泡再从下方浮上来
function launch(input,text){
  if(busy||!text.trim())return;busy=true;input.readOnly=true;chat.draft='';
  const chars=[...input.value],step=Math.min(34,460/chars.length);input.classList.add('pull');
  const t=setInterval(()=>{chars.pop();input.value=chars.join('');input.scrollLeft=input.scrollWidth;
    if(!chars.length){clearInterval(t);input.readOnly=false;input.classList.remove('pull');busy=false;send(text)}},step);
}
// 只换消息列表，保留输入框与手机键盘
function refreshChat(){
  const a=$('#app'),old=a.querySelector('.scroll');if(view!=='chat'||!old||!a.querySelector('footer'))return render();
  const [h,list,typ]=chat();a.querySelector('header').replaceWith(h);old.replaceWith(list);a.querySelector('.typing').replaceWith(typ);
}
async function copyMessage(m){
  const src=media(m.img);close();
  try{
    if(!m.text&&src&&window.ClipboardItem){const png=(async()=>{const img=new Image();img.src=src;await img.decode();const c=el('canvas',{width:img.width,height:img.height});c.getContext('2d').drawImage(img,0,0);return new Promise(r=>c.toBlob(r,'image/png'))})();
      await navigator.clipboard.write([new ClipboardItem({'image/png':png})])}
    else await navigator.clipboard.writeText(m.text||'');
    toast('已复制');
  }catch{
    const t=el('textarea',{value:m.text||'',readOnly:true,style:'position:fixed;opacity:0'});document.body.append(t);t.select();t.setSelectionRange(0,t.value.length);
    const ok=m.text&&document.execCommand('copy');t.remove();toast(ok?'已复制':'这个浏览器无法复制');
  }
}
function forward(m){
  const targets=friends().map(c=>[c.id,c.name]);if(friends().some(c=>c.group))targets.push(['group','群聊']);
  const boxes=targets.filter(([id])=>id!==m.c).map(([id,name])=>{const b=el('input',{type:'checkbox',value:id});return[b,el('label',{className:'pickrow'},el('span',{},name),b)]});
  if(!boxes.length)return toast('没有其他可以转寄的聊天室');
  sheet(el('b',{},'转寄给'),...boxes.map(x=>x[1]),btn('发送',()=>{const ids=boxes.filter(x=>x[0].checked).map(x=>x[0].value);if(!ids.length)return toast('请选择聊天室');
    ids.forEach((c,i)=>D.msgs.push({id:Date.now()+i+Math.random(),at:Date.now(),c,who:'me',text:m.text||'',img:m.img||undefined,fwd:true}));save('msgs');close();toast('已转寄到 '+ids.length+' 个聊天室')}));
}
function searchChat(){
  const out=el('div',{className:'found'}),q=el('input',{type:'search',placeholder:'输入关键字',oninput:()=>{
    const k=q.value.trim().toLowerCase();if(!k)return out.replaceChildren();
    const hit=D.msgs.filter(m=>m.c===thread()&&(m.text||'').toLowerCase().includes(k)).reverse();
    out.replaceChildren(el('small',{className:'meta'},hit.length+' 条结果'),...hit.slice(0,100).map(m=>btn([el('small',{className:'meta'},sender(m).name+' · '+new Date(m.at).toLocaleString('zh-CN',{dateStyle:'short',timeStyle:'short'})),el('span',{},m.text)],()=>{close();focusId=m.id;refreshChat()},'hit')))}});
  sheet(el('label',{className:'field'},'搜索本聊天室',q),out);q.focus();
}
function videoCall(){
  const c=who(D.s.cur);if(D.s.group||!c)return toast('请进入一对一聊天室再拨打');
  const state=el('p',{},'正在呼叫…'),self=el('video',{autoplay:true,muted:true,playsInline:true,hidden:true}),av=face(c,'av callav');
  let start=0,timer=0,stream=null,over=false;const target=c.id;
  const end=()=>{if(over)return;over=true;clearTimeout(ring);clearInterval(timer);stream?.getTracks().forEach(t=>t.stop());box.remove();
    const s=start?Math.floor((Date.now()-start)/1000):0;D.msgs.push({id:Date.now()+Math.random(),at:Date.now(),c:target,who:'me',text:start?`视频通话 ${String(s/60|0).padStart(2,'0')}:${String(s%60).padStart(2,'0')}`:'已取消视频通话'});save('msgs');if(view==='chat')refreshChat()};
  const cam=btn('开启我的镜头',async()=>{if(stream){stream.getTracks().forEach(t=>t.stop());stream=null;self.hidden=true;cam.textContent='开启我的镜头';return}
    try{const s=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user'}});if(over)return s.getTracks().forEach(t=>t.stop());stream=s;self.srcObject=s;self.hidden=false;cam.textContent='关闭我的镜头'}catch{toast('无法使用镜头')}},'cam');
  const box=el('div',{className:'call'},av,el('h2',{},c.name),state,self,el('div',{},cam,btn('挂断',end,'hang')));document.body.append(box);
  const ring=setTimeout(()=>{start=Date.now();box.classList.add('on');timer=setInterval(()=>{const s=Math.floor((Date.now()-start)/1000);state.textContent=String(s/60|0).padStart(2,'0')+':'+String(s%60).padStart(2,'0')},500)},2000+Math.random()*4000);
}
const ic=(n,label,fn)=>{const b=btn(el('i',{className:'fas fa-'+n}),fn,'b');b.title=label;b.setAttribute('aria-label',label);return b};
function chatTools(){
  return[ic('video','视频通话',videoCall),ic('magnifying-glass','搜索聊天记录',searchChat),
    ic('clone','字卡模式：一般／反向',()=>{const t=document.getElementById('rc-toggle-btn');if(!t)return toast('请进入一对一聊天室');t.click()}),
    ic('bars','本聊天室选单',()=>window.ReverseCards?.openChatMenu()),
    ic('gear','聊天室设置',()=>sheet(el('div',{className:'chips'},btn('字卡功能（系统干预）',()=>{close();window.ReverseCards?.open()}),btn('我的字卡库（反向）',()=>{close();window.ReverseCards?.openLibrary()}),btn('回复节奏与机率',()=>{close();view='reply';render()}),btn('外观与头像',()=>{close();view='look';render()}),btn('音效',()=>{close();view='sound';render()}))))];
}
