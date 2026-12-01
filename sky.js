export function startSky(){
const $=id=>document.getElementById(id);
  const skyStars=$('sky-stars'),sceneControl=$('scene-control');
  if(skyStars&&sceneControl){
    const paintStars=()=>{
      const {width,height}=skyStars.getBoundingClientRect();
      const scale=window.devicePixelRatio||1;
      skyStars.width=Math.round(width*scale);skyStars.height=Math.round(height*scale);
      const ctx=skyStars.getContext('2d');if(!ctx)return;
      ctx.scale(scale,scale);
      let seed=1789;
      const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
      for(let i=0;i<Math.min(1200,width*height/2500);i++){
        const x=random()*width,y=random()*height,bright=random(),r=.35+bright**4*1.2;
        ctx.fillStyle='rgba(232,244,255,'+(.3+.65*bright)+')';
        ctx.beginPath();ctx.arc(x,y,r,0,2*Math.PI);ctx.fill();
        if(bright>.974){
          const glow=ctx.createRadialGradient(x,y,0,x,y,9);glow.addColorStop(0,'#d1ebffbb');glow.addColorStop(1,'#c9ecff00');
          ctx.fillStyle=glow;ctx.fillRect(x-9,y-9,18,18);
          ctx.fillStyle='#e8f5ffc0';ctx.fillRect(x-4,y-.35,8,.7);ctx.fillRect(x-.35,y-4,.7,8);
        }
      }
    };
    new ResizeObserver(paintStars).observe(skyStars);
    window.addEventListener('resize',paintStars);
    const reduced=matchMedia('(prefers-reduced-motion: reduce)');
    let enabled=!reduced.matches;
    const sync=()=>{
      document.body.style.setProperty('--sky-running',enabled&&!document.hidden?'running':'paused');
      sceneControl.classList.toggle('playing',enabled);
      sceneControl.title=enabled?'暂停昼夜变化':'播放昼夜变化';
      sceneControl.setAttribute('aria-label',sceneControl.title);
    };
    sceneControl.hidden=false;
    sceneControl.onclick=()=>{enabled=!enabled;sync();};
    reduced.addEventListener('change',()=>{enabled=!reduced.matches;sync();});
    document.addEventListener('visibilitychange',sync);sync();
  }

}
