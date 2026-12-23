(function(){
  'use strict';
  // 每组依次是右列、左列和标红词。同一词出现两次时只标左列。
  const quotes=[
    [["一辈子", "就是一辈子"], "一辈子"],
    [["不疯魔", "不成活"], "疯魔"],
    [["你是真虞姬", "我乃假霸王"], "假"],
    [["我本是男儿郎", "又不是女娇娥"], "男儿郎"],
    [["我本是女娇娥", "又不是男儿郎"], "女娇娥"],
    [["他们怎么", "成的角儿啊"], "角儿"],
    [["人 得自个儿", "成全自个儿"], "成全"],
    [["师哥", "我准送你这把剑"], "剑"],
    [["一笑万古春", "一啼万古愁"], "愁"],
    [["不到园林", "怎知春色如许"], "春色"],
    [["师哥", "你别走"], "别走"],
    [["又不上台", "要剑干什么"], "剑"],
    [["娘 手冷", "水都冻冰了"], "手冷"],
    [["不关师哥的事", "您打我"], "我"],
    [["错了", "又错了"], "错了"],
    [["蝶衣", "小豆子"], "小豆子"]
  ];
  const stage=document.getElementById('stage');
  const rail=document.getElementById('rail');
  const dots=document.getElementById('dots');
  const menu=document.getElementById('contents');
  const status=document.getElementById('current');
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const total=quotes.length;
  const cards=[], markers=[];
  let current=0, pos=0, goal=0;
  let frame=0, timer=0, drag=null;
  let width,height,h,w,gap,end,ratio,step,mid;
  const wrap=n=>(n%total+total)%total;
  const ease=t=>t*t*(3-2*t);
  const limit=t=>Math.max(0,Math.min(1,t));

  // 两列由右向左排列。先把同一句中需互换的三个字单独包起来。
  quotes.forEach(([lines,accent],i)=>{
    const card=document.createElement('div');
    card.className='quote';
    lines.forEach((text,k)=>{
      const col=document.createElement('span');
      col.className='phrase';
      const focus=text.includes(accent) && (k===1||!lines[1].includes(accent));
      if(i===3||i===4){
        col.append(text.slice(0,3));
        const change=document.createElement(focus?'b':'span');
        change.className='changed';
        change.textContent=text.slice(3);
        col.append(change);
      }else if(focus){
        const at=text.indexOf(accent);
        const red=document.createElement('b');
        red.textContent=accent;
        col.append(text.slice(0,at),red,text.slice(at+accent.length));
      }else col.textContent=text;
      card.append(col);
    });
    rail.append(card);
    cards.push(card);

    const dot=document.createElement('button');
    dot.title=lines.join('　');
    dot.setAttribute('aria-label','第'+(i+1)+'句　'+dot.title);
    dot.onclick=()=>jump(i);
    dots.append(dot);
    markers.push(dot);
  });

  // 复用 v15 的字号、列间距和递减比例。尺寸只在窗口变化时计算。
  function resize(){
    width=stage.clientWidth;
    height=stage.clientHeight;
    const mobile=width<=734&&innerHeight>=innerWidth;
    step=mobile?width*.43:Math.max(155,Math.min(width*.255,height*.59,468));
    h=height*(height<340 ? .69 : .78);
    w=mobile?width*.58:Math.min(width*.30,h*.50);
    end=width*(mobile ? .93 : .88);
    gap=width*(mobile ? .06 : .08);
    ratio=mobile ? .49 : .68;
    mid=height*.47-h/2;
    cards.forEach((card,i)=>{
      const chars=Math.max(...quotes[i][0].map(s=>s.length));
      card.style.width=w+'px';
      card.style.height=h+'px';
      card.style.fontSize=Math.min(w/2.36,h/(chars*1.055+.72))+'px';
    });
    draw();
  }
  // 已读台词离主句越远，字号和间隔按相同比例缩小。
  function edge(n){return end-(w+gap)*(1-Math.pow(ratio,n))/(1-ratio)}
  // pos 的整数部分表示当前组，小数部分表示正在移动的距离。
  function draw(pair=false,fraction=0){
    const point=wrap(Math.round(pos));
    // 编号向前走。当前句移向左侧，前面读过的句子逐次缩小。
    cards.forEach((card,i)=>{
      let d=wrap(Math.floor(pos)-i+1)-1+(pos-Math.floor(pos));
      let fade=1;
      card.style.removeProperty('--swap');
      // 《思凡》只原位互换后面三个字。换完后，上一句在左侧留作对照。
      if(pair&&(i===3||i===4)){
        if(i===(fraction<.5?3:4)){
          d=0;
          card.style.setProperty('--swap',Math.abs(2*fraction-1));
        }else if(i===3){
          d=1;fade=2*fraction-1;
        }else d=-1;
      }
      card.hidden=d<=-1||d>=5;
      card.classList.toggle('entering',d<0&&d>-1);
      if(card.hidden)return;
      const scale=Math.pow(ratio,Math.max(0,d))*(1-ease(limit(d-4)));
      const left=d>=0?edge(d)-w*scale:edge(d+1)+gap+ease(-d)*(width-end-gap);
      const power=d>=0?Math.pow(.53,d):1-ease(-d);
      card.style.setProperty('--light',power*fade);
      const ready=ease(limit(d));
      card.style.setProperty('--first',.45+.55*ready);
      card.style.setProperty('--prepare',ready);
      card.style.transform='translate('+left+'px,'+mid+'px) scale('+scale+')';
    });
    markers.forEach((dot,i)=>dot.setAttribute('aria-current',String(point===i)));
  }

  // 轮播只在等待下一句时计时。手动选句后留出七秒阅读时间。
  function schedule(manual=false){
    clearTimeout(timer);
    if(reduce.matches||document.hidden||!onScreen||menu.open||drag||frame)return;
    const delay=manual?7000:4500+(quotes[current][0][0].length-3)*110;
    timer=setTimeout(()=>move(1,true),delay);
  }
  // 标红由 CSS 跟随整列出现，只给后半句设置入场时间。
  function mark(i,style){
    cards.forEach((el,n)=>{
      el.className='quote'+(n===i?' current '+style:'');
    });
    current=i;
    const words=quotes[i][0];
    status.textContent=words.join('，');
    cards[i].style.setProperty('--after',(850+words[0].length*90)+'ms');
  }
  function settle(at,manual,style){
    frame=0;
    pos=goal=wrap(at);
    mark(pos,style===undefined?'speak':style);
    draw();
    schedule(manual);
  }
  function cancel(){
    clearTimeout(timer);
    cancelAnimationFrame(frame);
    frame=0;
  }
  // 每次只执行一个切换。手动操作可以直接接管正在移动的台词。
  function slide(to,auto=false){
    cancel();
    const start=pos;
    goal=to;
    const pair=start===3&&goal===4&&!reduce.matches;
    const duration=pair?1050:auto?800:460;
    if(reduce.matches||Math.abs(start-to)<.001){settle(to,!auto);return}
    const now=performance.now();
    function tick(time){
      const t=limit((time-now)/duration);
      if(t>=1){settle(to,!auto,pair?'swapped':undefined);return}
      const u=ease(t);
      pos=start+(to-start)*u;
      if(pair&&t>=.5&&current!==4)mark(4,'swapped');
      draw(pair,u);
      frame=requestAnimationFrame(tick);
    }
    frame=requestAnimationFrame(tick);
  }
  function move(dir,auto=false){
    if(drag)return;
    slide(goal+dir,auto);
  }
  function replay(){
    cancel();
    const n=wrap(Math.round(pos));
    cards[n].className='quote';
    void cards[n].offsetWidth;
    settle(n,true);
  }
  // 点选相邻圆点时平移，跨多组时直接定位，避免快速闪过中间的台词。
  function jump(n){
    if(drag)return;
    const d=wrap(n-wrap(Math.round(pos)));
    if(!d){replay();return}
    if(d===1||d===total-1){slide(Math.round(pos)+(d===1?1:-1));return}
    cancel();
    settle(n,true);
  }
  // 向左拖动进入下一组。上下滑动和普通滚轮仍用于阅读帖子。
  stage.onpointerdown=e=>{
    if(!e.isPrimary||e.button!==0||e.target.closest('button'))return;
    cancel();
    stage.setPointerCapture(e.pointerId);
    drag={id:e.pointerId,x:e.clientX,at:pos};
  };
  stage.onpointermove=e=>{
    if(!drag||e.pointerId!==drag.id)return;
    pos=drag.at-(e.clientX-drag.x)/step;
    if(Math.abs(pos-drag.at)>.04){
      stage.classList.add('drag');
    }
    draw();
  };
  stage.onpointerup=stage.onpointercancel=stage.onlostpointercapture=e=>{
    if(!drag||drag.id!==e.pointerId)return;
    const delta=pos-drag.at;
    let to=Math.round(drag.at);
    if(e.type==='pointerup'&&Math.abs(delta)>.15)to=Math.round(pos+Math.sign(delta)*.34);
    drag=null;
    stage.classList.remove('drag');
    slide(to);
  };
  let lastWheel=-Infinity;
  stage.addEventListener('wheel',e=>{
    if(e.ctrlKey||e.metaKey||drag)return;
    const horizontal=Math.abs(e.deltaX)>Math.abs(e.deltaY);
    if(!horizontal&&!e.shiftKey)return;
    e.preventDefault();
    const delta=horizontal?e.deltaX:e.deltaY;
    if(Math.abs(delta)<1||performance.now()-lastWheel<490)return;
    lastWheel=performance.now();
    move(Math.sign(delta));
  },{passive:false});
  document.addEventListener('keydown',e=>{
    // 保留顶栏、目录与精选帖自己的快捷键。
    if(e.defaultPrevented||e.altKey||e.ctrlKey||e.metaKey||drag||!onScreen||menu.open)return;
    if(e.target!==document.body&&!stage.contains(e.target))return;
    const key=e.key.toLowerCase();
    if(key==='arrowright'||key==='arrowleft'){e.preventDefault();move(key==='arrowright'?1:-1)}
  });
  // 滚到帖子或打开目录时，不在后台继续换句。返回后再自动轮播。
  let onScreen;
  function checkStage(){
    const visible=stage.getBoundingClientRect().bottom>innerHeight/2;
    if(visible!==onScreen){
      onScreen=visible;
      schedule();
    }
  }
  window.addEventListener('scroll',checkStage,{passive:true});
  window.addEventListener('resize',checkStage);
  document.getElementById('openContents').addEventListener('click',()=>schedule());
  menu.addEventListener('close',()=>schedule());
  document.addEventListener('visibilitychange',()=>schedule());
  reduce.addEventListener('change',()=>schedule());
  window.addEventListener('resize',resize);
  resize();
  checkStage();
  settle(0,false);
})();
