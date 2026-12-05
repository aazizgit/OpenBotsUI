(() => {
  const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
  const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
  const stages=[...document.querySelectorAll('.loyalty-tilt')];
  stages.forEach(stage=>{
    let visible=false,frame=0,last=0,active=null,hover=false,target=null;
    let state={rx:0,ry:0,x:50,y:50,texture:.14,shine:.18};
    const apply=()=>{
      stage.style.setProperty('--tilt-x',`${state.rx.toFixed(3)}deg`);
      stage.style.setProperty('--tilt-y',`${state.ry.toFixed(3)}deg`);
      stage.style.setProperty('--glare-x',`${state.x.toFixed(2)}%`);
      stage.style.setProperty('--glare-y',`${state.y.toFixed(2)}%`);
      stage.style.setProperty('--pattern-x',`${((state.x-50)*.16).toFixed(2)}px`);
      stage.style.setProperty('--pattern-y',`${((state.y-50)*.16).toFixed(2)}px`);
      stage.style.setProperty('--texture-opacity',state.texture.toFixed(3));
      stage.style.setProperty('--shine-opacity',state.shine.toFixed(3));
    };
    function tick(now){
      frame=0;if(!visible||document.hidden||motion.matches)return;
      const dt=last?Math.min(50,now-last):16;last=now;
      const t=now/1000;
      const desired=target||{rx:1.55*Math.sin(t*2*Math.PI/12),ry:2.1*Math.sin(t*2*Math.PI/15+.8),x:50+23*Math.sin(t*2*Math.PI/15),y:50+17*Math.cos(t*2*Math.PI/12),texture:.27,shine:.26};
      const k=1-Math.exp(-dt/(target?95:420));
      for(const key of Object.keys(state)) state[key]+=(desired[key]-state[key])*k;
      apply();frame=requestAnimationFrame(tick);
    }
    function start(){if(!frame&&visible&&!document.hidden&&!motion.matches){last=0;frame=requestAnimationFrame(tick);}}
    function stop(){if(frame)cancelAnimationFrame(frame);frame=0;last=0;}
    function reset(){active=null;hover=false;target=null;stage.classList.remove('is-tilting');start();}
    function update(e){
      if(motion.matches||!e.isPrimary||(e.pointerType==='touch'&&active!==e.pointerId))return;
      const r=stage.getBoundingClientRect();if(!r.width||!r.height)return;
      const x=clamp((e.clientX-r.left)/r.width,0,1),y=clamp((e.clientY-r.top)/r.height,0,1);
      target={rx:(.5-y)*18,ry:(x-.5)*18,x:x*100,y:y*100,texture:.94,shine:.82};
      stage.classList.add('is-tilting');start();
    }
    stage.addEventListener('pointerenter',e=>{if(e.pointerType!=='touch'){hover=true;update(e);}});
    stage.addEventListener('pointerdown',e=>{if(!e.isPrimary||(e.pointerType==='mouse'&&e.button!==0))return;active=e.pointerId;update(e);});
    stage.addEventListener('pointermove',update,{passive:true});
    stage.addEventListener('pointerleave',reset);
    window.addEventListener('pointerup',e=>{if(e.pointerId===active){active=null;if(e.pointerType==='touch'||!hover)reset();}},{passive:true});
    window.addEventListener('pointercancel',e=>{if(e.pointerId===active)reset();},{passive:true});
    window.addEventListener('scroll',()=>{if(active!==null)reset();},{passive:true});
    window.addEventListener('blur',reset);
    document.addEventListener('visibilitychange',()=>{if(document.hidden){reset();stop();}else start();});
    const changed=()=>{reset();if(motion.matches){stop();state={rx:0,ry:0,x:50,y:50,texture:0,shine:0};apply();}else start();};
    if(motion.addEventListener)motion.addEventListener('change',changed);else motion.addListener(changed);
    if('IntersectionObserver' in window)new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;if(visible)start();else{reset();stop();}},{threshold:.05}).observe(stage);else{visible=true;start();}
  });
  // Retain the existing remote-photo fallback behavior.
  document.querySelectorAll('img[data-hires]').forEach(img=>{
    const source=img.dataset.hires;if(!source)return;
    const candidate=new Image();candidate.referrerPolicy='no-referrer';img.referrerPolicy='no-referrer';
    const fallback=img.getAttribute('src');candidate.onload=()=>{img.addEventListener('error',()=>{img.src=fallback;},{once:true});img.src=source;};candidate.src=source;
  });
})();
