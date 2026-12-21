(() => {
const stage=document.querySelector('[data-section-id="music"] .motion svg')
const row=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
const glow=(id,color)=>`<radialGradient id="${id}"><stop stop-color="${color}"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></radialGradient>`
const arm=(id,side)=>`<g id="${id}" fill="url(#dress)">
 <path d="M-10 1Q-10 -12 1 -11Q12 -11 12 3L7 32 6 53Q1 60 -6 53L-10 28Z"/>
 <g id="${id}Wrist" transform="translate(0 51)">
 <path d="M-6 0Q0 -9 6 0Q9 9 5 24L3 47H-3L-7 18Z"/>
 <path transform="scale(${side} 1)" d="M-3 45L-6 55 -12 63Q-12 66 -9 64L-5 61 -8 75Q-7 77 -6 75L-2 65 -3 78Q-2 80 -1 78L2 65 3 75Q4 77 5 74L6 61 4 51 3 45Z"/>
 <path d="M-4 40L4 39 4 42 -4 43Z" fill="#d44935"/>
 </g></g>`
stage.innerHTML=`<defs>
${glow('amber','#ffdda0')}${glow('ice','#a6d7d8')}${glow('carmine','#db5639')}
<linearGradient id="dress" x2=".8" y2=".2"><stop stop-color="#090e14"/><stop offset=".7" stop-color="#211b21"/><stop offset="1" stop-color="#422425"/></linearGradient>

<linearGradient id="floor" x2="0" y2="1"><stop stop-color="#17151b" stop-opacity=".72"/><stop offset="1" stop-color="#0b0a0f"/></linearGradient>
<linearGradient id="shaft" x2="0" y2="1"><stop stop-color="#ffe8be" stop-opacity=".03"/><stop offset="1" stop-color="#ffdda1" stop-opacity=".49"/></linearGradient>
<linearGradient id="haze" x2="0" y2="1"><stop stop-color="#121212" stop-opacity="0"/><stop offset="1" stop-color="#121212" stop-opacity=".86"/></linearGradient>
<linearGradient id="lapel" x2=".45" y2="1"><stop stop-color="#444"/><stop offset="1" stop-color="#101010"/></linearGradient>
<g id="strings" fill="#171717">
 <path d="M0 -38C-18 -40 -35 -28 -29 -15Q-26 -8 -20 -8C-12 -4 -15 12 -26 10L-24 14C-50 31 -30 58 -1 58C32 59 47 32 24 14L26 10C15 11 13 -6 21 -8C37 -20 22 -39 0 -38Z"/>
 <path d="M-5 -96H3L7 6H-8ZM-7 58L-10 28H9L4 58Z" fill="#0b0b0b"/>
 <path d="M-4 -99L-4 37M1 -99V37M-31 26Q-34 49 -10 53" stroke="#666" fill="none"/>
 <path d="M-9 -89H7M-11 -95H9" stroke="#121212" stroke-width="3"/>
 <path d="M-5 -96Q-11 -109 -2 -108Q9 -107 3 -95Z"/>
</g>
<linearGradient id="bowInk" gradientUnits="userSpaceOnUse" x1="66" y1="256" x2="366" y2="148">
 <stop stop-color="#20444e" stop-opacity=".12"/><stop offset=".32" stop-color="#23636e"/><stop offset=".67" stop-color="#92c8c6"/><stop offset="1" stop-color="#effbe9" stop-opacity=".3"/>
</linearGradient>
<linearGradient id="drumInk" gradientUnits="userSpaceOnUse" x1="500" y1="328" x2="295" y2="157">
 <stop stop-color="#692322" stop-opacity=".12"/><stop offset=".42" stop-color="#af382c"/><stop offset=".73" stop-color="#ec8452"/><stop offset="1" stop-color="#ffdaa7" stop-opacity=".34"/>
</linearGradient>
</defs>
<g transform="translate(-32 1) scale(1.1)">
<ellipse cx="325" cy="161" rx="324" ry="280" fill="url(#ice)" opacity=".8"/>
<ellipse id="sun" cx="339" cy="150" rx="267" ry="248" fill="url(#amber)"/>
<ellipse id="red" cx="440" cy="158" rx="217" ry="214" fill="url(#carmine)"/>
<path id="spot" d="M258 -20H393L502 286Q336 309 143 286Z" fill="url(#shaft)"/>
<path d="M0 278H640V400H0Z" fill="url(#floor)"/>
<ellipse cx="319" cy="284" rx="183" ry="9" fill="#f4d7a4" opacity=".5"/>
<path d="M0 312H640" stroke="#d3b283" opacity=".45"/>
<g id="sound">
 ${row(2,j=>`<g id="voice${j}" fill="url(#${j?'drumInk':'bowInk'})">
 ${row(7,i=>`<path id="silk${j}-${i}" opacity="${[.14,.22,.24,.18,.28,.17,.11][i]}"/>`)}
 <path id="glint${j}" fill="none" stroke="${j?'#ffe5bb':'#ecfff9'}" stroke-width="2.2" stroke-linecap="round" pathLength="1" stroke-dasharray=".16 .84"/>
 </g>`)}
</g>
<g id="solo">
 <path id="gown" fill="url(#dress)"/>
 <path id="fold" fill="#8f4135" opacity=".47"/>
 <g id="body">
  <g id="face" fill="#16151b">
   <path d="M310 112L313 92Q296 83 300 59Q299 40 321 36Q340 32 350 52L350 62 348 65 355 74 351 76 351 80 349 81 350 84 348 85Q349 91 343 91L334 90Q326 98 334 110Z"/>
   <path d="M310 49Q297 31 286 44Q274 61 296 65L306 63Z M288 43Q302 29 321 37Q298 32 285 50Z"/>
   <path d="M289 64Q279 51 292 42M305 58Q294 75 305 86M318 36Q346 27 352 61" stroke="#231c1b" fill="none"/>
   <path d="M302 43L296 62 300 64 305 45Z" fill="#bd3b2b"/>
  </g>
  ${arm('far',-1)}
  <path fill="url(#dress)" d="M306 99L331 98 336 107Q353 109 353 121L342 146 335 175 302 177Q303 154 291 134Q276 112 305 107Z"/>
  <path d="M306 99Q316 117 339 122L333 127 308 109Z" fill="#a4826b" opacity=".66"/>
  <path d="M299 164Q318 171 338 161L336 173 301 177Z" fill="#b73528"/>
  ${arm('near',1)}
 </g>
 <path id="sash" fill="#ad2920" opacity=".55"/>
<path id="wrap0" fill="url(#bowInk)" opacity=".87"/>
<path id="wrap1" fill="url(#drumInk)" opacity=".9"/>
</g>
</g>
<!-- View across the shoulders of the orchestra. Only bow hair and mallet edges catch light. -->
<path d="M0 246H640V400H0Z" fill="url(#haze)"/>
<g fill="#131313" opacity=".98">
<g transform="translate(0 125) scale(.75)">
 <g id="vPlayer">
 <path d="M-38 381Q-26 293 19 262L27 243Q6 218 11 192Q0 177 15 163Q31 151 42 162C61 139 108 162 94 197L98 210 93 211Q95 228 84 228L73 227 68 246Q98 270 109 323L113 410H-30Z"/>
 <path d="M11 188Q7 144 49 164M39 166Q77 139 97 183M24 211Q14 229 27 238" stroke="#222" fill="none"/>
 <path d="M18 256Q43 259 74 281L66 250 28 241Z" fill="url(#lapel)"/>
 </g>
 <use href="#strings" transform="translate(117 230) rotate(87) scale(.72)"/>
 <path d="M38 279Q96 294 143 273L168 236 165 222 171 216 175 225 182 217 187 221 183 238Q175 281 159 293Q113 320 47 310Z"/>
 <g id="vBow"><path d="M-27 86Q-8 10 27 -93L31 -91Q1 -6 -20 87Z"/><path d="M-20 86L30 -90" stroke="#999" stroke-width="1.4"/></g>
 <path id="vArm" fill="url(#lapel)"/>
</g>
<g transform="translate(7 95) scale(.81)">
 <use href="#strings" transform="translate(279 366) rotate(-10) scale(1.24)"/>
 <path d="M209 333Q247 308 250 284L250 268 254 258 263 265 270 261 268 278 249 340 212 363Z"/>
 <g id="cBow"><path d="M-119 8Q-12 -5 101 -12L99 -8 -116 13Z"/><path d="M-118 14L99 -5" stroke="#aaa" stroke-width="1.4"/></g>
 <path d="M82 408Q98 337 152 322L163 305C139 285 140 233 176 230L168 228Q233 219 224 278L218 298 213 294 208 312Q247 338 251 415Z" fill="#090909"/>
 <path d="M146 325L159 307 207 319 225 341Z" fill="url(#lapel)"/>
</g>
<g transform="translate(120 121) scale(.82)">
 <path d="M700 396H534L540 304Q535 268 576 245L579 233 562 230 559 216 553 212 559 197Q554 189 559 180L550 181Q554 165 580 155L573 154Q639 145 634 205L630 200 623 232Q629 247 667 257Z"/>
 <path d="M574 247L619 228 635 246 576 273Z" fill="url(#lapel)"/>
 <path d="M379 302Q382 400 414 412H532L553 302Z" fill="#151515"/>
 <ellipse cx="466" cy="302" rx="87" ry="14" fill="#555"/>
 <path d="M379 302Q425 329 553 303" fill="none" stroke="#777" stroke-width="2"/>
 ${row(2,i=>`<path id="dArm${i}" fill="${i?'url(#lapel)':'#171717'}"/><g id="stick${i}"><path d="M-96 -2L19 -4V4L-96 2Z"/><path d="M-96 -2L17 -4" stroke="#999" stroke-width="1.4"/><ellipse cx="-94" rx="5" ry="4"/></g>`)}
</g>
</g>
<path d="M0 370H640V400H0Z" fill="url(#haze)"/>`
const nodes=Object.fromEntries([...stage.querySelectorAll('[id]')].map(el=>[el.id,el]))
const attr=(id,k,v)=>nodes[id].setAttribute(k,v)
const transform=(id,v)=>attr(id,'transform',v)
const path=(id,d)=>attr(id,'d',d)
const {cos,sin,PI}=Math
const ease=(x,a,b)=>{let u=Math.max(0,Math.min(1,(x-a)/(b-a)));return u*u*(3-2*u)}
const beats=[.94,1.78,2.46,3.1,3.94]
const cycle=5.6
// The two phrases start at the instruments. Phase lag between the folds
// carries the bow stroke and the shorter drum surges towards the dancer.
function voices(t,p,air,heat,drop,swell){
 const waist=179+drop
 for(let j=0;j<2;j++){
   const power=j?heat:air
   attr('voice'+j,'opacity',.53+.46*power)
   for(let i=0;i<7;i++){
     const k=i-3, q=p-k*.19
     const tip=waist+12*sin(q+2*j)
     let d,back
     if(!j){
       const x=125+31*sin(q)+k*9
       const y=179-97*air+30*cos(q*2)+k*10
       const peak=55+27*sin(q-.8)+k*9
       d=`M106 266 C${x+37} 231 ${x-98} ${y+5} ${x} ${y} C${x+85} ${y-7} 239 ${peak} 316 ${tip}`
       back=`C231 ${peak+35} ${x+77} ${y+48} ${x+3} ${y+33} C${x-70} ${y+18} ${x+39} 249 106 266Z`
     }else{
       const x=470+38*cos(q*2)+k*11
       const y=178-70*heat+22*sin(3*p-k*.38)+k*11
       d=`M480 334 C${578+k*9} 269 ${x+66} ${y+10} ${x} ${y} C${x-91} ${y-18} 403 ${295-88*heat+k*7} 322 ${tip}`
       back=`C405 ${310-65*heat+k*4} ${x-80} ${y+41} ${x} ${y+35} C${x+65} ${y+29} 536 270 480 334Z`
     }
     path('silk'+j+'-'+i,d+back)
     if(i===3)path('glint'+j,d)
   }
   const hit=beats.filter(at=>at<=t).pop()
   const travel=j?(t-(hit??-1))/.59:2*t/cycle%1
   attr('glint'+j,'stroke-dashoffset',-travel)
   attr('glint'+j,'opacity',travel>=1?0:sin(PI*travel)**.7)
   if(j)attr('glint1','stroke-width',1.2+2.1*ease(travel,0,.66))
 }
 const u=219+30*cos(p), v=411+34*sin(p)-29*swell
 path('wrap0',`M${u} ${135-42*air} C263 ${211+19*sin(p)} 344 ${waist-52} ${v} ${waist+60} Q371 ${waist+9} 313 ${waist+16} Q245 ${waist+23} ${u} ${135-42*air}Z`)
 path('wrap1',`M${v+24} ${169-54*heat} C406 ${waist+75} 308 ${waist-49} ${u-20} ${waist+76} C300 ${waist+4} 415 ${waist+108} ${v+24} ${169-54*heat}Z`)
}
function draw(t){
 const p=2*PI*t/cycle
 const air=.5+.5*cos(p-1.23)
 const heat=.5+.5*cos(p-3.4)
 const bow=-cos(2*p)
 const v=46*bow
 transform('vPlayer',`rotate(${bow*2.6} 80 221)`)
 transform('vBow',`translate(${112-v*.31} ${230+v})`)
 const hand=92-v*.31, h=293+v
 path('vArm',`M-7 286Q6 256 26 283L${22-17*bow} ${280+v*.54}Q64 ${h-14} ${hand-10} ${h-9}l11 -5 9 8 -4 13 -13 4Q52 ${h+29} ${14-17*bow} ${315+v*.54}Q-5 322 -7 286Z`)
 const c=-37*bow
 transform('cBow',`translate(${281+c} ${336-c*.085})`)
 let swell=0
 const strokes=[0,0]
 beats.forEach((beat,i)=>{
   const d=t-beat
   strokes[i%2]+=1*ease(d,-.53,-.26)-1.9*ease(d,-.26,0)+.9*ease(d,0,.38)
   swell+=ease(d,.25,.57)-ease(d,.57,1.09)
 })
 strokes.forEach((v,i)=>{
   const x=518+i*49, y=268+i*3-17*v
   transform('stick'+i,`translate(${x} ${y}) rotate(${10+25*v})`)
   path('dArm'+i,`M${565+34*i} 260 Q${588+37*i} 244 ${604+38*i} 321 Q${604+26*i} 355 ${x-3} ${y+10}l-7 -8 7 -13 12 3 Q${576+32*i} ${284-18*v} ${579+30*i} ${289-13*v}Z`)
 })
 const open=.5+.5*cos(p-1.63)
 const brace=(.5+.5*cos(p-4.02))**2
 const lean=13*brace-11*open+3*sin(p*2-.8)
 const drop=9*brace+3*swell-5*open
 voices(t,p,air,heat*.73+.26*swell,drop,swell)
 transform('body',`translate(0 ${drop}) rotate(${lean} 320 170)`)
 transform('face',`rotate(${5-23*open+16*brace+4*sin(p-.9)} 321 102)`)
 transform('near',`translate(296 119) rotate(${24+86*air+9*brace})`)
 transform('nearWrist',`translate(0 51) rotate(${-38+21*open-112*brace+12*sin(p-.6)})`)
 transform('far',`translate(343 119) rotate(${-47-64*open+25*brace-6*swell})`)
 transform('farWrist',`translate(0 51) rotate(${8-35*open+122*brace+13*sin(p-.8)})`)
 const wind=sin(2*PI*t/cycle),left=147+51*wind,right=445+27*wind
 path('gown',`M301 ${169+drop}Q310 225 ${left} 281 Q278 296 ${right} 281 Q358 249 335 ${168+drop}Z`)
 path('fold',`M318 ${175+drop}Q309 224 ${left+53} 286L${left+90} 288Z`)
 path('sash',`M305 ${167+drop} C272 ${226+17*wind} ${left} ${204-65*open} ${left-23} ${276-50*open} Q${left} ${239-55*open} ${left+21} ${251-55*open} Q273 235 310 ${174+drop}Z`)
 attr('sun','opacity',.18+.78*open)
 attr('red','opacity',.42*heat+.15*swell)
 transform('spot',`translate(320 0) scale(${.75+.33*open-.2*brace} 1) translate(-320 0)`)
}
  document.querySelector('[data-section-id="music"] .motion').renderFrame = draw
})()
