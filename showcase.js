import {startSky} from './sky.js';

const byId=id=>document.getElementById(id);
const node=(tag,text,cls)=>{
  const el=document.createElement(tag);
  if(text)el.textContent=text;
  if(cls)el.className=cls;
  return el;
};
const titles={dashboard:'研究工作台',projects:'研究项目',growth:'视频看点',script:'我的原创方案',library:'资料库'};
const player=byId('player'),dialog=byId('sample-dialog');
const response=await fetch('./report.json');
if(!response.ok)throw Error('公开样片报告未能载入');
const report=await response.json();
const stamp=t=>'0:'+t.toFixed(1).padStart(4,'0');
const projects=[
  {name:report.title,detail:'视频看点 · 6 秒 · 3 个区段',target:'growth',image:report.shots[0].frames[0].file},
  {name:'把一张通知截图存进备忘录',detail:'科技 · 52 秒拍摄稿 · 独立创作案例',target:'script'}
];
const go=v=>{if(location.hash==='#'+v)showView();else location.hash=v;};
function projectCard(project){
  const card=node('article',null,'project-card'),thumb=node('div',null,'project-thumbnail');
  if(project.image){const img=node('img');img.src=project.image;img.alt=project.name;thumb.append(img,node('span','6 秒','thumbnail-duration'));}
  else thumb.append(node('span','科技','thumbnail-monogram'));
  const info=node('div',null,'project-meta'),actions=node('div',null,'project-controls'),button=node('button',project.target==='growth'?'查看报告':'查看脚本','row-action');
  button.onclick=()=>go(project.target);actions.append(button);info.append(node('span',project.detail,'project-state'),node('h3',project.name),actions);card.append(thumb,info);return card;
}
function showProjects(){
  const query=byId('global-search').value.trim().toLowerCase();
  const filtered=projects.filter(p=>(p.name+p.detail).toLowerCase().includes(query));
  for(const id of ['recent-projects','project-collection','library-collection']){
    byId(id).replaceChildren(...(filtered.length?filtered.map(projectCard):[node('p','没有匹配的样例项目。')]));
  }
}
function showView(){
  let view=location.hash.slice(1);
  if(view==='demo'||view==='report')view='growth';
  if(!Object.hasOwn(titles,view))view='dashboard';
  document.body.dataset.view=view;byId('workspace-title').textContent=titles[view];
  for(const [id,key] of [['dashboard','dashboard'],['project-collection','projects'],['library-collection','library']])byId(id).hidden=view!==key;
  byId('results').hidden=!['growth','script'].includes(view);
  byId('result-title').textContent=view==='script'?projects[1].name:report.title;
  byId('workspace-progress-summary').textContent=view==='script'?projects[1].detail:'3 个区段 · 6 张关键帧 · 样例报告';
  byId('shot-appendix').hidden=view!=='growth';
  byId('evidence-pane').hidden=view==='script';
  for(const id of ['exp-md','exp-json'])byId(id).hidden=view==='script';
  byId('results').querySelector('.provenance-details').hidden=view==='script';
  document.querySelectorAll('button[data-view],a[data-view]').forEach(b=>{
    b.classList.toggle('active',b.dataset.view===view);b.setAttribute('aria-current',b.dataset.view===view?'page':'false');
  });
  if(view!=='growth')player.pause();
  byId('desk').scrollTop=0;window.scrollTo(0,0);
}
function jump(at){
  player.pause();player.currentTime=at;player.scrollIntoView({block:'nearest'});
}
function preview(frame,shot){
  const button=node('button',null,'reader-preview'),img=node('img');
  img.src=frame.file;img.alt='';button.append(img,node('span','镜头 '+shot.id+' · '+stamp(frame.at)));
  button.setAttribute('aria-label','看原片 '+frame.at+' 秒处的'+shot.title);button.onclick=()=>jump(frame.at);
  return button;
}
function selectShot(shot,frame=shot.frames[0]){
  byId('shot-image').src=frame.file;byId('shot-image').alt=shot.visible;
  byId('shot-frame-time').textContent=stamp(frame.at);
  byId('shot-title').textContent=shot.title;byId('shot-detail').textContent=shot.visible;
  byId('shot-no').textContent='镜头 '+shot.id+' · '+stamp(shot.start)+' – '+stamp(shot.end);
  for(const id of ['shotlist','timebar'])Array.from(byId(id).children).forEach((b,i)=>b.classList.toggle('active',report.shots[i]===shot));
  byId('frames').replaceChildren(...shot.frames.map(f=>{
    const fig=node('figure'),b=node('button',null,'frame-button'),img=node('img');img.src=f.file;img.alt=shot.title+' '+stamp(f.at);
    b.setAttribute('aria-pressed',String(f===frame));b.onclick=()=>{player.currentTime=f.at;player.pause();selectShot(shot,f);};b.append(img);fig.append(b,node('figcaption',stamp(f.at)));return fig;
  }));
}
for(const shot of report.shots){
  const b=node('button'),img=node('img');img.src=shot.frames[0].file;img.alt='';
  b.append(img,node('span','镜头 '+shot.id),node('span',stamp(shot.start)+' – '+stamp(shot.end)));
  b.onclick=()=>{player.pause();player.currentTime=shot.start;selectShot(shot);};byId('shotlist').append(b);
  const tick=node('button');tick.style.flexGrow=String(shot.end-shot.start);tick.setAttribute('aria-label','镜头 '+shot.id);tick.onclick=b.onclick;byId('timebar').append(tick);
  const card=node('section',null,'reader-card'),layout=node('div',null,'claim-with-frame'),copy=node('div');
  copy.append(node('h4',shot.title),node('p',shot.visible));layout.append(copy,preview(shot.frames[0],shot));card.append(layout);byId('tech').append(card);
}
let activeShot;
player.ontimeupdate=()=>{
  const shot=report.shots.find(s=>player.currentTime<s.end)||report.shots.at(-1);
  if(shot!==activeShot){selectShot(shot);activeShot=shot;}
};
byId('metrics').textContent='6 秒 · 12 FPS · 无音轨';
byId('chat-script').onclick=()=>{byId('plan-text').hidden=false;byId('plan-text').scrollIntoView({block:'nearest'});};
for(const [id,file] of [['exp-md','report.md'],['exp-json','report.json']]){
  byId(id).onclick=()=>{const link=node('a');link.href=file;link.download=file;link.click();};
}
document.addEventListener('click',e=>{
  const b=e.target.closest('button[data-view],a[data-view],button[data-action]');if(!b)return;
  e.preventDefault();
  if(b.dataset.view)go(b.dataset.view);
  else if(b.dataset.action==='show-extension')location.href='about.html';
  else dialog.showModal();
});
dialog.onclose=()=>{if(dialog.returnValue==='sample')go('growth');dialog.returnValue='';};
byId('global-search').oninput=()=>{if(!['dashboard','projects','library'].includes(document.body.dataset.view))go('projects');showProjects();};
document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();byId('global-search').focus();}});
window.addEventListener('hashchange',showView);
startSky();showProjects();selectShot(report.shots[0]);showView();
