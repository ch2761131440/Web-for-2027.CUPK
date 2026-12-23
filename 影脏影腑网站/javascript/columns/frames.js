(function(){
  'use strict';
  const stage=document.querySelector('.face-pair');
  const header=document.querySelector('.topbar');
  const bands=Array.from(stage.querySelectorAll('.film-band'));
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');

  // 原接缝：每格宽 1200，画窗宽 1182，左右各留 9。两条胶片共用一张遮罩。
  let film='<svg xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none" viewBox="0 0 1200 494">';
  film+='<rect x="9" y="54" width="1182" height="386" rx="8"/>';
  for(let i=0;i<20;i++){
    const x=14+i*60;
    film+='<rect x="'+x+'" y="10" width="32" height="22" rx="4"/>';
    film+='<rect x="'+x+'" y="462" width="32" height="22" rx="4"/>';
  }
  film+='</svg>';
  stage.style.setProperty('--holes','url("data:image/svg+xml,'+encodeURIComponent(film)+'")');

  let scale,span,travel,phase;
  function layout(){
    const w=stage.clientWidth,h=stage.clientHeight;
    const angle=Math.min(.49,Math.atan2(h,w)*.49);
    const sin=Math.sin(angle),cos=Math.cos(angle);
    scale=Math.min(Math.max(w,1.43*h),2.16*h)/2048;
    span=Math.ceil(Math.hypot(w,h))+2;
    stage.style.setProperty('--w',w+'px');
    stage.style.setProperty('--h',h+'px');
    stage.style.setProperty('--span',span+'px');
    stage.style.setProperty('--tilt',-angle+'rad');
    phase=bands.map((band,i)=>{
      const img=band.querySelector('img');
      const x=img.offsetLeft-w/2;
      const y=((i?270:-320)*scale-x*sin)/cos;
      // 保留上方余量，避免竖屏上的剧照露出裁边。
      if(!i)img.style.height=Math.max(w>h?1.44*h:1.16*h,(h/2+y)/.22)+'px';
      img.style.top=(h/2+y)+'px';
      return span/2+x*cos-y*sin;
    });
    travel=h;
    stage.style.setProperty('--mask-size',1200*scale+'px '+494*scale+'px');
    draw();
  }
  function draw(){
    const distance=header.getBoundingClientRect().bottom-stage.getBoundingClientRect().top;
    const p=reduce.matches?0:Math.min(1,Math.max(0,distance/travel));
    bands.forEach((band,i)=>{
      const shift=(i?-1:1)*p*1480;
      const x=phase[i]+(shift-600)*scale;
      const y=span/2+(i?48:-542)*scale;
      band.style.setProperty('--offset',x+'px '+y+'px');
      band.style.setProperty('--drift',((i?-1:1)*1.45*(2*p-p*p))+'%');
    });
  }
  window.addEventListener('scroll',draw,{passive:true});
  window.addEventListener('pageshow',layout);
  window.addEventListener('resize',layout);
  layout();
})();
