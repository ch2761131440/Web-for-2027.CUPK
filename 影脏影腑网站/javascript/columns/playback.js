(() => {
  const still = {plot:3.6, music:1.52, image:2.22, line:1.49}
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const cards = Array.from(document.querySelectorAll('.stack-item .card'), card => ({
    card, window:card.querySelector('.motion'), time:0, active:false
  }))
  // SVG fragment references are document-wide, even inside separate SVG roots.
  // The drawing modules already hold their element references at this point.
  for (const {card,window:panel} of cards) {
    const local = new Map()
    for (const el of panel.querySelectorAll('[id]')) {
      const id = card.dataset.sectionId+'-'+el.id
      local.set(el.id,id)
      el.id=id
    }
    for (const el of panel.querySelectorAll('[href],[fill],[stroke],[clip-path]')) {
      for (const name of ['href','fill','stroke','clip-path']) {
        const value=el.getAttribute(name)
        const match=value?.match(/^(?:url\()?#([\w-]+)\)?$/)
        if (match && local.has(match[1])) el.setAttribute(name,value.replace('#'+match[1],'#'+local.get(match[1])))
      }
    }
  }
  let frame, pending, last=0
  function draw(now) {
    const dt = last ? Math.min(.05,(now-last)/1000) : 0
    last=now
    for(const item of cards) {
      if(!item.active || !item.window.renderFrame) continue
      item.time=(item.time+dt)%5.6
      item.window.renderFrame(item.time)
    }
    frame=requestAnimationFrame(draw)
  }
  function update() {
    pending=0
    const bounds=cards.map(({card,window:panel})=>({
      top:card.getBoundingClientRect().top, art:panel.getBoundingClientRect()
    }))
    let playing=false
    cards.forEach((item,i)=>{
      // Sticky cards stay inside the viewport even when covered by their successor.
      const {art}=bounds[i]
      const bottom=Math.min(innerHeight,art.bottom,bounds[i+1]?.top??Infinity)
      const exposed=bottom-Math.max(0,art.top)
      item.active=!document.hidden&&!reduced.matches&&exposed>Math.min(art.height*.28,100)
      item.window.classList.toggle('play',item.active)
      if(item.active && item.window.renderFrame) playing=true
    })
    if(!playing){cancelAnimationFrame(frame);frame=0;last=0}
    else if(!frame) frame=requestAnimationFrame(draw)
  }
  function schedule(){if(!pending) pending=requestAnimationFrame(update)}
  function sync(){
    for(const {card,window:panel,time} of cards)
      panel.renderFrame?.(reduced.matches?still[card.dataset.sectionId]:time)
    update()
  }
  window.addEventListener('scroll',schedule,{passive:true})
  window.addEventListener('resize',schedule)
  window.addEventListener('pageshow',sync)
  document.addEventListener('visibilitychange',sync)
  reduced.addEventListener('change',sync)
  const resize=new ResizeObserver(schedule)
  cards.forEach(({card})=>resize.observe(card))
  sync()
})()
