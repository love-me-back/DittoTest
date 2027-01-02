/* 主屏：一行四个、拖曳排列、资料夹（收起时显示前四个） */
const APPS={
  chat:['聊天',()=>solid('chat'),()=>{view=friends().length?'list':'book';render()}],
  cards:['字卡庫',()=>solid('reply'),()=>{view='cards';render()}],
  book:['通訊錄',()=>solid('group'),()=>{view='book';render()}],
  look:['外觀設定',()=>solid('look'),()=>{view='look';render()}],
  data:['資料管理',()=>solid('data'),()=>{view='data';render()}],
  twitto:['Twitto',()=>el('i',{className:'fas fa-feather'}),()=>openTwitto()],
  install:['桌面App',()=>el('i',{className:'fas fa-mobile-screen'}),()=>openInstall()]
};
function layoutNow(){
  const seen=new Set(),keep=id=>APPS[id]&&!seen.has(id)&&seen.add(id);
  const list=(D.s.layout||[]).map(x=>{if(typeof x==='string')return keep(x)?x:null;const apps=x.apps.filter(keep);return apps.length>1?{name:x.name,apps}:apps[0]||null}).filter(Boolean);
  return list.concat(Object.keys(APPS).filter(id=>!seen.has(id)));
}
const saveLayout=list=>{set('layout',list);render()};
function homeScreen(){
  const list=layoutNow(),nav=el('nav',{className:'home'});
  list.forEach((item,i)=>{
    const folder=typeof item!=='string';
    const face=folder?el('b',{className:'folder'},item.apps.slice(0,4).map(id=>APPS[id][1]())):el('b',{},APPS[item][1]());
    const b=el('button',{className:'ico',type:'button'},face,el('span',{},folder?item.name:APPS[item][0]));
    b.dataset.i=i;nav.append(b);
    b.onclick=()=>{if(b.dataset.moved){delete b.dataset.moved;return}folder?openFolder(i):APPS[item][2]()};
    b.onpointerdown=e=>{if(e.button)return;delete b.dataset.moved;const x=e.clientX,y=e.clientY;let moved=false,target=null;
      const over=ev=>{const t=document.elementFromPoint(ev.clientX,ev.clientY)?.closest('.home .ico');if(!t||t===b)return null;const r=t.getBoundingClientRect(),p=(ev.clientX-r.left)/r.width;return{t,p,merge:!folder&&p>.22&&p<.78}};
      const move=ev=>{const dx=ev.clientX-x,dy=ev.clientY-y;if(!moved&&Math.hypot(dx,dy)<8)return;moved=true;b.classList.add('dragging');b.style.transform=`translate(${dx}px,${dy}px) scale(1.08)`;
        target?.t.classList.remove('merge');target=over(ev);if(target?.merge)target.t.classList.add('merge')};
      const up=ev=>{removeEventListener('pointermove',move);removeEventListener('pointerup',up);removeEventListener('pointercancel',up);
        if(!moved)return;b.dataset.moved='1';if(ev.type==='pointercancel')return render();
        const hit=over(ev),next=[...list];
        if(hit){const dst=list[+hit.t.dataset.i];next.splice(next.indexOf(item),1);const k=next.indexOf(dst);
          if(hit.merge)next[k]=typeof dst==='string'?{name:'资料夹',apps:[dst,item]}:{name:dst.name,apps:[...dst.apps,item]};
          else next.splice(k+(hit.p>.5?1:0),0,item)}
        else if(document.elementFromPoint(ev.clientX,ev.clientY)?.closest('.home')){next.splice(next.indexOf(item),1);next.push(item)}
        saveLayout(next)};
      addEventListener('pointermove',move);addEventListener('pointerup',up);addEventListener('pointercancel',up);
    };
  });
  return nav;
}
function openFolder(i){
  const list=layoutNow(),f=list[i];
  const name=el('input',{value:f.name,onchange:()=>{f.name=name.value.trim()||'资料夹';saveLayout(list)}});name.setAttribute('aria-label','资料夹名称');
  sheet(el('label',{className:'field'},'资料夹名称',name),...f.apps.map(id=>el('div',{className:'fold-row'},
    btn([APPS[id][1](),el('span',{},APPS[id][0])],()=>{close();APPS[id][2]()},'open'),
    btn('移出',()=>{f.apps=f.apps.filter(a=>a!==id);list.splice(i+1,0,id);close();saveLayout(list)},'chip'))));
}
/* 桌面App 页面需要的两个版面元件 */
window.dittoUI={
  section(parent,title,ic){const h=el('p',{className:'dt-label'},el('i',{className:'fas fa-'+ic}),el('span',{},title)),card=el('div',{className:'dt-card'});parent.append(h,card);return card},
  tile(ic,color,title,desc,fn){return el('button',{className:'dt-tile',type:'button',onclick:fn},el('span',{className:'dt-ico',style:'background:'+color},el('i',{className:'fas fa-'+ic})),el('span',{className:'ditto-mid'},el('b',{},title),el('small',{},desc)),el('i',{className:'fas fa-chevron-right dt-go'}))}
};
function openInstall(){
  const home=document.getElementById('ditto-home-screen');home.hidden=false;
  window.dittoInstall(()=>{view='data';render()});
}
