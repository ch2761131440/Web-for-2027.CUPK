(() => {
const svg=document.querySelector('[data-section-id="line"] .motion svg')
const {sin,cos,PI}=Math
const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
const cycle=5.6
const sentence='我想飞过这片海，去见你。'
const voices=[
 ['en','I want to fly across this sea to see you.',22,'Georgia,serif',355],
 ['ja','この海を飛び越えて、あなたに会いに行きたい。',16,'Hiragino Mincho ProN, Yu Mincho, serif',369],
 ['es','Quiero cruzar este mar volando para verte.',19,'Georgia,serif',358]
]
const grad=(id,a,b,c,x=0,y=1)=>`<linearGradient id="${id}" x2="${x}" y2="${y}"><stop stop-color="${a}"/><stop offset=".57" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></linearGradient>`
svg.innerHTML=`<defs>
${grad('lineInk','#4b7378','#132d39','#0d171f',.94,.23)}
${grad('paper','#fff6da','#eee5d9','#97acb0',.5,1)}
${grad('wave','#78aaac','#2c5b69','#192532')}
${grad('rim','#faaf77','#d95839','#962f29')}
<radialGradient id="dawn"><stop stop-color="#ffc17d"/><stop offset="1" stop-color="#ffad78" stop-opacity="0"/></radialGradient>
<linearGradient id="veil"><stop stop-color="#0f1c25" stop-opacity=".05"/><stop offset=".35" stop-color="#071920" stop-opacity=".79"/><stop offset="1" stop-color="#122933" stop-opacity=".54"/></linearGradient>
<path id="wing" d="M4 0Q-5 -43 -51 -65C-72 -76 -86 -89 -103 -117Q-104 -96 -86 -76L-108 -92Q-101 -71 -74 -57L-96 -64Q-82 -44 -60 -41L-77 -42Q-60 -24 -44 -25L-53 -21Q-37 -5 -17 -3L-20 3Z"/>
${repeat(3,i=>`<path id="line${i}"/>`)}
</defs>
<path d="M0 0H640V400H0Z" fill="url(#veil)"/>
<g id="coast">
 <ellipse cx="535" cy="226" rx="196" ry="167" fill="url(#dawn)" opacity=".65"/>
 <circle cx="540" cy="223" r="56" fill="url(#rim)"/>
 <path d="M0 272Q212 249 405 262T690 260V400H0Z" fill="url(#wave)" opacity=".9"/>
 <g id="shine" fill="#ffe2b7">${repeat(37,i=>`<path opacity="${.19+.42*cos(i)**2}" d="M${528+sin(i*27)*i*1.16} ${268+i*3.6}l${16+12*cos(i*17)} 1 -19 1Z"/>`)}</g>
 <g fill="#111b25">
  <path d="M448 292L495 276 512 272 525 259 576 254 612 244 670 229V422H619L582 337 515 296Z"/>
  <path d="M535 263L541 233Q537 221 543 215L544 212Q537 205 542 201Q549 197 552 204L550 211 554 216 558 236 555 238 563 261H550L547 243 542 264Z"/>
  <path d="M544 214Q520 218 500 201Q522 222 548 216Z" fill="#af352a"/>
 </g>
</g>
<g id="surf">${repeat(4,i=>`<path id="s${i}" fill="${['#497581','#244e5b','#112937','#0d1d27'][i]}" opacity=".8"/>`)}</g>
<g id="mouth">
 <path id="speaker" fill="url(#paper)"/>
 <path id="lip" fill="#aa382b"/>
 <path d="M-12 343L57 309 70 333 130 410H-12Z" fill="#13232b"/><path d="M-7 340L57 309 58 315 -5 348Z" fill="#bd422e"/>
</g>
<g id="echo" fill="#fcdfb3" font-style="italic">
${voices.map(([lang,text,size,font,width],i)=>`<text id="v${i}" lang="${lang}" font-family="${font}" font-size="${size}" font-style="${i===1?'normal':'italic'}" textLength="${width}" lengthAdjust="spacingAndGlyphs"><textPath href="#line${i}">${text}</textPath></text>`).join('')}
</g>
<g id="bird">
 <use id="farWing" href="#wing" fill="#9fbfbd"/>
 <path fill="url(#paper)" d="M-38 -3Q-9 -12 21 -8Q33 -23 43 -18Q49 -17 51 -12L65 -9 51 -6Q44 -4 34 6Q19 19 -17 10L-62 27 -53 17 -76 21 -59 11 -81 9Z"/>
 <use id="nearWing" href="#wing" fill="url(#paper)"/>
 <path d="M43 -13L49 -12 44 -10Z" fill="#3b2421"/>
</g>
<g font-family="Source Han Serif SC, Songti SC, serif" font-size="34" text-anchor="middle" font-weight="700">
 ${Array.from(sentence,(ch,i)=>`<text id="g${i}" fill="${i>=8?'#ffb797':'#fff7e5'}" y="12">${ch}</text>`).join('')}
</g>
<path id="breath" fill="none" stroke="#dc543e" stroke-width="2" stroke-linecap="round" pathLength="1" stroke-dasharray="1"/>
`
const nodes=Object.fromEntries([...svg.querySelectorAll('[id]')].map(n=>[n.id,n]))
const attr=(id,k,v)=>nodes[id].setAttribute(k,v)
const move=(id,v)=>attr(id,'transform',v)
const opacity=(id,n)=>attr(id,'opacity',n)
const path=(id,d)=>attr(id,'d',d)
const ease=(t,a,b)=>{const u=Math.max(0,Math.min(1,(t-a)/(b-a)));return u*u*(3-2*u)}
const mix=(a,b,k)=>a+(b-a)*k
function draw(t){ t %= cycle
 const p=2*PI*t/cycle
 const arrival=ease(t,.02,.98), fold=ease(t,1.53,2.59)
 const lift=ease(t,2.34,4.67), returnToStill=ease(t,4.38,5.58)
 const tide=ease(t,1.55,3.21)*(1-returnToStill)
 const voice=ease(t,0,.18)-ease(t,1.45,1.72)
 const gap=voice*(4+5*sin(6*p)**2)
 move('mouth',`translate(${-57*tide+7*sin(p)} 0)`)
 path('speaker',`M-32 -12H129Q144 24 138 56Q135 66 128 75Q125 91 154 123L172 143Q176 150 166 154L148 157Q140 159 144 170L153 180 147 184 124 187 150 ${185+gap}Q155 ${193+gap} 143 ${196+gap}L139 ${202+gap}Q142 ${211+gap} 136 ${218+gap}Q146 ${242+gap} 121 ${246+gap}L74 ${244+gap}Q47 245 40 283L35 342 -32 381Z`)
 path('lip',`M108 181Q121 181 136 174L144 170 153 180Q146 185 123 187L150 ${185+gap}Q151 ${199+gap} 128 ${197+gap}Q116 195 108 181Z`)
 opacity('coast',tide)
 opacity('surf',tide)
 move('shine',`translate(${8*sin(p*2)} 0)`)
 for(let i=0;i<4;i++){
  const h=278+i*30
  path('s'+i,`M-60 ${h}Q${68+41*sin(p+i)} ${h-69} 233 ${h+8}T${581+44*cos(p+i)} ${h+22}L680 440H-60Z`)
 }
 const x=330+289*lift+83*ease(t,3.81,4.8)
 const y=183-83*ease(t,2.19,3.3)+39*ease(t,3.18,3.87)-109*ease(t,3.82,4.87)
 const scale=.63+.38*ease(t,2.01,2.74)-.59*lift
 const beat=sin((t-2.67)*6.2)
 const wing=.29+.7*cos((t-2.64)*6)
 move('bird',`translate(${x} ${y}) rotate(${-11+beat*9}) scale(${scale})`)
 move('farWing',`translate(4 2) rotate(27) scale(.75 ${.48+.45*cos((t-2.55)*6)})`)
 move('nearWing',`rotate(${-6*beat}) scale(1 ${wing})`)
 opacity('bird',ease(t,2.03,2.51)*(1-ease(t,4.08,4.68)))
 // The first clause follows the wing, the second stretches to the far shore.
 for(let i=0;i<sentence.length;i++){
  const start=ease(t,i*.029,i*.029+.34)
  const k=ease(t,1.74+i*.014,2.39+i*.021)
  const u=i/6
  const a=mix(150,191+i*36,start), b=181-20*sin(start*PI+i*.09)*sin(start*PI)
  const endX=i<7?x+(-91+u*87)*scale:145+(i-7)*99
  const endY=i<7?y-(1-u)*(93-23*sin(u*PI))*scale:303+7*sin((i-7)*1.5+p)
  const s=mix(.28+.72*start,i<7?.38:.61,k)
  move('g'+i,`translate(${mix(a,endX,k)} ${mix(b,endY,k)-35*sin(PI*k)}) rotate(${k*(i<7?47-21*u:9*cos(i))}) scale(${s})`)
  opacity('g'+i,start*(1-ease(t,i<7?2.14:2.52,i<7?2.56:3.67)))
 }
 const ys=[96,267,323]
 for(let i=0;i<3;i++){
   const appear=ease(t,.24+i*.19,.93+i*.19)
   const yy=ys[i]+6*sin(p+i)
   const base=mix(152,185,appear)-tide*93
   const high=mix(yy-13,[19,273,364][i],fold)
   const tip=mix(yy+8,[69,268,342][i],fold)
   path('line'+i,`M${base} ${yy} C${base+132} ${high} 351 ${high+27*sin(p+i)} ${593+43*lift} ${tip}`)
   const life=1-ease(t,3.1+i*.29,4.25+i*.41)
   attr('v'+i,'fill',i===2?'#f4ddbb':i===1?'#d9e7e2':'#fcdfb3')
   opacity('v'+i,appear*(i===0?.8:.87)*life)
 }
 path('breath',`M${146-57*tide+7*sin(p)} 190 C224 ${211+45*tide} 352 ${210+13*sin(p)} 544 ${201+16*tide}`)
 attr('breath','stroke-dashoffset',1-arrival-ease(t,3.05,4.72))
 opacity('breath',arrival*(1-returnToStill))
}
  document.querySelector('[data-section-id="line"] .motion').renderFrame = draw
})()
