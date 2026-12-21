(() => {
  const svg = document.querySelector('[data-section-id="plot"] .motion svg')
  const row = (n, fn)=> Array.from({length:n}, (_,i)=>fn(i)).join('')
  // Each exposure is cut by the same coat and profile. The images travel
  // at a different speed from the outline, as in a double exposure.
  const views = [
    `<g fill="#241e1b">
      <ellipse cx="385" cy="221" rx="177" ry="153" fill="url(#amber)"/>
      <path d="M230 180L610 36V86L230 225Z"/>
      <path stroke="#101116" stroke-width="6" d="M220 265L620 109M220 228L620 73"/>
      ${row(10,i=>`<path transform="translate(${235+i*39} ${259-i*15})" d="M0 0l14 -42 25 27" fill="none" stroke="#161618" stroke-width="4"/>`)}
      <path d="M429 173h13v248h-13zM430 253Q428 186 361 213Q421 176 435 214Z"/>
      <path d="M395 191v68" stroke="#141519" stroke-width="3"/><path d="M372 266l21 -13h5l21 13Z"/>
      <path d="M210 332Q211 312 235 312H720V477H210Z"/>
      ${row(12,i=>`<rect x="${223+i*42}" y="332" width="29" height="41" rx="4" fill="#ffd69b"/>`)}
    <ellipse cx="395" cy="269" rx="14" ry="4" fill="#ffe2ab"/></g>`,
    `<ellipse cx="396" cy="293" rx="167" ry="164" fill="url(#mist)"/>
    <path d="M202 278Q259 256 294 275T390 267T483 237T646 194V436H202Z" fill="#88bdc0" opacity=".72"/>
    <path d="M210 299H680V480H589C573 270 337 270 316 480H210Z" fill="#0e232c"/>
    <path d="M292 302H670M312 477C330 262 580 262 595 477" fill="none" stroke="#ddd" stroke-width="3"/>
    <path d="M240 280H640M240 290H640" stroke="#121215" stroke-width="3"/>
    ${row(16,i=>`<path transform="translate(${245+i*25} 300)" d="M-3 0V-25l3 -6 3 6V0Z" fill="#121215"/>`)}
    ${row(19,i=>`<path d="M${404+Math.sin(i*13)*25} ${370+i*5}h${48+31*Math.sin(i*16)}" stroke="#b8e2de" stroke-width="2"/>`)}`,
    `<path d="M476 110L258 343H417L499 108Z" fill="url(#shaft)"/>
    <ellipse cx="363" cy="343" rx="90" ry="6" fill="#f2cda2" opacity=".65"/>
    ${row(6,i=>`<path d="M${424+i*22} 96Q${432+i*15} 259 558 286Q466 337 490 499H678V96Z" fill="url(#fold)"/>`)}
    <path d="M246 363H603M251 374H601M253 394H594" stroke="#ddd" opacity=".38" stroke-width="2"/>`
  ]
  svg.innerHTML=`<defs>
  <radialGradient id="amber"><stop stop-color="#de9436"/><stop offset=".54" stop-color="#efb975" stop-opacity=".8"/><stop offset="1" stop-color="#dba461" stop-opacity="0"/></radialGradient>
  <radialGradient id="mist"><stop stop-color="#81c8cb"/><stop offset="1" stop-color="#5496ad" stop-opacity="0"/></radialGradient>
  <linearGradient id="shaft" x2=".2" y2="1"><stop stop-color="#f4d4af" stop-opacity=".86"/><stop offset="1" stop-color="#cf885c" stop-opacity=".26"/></linearGradient>
  <linearGradient id="fold" x2="1" y2=".1"><stop stop-color="#30151b"/><stop offset=".4" stop-color="#9b5147"/><stop offset=".8" stop-color="#301519"/></linearGradient>
  </defs>
  ${views.map((v,i)=>`<g class="exposure">
    <use href="#man" fill="${['url(#silver)','#626262','url(#ink)'][i]}"/>
    <g clip-path="url(#inside)"><g class="view" opacity="${[.74,.8,.82][i]}">${v}</g></g>
    <path d="M349 272Q399 238 466 222L469 227Q408 242 351 278Z" fill="#bb3928"/>
  </g>`).join('')}
  <path id="silk" fill="none" stroke="#c73f2c" stroke-width="2.6" stroke-linecap="round"/>`
  const layers=[...svg.querySelectorAll('.exposure')]
  const silk=svg.querySelector('#silk')
  const ease=(t,a,b)=>{const v=Math.max(0,Math.min(1,(t-a)/(b-a)));return v*v*(3-2*v)}
  // Start with the station already visible. The two later exposures
  // dissolve into it instead of running the entire journey backwards.
  const duration=5.6
  function draw(t){
    const phase=2*Math.PI*t/duration
    const b=ease(t,.18,1.72), c=ease(t,1.72,3.45), out=ease(t,4.2,duration)
    const x=483-164*b-166*c-35*out
    const y=285+15*b+14*c+5*out
    const size=.73+.17*b+.23*c+.04*out
    const angle=12-10*b-8*c
    const hold=[b,c,0], stop=[483,319,153], level=[285,300,314]
    const weights=[1-.35*ease(t,.18,.85)*(1-out),
      ease(t,.18,.85)*(1-.22*ease(t,1.72,2.42))*(1-ease(t,4.2,5.25)),
      ease(t,1.72,2.42)*(1-out)]
    layers.forEach((g,i)=>{
      const locked=hold[i]>0
      const px=locked?stop[i]:x, py=locked?level[i]:y
      const s=locked?[.73,.9][i]:size
      const tilt=locked?[12,2][i]:angle
      g.setAttribute('transform',`translate(${px} ${py}) scale(${s}) rotate(${tilt}) translate(-349 -272)`)
      g.setAttribute('opacity',weights[i]*[.86,.94,.85][i])
      g.querySelector('.view').setAttribute('transform',`translate(${(stop[i]-px)*.38+9*Math.sin(phase+i)} ${[12,-63,-16][i]})`)
    })
    let d='M483 285'
    const knots=[[x,y],[483,285],[319,300]]
    const last=c>0?2:b>0?1:0
    for(let i=1;i<=last;i++){
      const [u,v]=i===last?knots[0]:knots[i+1]
      const from=[695,483,319][i], span=from-u
      const h=Math.min(1,Math.abs(span)/135)
      const startY=[244,285,300][i]
      d+=`C${from-span*.37} ${startY+h*(i===1?58:-48)} ${u+span*.33} ${v+h*(i===1?30:-10)+h*7*Math.sin(phase)} ${u} ${v}`
    }
    silk.setAttribute('d',d)
    silk.setAttribute('opacity',.91*(1-ease(t,4.2,5.25)))
  }
  document.querySelector('[data-section-id="plot"] .motion').renderFrame = draw
})()
