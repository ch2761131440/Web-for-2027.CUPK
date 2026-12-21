(() => {
 const svg=document.querySelector('[data-section-id="image"] .motion svg')
 const {sin,cos,PI}=Math
 const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
 const gradient=(id,colors,x=0,y=1)=>`<linearGradient id="${id}" x2="${x}" y2="${y}">${colors.map((color,i)=>`<stop offset="${i/(colors.length-1)}" stop-color="${color}"/>`).join('')}</linearGradient>`
 // Broken ridgelines, fixed across frames to keep the silhouette still.
 function ridge(id,base,height,seed,fill){
   const line=repeat(451,i=>{
     const x=i*2-120
     const y=base-height*(.46+.23*sin(x*.024+seed)+.14*sin(x*.047)+.045*sin(x*.19+seed)+.015*cos(i*7)+.17*cos(x*.012))
     return 'L'+x+' '+y.toFixed(2)
   })
   return `<path id="${id}" d="M-120 ${base}${line}V${base+3}H-120Z" fill="${fill}"/>`
 }
 function willow(x,y,count){
   return repeat(count,i=>{
     const a=x+15*i, b=y+27*sin(i*.6), length=110+60*cos(i*.94)
     return `<g transform="translate(${a} ${b})"><path d="M0 0Q-12 60 5 ${length}" stroke="currentColor" fill="none" stroke-width="1.3"/>
     ${repeat(10,j=>{
       const t=j/10
       return `<path transform="translate(${-24*t*(1-t)+5*t*t} ${120*t*(1-t)+length*t*t}) rotate(${(j%2?29:-34)+10*sin(i+j)})" d="M0 0Q7 7 0 ${19+12*sin(i*3+j)}Q-3 8 0 0"/>`
     })}</g>`
   })
 }
 svg.innerHTML=`<defs>
 ${gradient('mist',['#427c80','#9fb5ab','#ffcc87','#ef935a'])}
 ${gradient('water',['#f6b876','#c68464','#4c7680','#172d40'])}
 ${gradient('wall',['#09232c','#346068','#16242a'],.7,.7)}
 ${gradient('coat',['#101723','#153843','#7e3430'],1,.35)}

 ${gradient('stone',['#182832','#0b151d'])}
 <radialGradient id="light"><stop stop-color="#fff1bc"/><stop offset="1" stop-color="#ffd887" stop-opacity="0"/></radialGradient>
 <linearGradient id="dusk" x2=".87" y2=".4"><stop stop-color="#071827" stop-opacity=".96"/><stop offset=".62" stop-color="#165265" stop-opacity=".78"/><stop offset="1" stop-color="#244356" stop-opacity=".27"/></linearGradient>
 <linearGradient id="spillColor" gradientUnits="userSpaceOnUse" x1="176" y1="126" x2="237" y2="139"><stop stop-color="#ed9e4f" stop-opacity="0"/><stop offset=".58" stop-color="#ffcb84" stop-opacity=".8"/><stop offset="1" stop-color="#cf472d" stop-opacity="0"/></linearGradient>
 <clipPath id="door"><circle cx="333" cy="203" r="172"/></clipPath>
 <path id="figure" d="M186 339Q211 293 208 245L206 222Q205 210 217 203L224 200 224 193 229 192Q232 180 225 164L244 160Q241 181 244 189L247 189 248 197Q259 203 260 216L257 235Q255 247 260 265L269 339Z"/>
 <path id="head"/>
 <clipPath id="inside"><use href="#figure"/><use href="#head"/></clipPath>
 <linearGradient id="ember" x2=".8" y2=".3"><stop stop-color="#f8b974"/><stop offset=".45" stop-color="#b54e32"/><stop offset="1" stop-color="#291b29"/></linearGradient>
 <g id="lake">
 <rect x="-120" y="-90" width="910" height="327" fill="url(#mist)"/>
 <circle cx="399" cy="153" r="110" fill="url(#light)"/>
 <circle cx="399" cy="153" r="33" fill="#fff2c5"/>
 ${ridge('far',226,90,1,'#ac816c')}${ridge('middle',231,59,3,'#686d6a')}
 ${ridge('near',235,37,5,'#294851')}
 <path d="M-120 232H790V470H-120Z" fill="url(#water)"/>
 <g id="ripples" fill="#ffe5a9">${repeat(61,i=>`<rect x="${384+sin(21*i)*(.5*i+4)}" y="${233+i*1.8}" width="${16+12*cos(i*17)}" height="${.6+.45*cos(i)}" opacity="${.5+.27*sin(i*9)}"/>`)}</g>
 <g id="boat" fill="#1c2c32"><path d="M330 263Q356 269 387 261L380 268 340 270Z M353 267V237Q371 250 371 260L354 262V267Z"/><path d="M350 271L377 271 348 274Z" opacity=".42"/></g>
 <g id="birds" fill="#394244">${repeat(4,i=>`<path transform="translate(${330+i*15} ${111+8*cos(i*1.7)}) scale(${.8-.11*i})" d="M-11 -4Q-3 -4 0 0Q6 -6 12 -5Q6 -4 0 3Q-5 -3 -11 -4"/>`)}</g></g>
 </defs>
 <g id="gate">
 <path fill="url(#wall)" fill-rule="evenodd" opacity=".78" d="M-400 -300H1100V800H-400Z M161 203a172 172 0 1 0 344 0a172 172 0 1 0 -344 0"/>
 <g clip-path="url(#door)"><use href="#lake" opacity=".95"/></g>
 <circle cx="333" cy="203" r="176" stroke="#13272f" stroke-width="9" fill="none"/>
 <circle cx="333" cy="203" r="171" stroke="#e6c591" stroke-width="1.2" fill="none"/>
 <g id="garden" fill="#0d242b" color="#0d242b">
 <path d="M627 443Q580 318 590 211Q617 94 543 56Q442 3 342 47Q422 5 474 11L447 -49H726V466Z"/>
 <path d="M628 265Q551 157 572 39L612 63Q561 139 628 265"/>
 ${willow(399,17,12)}
 </g>
 <path d="M-300 335H991V500H-300Z" fill="url(#stone)"/>
 <path d="M-300 336H991M0 353H660M0 387H660" stroke="#c4986b" stroke-opacity=".42"/>
 <path d="M236 336L469 336 254 416H-180Z" fill="#d79868" opacity=".17"/>
 </g>
 <g id="person">
 <g id="knot" fill="#182933">
 <path d="M-8 2C-12 -7 -3 -11 4 -8Q12 -6 8 3C8 8 1 10 -4 8Q-9 6 -8 2Z"/>
 <path d="M-6 6Q-14 -4 -5 -8M-7 4Q-10 14 -4 21Q-9 13 -6 6" stroke="#261b1d" stroke-width=".28" fill="none"/>
 </g>
 <use href="#figure" fill="url(#coat)"/>
 <use href="#head" fill="url(#coat)"/>
 <g clip-path="url(#inside)">
 <rect id="rouge" x="181" y="110" width="111" height="237" fill="url(#ember)"/>
 <g id="memory"><use href="#lake"/></g>
 <path id="cool" fill="url(#dusk)" d="M191 110H270V340H191Z"/>
 <path id="spill" d="M80 80H328V378H80Z" fill="url(#spillColor)"/>
 </g>
 <path d="M224 193Q235 191 247 189L247 191 224 194Z" fill="#d64b32"/>
 <g id="pin">
 <path d="M-10 -5L14 2 -10 -4Z" fill="#c88f52"/>
 <path d="M-11 -5Q-13 -9 -15 -6Q-18 -5 -15 -3Q-15 0 -11 -3L-8 -4Z" fill="#aa3627"/>
 <g id="fringe" stroke="#d8a567" stroke-width=".24"><path d="M-13 -4V9M-12 -4V6M-14 -4V5"/><path d="M-13 8L-13.55 10 -13 13 -12.45 10Z" fill="#bd4526"/></g>
 </g>
 <path id="lock" fill="none" stroke="#1d2428" stroke-width=".27"/>
 <path id="lapel" fill="#a03828"/>
 <path d="M225 200Q245 213 246 237L240 258 232 270 234 239Z" fill="#121925" opacity=".6"/>
 <path id="tie" fill="#ac3429"/>
 </g>
 <g id="foreground" fill="#101c23" color="#101c23"><path d="M-150 500H59Q31 248 86 170Q102 110 94 27L178 -40H-150Z"/>${willow(55,-22,8)}</g>`
 const nodes=Object.fromEntries([...svg.querySelectorAll('[id]')].map(n=>[n.id,n]))
 const set=(id,key,v)=>nodes[id].setAttribute(key,v)
 const move=(id,x,y)=>set(id,'transform',`translate(${x} ${y})`)
 const cycle=5.6
 const smooth=(t,a,b)=>{
   const u=Math.max(0,Math.min(1,(t-a)/(b-a)))
   return u*u*(3-2*u)
 }
 // Match the forehead, nose, lips and chin through a three-quarter view.
 // Both halves run from the crown to the jaw; the bun passes behind the skull.
 const profile=[[0,-24],[14,-24],[21,-18],[21,-10],[22,-6],[21,-5],[22,-3],[26,2],[26,3],[22.5,3.5],[22.5,5],[23,6],[22,6.5],[22.6,7.5],[22,8],[21,9],[21,14],[18,14],[14,14],[8,13],[4,13],[0,13]]
 const front=[[0,-24],[14,-24],[20,-17],[20,-7],[20,-4],[19,-2],[19,0],[18,3],[17,5],[16,6],[15,7],[14,8],[13,9],[12,10],[11,11],[10,12],[8,14],[6,15],[4,16],[3,16],[2,16],[0,16]]
 const back=[[0,-24],[13,-24],[23,-15],[22,-5],[22,0],[21,2],[20,4],[19,6],[18,7],[17,8],[16,9],[15,10],[14,10.5],[13,11],[12,11.5],[11,12],[9,13],[7,13],[5,13],[3,13],[1,13],[0,13]]
 function turn(f,tilt,swing){
   const a=tilt*PI/180, c=cos(a), s=sin(a)
   const px=235+3*f, py=161+2*sin(a)
   const point=(x,y)=>[px+x*c-y*s,py+x*s+y*c]
   function half(side){
     const target=side*f>0?profile:back
     const points=front.map(([x,y],i)=>point(side*(x+(target[i][0]-x)*Math.abs(f)),y+(target[i][1]-y)*Math.abs(f)))
     return points
   }
   const left=half(-1),right=half(1).reverse()
   set('head','d','M'+left[0]+'C'+left.slice(1).concat(right.slice(1)).join(' ')+'Z')
   const [x,y]=point(-22*f,-6-10*(1-f*f))
   move('knot',x,y)
   const side=f>0?1:-1
   set('pin','transform',`translate(${x} ${y}) rotate(${tilt}) scale(${side} 1)`)
   set('pin','opacity',smooth(Math.abs(f),.35,.94))
   set('fringe','transform',`rotate(${-tilt*side+swing} -13 -4)`)
   set('lock','d',`M${point(-18*f,-13)}Q${point(-25*f,-3)} ${point(-15*f,8)}T${point(-12*f+swing*.18,21)}`)
   set('lock','opacity',smooth(Math.abs(f),.24,.97))
   set('lapel','d',`M224 194 Q${237+14*f} 200 ${237+17*f} 218 Q${235+15*f} 201 224 193Z`)
 }
 function draw(t){
   const p=2*PI*t/cycle, drift=sin(p)
   // Slow approach, rapid push, small settling movement and a longer pullback.
   const push=.16*smooth(t,0,1.26)+.77*smooth(t,1.02,2.32)+.07*smooth(t,2.16,3.2)
   const wide=1-push+smooth(t,3.26,5.53)
   const change=smooth(t,.83,2.18)-smooth(t,4.34,5.54)
   const bow=smooth(t,.54,1.54)-smooth(t,2.1,3.6)
   turn(1-2*change,-4-21*bow+5*change,(14*sin(3*p)*(1-smooth(t,2.2,3.65))+4*sin(2*p))*change)
   const zoom=Math.pow(6.2,1-wide)
   const x=232+(1-wide)*(127+27*drift), y=161+(1-wide)*29
   const lens=(id,z,dx=0)=>set(id,'transform',`translate(${x+dx} ${y}) scale(${z}) translate(-235 -161)`)
   lens('person',zoom)
   lens('gate',Math.pow(3.6,1-wide),-27*drift)
   lens('foreground',Math.pow(8,1-wide),65*drift)
   move('far',6*drift,0)
   move('middle',13*drift,0)
   move('near',22*drift,0)
   move('boat',24*drift,1.3*sin(2*p))
   move('birds',30*drift,5*sin(2*p))
   move('ripples',4*sin(3*p),0)
   set('garden','transform',`rotate(${2*drift} 535 34)`)
   set('memory','transform',`translate(${234-10*change+3*drift} ${171+6*wide}) scale(.226) translate(-350 -197)`)
   set('rouge','opacity',.94*change)
   set('memory','opacity',.37-.29*wide)
   move('spill',110-87*change+22*drift,0)
   set('cool','opacity',.58-.32*change)
   set('spill','opacity',.26+.14*sin(p))
   set('tie','d',`M225 193Q${202+8*drift} ${210-10*drift} ${161+14*drift} ${182+25*cos(p)} Q192 ${211+8*drift} 225 195Z`)
 }
  document.querySelector('[data-section-id="image"] .motion').renderFrame = draw
})()
