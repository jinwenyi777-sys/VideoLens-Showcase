import {startSky} from './sky.js';
import {cases} from './cases.js';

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
const go=v=>{if(location.hash==='#'+v)showView();else location.hash=v;};
const caseId=()=>Object.hasOwn(cases,location.hash.split('/')[1])?location.hash.split('/')[1]:'food';
function projectCard(id){
  const item=cases[id],card=node('article',null,'project-card');
  const cover=node('button',null,'project-thumbnail case-cover cover-'+id);
  cover.setAttribute('aria-label','打开案例：'+item.name);
  const prop=node('span',null,'case-prop');prop.setAttribute('aria-hidden','true');
  const propLabel=node('span',id==='food'?'今日出餐':'相纸背面','prop-label');
  prop.append(propLabel,node('i'),node('b'));
  cover.append(prop,node('span',id==='food'?'菜单 → 上桌':'照片 → 重逢','cover-caption'));
  cover.onclick=()=>go('growth/'+id);
  const info=node('div',null,'project-meta'),actions=node('div',null,'project-controls');
  for(const [label,view] of [['看创作思路','growth'],['看拍摄脚本','script']]){
    const button=node('button',label,'row-action');button.onclick=()=>go(view+'/'+id);actions.append(button);
  }
  info.append(node('span',item.sector+' · '+item.seconds+' 秒拍摄稿','project-state'),node('h3',item.name),actions);
  card.append(cover,info);return card;
}
function showProjects(){
  const query=byId('global-search').value.trim().toLowerCase();
  const filtered=Object.keys(cases).filter(id=>Object.values(cases[id]).join(' ').toLowerCase().includes(query));
  for(const id of ['recent-projects','project-collection','library-collection']){
    byId(id).replaceChildren(...(filtered.length?filtered.map(projectCard):[node('p','没有匹配的创作案例。')]));
  }
  if(!query||'校准样片关键帧'.includes(query)){
    const link=node('button','体验关键帧定位 · 6 秒校准样片','row-action');
    link.onclick=()=>go('demo');byId('library-collection').append(link);
  }
}
function drawCase(item){
  const lead=node('section',null,'reader-lead'),copy=node('div');
  copy.append(node('h3',item.name),node('p',item.brief));lead.append(copy);
  const entries=[[item.hook,item.opening],[item.hold,item.middle],[item.payoff,item.ending],['从原片借了什么？',item.transfer]];
  byId('case-tech').replaceChildren(lead,...entries.map(([title,body])=>{
    const row=node('section',null,'reader-card');row.append(node('h4',title),node('p',body));return row;
  }));
  const thread=byId('creator-thread');
  thread.replaceChildren(...[['你',item.user,'chat-user'],['创作助手 · 示例',item.assistant,'chat-agent']].map(([name,text,cls])=>{
    const row=node('div',null,cls);row.append(node('strong',name),node('p',text));return row;
  }));
  byId('chat-status').textContent=item.source;
  const script=byId('plan-text');
  script.replaceChildren(...item.beats.map(([at,title,scene,sound])=>{
    const row=node('section',null,'case-beat');row.append(node('strong',at),node('h4',title),node('p',scene),node('p',sound));return row;
  }));
  script.hidden=false;
}
function showView(){
  let [view]=location.hash.slice(1).split('/');
  const calibration=view==='demo'||view==='report';
  if(calibration)view='growth';
  if(!Object.hasOwn(titles,view))view='dashboard';
  const reading=['growth','script'].includes(view),item=cases[caseId()];
  document.body.dataset.view=view;document.body.classList.toggle('case-reading',reading&&!calibration);
  byId('workspace-title').textContent=titles[view];
  for(const [id,key] of [['dashboard','dashboard'],['project-collection','projects'],['library-collection','library']])byId(id).hidden=view!==key;
  byId('results').hidden=!reading;
  byId('result-title').textContent=calibration?report.title:item.name;
  byId('workspace-progress-summary').textContent=calibration?'3 个区段 · 6 张关键帧':item.sector+' · '+item.seconds+' 秒 · 脱敏创作案例';
  byId('shot-appendix').hidden=!calibration;
  byId('evidence-pane').hidden=reading&&!calibration;
  byId('tech').hidden=!calibration;byId('case-tech').hidden=calibration;
  byId('results').querySelector('.provenance-details').hidden=view==='script';
  byId('provenance').textContent=calibration?'公开校准样片 · 6 秒 · 无音轨':item.source;
  document.querySelector('.report-tabs [data-view="script"]').hidden=calibration;
  if(reading&&!calibration)drawCase(item);
  for(const id of ['exp-md','exp-json'])byId(id).hidden=!calibration;
  document.querySelectorAll('button[data-view],a[data-view]').forEach(b=>{
    b.classList.toggle('active',b.dataset.view===view);b.setAttribute('aria-current',b.dataset.view===view?'page':'false');
  });
  if(!calibration)player.pause();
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
  if(b.dataset.view){const v=b.dataset.view;go(['growth','script'].includes(v)?(location.hash==='#demo'&&v==='growth'?'demo':v+'/'+caseId()):v);}
  else if(b.dataset.action==='show-extension')location.href='about.html';
  else dialog.showModal();
});
dialog.onclose=()=>{if(dialog.returnValue==='sample')go('projects');dialog.returnValue='';};
byId('global-search').oninput=()=>{if(!['dashboard','projects','library'].includes(document.body.dataset.view))go('projects');showProjects();};
document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();byId('global-search').focus();}});
window.addEventListener('hashchange',showView);
startSky();showProjects();selectShot(report.shots[0]);showView();
