/* 跨次元情侣约会基金：单一账本，余额一律由流水推算。一笔转账＝一条记录、一次写入，扣款与入账不会分离 */
(function(){
const KEY=()=>APP_PREFIX+'dittoFund',HOUR=36e5,MAX=1e9;
const empty=()=>({v:1,tx:[],exchanges:[],names:{},plan:{},permissions:{}});
const read=async()=>Object.assign(empty(),await localforage.getItem(KEY()));
let chain=Promise.resolve();
/* 所有写入排队执行，并跨分页加锁；fn 抛错则整笔不写入 */
function write(fn){
  const run=async()=>{const d=await read(),out=fn(d);await localforage.setItem(KEY(),d);return out};
  const job=chain.then(()=>navigator.locks?navigator.locks.request('ditto-fund',run):run());chain=job.catch(()=>{});return job;
}
const balance=(d,acc)=>d.tx.reduce((n,t)=>n+(t.to===acc?t.amount:0)-(t.from===acc?t.amount:0),0);
const valid=n=>Number.isInteger(n)&&n>0&&n<=MAX;
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);
const live=sid=>sessionList.some(s=>s.id===sid);
function add(d,{from='',to='',amount,by,note='',at=Date.now(),sid=''}){
  if(!valid(amount))throw new Error('金额必须是正整数');
  if(from&&balance(d,from)<amount)throw new Error('余额不足');
  d.tx.push({id:uid(),at,from,to,amount,by,note:String(note).slice(0,100),sid});
}
const nameOf=(d,sid)=>{const s=sessionList.find(x=>x.id===sid);return d.names[sid]||(s&&s.name)||'梦角'};
async function syncNames(){
  const names={};for(const s of sessionList){const c=s.id===SESSION_ID?settings:await localforage.getItem(APP_PREFIX+s.id+'_chatSettings');names[s.id]=(c&&c.partnerName)||s.name||'梦角'}
  await write(d=>Object.assign(d.names,names));
}
/* 梦角自主决定：本机随机，时间与金额都不固定，可以什么都不做；离开期间按原时间点补记 */
const gap=()=>(6+Math.random()*66)*HOUR,int=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
async function autonomy(){
  await write(d=>{const now=Date.now();
    for(const s of sessionList){
      let next=d.plan[s.id]||now+(2+Math.random()*28)*HOUR,n=0;
      while(next<=now&&n++<60){
        const own='dream:'+s.id;
        if(Math.random()<.6)add(d,{to:own,amount:int(5,80),by:'dream',note:'梦角自行存入',at:next,sid:s.id});
        const have=balance(d,own);
        if(have>0&&Math.random()<.45)add(d,{from:own,to:'joint:'+s.id,amount:Math.max(1,Math.floor(have*(.1+Math.random()*.5))),by:'dream',at:next,sid:s.id});
        next+=gap();
      }
      d.plan[s.id]=next;
    }});
}
/* ── 给其他模块的接口 ── */
window.DittoFund={
  async balances(sid){const d=await read();return{user:balance(d,'user'),dream:balance(d,'dream:'+sid),joint:balance(d,'joint:'+sid)}},
  async history(sid){const d=await read();return d.tx.filter(t=>!sid||t.sid===sid||t.from==='user'||t.to==='user')},
  /* 兑换模块用：只进用户账户，来源与汇率由该模块提供并单独留档 */
  async recordExchange({amount,source,rate=null,ref=''}){if(!source)throw new Error('缺少兑换来源');return write(d=>{if(ref&&d.exchanges.some(x=>x.ref===ref&&x.source===source))throw new Error('重复的兑换');add(d,{to:'user',amount,by:'user',note:'兑换：'+source});d.exchanges.push({id:uid(),at:Date.now(),amount,source,rate,ref})})},
  /* 其他模块扣款：默认一律拒绝，须先在账本里明确授权（目前没有任何授权） */
  async spend({module,account,amount,note}){return write(d=>{const[type,sid]=String(account).split(':');if(!d.permissions[module+':'+type])throw new Error('未授权扣款');add(d,{from:account,to:'module:'+module,amount,by:'system',note,sid:sid||''})})}
};
/* ── 备份 ── */
function check(d){
  if(!d||!Array.isArray(d.tx))throw new Error('不是约会基金备份');
  const sum={};[...d.tx].sort((a,b)=>a.at-b.at).forEach(t=>{if(!t.id||!valid(t.amount)||!Number.isFinite(t.at)||typeof t.from!=='string'||typeof t.to!=='string'||!(t.from||t.to))throw new Error('流水格式错误');if(t.from)sum[t.from]=(sum[t.from]||0)-t.amount;if(t.to)sum[t.to]=(sum[t.to]||0)+t.amount});
  if(Object.values(sum).some(n=>n<0))throw new Error('导入后会出现负余额，已取消');
}
async function exportFile(){
  const blob=new Blob([JSON.stringify({type:'ditto-fund',data:await read()})],{type:'application/json'}),a=document.createElement('a');
  a.href=URL.createObjectURL(blob);a.download='ditto-fund-'+new Date().toISOString().slice(0,10)+'.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000);
}
async function importData(pack,overwrite){
  if(!pack||pack.type!=='ditto-fund')throw new Error('不是约会基金备份');check(pack.data);
  let text=JSON.stringify(pack.data);const names=pack.data.names||{};
  for(const old in names){if(live(old))continue;const m=sessionList.find(s=>s.name===names[old]);if(m)text=text.split(old).join(m.id)}
  const src=Object.assign(empty(),JSON.parse(text));
  await write(d=>{
    const merge=(a,b)=>[...new Map([...a,...b].map(x=>[x.id,x])).values()].sort((x,y)=>x.at-y.at);
    const next=overwrite?src:{...d,tx:merge(d.tx,src.tx),exchanges:merge(d.exchanges,src.exchanges),names:{...src.names,...d.names}};
    check(next);next.permissions=d.permissions;Object.assign(d,next);
  });
}
/* ── 页面 ── */
let sid='',root=null,body=null,full=false;
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const btn=(c,x,f)=>{const b=el('button',c,x);b.type='button';b.onclick=f;return b};
const gb=n=>n.toLocaleString('en-US')+' Glass bead';
const label=(d,acc)=>!acc?'自行存入':acc==='user'?'我的账户':acc.startsWith('dream:')?nameOf(d,acc.slice(6))+'的账户':acc.startsWith('joint:')?'共同基金':'其他功能';
function row(d,t){
  const r=el('div','fd-tx '+(t.by==='dream'?'dream':'me')),m=el('span','ditto-mid');
  m.append(el('b','',(t.by==='dream'?nameOf(d,t.sid):t.by==='user'?'我':'系统')+'：'+(t.from?label(d,t.from)+' → ':'存入 ')+label(d,t.to)),el('small','',new Date(t.at).toLocaleString('zh-CN',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit',hour12:false})+(t.note?' · '+t.note:'')));
  r.append(m,el('em','',gb(t.amount)));return r;
}
async function render(){
  const d=await read(),{section}=window.dittoUI;if(!root||!root.isConnected)return;
  const gone=[...new Set(d.tx.map(t=>t.sid).filter(x=>x&&!live(x)))];
  if(!live(sid)&&!gone.includes(sid))sid=live(SESSION_ID)?SESSION_ID:sessionList[0].id;
  const frozen=!live(sid),y=body.scrollTop;body.replaceChildren();
  const tabs=el('div','fd-tabs');[...sessionList.map(s=>s.id),...gone].forEach(id=>tabs.append(btn(id===sid?'on':'',nameOf(d,id)+(live(id)?'':'（已删除）'),()=>{sid=id;render()})));body.append(tabs);
  const list=d.tx.filter(t=>t.sid===sid||t.from==='user'||t.to==='user').sort((a,b)=>b.at-a.at);
  if(full){
    body.append(btn('ditto-btn','‹ 返回总览',()=>{full=false;render()}));const c=section(body,'完整流水 · '+list.length+' 笔','list');list.forEach(t=>c.append(row(d,t)));if(!list.length)c.append(el('p','tw-empty','还没有记录'));return;
  }
  const acc=(title,id,cls,sub)=>{const c=el('div','fd-acc '+cls);c.append(el('small','',title),el('b','',gb(balance(d,id))));if(sub)c.append(el('span','',sub));body.append(c)};
  const given=who=>d.tx.filter(t=>t.to==='joint:'+sid&&t.by===who).reduce((n,t)=>n+t.amount,0);
  acc('共同约会基金','joint:'+sid,'joint','累计贡献　我 '+gb(given('user'))+'　·　'+nameOf(d,sid)+' '+gb(given('dream')));
  acc(nameOf(d,sid)+'的个人账户','dream:'+sid,'dream','由梦角自行管理');acc('我的个人账户','user','me','所有梦角页面显示同一个钱包');
  if(!frozen){
    const form=section(body,'我转入共同基金','right-left');
    const amt=el('input'),note=el('input'),msg=el('small','fd-msg',balance(d,'user')?'':'目前没有 Glass bead。兑换功能开放后，会先进入你的个人账户。');
    amt.type='number';amt.min=1;amt.step=1;amt.inputMode='numeric';amt.placeholder='金额（正整数）';amt.setAttribute('aria-label','转入金额');note.placeholder='备注（可选）';note.maxLength=100;note.setAttribute('aria-label','交易备注');
    const go=btn('dt-primary','转入',async()=>{go.disabled=true;try{const to=sid;await write(x=>add(x,{from:'user',to:'joint:'+to,amount:Number(amt.value),by:'user',note:note.value.trim(),sid:to}));await render()}catch(e){msg.textContent=e.message;go.disabled=false}});
    const wrap=el('div','fd-form');wrap.append(amt,note,go,msg);form.append(wrap);
  }
  const recent=section(body,'最近资金变动','clock-rotate-left');list.slice(0,6).forEach(t=>recent.append(row(d,t)));if(!list.length)recent.append(el('p','tw-empty','还没有记录'));
  body.append(btn('ditto-btn','查看完整流水 ›',()=>{full=true;body.scrollTop=0;render()}));
  const bk=section(body,'账本备份（全部角色）','cloud-arrow-up'),wrap=el('div','fd-form');
  const file=el('input'),mode=el('select'),info=el('small','fd-msg','');file.type='file';file.accept='.json,application/json';file.setAttribute('aria-label','选择基金备份');mode.add(new Option('追加导入','add'));mode.add(new Option('覆盖导入','over'));mode.setAttribute('aria-label','导入方式');
  wrap.append(btn('ditto-btn','导出账本',exportFile),mode,file,info);bk.append(wrap);
  file.onchange=async()=>{const f=file.files[0];if(!f)return;const over=mode.value==='over';file.value='';if(over&&!confirm('覆盖会替换所有角色与你的账本，确定？'))return;
    try{await importData(JSON.parse(await f.text()),over);await render()}catch(e){info.textContent='导入失败：'+e.message}};
  body.scrollTop=y;
}
window.dittoFund=async function(){
  const home=document.getElementById('ditto-home-screen');home.querySelector('.ditto-page')?.remove();
  root=el('div','ditto-page fd');const head=el('div','ditto-page-head');body=el('div','ditto-page-body');
  head.append(btn('ditto-btn','‹ 返回',()=>root.remove()),el('strong','','跨次元情侣约会基金'));root.append(head,body);home.append(root);
  full=false;sid=SESSION_ID;await syncNames();await autonomy();await render();
};
setInterval(()=>{if(typeof SESSION_ID==='undefined'||!SESSION_ID||!sessionList.length)return;autonomy().catch(e=>console.warn('[基金]',e))},30000);
})();
