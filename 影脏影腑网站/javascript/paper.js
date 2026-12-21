(() => {
  // Generate small reusable paper surfaces locally, once per material.
  const stocks=['#e8ebe9','#98bfcc','#e7937e','#35424b','#bad1bf']
  const textures=[]
  function generator(value){
    let seed=19
    for(const c of String(value))seed=Math.imul(seed,31)+c.codePointAt(0)
    return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
  }
  function texture(type){
    if(textures[type])return textures[type]
    const random=generator(type+11)
    const canvas=document.createElement('canvas')
    const w=canvas.width=660,h=canvas.height=204
    const c=canvas.getContext('2d')
    c.fillStyle=stocks[type];c.fillRect(0,0,w,h)
    const pixels=c.getImageData(0,0,w,h)
    for(let y=0;y<h;y++){
      const row=(random()-.5)*6
      for(let x=0;x<w;x++){
        const i=(y*w+x)*4
        let grain=(random()+random()-1)*[19,14,20,26,12][type]
        if(type===0)grain+=row+(y%7===0?-7:0)
        if(type===1)grain+=Math.sin((x-y)*1.14)*5+Math.sin((x+y)*1.14)*4
        if(type===2&&((x+3*Math.floor(y/6))%6-3)**2+(y%6-3)**2<3)grain-=26
        if(type===3&&x%5===0)grain+=8
        if(type===4)grain+=Math.sin(x*.15+y*.8)*4
        for(let j=0;j<3;j++)pixels.data[i+j]+=grain
      }
    }
    c.putImageData(pixels,0,0)
    for(let i=0;i<[420,140,60,300,950][type];i++){
      const x=random()*w,y=random()*h
      c.beginPath();c.moveTo(x,y)
      c.quadraticCurveTo(x+7,y+random()*6-3,x+3+random()*25,y+random()*12-6)
      c.strokeStyle=random()<.52?'#ffffff36':'#171b231a'
      c.lineWidth=.4+random()*1.4;c.stroke()
    }
    if(type===0||type===3||type===4){
      const x=[193,0,0,279,104][type]
      const crease=c.createLinearGradient(x,0,x+91,type===4?43:-25)
      for(const [t,a] of [[0,'#0000'],[.45,'#0002'],[.47,'#fff4'],[.51,'#fff1'],[1,'#fff0']])crease.addColorStop(t,a)
      c.fillStyle=crease;c.fillRect(0,0,w,h)
    }
    return textures[type]='url('+canvas.toDataURL('image/jpeg',.9)+')'
  }
  function edge(random,type){
    const points=[]
    for(let side=0;side<4;side++){
      const vertical=side%2
      const count=vertical?34:118
      const rough=[1,.44,.86,.34,1.18][type]
      let drift=0
      for(let i=0;i<count;i++){
        const t=i/count
        const margin=vertical?8:14
        const along='calc('+(t*100).toFixed(2)+'% + '+(margin*(1-2*t)).toFixed(2)+'px)'
        const reverse='calc('+(100-t*100).toFixed(2)+'% - '+(margin*(1-2*t)).toFixed(2)+'px)'
        drift=.87*drift+(random()-.5)*(vertical?3:1)
        const slope=vertical?Math.abs((type+side)%3-1)*t*7:0
        let d=vertical?4+slope:2.5
        d+=(drift+random()*(vertical?5:2.3))*(side===3?1:rough)
        if(random()>.95)d+=rough*(vertical?4:2)
        const n=Math.min(vertical?17:7,Math.max(.3,d)).toFixed(1)+'px'
        const f='calc(100% - '+n+')'
        points.push([along+' '+n,f+' '+along,reverse+' '+f,n+' '+reverse][side])
      }
    }
    return 'polygon('+points.join(',')+')'
  }
  window.styleClipping=(li,a,article,index)=>{
    const rnd=generator(article.id+'-'+article.title)
    const stock=(index+['plot','role','music','image','line'].indexOf(article.sectionId))%stocks.length
    const set=(name,value)=>li.style.setProperty('--'+name,value)
    const n=article.title.length
    const offset=index===0?1:Math.min(n>17?6:n>11?14:32,Math.max(0,(index*21.7)%35+rnd()*10-4))
    set('inset',offset.toFixed(1)+'%')
    set('cant',((rnd()-.5)*(n>15?2.5:5.6)).toFixed(2)+'deg')
    set('gap',index?Math.round(6+rnd()*10)+'px':'2px')
    set('pad',Math.round(10+rnd()*4)+'px')
    set('paper',stocks[stock])
    set('pigment',stock===3?'#fffdfa':'#1c1c1d')
    set('offset',Math.floor(rnd()*80)+'%')
    a.style.setProperty('--edge',edge(rnd,stock))
    a.style.setProperty('--texture',texture(stock))
  }
})()
