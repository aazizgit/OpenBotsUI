/* Universal, image-driven backdrop. No theme names or brand-specific rules. */
(() => {
  'use strict';
  const root = document.documentElement;
  const app = document.querySelector('.app');
  const fx = app.querySelector('.background-fx');
  const veil = app.querySelector('.background-readability');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = (n,a,b) => Math.max(a,Math.min(b,n));
  const linear = x => { x/=255; return x<=.04045?x/12.92:((x+.055)/1.055)**2.4; };
  const luminance = rgb => .2126*linear(rgb[0])+.7152*linear(rgb[1])+.0722*linear(rgb[2]);
  const ink = () => {
    const hex = getComputedStyle(root).getPropertyValue('--ink').trim();
    return /^#[0-9a-f]{6}$/i.test(hex) ? [1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)) : [25,27,29];
  };
  // Aim for 5:1 against the sampled background, allowing headroom for motion.
  const blend=(rgb,tone,a)=>rgb.map((v,i)=>v+(tone[i]-v)*a);
  const contrast=(a,b)=>{const l=luminance(a),r=luminance(b);return (Math.max(l,r)+.05)/(Math.min(l,r)+.05);};
  const requiredScrim=(rgb,mode,button)=>{
    const white=[255,255,255],black=[0,0,0], foreground=mode==='light'?ink():white;
    const base=mode==='light'?white:black;
    const tint=button?(mode==='light'?.66:.10):0;
    const ratio=a=>contrast(blend(blend(rgb,base,a),white,tint),foreground);
    if(ratio(0)>=5)return 0;
    let lo=0,hi=1;
    for(let i=0;i<12;i++){const a=(lo+hi)/2;if(ratio(a)>=5)hi=a;else lo=a;}
    return hi;
  };
  let img=null, loadedURL='', generation=0, timer=0, metrics=null, particleKey='';
  const getURL = () => {
    const value=getComputedStyle(app,'::before').backgroundImage;
    const m=value.match(/^url\((?:"([^"]*)"|'([^']*)'|([^)]*))\)$/);
    return m ? (m[1]||m[2]||m[3]).trim() : '';
  };
  function applyHeader(mode,alpha,headerBottom){
    app.dataset.headerTone=mode;
    veil.style.setProperty('--header-scrim',alpha.toFixed(3));
    const height=Math.max(headerBottom+100, Math.round(document.documentElement.clientHeight*.5));
    veil.style.height=`${height}px`;
    const start=Math.min(headerBottom+4,height*.35);
    const span=height-start;
    // Smoothstep-like fade, over half the viewport, with no abrupt edge.
    const mask=`linear-gradient(to bottom,#000 0px,#000 ${start}px,rgba(0,0,0,.84) ${start+span*.25}px,rgba(0,0,0,.50) ${start+span*.5}px,rgba(0,0,0,.16) ${start+span*.75}px,transparent ${height}px)`;
    veil.style.maskImage=mask;veil.style.webkitMaskImage=mask;
  }
  function fallback(){
    const header=app.querySelector('.screen:not([hidden]) > header');
    const bottom=(header?.getBoundingClientRect().bottom||64)+window.scrollY;
    const page=getComputedStyle(root).getPropertyValue('--page').trim();
    const rgb=/^#[0-9a-f]{6}$/i.test(page)?[1,3,5].map(i=>parseInt(page.slice(i,i+2),16)):[220,228,226];
    const mode=luminance(rgb)<.32?'dark':'light';
    const alpha=mode==='dark'?requiredScrim(rgb,mode,true):0;
    applyHeader(mode,alpha,Math.max(64,bottom));
    fx.replaceChildren();particleKey='';
    metrics={status:'fallback',alpha:[alpha,alpha,alpha],headerTone:mode};
  }
  function loadImage(url){
    return new Promise((resolve,reject)=>{
      const image=new Image();
      // Same-origin local assets are preferred. Remote assets need CORS permission.
      if(/^https?:/i.test(url)&&new URL(url,location.href).origin!==location.origin) image.crossOrigin='anonymous';
      image.onload=()=>resolve(image); image.onerror=reject; image.src=url;
    });
  }
  function sample(image){
    // CSS cover / center, using the exact viewport-sized background box. Never sample the
    // full uncropped picture: portrait devices may show different parts of the same image.
    const rect=fx.getBoundingClientRect();
    const w=app.getBoundingClientRect().width;
    const h=document.documentElement.clientHeight;
    const cw=96, ch=Math.max(1,Math.round(h/w*cw));
    const canvas=document.createElement('canvas');canvas.width=cw;canvas.height=ch;
    const ctx=canvas.getContext('2d',{willReadFrequently:true});
    const page=getComputedStyle(root).getPropertyValue('--page').trim()||'#dce4e2';
    ctx.fillStyle=page;ctx.fillRect(0,0,cw,ch);
    const iw=image.naturalWidth,ih=image.naturalHeight;
    if(!iw||!ih||!w||!h)throw Error('Missing image geometry');
    const scale=Math.max(w/iw,h/ih), dw=iw*scale, dh=ih*scale;
    ctx.drawImage(image,(w-dw)/2*cw/w,(h-dh)/2*ch/h,dw*cw/w,dh*ch/h);
    const {data}=ctx.getImageData(0,0,cw,ch);
    const pixel=(x,y)=>{const i=(clamp(Math.floor(y),0,ch-1)*cw+clamp(Math.floor(x),0,cw-1))*4;return [data[i],data[i+1],data[i+2]];};
    const content=document.querySelector('.content');
    const headerTop=parseFloat(getComputedStyle(content).paddingTop)||12;
    const header=app.querySelector('.screen:not([hidden]) > header');
    const headerBottom=headerTop+Math.max(44,header?.offsetHeight||44);
    const appRect=app.getBoundingClientRect();
    // Sample the actual title glyph area and each header button, not unrelated bright
    // or dark pixels in the unused space. A single tone keeps the header coherent.
    const regions=[];
    header?.querySelectorAll('h1,.icon-btn').forEach(el=>{
      const button=el.matches('.icon-btn');
      let r=el.getBoundingClientRect();
      if(!button){const range=document.createRange();range.selectNodeContents(el);const text=range.getBoundingClientRect();if(text.width&&text.height)r=text;}
      regions.push({left:r.left-appRect.left, right:r.right-appRect.left, top:r.top+window.scrollY,bottom:r.bottom+window.scrollY,button});
    });
    if(!regions.length)regions.push({left:0,right:w,top:headerTop,bottom:headerBottom,button:false});
    const tones=[], titleTones=[], darkNeeds=[];
    // Choose tone from representative luminance, not isolated decorative highlights.
    for(const r of regions){
      const x0=clamp(Math.floor((r.left-2)*cw/w),0,cw-1),x1=clamp(Math.ceil((r.right+2)*cw/w),x0+1,cw);
      const y0=clamp(Math.floor((r.top-2)*ch/h),0,ch-1),y1=clamp(Math.ceil((r.bottom+2)*ch/h),y0+1,ch);
      for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){
        const rgb=pixel(x,y), lum=luminance(rgb);
        const entry={lum,sat:(Math.max(...rgb)-Math.min(...rgb))/255};
        tones.push(entry); if(!r.button)titleTones.push(entry);
        darkNeeds.push(requiredScrim(rgb,'dark',r.button));
      }
    }
    const quantile=(values,q)=>{const sorted=values.slice().sort((a,b)=>a-b);return sorted.length?sorted[Math.floor((sorted.length-1)*q)]:0;};
    const representative=titleTones.length?titleTones:tones;
    const mid=quantile(representative.map(x=>x.lum),.5);
    const satMid=quantile(representative.map(x=>x.sat),.5);
    const headerTone=mid<.32 || (satMid>.42 && mid<.45)?'dark':'light';
    // No veil at all on light images. On dark images, use only the amount needed
    // for the bulk of the sampled region; a subtle text shadow handles small highlights.
    const needed=quantile(darkNeeds,.90);
    const alpha=headerTone==='dark'&&needed>.015?clamp(needed+.025,0,.65):0;
    applyHeader(headerTone,alpha,headerBottom);
    const alphas=[alpha,alpha,alpha];
    // Ambient effects are intentionally low intensity. Warm saturated regions favor
    // tiny star shapes; neutral or cold images use soft dots. No semantic recognition.
    const fxHeight=rect.height||Math.min(h*.46,390);
    const samples=[];
    for(let y=0;y<fxHeight/h*ch;y+=3)for(let x=0;x<cw;x+=3)samples.push(pixel(x,y));
    const avg=samples.reduce((a,p)=>a.map((v,i)=>v+p[i]),[0,0,0]).map(v=>v/Math.max(1,samples.length));
    const sat=(Math.max(...avg)-Math.min(...avg))/255;
    const warm=avg[0]>avg[2]+26&&sat>.20;
    let seed=1271;
    const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
    const fragment=document.createDocumentFragment();
    const count=warm?36:24;
    for(let i=0;i<count;i++){
      const x=4+rnd()*92,y=4+rnd()*82;
      const rgb=pixel(x*cw/100,y/100*fxHeight/h*ch);
      const lum=luminance(rgb);
      const star=warm&&i%3===0;
      const dark=lum<.36;
      const color=dark?(warm?(i%2===0?'#fff4c8':'#ffd782'):(i%3===0?'#ffffff':'#eef8ff')):(warm?(i%2===0?'#ffd782':'#ffb96b'):(i%2===0?'#c9ecff':'#9cc0d1')); 
      const strength=dark?(star?.92:.68):(star?.46:.32);
      const p=document.createElement('span');p.className='ambient-particle'+(star?' star':'');
      const vars={'--x':x+'%','--y':y+'%','--size':(star?8+rnd()*9:5+rnd()*10)+'px','--duration':(2.8+rnd()*3.2)+'s','--delay':(-rnd()*8)+'s','--particle-color':color,'--particle-glow':color+'88','--strength':strength,'--drift-x':((rnd()*12-6).toFixed(2))+'px'};
      Object.entries(vars).forEach(([k,v])=>p.style.setProperty(k,String(v)));fragment.append(p);
    }
    const nextParticleKey=loadedURL+'|'+w+'|'+h;
    if(particleKey!==nextParticleKey){fx.replaceChildren(fragment);particleKey=nextParticleKey;}
    metrics={status:'analyzed',alpha:alphas,headerTone,style:warm?'warm-stars':'soft-dots',particles:count,source:loadedURL};
  }
  async function refresh(){
    const token=++generation,url=getURL();
    try{
      if(!url)throw Error('No analyzable image');
      if(url!==loadedURL||!img){
        const candidate=await loadImage(url);
        if(token!==generation)return;
        img=candidate;loadedURL=url;
      }
      if(token!==generation)return;
      sample(img);
    }catch(error){if(token===generation)fallback();}
  }
  function schedule(){clearTimeout(timer);timer=setTimeout(refresh,100);}
  function pause(){root.dataset.motionPaused=String(document.hidden);}
  document.addEventListener('visibilitychange',pause);pause();
  window.addEventListener('resize',schedule,{passive:true});
  window.visualViewport?.addEventListener('resize',schedule,{passive:true});
  document.addEventListener('screenchange',schedule);
  new MutationObserver(schedule).observe(root,{attributes:true,attributeFilter:['data-background','class','style']});
  reduced.addEventListener?.('change',schedule);
  // For dynamic uploads / theme changes, assign a URL to --background-image then refresh.
  // Set data-background-motion="off" or call setMotion(false) to turn off all ambient effects.
  window.BackgroundEffects={refresh,setMotion(enabled){root.dataset.backgroundMotion=enabled?'on':'off';},getMetrics(){return metrics?{...metrics,alpha:[...metrics.alpha]}:null;}};
  refresh();
})();
