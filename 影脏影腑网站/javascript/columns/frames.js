/* 《霸王别姬》画面专栏 · 镜头阵列 v3。目录中的画面卡片使用独立的 image.js。 */
(() => {
  'use strict';
  const $=id=>document.getElementById(id);
  const screen=$('view'),c=screen.getContext('2d',{alpha:false});
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 每幅依次为站内图片、水平取景焦点、标题和两行说明。顺序与底部圆点一致。
  const frames=[
    ["images/columns/stills/im6-3.jpg", 0.52, "虞姬入画", "珠帘垂在眉间，指尖还停在脸侧。", "金光只落在一边，另一边已经入了夜。"],
    ["images/columns/stills/c9.jpg", 0.71, "落笔", "两张脸挨得很近，中间只隔着一支笔。", "笔尖落下去，霸王的眉眼就有了轮廓。"],
    ["images/columns/shot-5-16.webp", 0.55, "隔着灯火", "菊仙抬眼看过来。", "身后的人影，已经化进一片粉红的光里。"],
    ["images/columns/stills/im5-3.jpg", 0.54, "一束光", "场馆隐在黑暗里，蓝光从头顶落下。", "两个身影站在光里，影子却一直伸向台下。"],
    ["images/columns/shot-7-17.webp", 0.48, "台下", "一张张小脸从人群里探出来。", "黑白的画面里，眼睛比脸谱还要亮。"],
    ["images/columns/shot-9-85.webp", 0.5, "暗处", "周围看不清了，只剩下一张小小的脸。", "灯火照出他的眼睛，也照出眼下的阴影。"],
    ["images/columns/shot-3-25.webp", 0.58, "满室红", "红光从帷幕后透出来。", "人退到暗处，衣袖和手却留在了光里。"],
    ["images/columns/stills/r42-2.jpg", 0.37, "镜里镜外", "镜框把两个人圈进同一幅画。", "一个人在眼前，一个人落在远处。"],
    ["images/columns/shot-8-15.webp", 0.57, "幕前", "一排灯点亮了金色的帷幕。", "两个人站在最亮的地方，成了两道剪影。"],
    ["images/columns/stills/im6-5.jpg", 0.33, "并肩", "金线、珠花、红底的帷幕挤满了画面。", "两张脸一明一暗，一低一高。"],
    ["images/columns/stills/still6.jpg", 0.69, "对望", "一边是浓墨勾成的脸谱，一边是素净的侧脸。", "两道目光在那盏灯前相遇。"],
    ["images/still-image.jpg", 0.48, "醉卧", "人一倒，凤冠也跟着倾斜。", "珠串横过画面，只有脸上的白没有变。"],
    ["images/still-role.jpg", 0.63, "相依", "两颗头轻轻靠在一起。", "卸去油彩，连衣领都只剩下素白。"],
    ["images/columns/stills/p21-w10.jpg", 0.57, "台上台下", "光从舞台一侧斜照进来。", "低处的视角，让戏服和身后的画像一同高悬。"],
    ["images/columns/shot-11-96.webp", 0.5, "剑光", "两只手从画面的两边伸进来。", "一抹冷光横在中间，细得像一条线。"],
    ["images/columns/shot-2-18.webp", 0.71, "回首", "两张脸从烟雾里慢慢显出来。", "背后的那一点光，刚好停在两人之间。"]
  ];
  const n=frames.length,imgs=[],ivory='#f9eedc';
  const clamp=(x,l=0,h=1)=>Math.min(h,Math.max(l,x)),mix=(a,b,u)=>a+(b-a)*u,wrap=i=>(i%n+n)%n;
  const smooth=x=>(x=clamp(x),x*x*(3-2*x));
  let W,H,mobile,dpr,frameW,frameH,centerY,endX,falloff,railGap,margin,advance;
  let pos=0,dest=0,vel=0,drag=null,crops=[];
  function fontText(str,x,y,fs,col=ivory,a=1,b=false,spacing=0){
    if(a<=.002)return;
    c.save();c.fillStyle=col;c.globalAlpha=clamp(a);c.textBaseline='middle';c.textAlign='left';
    c.font=(b?'700 ':'400 ')+fs+'px FrameSong,ColumnSong,"Songti SC",SimSun,serif';
    if(!spacing)c.fillText(str,x,y);
    else{
      c.textAlign='center';let step=fs+spacing,s=x+fs/2;
      for(let j=0;j<str.length;j++)c.fillText(str[j],s+step*j,y)
    }
    c.restore()
  }
  function resize(w,h,r=1){
    W=w;H=h;
    // 站点的顶栏和下沿的精选提示由 DOM 呈现，画布仅占内容区。
    mobile=W<735 && H+64>W*.92;
    dpr=Math.min(r,2,Math.sqrt(3750000/(W*H)));screen.width=Math.round(W*dpr);screen.height=Math.round(H*dpr);
    c.setTransform(dpr,0,0,dpr,0,0);c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
    margin=W*(mobile?.064:.048);railGap=clamp(W*.015,9,32);
    frameW=mobile?W*.665:Math.min(W*.516,H*1.165);
    frameH=mobile?Math.min(H*.53,frameW*1.11):Math.min(H*.656,frameW*.574);
    centerY=H*(mobile?.547:.53);
    endX=mobile?W*.959:Math.min(W*.956,W*.558+frameW*.732);
    const leftLimit=W*(mobile?.004:.006);
    falloff=clamp((endX-frameW-leftLimit)/(endX+railGap-leftLimit),.265,.632);
    advance=mobile?Math.min(W*.41,244):clamp(Math.min(W*.249,H*.595),151,468);
    crops=imgs.map((im,i)=>crop(im,i))
  }
  // 固定取景。远近只改变整幅图像的位置与统一缩放比例。
  // 由连续位置 pos 推出每一幅的矩形。最前一幅向右移出，后排沿水平方向依次补位。
  function rect(j){
    const d=j-pos,t=Math.max(d,0),scale=Math.pow(falloff,t)*(1-smooth(t-4));
    const right=endX-(frameW+railGap)*(1-Math.pow(falloff,d))/(1-falloff);
    const w=frameW*scale,h=frameH*scale;
    const x=d>=0?right-w:endX-(frameW+railGap)*(1-Math.pow(falloff,d+1))/(1-falloff)+railGap+smooth(-d)*Math.max(0,W-endX-railGap);
    return {i:wrap(j),j,d,x,y:centerY-h/2,w,h}
  }
  function crop(im,i){
    const k=Math.max(frameW/im.width,frameH/im.height),sw=frameW/k,sh=frameH/k;
    return [im,clamp(im.width*frames[i][1]-sw/2,0,im.width-sw),clamp(im.height*.465-sh/2,0,im.height-sh),sw,sh]
  }
  function panel(r){
    const [im,sx,sy,sw,sh]=crops[r.i];
    c.drawImage(im,sx,sy,sw,sh,r.x,r.y,r.w,r.h)
  }
  function title(i,al,shift){
    const f=frames[i],s=mobile?clamp(W*.086,29,44):clamp(Math.min(H*.075,W*.043),32,80);
    const z=mobile?clamp(W*.036,11,17):clamp(Math.min(W*.0120,H*.024),11,22);
    const x=margin,y=(mobile?H*.089:H*.102)+shift;
    fontText(f[2],x-1,y,s,ivory,al,true,s*.071);
    const ty=y+s*.81+z*.88;
    fontText(f[3],x,ty,z,'#e3d5c1',al*.81);fontText(f[4],x,ty+z*1.7,z,'#e3d5c1',al*.81)
  }
  function dots(){
    const gap=mobile?clamp(W*.032,10,15):clamp(W*.012,12,21);
    const radius=mobile?2:clamp(gap*.14,1.9,2.65);
    const y=H*(mobile?.908:.916),p=wrap(pos);
    c.save();
    for(let k=0;k<n;k++){
      const dist=Math.abs(p-k),u=smooth(1-Math.min(dist,n-dist));
      c.fillStyle='rgb('+Math.round(197+31*u)+','+Math.round(181-114*u)+','+Math.round(157-102*u)+')';
      c.globalAlpha=.49+u*.51;c.beginPath();
      c.arc(W*.5+gap*(k-(n-1)*.5),y,radius*(1+.59*u),0,Math.PI*2);c.fill()
    }
    c.restore()
  }
  function draw(){
    const k=Math.floor(pos),current=wrap(Math.round(pos));
    c.globalAlpha=1;c.fillStyle='#000';c.fillRect(0,0,W,H);
    for(let j=k+5;j>=k-1;j--){const r=rect(j);if(r.w>2&&r.x<W&&r.x+r.w>0){panel(r)}}
    const delta=pos-Math.round(pos);title(current,1-smooth((Math.abs(delta)-.14)/.36),-delta*16);
    dots();
  }

  // 保留原版的惯性与归位曲线，滚轮停止后就近停在整幅画面。
  let wheelAt=-1e4,rolling=false;
  const go=(v,speed=0)=>{
    dest=Math.round(v);vel=clamp(speed,-6.4,6.4);rolling=false;
    if(reduced){pos=dest;vel=0;dirty=true}
  };
  // 确认横向拖动后才接管镜头，纵向手势继续滚动专栏。
  function down(x,y,t,id){
    drag={x,y,t,id,start:pos,last:x,stamp:t,v:0,moved:false,vertical:false};
  }
  function slide(x,y,t){
    const g=drag;if(!g||g.vertical)return;
    const dx=x-g.x,dy=y-g.y;
    if(!g.moved){
      if(Math.abs(dy)>8&&Math.abs(dy)>1.35*Math.abs(dx)){g.vertical=true;return}
      if(Math.abs(dx)<5)return;
      g.moved=true;g.start=pos;vel=0;rolling=false
    }
    const delta=Math.max(5,t-g.stamp),speed=clamp((x-g.last)/advance*1000/delta,-7.5,7.5);
    g.v=mix(g.v,speed,1-Math.exp(-delta/53));g.last=x;g.stamp=t;
    pos=dest=g.start+dx/advance
  }
  function release(t,cancel=false){
    const g=drag;if(!g)return;
    drag=null;
    if(!g.moved)return;
    if(cancel){go(pos);return}
    const v=g.v*Math.exp(-Math.max(0,t-g.stamp-24)/62);
    let z=pos+v*.211;
    const offset=pos-g.start;
    if(Math.abs(v)<.5&&Math.abs(offset)>.24&&Math.abs(offset)<.5)z=Math.round(g.start)+Math.sign(offset);
    go(z,v)
  }
  function advanceTime(seconds){
    if(drag?.moved||rolling)return false;
    const a=pos-dest;
    if(!a&&!vel)return false;
    const w=11.5,dt=clamp(seconds,0,.06),b=vel+w*a,e=Math.exp(-w*dt);
    pos=dest+(a+b*dt)*e;vel=(vel-w*b*dt)*e;
    if(Math.abs(pos-dest)<.00028&&Math.abs(vel)<.004){pos=dest;vel=0}
    return true
  }

  const stage=$('stage'),hits=$('hits'),live=$('moment');
  let ready=false,pending=0,lastTime=0,lastLabel=-1,dirty=false;
  // 仅在位置变化、松手归位或尺寸改变时绘制。
  function tick(now){
    pending=0;
    if(!ready)return;
    const dt=lastTime?Math.min(.05,(now-lastTime)/1000):1/60;
    lastTime=now;
    if(rolling&&now-wheelAt>88)go(pos);
    const moved=advanceTime(dt);
    if(dirty||moved)draw();
    dirty=false;
    if(moved||rolling)pending=requestAnimationFrame(tick);
    else{
      lastTime=0;
      const i=wrap(Math.round(pos));
      if(!drag&&i!==lastLabel){
        live.textContent='第 '+(i+1)+' 幅，共 '+n+' 幅。'+frames[i].slice(2,5).join(' ');lastLabel=i
      }
    }
  }
  function render(){dirty=true;if(!pending&&ready)pending=requestAnimationFrame(tick)}
  function fit(){
    if(!ready)return;
    const w=stage.clientWidth,h=stage.clientHeight;
    if(!w||!h)return;
    if(drag){drag=null;go(pos)}
    resize(w,h,window.devicePixelRatio||1);render()
  }
  function local(e){
    const box=screen.getBoundingClientRect();
    return {x:(e.clientX-box.left)*W/box.width,y:(e.clientY-box.top)*H/box.height}
  }
  hits.onpointerdown=e=>{
    if(!ready||e.button!==0||drag||!e.isPrimary)return;
    const p=local(e);
    down(p.x,p.y,e.timeStamp,e.pointerId);hits.setPointerCapture(e.pointerId);render()
  };
  hits.onpointermove=e=>{
    if(!ready||!drag||drag.id!==e.pointerId)return;
    const p=local(e);
    slide(p.x,p.y,e.timeStamp);
    if(drag.moved)render()
  };
  function lift(e,cancel=false){
    if(!drag||e.pointerId!==drag.id)return;
    const p=local(e);
    if(!cancel&&p.x!==drag.last)slide(p.x,p.y,e.timeStamp);
    release(e.timeStamp,cancel);
    render()
  }
  hits.onpointerup=e=>lift(e);hits.onpointercancel=e=>lift(e,true);
  hits.onlostpointercapture=e=>lift(e,true);
  hits.addEventListener('wheel',e=>{
    if(!ready||e.ctrlKey||drag)return;
    const shift=e.shiftKey&&Math.abs(e.deltaY)>Math.abs(e.deltaX);
    if(!shift&&Math.abs(e.deltaY)>=Math.abs(e.deltaX))return;
    const dx=shift?e.deltaY:e.deltaX;if(!dx)return;
    e.preventDefault();
    const mul=e.deltaMode===1?18:e.deltaMode===2?advance:1;
    pos-=clamp(dx*mul/advance,-1,1);dest=pos;vel=0;rolling=true;wheelAt=performance.now();render()
  },{passive:false});
  window.addEventListener('blur',()=>{if(drag){drag=null;go(pos)}render()});
  window.addEventListener('resize',fit);
  window.addEventListener('keydown',e=>{
    if($('contents').open||e.defaultPrevented)return;
    if(!ready||drag||e.altKey||e.ctrlKey||e.metaKey||e.target.closest('input,textarea,select,button,a,.reel,[contenteditable=true]')||window.scrollY>H*.6)return;
    const dir=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;
    if(dir){e.preventDefault();go(Math.round(dest)+dir);render()}
  });
  async function start(){
    const loaded=await Promise.all(frames.map(([src])=>new Promise((ok,fail)=>{
      const img=new Image();img.onload=()=>ok(img);img.onerror=fail;img.src=src
    })));
    imgs.push(...loaded);
    if(document.fonts)await Promise.allSettled(['400 16px FrameSong','700 34px FrameSong','400 16px ColumnSong'].map(s=>document.fonts.load(s,'画面专栏')));
    ready=true;fit();draw();$('loading').hidden=true
  }
  start().catch(err=>{console.error(err);$('loading').textContent='剧照加载失败，请完整解压工程后刷新。'});
})();
