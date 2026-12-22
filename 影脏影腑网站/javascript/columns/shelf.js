/* 专栏文章只在专栏页读取，沿用组内独立文章链接。 */
(function () {
  "use strict";
  const section = document.body.dataset.section;
  const reel = document.querySelector(".reel");
  const viewport = reel.querySelector(".reel-view");
  const track = document.getElementById("featuredGrid");
  const more = document.getElementById("moreList");
  const prev = reel.querySelector(".turn-prev");
  const next = reel.querySelector(".turn-next");
  const live = reel.querySelector(".reel-status");
  const items = (window.YZ?.articles || [])
    .filter(a => a.sectionId === section && a.title && /^pages\/[\w/-]+\.html$/.test(a.url))
    .sort((a,b) => Number(!!b.featured)-Number(!!a.featured) || a.slot-b.slot);
  const slides = [];
  const small = matchMedia("(max-width:900px)");
  const reduce = matchMedia("(prefers-reduced-motion:reduce)");
  let moving = false;

  function node(tag,cls,text) {
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    if (text) el.textContent = text;
    return el;
  }
  function image(path,cls) {
    const el = node("img",cls);
    el.src = /^images\/[\w/-]+\.(?:jpe?g|webp|png)$/i.test(path) ? path : "images/still-"+section+".jpg";
    el.alt = "";
    el.draggable = false;
    el.decoding = "async";
    if (cls === "row-art") el.loading = "lazy";
    return el;
  }
  function caption(a,featured) {
    const el=node("div","caption");
    const meta=node("div","meta");
    el.append(node("h3","",a.cardTitle || a.title),node("p",featured ? "touch-summary":"row-summary",a.summary));
    [a.kind,a.sourceDate?.slice(0,4)].filter(Boolean).forEach((text,i)=>{
      if (i) meta.append(node("i"));
      meta.append(node("span","",text));
    });
    el.append(meta);
    return el;
  }
  // 短暂经过不立即展开摘要，焦点移到卡片上时则直接展示简介。
  function watch(entry,link) {
    let timer;
    function hide() {
      clearTimeout(timer);
      entry.classList.remove("revealed");
    }
    link.addEventListener("pointerenter",event=>{
      if (event.pointerType!=="mouse" || moving) return;
      timer=setTimeout(()=>{
        if (!moving && !entry.inert && link.matches(":hover")) entry.classList.add("revealed");
      },105);
    });
    link.addEventListener("pointerleave",hide);
    link.addEventListener("blur",hide);
    link.addEventListener("focus",()=>{
      if (!moving && link.matches(":focus-visible")) entry.classList.add("revealed");
    });
    link.addEventListener("keydown",e=>{ if (e.key==="Escape") hide(); });
  }
  items.forEach((item,index)=>{
    const featured = item.featured && slides.length < 3;
    const link=node("a",featured ? "card-link":"row");
    link.href=item.url;
    const id="slot-"+(item.slot || index+1);
    if (featured) {
      const entry=node("article","entry");
      entry.id=id;
      link.draggable=false;
      link.setAttribute("aria-label",item.title+"　"+item.summary);
      const frame=node("div","frame");
      const peek=node("div","peek");
      peek.append(node("span","",item.summary),node("b","","阅读图文 →"));
      // 这张原封面为黑白剧照，列表使用同一篇已配好的彩色预览图。
      const cover=item.cover==="images/columns/shot-7-17.webp" ? item.previewImage : item.cover;
      frame.append(image(cover,"first"),peek);
      link.append(frame,caption(item,true));
      entry.append(link);
      watch(entry,link);
      slides.push(entry);
    } else {
      link.id=id;
      const arrow=node("span","row-arrow","↗");
      arrow.setAttribute("aria-hidden","true");
      link.append(image(item.cover,"row-art"),caption(item,false),arrow);
      more.append(link);
    }
  });
  document.querySelector(".featured").hidden=!slides.length;
  document.querySelector(".explore").hidden=!more.children.length;
  document.getElementById("empty").hidden=!!items.length;

  const target = /^#slot-\d+$/.test(location.hash) ? location.hash.slice(1) : "";
  const selected = slides.findIndex(s=>s.id===target);
  if (slides.length===3) startReel();
  else {
    // 内容不足时直接列出已有文章，不出现无效轮播。
    reel.classList.add("static");
    prev.hidden=next.hidden=true;
    track.append(...slides);
  }
  if (target) document.getElementById(target)?.scrollIntoView({block:"center"});

  function startReel() {
    const count=slides.length;
    const wrap=i=>((i%count)+count)%count;
    let center=selected>=0 ? selected : (small.matches ? 0 : 1);
    // 位置以一格卡片为单位，速度以格/秒为单位，与设备的刷新率无关。
    let position=center, velocity=0, goal=center, pitch=1;
    let frameId=0, lastTime=0, drag=null, preventClick=false, followFocus=false;

    // 每篇只创建一张无焦点的替身。它负责同一张卡片从另一侧露出的部分。
    const pairs=slides.map(slide=>{
      const edge=slide.cloneNode(true);
      edge.removeAttribute("id");
      edge.className="entry edge";
      edge.inert=true;
      edge.setAttribute("aria-hidden","true");
      edge.querySelector("a").removeAttribute("href");
      return [slide,edge].map(el=>({el,caption:el.querySelector(".caption")}));
    });
    track.append(...slides, ...pairs.map(pair=>pair[1].el));

    function place(card,d) {
      const distance=Math.min(1,Math.abs(d));
      card.el.style.transform="translate3d("+(d*pitch)+"px,0,0) scale("+(1-.034*distance)+")";
      card.el.style.opacity=1-(small.matches ? .48 : .12)*distance;
      // 手机只显示居中的摘要，滑动时随卡片位置交接。
      card.caption.style.opacity=small.matches ? Math.max(0,1-distance*1.6) : "";
    }
    function paint() {
      pairs.forEach(([real,edge],i)=>{
        const delta=i-position;
        const d=delta-count*Math.round(delta/count);
        place(real,d);
        place(edge,d<0 ? d+count : d-count);
      });
    }
    function measure() {
      pitch=track.getBoundingClientRect().width+parseFloat(getComputedStyle(track).columnGap);
      const picture=slides[center].querySelector(".frame");
      const padding=parseFloat(getComputedStyle(viewport).paddingTop);
      reel.style.setProperty("--arrow-y",(padding+picture.offsetHeight/2)+"px");
      paint();
    }
    function syncLinks() {
      // 只在停稳后同步 Tab 键顺序。轮播过程没有节点创建、删除或测量。
      const first=slides[wrap(center-1)];
      const last=slides[wrap(center+1)];
      if (track.firstElementChild===slides[center]) track.prepend(first);
      else if (track.firstElementChild===last) track.insertBefore(last,slides[center].nextSibling);
      slides.forEach((el,i)=>el.inert=small.matches && i!==center);
    }
    function begin() {
      if (moving) return;
      moving=true;
      reel.classList.add("is-moving");
      slides.forEach(el=>el.classList.remove("revealed"));
    }
    function finish() {
      center=wrap(goal);
      position=goal=center;
      velocity=0;
      paint();
      syncLinks();
      moving=false;
      reel.classList.remove("is-moving");
      if (followFocus) slides[center].querySelector("a").focus({preventScroll:true});
      followFocus=false;
      live.textContent=(center+1)+" / "+count+"　"+slides[center].querySelector("h3").textContent;
    }
    // 临界阻尼的解析解。输入只改变落点，正在运行的同一帧循环保留位置和速度。
    function tick(now) {
      frameId=0;
      const dt=Math.max(0,(now-lastTime)/1000);
      lastTime=now;
      const omega=14, offset=position-goal;
      const k=velocity+omega*offset;
      const decay=Math.exp(-omega*dt);
      position=goal+(offset+k*dt)*decay;
      velocity=(velocity-omega*k*dt)*decay;
      if (reduce.matches || (Math.abs(position-goal)<.001 && Math.abs(velocity)<.02)) {
        finish();
        return;
      }
      paint();
      frameId=requestAnimationFrame(tick);
    }
    function glide(to) {
      goal=to;
      begin();
      if (reduce.matches) {
        cancelAnimationFrame(frameId);
        frameId=0;
        finish();
      } else if (!frameId) {
        lastTime=performance.now();
        frameId=requestAnimationFrame(tick);
      }
    }
    function shift(dir) {
      if (drag) return;
      // 单击恰好一格。连点只按眼前位置和同向速度向前看，绝不累计点击次数。
      const ahead=Math.min(.44,Math.max(0,dir*velocity)*.085);
      glide(Math.round(position+dir*(1+ahead)));
    }
    prev.addEventListener("click",()=>shift(-1));
    next.addEventListener("click",()=>shift(1));
    reel.addEventListener("keydown",e=>{
      if (e.key!=="ArrowLeft" && e.key!=="ArrowRight") return;
      e.preventDefault();
      if (e.repeat || drag) return;
      followFocus=!!e.target.closest(".card-link");
      shift(e.key==="ArrowRight" ? 1 : -1);
    });

    // 横向拖动可在滑行中途接手。纵向操作仍由页面处理。
    viewport.addEventListener("pointerdown",e=>{
      if (!e.isPrimary || e.button!==0 || drag) return;
      preventClick=moving;
      drag={id:e.pointerId,x:e.clientX,y:e.clientY,time:e.timeStamp,locked:false};
    });
    viewport.addEventListener("pointermove",e=>{
      if (!drag || e.pointerId!==drag.id) return;
      const dx=drag.x-e.clientX, dy=drag.y-e.clientY;
      if (!drag.locked) {
        if (Math.max(Math.abs(dx),Math.abs(dy))<7) return;
        if (Math.abs(dy)>Math.abs(dx)) { drag=null; return; }
        viewport.setPointerCapture(e.pointerId);
        cancelAnimationFrame(frameId);
        frameId=0;
        drag.locked=true;
        drag.start=position;
        velocity=0;
        followFocus=false;
        begin();
        reel.classList.add("is-dragging");
      }
      const nextPosition=drag.start+dx/pitch;
      const dt=Math.max(1,e.timeStamp-drag.time);
      const speed=(nextPosition-position)*1000/dt;
      velocity+=(speed-velocity)*(1-Math.exp(-dt/45));
      velocity=Math.max(-8,Math.min(8,velocity));
      position=nextPosition;
      drag.time=e.timeStamp;
      paint();
    });
    function endDrag(e) {
      if (!drag || e.pointerId!==drag.id) return;
      const start=drag;
      drag=null;
      if (!start.locked) return;
      reel.classList.remove("is-dragging");
      preventClick=true;
      // 甩手时保留末段速度；手指停住再松开时只就近对齐。
      velocity*=e.type==="pointerup" ? Math.exp(-Math.max(0,e.timeStamp-start.time)/65) : 0;
      glide(Math.round(position+velocity*.17));
    }
    ["pointerup","pointercancel","lostpointercapture"].forEach(type=>viewport.addEventListener(type,endDrag));
    viewport.addEventListener("click",e=>{
      if (preventClick && e.detail) { e.preventDefault(); preventClick=false; }
    },true);
    small.addEventListener("change",()=>{ syncLinks(); measure(); });
    syncLinks();
    measure();
    new ResizeObserver(measure).observe(track);
  }
})();
