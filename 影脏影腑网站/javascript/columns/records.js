/* 《霸王别姬》配乐专栏 · 唱片集。站点顶栏、文章清单和轮播由原有脚本处理。 */
(() => {
'use strict';
const $=key=>document.getElementById(key),screen=$('view'),c=screen.getContext('2d',{alpha:false}),reduced=matchMedia('(prefers-reduced-motion:reduce)').matches;
const assets={
 photos:[
  "images/columns/essays/still-006.jpg",
  "images/columns/essays/still-011.jpg",
  "images/columns/essays/still-012.jpg",
  "images/columns/essays/still-015.jpg",
  "images/columns/essays/still-130.jpg",
  "images/columns/essays/still-157.jpg",
  "images/columns/essays/still-170.jpg",
  "images/columns/shot-11-96.webp",
  "images/columns/shot-3-25.webp",
  "images/columns/shot-5-16.webp",
  "images/columns/shot-7-17.webp",
  "images/columns/shot-8-15.webp",
  "images/columns/shot-9-85.webp",
  "images/columns/stills/c9.jpg",
  "images/columns/stills/im1-1.jpg",
  "images/columns/stills/im4-2.jpg",
  "images/columns/stills/im5-0.jpg",
  "images/columns/stills/im5-1.jpg",
  "images/columns/stills/im5-3.jpg",
  "images/columns/stills/im6-0.jpg",
  "images/columns/stills/im6-3.jpg",
  "images/columns/stills/im6-4.jpg",
  "images/columns/stills/im6-5.jpg",
  "images/columns/stills/p14-11.jpg",
  "images/columns/stills/p14-7.jpg",
  "images/columns/stills/p14-8.jpg",
  "images/columns/stills/p14-9.jpg",
  "images/columns/stills/p21-w10.jpg",
  "images/columns/stills/p51-w2.jpg",
  "images/columns/stills/p51-w9.jpg",
  "images/columns/stills/r30-5.webp",
  "images/columns/stills/r42-2.jpg",
  "images/columns/stills/r53-5.jpg",
  "images/columns/stills/still0.jpg",
  "images/bts.jpg",
  "images/stage.jpg",
  "images/still-role.jpg",
  "images/columns/records/46.jpg",
  "images/still-image.jpg",
  "images/columns/records/17.jpg",
  "images/still-role.jpg",
  "images/columns/records/24.jpg",
  "images/still-music.jpg",
  "images/columns/records/42.jpg"
],
 mp3:Array.from({length:46},(_,i)=>'music/records/'+String(i+1).padStart(2,'0')+'.mp3'),
 features:[13.77, 11.7, 12.78, 16.02, 14.49, 13.77, 11.7, 12.78, 16.02, 14.49, 13.77, 11.7, 12.78, 16.02, 14.49, 13.77, 11.7, 12.78, 16.02, 14.49, 13.77, 11.7, 12.78, 16.02, 14.49, 13.77, 11.7, 12.78, 16.02, 14.49, 13.77, 11.7, 12.78, 16.02, 14.49, 13.77, 11.7, 12.78, 16.02, 14.49, 13.77, 11.7, 12.78, 16.02, 14.49, 13.77].map(duration=>({duration}))
};
const songs=[["启幕", "赵季平", 18, "合成小样", 0.53],
 ["断指", "赵季平", 12, "合成小样", 0.48],
 ["冬夜", "赵季平", 1, "合成小样", 0.52],
 ["识情", "赵季平", 17, "合成小样", 0.45],
 ["喊嗓（童年）", "赵季平", 10, "合成小样", 0.57],
 ["午后", "赵季平", 15, "合成小样", 0.55],
 ["门外", "赵季平", 35, "合成小样", 0.5],
 ["逃", "赵季平", 34, "合成小样", 0.48],
 ["升帐", "赵季平", 0, "合成小样", 0.51],
 ["通罚", "赵季平", 10, "合成小样", 0.57],
 ["春葬", "赵季平", 24, "合成小样", 0.59],
 ["变", "赵季平", 8, "合成小样", 0.5],
 ["念词", "赵季平", 34, "合成小样", 0.48],
 ["粉墨登场", "赵季平", 20, "合成小样", 0.51],
 ["拾婴", "赵季平", 2, "合成小样", 0.5],
 ["喊嗓（少年）", "赵季平", 17, "合成小样", 0.45],
 ["霸王别姬", "京剧选段", 22, "合成小样", 0.51],
 ["镇中岁月", "赵季平", 25, "合成小样", 0.5],
 ["一辈子", "赵季平", 36, "合成小样", 0.63],
 ["决心", "赵季平", 6, "合成小样", 0.63],
 ["赴宴", "赵季平", 11, "合成小样", 0.5],
 ["醉酒", "赵季平", 21, "合成小样", 0.41],
 ["送剑", "赵季平", 7, "合成小样", 0.48],
 ["贵妃醉酒", "京剧选段", 19, "合成小样", 0.48],
 ["泣婚", "赵季平", 9, "合成小样", 0.5],
 ["点妆", "赵季平", 3, "合成小样", 0.6],
 ["和好", "赵季平", 15, "合成小样", 0.55],
 ["灵堂", "赵季平", 32, "合成小样", 0.5],
 ["成角", "赵季平", 29, "合成小样", 0.48],
 ["心瘁", "赵季平", 23, "合成小样", 0.5],
 ["失婴", "赵季平", 12, "合成小样", 0.48],
 ["交心", "赵季平", 14, "合成小样", 0.42],
 ["判决", "赵季平", 16, "合成小样", 0.5],
 ["牡丹亭", "昆曲选段", 21, "合成小样", 0.41],
 ["大街", "赵季平", 4, "合成小样", 0.5],
 ["入怀", "赵季平", 30, "合成小样", 0.62],
 ["点戏衣", "赵季平", 13, "合成小样", 0.5],
 ["旧地重游", "赵季平", 33, "合成小样", 0.6],
 ["文革", "赵季平", 5, "合成小样", 0.5],
 ["斗争", "赵季平", 28, "合成小样", 0.5],
 ["无爱", "赵季平", 31, "合成小样", 0.5],
 ["不懂", "黄郁、李宗盛", 9, "合成小样", 0.5],
 ["重逢", "赵季平", 1, "合成小样", 0.52],
 ["自刎", "赵季平", 26, "合成小样", 0.62],
 ["落幕", "赵季平", 27, "合成小样", 0.5],
 ["当爱已成往事", "李宗盛", 36, "合成小样", 0.63]];
const paper='#f5eddd',gold='#dbbc87',red='#c33226';
const tau=Math.PI*2,clamp=(v,m=0,n=1)=>Math.min(n,Math.max(m,v)),lerp=(a,b,k)=>a+(b-a)*k,ease=v=>(v=clamp(v),v*v*(3-2*v)),pad=i=>('0'+i).slice(-2),clock=t=>pad(Math.floor(t/60))+':'+pad(Math.floor(t%60));
function layer(W,H,r=1){
 const v=document.createElement('canvas');v.width=Math.max(1,Math.round(W*r));v.height=Math.max(1,Math.round(H*r));let g=v.getContext('2d');g.scale(r,r);return [v,g]
}
function style(g,col,a){g.fillStyle=col;g.globalAlpha=clamp(a)}
function rect(x,y,b,d,col,a=1,g=c){style(g,col,a);g.fillRect(x,y,b,d)}
function disk(x,y,r,col,a=1,g=c){style(g,col,a);g.beginPath();g.arc(x,y,r,0,tau);g.fill()}
function path(pts,col,a=1,l=1,g=c){g.strokeStyle=col;g.globalAlpha=clamp(a);g.lineWidth=l;g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke()}
function ring(x,y,r,col,a=1,l=1,g=c,start=0,end=tau){
 g.strokeStyle=col;g.globalAlpha=clamp(a);g.lineWidth=l;g.beginPath();g.arc(x,y,r,start,end);g.stroke()
}
function font(g,size,bold=false){
 g.font=(bold?'700 ':'400 ')+size+'px '+'RecordSong,ColumnSong,"Songti SC",SimSun,serif';g.textBaseline='middle'
}
function txt(s,x,y,size,color=paper,a=1,align='left',space=0,bold=false,g=c){
 font(g,size,bold);style(g,color,a);g.textAlign=align;
 if(!space){g.fillText(s,x,y);return}
 const step=size+space;g.textAlign='center';
 let sx=align==='center'?x-(s.length-1)*step/2:align==='right'?x-(s.length-.5)*step:x+size*.5;
 for(let k=0;k<s.length;k++)g.fillText(s[k],sx+step*k,y)
}
function num(s,x,y,size,col=gold,alpha=1,align='left',italic=false,g=c){
 g.font=(italic?'italic ':'')+size+'px Georgia,"Times New Roman",serif';g.textBaseline='middle';g.textAlign=align;style(g,col,alpha);g.fillText(s,x,y)
}
function clip(x,y,b,d,g=c){g.save();g.beginPath();g.rect(x,y,b,d);g.clip()}
function hit(id,x,y,b,d,label,kind='button'){targets.set(id,{x,y,b,d,label,kind})}
function active(id){return hover===id||focusKey===id}
function playIcon(x,y,s,on,a=1,col=paper){
 if(on){for(let k of [-1,1])rect(x+k*s*.38-s*.155,y-s*.79,s*.31,s*1.58,col,a)}
 else{style(c,col,a);c.beginPath();c.moveTo(x-s*.5,y-s*.91);c.lineTo(x+s*.97,y);c.lineTo(x-s*.5,y+s*.91);c.fill()}
}
function rad(g,x,y,size,stops){const gr=g.createRadialGradient(x,y,0,x,y,size);for(const [at,col]of stops)gr.addColorStop(at,col);return gr}

const count=songs.length,idx=j=>(j+count)%count,targets=new Map(),photos=Array(44);
let w,h,dpr,mob,header,H,tracks=[],cur=45,playing=false,sec=0,hover='',focusKey='',scrub=-1;
let moving=false;
function resize(W,D,r){
 w=W;h=D;dpr=Math.min(r,1.75,Math.max(1,Math.sqrt(3650000/(W*D))));mob=w<785;header=0;H=h;
 screen.width=Math.round(w*dpr);screen.height=Math.round(h*dpr);
 c.setTransform(dpr,0,0,dpr,0,0); c.imageSmoothingEnabled=true;layout()
}

function line(x,y,b,col=paper,a=.3,st=1){rect(x,y,b,st,col,a)}
const featured=[45,13,16,18,23,33,41];
const data=[
 ['电影主题曲','词曲　李宗盛','演唱　林忆莲、李宗盛','04:38','两个人的对唱，唱着同一段往事。','一个人劝对方忘记，一个人还在追问。','#902e2c','#f8e7c6'],
 ['电影配乐','作曲　赵季平','器乐配乐','01:46','锣鼓一响，帘子分开。','台下的两个人，从这一刻起成了霸王和虞姬。','#d3b48a','#2d1b16'],
 ['京剧选段','剧目　霸王别姬','京剧','08:20','同一出戏，唱过许多座戏台。','台上的霸王与虞姬，台下的小楼与蝶衣。','#702a20','#f5d19d'],
 ['电影配乐','作曲　赵季平','器乐配乐','02:06','戏有散场的时候。','蝶衣想把台上那一刻，留到一辈子。','#38443f','#f0d7ab'],
 ['京剧选段','剧目　贵妃醉酒','京剧','01:44','百花亭里，等来的是一场空。','酒杯一举，醉意里藏着未说出口的失落。','#d8c8a9','#402422'],
 ['昆曲选段','剧目　牡丹亭','折子　游园','05:58','一扇园门打开，春色忽然近了。','昆曲的水磨腔，给这部电影留下一段柔软的光。','#733337','#ffdfac'],
 ['电影插曲','词曲　黄郁、李宗盛','演唱　李宗盛','03:04','独唱响起，戏台退到远处。','有些话绕了大半生，还是没能说给对方听。','#253543','#ead2a3']
];
const ink='#090807',white='#fff2db',linen='#d7bea0',N=featured.length;
let opened=false,hasSong=false,front=0,infoIndex=45,oldInfo=-1,infoTime=1,flight=0,turn=0,locked=0,libraryMode=false,shown=45,oldShown=-1,swapTime=1;
let pulls=Array(N).fill(0),goal=-1,cases=[],disc=null,ground=null,mouse=null,life=1,polys=[],basepolys=[];
let cx,cy,side,gap,pullRight,focusSide,artWidth,rx,rw,mid,stackH;
function layout(){
 artWidth=mob?w:w*.593;
 stackH=mob?H*.548:H;
 cx=artWidth*.5;cy=header+stackH*.5;
 side=Math.min(artWidth*.475,stackH*.532);
 gap=side*.141;
 // 封面右角距中心为 0.752 个边长。给画布边沿留出 8 像素。
 pullRight=Math.max(0,Math.min(side*.252,artWidth-cx-.752*side-8));
 focusSide=Math.min(artWidth*.61,stackH*.76);
 rx=mob?w*.072:w*.615;rw=mob?w*.856:w*.321;mid=header+H*.498;
 ground=null;life=1
}
function details(i){
 const k=featured.indexOf(i);
 return k>=0?data[k]:['电影配乐','作曲　'+songs[i][1],'原声曲目','', '《霸王别姬》电影原声带','', '#562827','#f3deba']
}
function updateInfo(i){if(infoIndex!==i){oldInfo=infoIndex;infoIndex=i;infoTime=0}life=1}
function preview(k){
 if(opened||flight>.04||k<0||k>=N)return;
 front=k;goal=k;updateInfo(featured[k])
}
function focusTrack(i){
 const k=featured.indexOf(i);
 if(opened&&cur!==i){oldShown=cur;swapTime=0}
 else if(!opened)swapTime=1;
 if(k>=0){front=k;locked=k}else locked=-1;
 cur=shown=i;updateInfo(i);opened=hasSong=true;hover=focusKey='';mouse=null;
 goal=-1;life=1.2
}
function leave(){opened=false;goal=-1;hover=focusKey='';mouse=null;updateInfo(featured[front]);life=1.1}
function neighbor(dir){
 const k=featured.indexOf(cur);return !libraryMode&&k>=0?featured[(k+N+dir)%N]:idx(cur+dir)
}
// 首屏只依赖七张封面。其余曲目的配图按需读取，加载期间保留上张封面。
function makeJacket(i){
 const k=featured.indexOf(i);
 if(k>=0)return photos[37+k];
 const key=songs[i][2];
 if(!photos[key]){
  const im=photos[key]=new Image();
  im.onload=()=>{dirty=true};
  im.src=assets.photos[key];
 }
 return photos[key].naturalWidth?photos[key]:photos[37+front]
}
function makeDisc(){
 const [v,g]=layer(850,850),x=425;
 g.save();g.translate(x,x);
 disk(0,0,419,'#100f0e',1,g);
 for(let j=0;j<1550;j++){
  const a=tau*j/1550,p=(.5+.5*Math.cos(2*a+.69)),l=18+27*p**3+37*p**31+9*Math.cos(6*a+.1);
  path([[0,0],[417*Math.cos(a),417*Math.sin(a)]],'hsl('+(28+43*Math.sin(a*6))+',9%,'+l+'%)',1,2.5,g)
 }
 for(let r=178;r<415;r+=3.2)ring(0,0,r,'#060504',.29,.96,g);
 for(let r of [417,410,393,191,173,156,61,47])ring(0,0,r,linen,.64,1.4,g);
 disk(0,0,161,'#751d21',1,g);ring(0,0,151,linen,.86,1.3,g);
 txt('霸王别姬',0,-78,31,paper,1,'center',5,true,g);
 num('ORIGINAL  SOUNDTRACK',0,82,13,paper,.97,'center',false,g);
 disk(0,0,39,'#100d0c',1,g);ring(0,0,39,paper,.68,3,g);
 g.restore();return v
}
function loadSleeves(){
 for(const i of featured)cases[i]=makeJacket(i);
 disc=makeDisc()
}
function geometry(k,p,offset,flightK=0){
 // 悬停只平移当前封面，展开播放才改变尺寸和角度。
 const b=lerp(side,focusSide,flightK);
 const dx=lerp(.81,1,flightK)*b,dy=lerp(.38,-.034,flightK)*b;
 const vx=lerp(-.694,.033,flightK)*b,vy=lerp(.33,1,flightK)*b;
 const midX=lerp(cx+pullRight*p,artWidth*.423,flightK);
 const midY=lerp(cy+(k-3)*gap+offset,header+stackH*.484,flightK);
 const A=[midX-(dx+vx)/2,midY-(dy+vy)/2];
 const B=[A[0]+dx,A[1]+dy],D=[A[0]+vx,A[1]+vy],C=[D[0]+dx,D[1]+dy];
 const face=[A,B,C,D];
 return {face,hull:face,mx:midX,my:midY,size:b}
}
// 浏览时只绘制封面图像。展开时海报与横幅恢复原有比例。
function picture(p,i,amount){
 const im=cases[i]||makeJacket(i),k=featured.indexOf(i);
 const fit=[2,4,6].includes(k)?amount:0;
 const z=Math.min(im.width,im.height);
 const sw=lerp(z,im.width,fit),sh=lerp(z,im.height,fit);
 const sx=(im.width-sw)*(k===6?.98:k===5?.32:.5),sy=(im.height-sh)*(k===4?.93:.24);
 const bx=sw/Math.max(sw,sh),by=sh/Math.max(sw,sh);
 const face=p.face.map(([x,y])=>[p.mx+(x-p.mx)*bx,p.my+(y-p.my)*by]);
 const r=p.size*.473*by,dx=p.mx+p.size*(.5*bx-.089*by)*ease((flight-.38)/.62);
 return {im,sx,sy,sw,sh,face,r,dx,dy:p.my+3}
}
function plane(pic,a){
 const {im,sx,sy,sw,sh,face:[o,u,t,l]}=pic;
 c.save();c.transform(u[0]-o[0],u[1]-o[1],l[0]-o[0],l[1]-o[1],o[0],o[1]);
 c.globalAlpha=clamp(a);c.drawImage(im,sx,sy,sw,sh,0,0,1,1);c.restore()
}
function inside(v,x,y){
 let on=false;
 for(let i=0,j=v.length-1;i<v.length;j=i++){
  const [a,b]=v[j],[d,e]=v[i];if((b>y)!==(e>y)&&x<(d-a)*(y-b)/(e-b)+a)on=!on
 }return on
}
function which(x,y){
 if(opened||flight>.08||basepolys.length!==N)return -1;
 // 以静止堆叠的层间边界选片，避免抽出时指针落到下一层。外露的右端也可直接点选。
 for(let k=0;k<N;k++)if(inside(basepolys[k].hull,x,y))return k;
 if(goal>=0&&inside(polys[goal].hull,x,y))return goal;

 return -1
}
function jacket(k,p,a,i=featured[k],floating=false){
 if(a<.001)return;
 const pic=picture(p,i,floating?ease(flight):0);
 if(floating&&flight>.38){
  const {r,dx,dy}=pic;
  c.save();c.translate(dx,dy);c.rotate(turn);c.globalAlpha=a*ease((flight-.38)/.62);
  c.drawImage(disc,-r,-r,2*r,2*r);c.restore()
 }
 plane(pic,a)
}
function plate(){
 if(!ground){
  const [v,g]=layer(w,H,Math.min(dpr,1.4));ground=v;
  rect(0,0,w,H,'#090807',1,g);
  const x=cx*.82,y=stackH*.22,sz=side*1.48;
  rect(0,0,w,H,rad(g,x,y,sz,[[0,'#614236'],[.47,'#38251f'],[.8,'#191210'],[1,'#090807']]),.84,g);
  let seed=27;const random=()=>{seed=seed*16807%2147483647;return seed/2147483647};
  for(let i=0;i<Math.min(w*H*.045,79000);i++)rect(random()*w,random()*H,1,1,'#f5d4b1',random()*.038,g);
 }
 c.globalAlpha=1;c.drawImage(ground,0,header,w,H)
}
function stack(){
 const q=ease(flight),special=locked<0?0:locked;

 polys=[];basepolys=[];
 for(let k=0;k<N;k++){
  const frozen=geometry(k,0,0,0);basepolys.push(frozen);
  const g=geometry(k,pulls[k],(k<special?-1:1)*q*stackH*.51);
  polys.push(g);
 }
 const ghost=1-ease(flight/.55);
 const order=Array.from({length:N},(_,j)=>N-1-j);
 let solo=geometry(special,pulls[special],0,q);
 for(const k of order){
  const p=polys[k];
  if(k===special&&flight>0){
   if(swapTime<1&&oldShown>=0)jacket(featured.indexOf(oldShown),solo,1-ease(swapTime),oldShown,true);
   jacket(locked,solo,ease(swapTime),shown,true);
  }else if(ghost>.002){
   jacket(k,p,ghost);
  }
  if(!opened&&flight<=.08){
   const [A,B,C,D]=basepolys[k].face;
   const x=lerp(B[0],C[0],.54),y=lerp(B[1],C[1],.54)-gap*.48;
   hit('case'+k,x-13,y-9,26,18,'播放 '+songs[featured[k]][0])
  }
 }
 if(opened&&flight>.89){
  const {face:[a,b,e,d]}=picture(solo,shown,q);
  hit('album',a[0]+6,b[1]+14,b[0]-a[0]-12,d[1]-a[1]-12,playing?'暂停':'播放')
 }
}
function railGeom(){
 const fullH=mob?H-stackH-13:Math.min(H*.64,392);
 const top=(mob?header+stackH+6:mid-.514*fullH)+(1-ease(flight))*fullH*(mob?.065:.12);
 return {top,fullH}
}
function description(i,alpha,yOffset){
 if(alpha<.004)return;
 const {top,fullH:L}=railGeom(),y=top+yOffset,d=details(i),name=songs[i][0];
 const z=mob?clamp(L*.066,11,15):clamp(rw*.039,13,18);
 const size=Math.min(rw/(name.length+.42),mob?clamp(L*.17,29,43):clamp(L*.176,43,78));
 const x=rx;
 const titleY=y+L*.14;
 txt(name,x-size*.028,titleY,size,white,alpha,'left',size*.045,true);
 const detailsY=y+L*.339;
 if(i===45||i===41||i===33){
  const t=i===45?'词曲  李宗盛     演唱  林忆莲、李宗盛':i===41?'词曲  黄郁、李宗盛     演唱  李宗盛':'昆曲  ·  牡丹亭《游园》';
  txt(t,x,detailsY,Math.min(z,rw/19),linen,alpha,'left')
 }else txt(d[1],x,detailsY,z,linen,alpha,'left',1);
 line(x,y+L*.44,rw,linen,.24*alpha);
 const textSize=Math.min(z*1.12,rw/Math.max(d[4].length,d[5].length),L*.068);
 txt(d[4],x,y+L*.55,textSize,paper,alpha*.87*(1-ease(flight/.39)));
 txt(d[5],x,y+L*.55+textSize*1.73,textSize,paper,alpha*.87*(1-ease(flight/.39)));
}
function controlsDraw(alpha){
 if(alpha<.005)return;
 const {top,fullH:L}=railGeom(),x=rx,y=top+L*.585;
 const dur=tracks[cur].duration,u=clamp(sec/dur),hovering=active('seek');
 const stroke=hovering?3:2;
 line(x,y-stroke*.5,rw,linen,.46*alpha,stroke);
 line(x,y-stroke*.5,rw*u,bright,alpha,stroke);
 disk(x+u*rw,y,hovering?4.8:3,bright,alpha);
 if(scrub>=0&&hovering){
  num(clock(scrub*dur),x+scrub*rw,y-18,12,paper,alpha,'center')
 }
 const ty=y+clamp(L*.072,17,27),z=clamp(L*.04,11,14);
 num(clock(sec),x,ty,z,linen,alpha);num(clock(dur),x+rw,ty,z,linen,alpha,'right');
 const bx=x+rw/2,by=top+L*.83,r=clamp(L*.062,17,25);
 disk(bx,by,r+Number(active('play')),red,alpha);
 playIcon(bx+(playing?0:1),by,.37*r,playing,alpha);
 if(opened&&alpha>.7){
  hit('seek',x,y-17,rw,34,'播放进度','range');
  hit('play',bx-r-4,by-r-4,2*r+8,2*r+8,playing?'暂停':'播放')
 }
}
const bright='#ef5442';
function infoPanel(){
 const f=ease((infoTime-.33)/.67);
 if(oldInfo>=0)description(oldInfo,1-ease(infoTime/.46),-10*ease(infoTime/.46));
 description(infoIndex,f,9*(1-f));

 controlsDraw(ease((flight-.22)/.78))
}
function paint(dt){
 targets.clear();dt=Math.min(.066,dt);
 const f=reduced?1:1-Math.exp(-dt*12.8);
 flight=reduced?+opened:clamp(flight+(opened?1:-1)*dt/.76);
 infoTime=reduced?1:clamp(infoTime+dt/.218);
 swapTime=reduced?1:clamp(swapTime+dt/.37);
 if(playing&&!reduced)turn=(turn+dt*.43)%tau;
 life=Math.max(0,life-dt);
 let pending=false;
 for(let k=0;k<N;k++){
  const v=+(goal===k&&!opened||(opened&&k===locked&&flight<.7));
  if(Math.abs(pulls[k]-v)>.0007){pulls[k]=lerp(pulls[k],v,f);pending=true}else pulls[k]=v
 }
 moving=infoTime<1||swapTime<1||flight!==+opened||pending||life>0;
 rect(0,0,w,h,ink);plate();
 clip(0,header,artWidth,stackH);
 stack();c.restore();infoPanel()
}

const stage=$('stage'),hits=$('hits'),lib=$('library'),reader=$('reader'),mini=$('mini'),audio=new Audio();
audio.id="recordSample";
audio.hidden=true;
document.body.appendChild(audio);
let ok=false,dirty=true,drag=null,noticeTimer,request=0,fromLink=null,jumpHome=false;
const controls=new Map(),names=songs.map(s=>s[3]),rows=[],urls=assets.mp3.slice();
tracks=assets.features.map(t=>({...t}));
function tell(text){$('notice').textContent=text;$('notice').hidden=false;clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>$('notice').hidden=true,3200)}
function loadTrack(){
 request++;audio.pause();playing=false;sec=0;audio.preload='auto';audio.src=urls[cur];audio.volume=.72;dirty=true
}
function play(){
 const order=++request;
 audio.play().catch(e=>{if(request===order&&e.name!=='AbortError')tell('音频未能播放，请点击播放或换一段音频。')})
}
function toggle(){if(audio.paused)play();else{request++;audio.pause()}}
function choose(i){
 dirty=true;
 const same=i===cur,was=opened;
 focusTrack(i);
 if(!same){loadTrack();play()}
 else if(!was){if(audio.paused)play()}
 else toggle()
}
function skip(n){
 const step=neighbor(n);
 if(!opened){cur=step;shown=cur;loadTrack();play();hasSong=true;life=.5}
 else choose(step)
}
function seek(u){sec=clamp(u)*tracks[cur].duration;if(audio.readyState>0)audio.currentTime=sec;else{const song=cur,goal=sec;audio.addEventListener('loadedmetadata',()=>{if(cur===song)audio.currentTime=goal},{once:true})}dirty=true}
audio.onloadedmetadata=()=>{if(isFinite(audio.duration)&&audio.duration>0)tracks[cur].duration=audio.duration;dirty=true};
audio.onplay=()=>{playing=true;dirty=true};
audio.onpause=()=>{playing=!audio.paused;dirty=true};
audio.onerror=()=>tell("音频加载失败，请换入本地音频。");
// 单次试听结束后交还给背景音乐，不自动切换下一首。
audio.onended=()=>{playing=false;dirty=true};
audio.ontimeupdate=()=>{sec=audio.currentTime;dirty=true};
const filter=$('filter'),list=$('picks');
function filterSongs(){
 const q=filter.value.trim().replace(/[《》\s]/g,'');let n=0;
 songs.forEach((s,i)=>{
  const found=(!q||s[0].includes(q)||s[1].includes(q)||pad(i+1).includes(q));
  list.children[i].hidden=!found;if(found)n++
 });$('none').hidden=!!n;list.scrollTop=0
}
filter.oninput=filterSongs;
function openList(){
 goal=-1;hover='';mouse=null;filter.value='';filterSongs();
 songs.forEach((_,i)=>list.children[i].dataset.current=cur===i?'yes':'no');
 $('libTitle').textContent='原声曲目 · 46';
 lib.showModal();list.scrollTop=Math.max(0,list.children[cur].offsetTop-list.offsetTop-list.clientHeight*.32)
}
function run(id){
 if(!id)return;
 if(id==='blank'){leave();dirty=true;return}
 if(/^case\d+$/.test(id)){libraryMode=false;choose(featured[+id.slice(4)])}

 if(id==='album'||id==='play')toggle();
 dirty=true
}
function point(e){const r=screen.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]}
function pick(x,y){
 for(const [id,g] of targets)if(id!=='album'&&!id.startsWith('case')&&x>=g.x&&x<g.x+g.b&&y>=g.y&&y<g.y+g.d)return id;
 if(x<=artWidth&&x>=0&&y>header&&y<header+stackH){
  const i=which(x,y);if(i>=0)return 'case'+i
 }
 if(opened&&flight>.88){
  const solo=geometry(0,0,0,ease(flight));
  const pic=picture(solo,shown,ease(flight));
  if(inside(pic.face,x,y)||Math.hypot(x-pic.dx,y-pic.dy)<pic.r)return 'album';
  const {top,fullH:L}=railGeom();
  if(x>=rx-4&&x<=rx+rw+4){
   const name=songs[infoIndex][0],size=Math.min(rw/(name.length+.42),mob?clamp(L*.17,29,43):clamp(L*.176,43,78));
   if(Math.abs(y-top-L*.14)<size*.63&&x<rx+name.length*size*1.05+3)return '';
   if(Math.abs(y-top-L*.339)<14&&x<rx+(infoIndex===45||infoIndex===41?rw:Math.min(rw,180)))return '';
   if(y>=top+L*.43&&y<=top+L*.72)return ''
  }
  if(y<header&&Math.abs(x-w/2)<(mob?59:75))return '';
  return 'blank'
 }
 return ''
}
function updateHover(id,x,y){
 if(hover!==id){
  mouse=id.startsWith('case')?{k:+id.slice(4),x,y}:null;
  if(id.startsWith('case'))preview(+id.slice(4));
  else if(hover.startsWith('case'))goal=-1;
  hover=id;dirty=true;life=.45
 }
 if(id==='seek'){let g=targets.get('seek');scrub=clamp((x-g.x)/g.b);dirty=true}
 else if(scrub>=0){scrub=-1;dirty=true}
 hits.style.cursor=id==='seek'?'ew-resize':id?'pointer':'default'
}
function move(e){
 if(!ok)return;
 const [x,y]=point(e);
 if(!drag){if(e.pointerType!=='touch')updateHover(pick(x,y),x,y);return}
 if(e.pointerId!==drag.pid)return;
 if(Math.hypot(x-drag.x,y-drag.y)>7)drag.didMove=true;
 if(drag.id==='seek'){
  const r=targets.get('seek');if(!r)return;
  scrub=clamp((x-r.x)/r.b);seek(scrub)
 }
}
function release(e,cancel=false){
 if(!drag||drag.pid!==e.pointerId)return;
 const d=drag;drag=null;
 if(!cancel&&!d.didMove&&d.id!=='seek'){
  const [x,y]=point(e);
  if(Math.hypot(x-d.x,y-d.y)<8&&Math.abs(scrollY-d.sy)<4&&(d.id!=='blank'||pick(x,y)==='blank'))run(d.id)
 }
 if(!opened)goal=-1;
 scrub=-1;hover='';mouse=null;dirty=true;hits.style.cursor='default'
}
hits.onpointermove=move;
hits.onpointerdown=e=>{
 if(!ok||e.button!==0||drag)return;
 if(e.pointerType==='touch')mouse=null;
 const [x,y]=point(e),id=pick(x,y);if(!id)return;
 focusKey='';if(e.pointerType!=='touch')updateHover(id,x,y);
 drag={id,pid:e.pointerId,x,y,sy:scrollY};hits.setPointerCapture(e.pointerId);
 if(id==='seek')move(e);dirty=true
};
hits.onpointerup=e=>release(e);
hits.onpointercancel=e=>release(e,true);
hits.onlostpointercapture=e=>{if(e.target===hits)release(e,true)};
hits.onpointerleave=()=>{if(!drag)updateHover('',0,0)};
window.addEventListener('scroll',()=>{
 if(drag&&Math.abs(scrollY-drag.sy)>3)drag.didMove=true;
 if(!opened&&goal>=0){goal=-1;hover='';dirty=true}
},{passive:true});
function control(id,g){
 const el=document.createElement('button');el.type='button';el.dataset.key=id;
 const slider=g.kind==='range';if(id==='surface'||id==='rail'){el.tabIndex=-1;el.setAttribute('aria-hidden','true')}
 if(slider){el.setAttribute('role','slider');el.setAttribute('aria-valuemin','0');el.setAttribute('aria-valuemax','100')}
 el.onfocus=()=>{focusKey=id;if(id.startsWith('case'))preview(+id.slice(4));dirty=true};
 el.onblur=()=>{focusKey='';if(!opened&&id.startsWith('case')&&!hover)goal=-1;dirty=true};
 el.onclick=e=>{if(!e.detail&&!slider)run(id)};
 if(slider)el.onkeydown=e=>{
  const more=['ArrowRight','ArrowUp'].includes(e.key),less=['ArrowLeft','ArrowDown'].includes(e.key);
  if(!more&&!less&&!['Home','End'].includes(e.key))return;
  e.preventDefault();e.stopPropagation();scrub=-1;
  const step=more?1:-1,d=tracks[cur].duration;
  const v=e.key==='Home'?0:e.key==='End'?1:(sec+step*3)/d;
  seek(v)
 };
 hits.append(el);controls.set(id,el);return el
}
function sync(){
 for(const [id,g] of targets){
  const el=controls.get(id)||control(id,g);if(el.hidden)el.hidden=false;
  const style='transform:translate('+Math.round(g.x)+'px,'+Math.round(g.y)+'px);left:0;top:0;width:'+Math.round(g.b)+'px;height:'+Math.round(g.d)+'px';
  if(el._css!==style){el.style.cssText=style;el._css=style}
  if(el._name!==g.label){el.setAttribute('aria-label',g.label);el._name=g.label;if(el.title)el.title=g.label}
  if(g.kind==='range')el.setAttribute('aria-valuenow',Math.round(100*(sec/tracks[cur].duration)));
  if(id.startsWith('case')){
   const now=+id.slice(4)===front;
   if(el._pressed!==now){el._pressed=now;el.setAttribute('aria-pressed',now)}
  }
 }
 for(const [id,el] of controls)if(!targets.has(id)&&!el.hidden)el.hidden=true
}
function fit(){if(!ok)return;if(drag)release({pointerId:drag.pid},true);resize(stage.clientWidth,stage.clientHeight,window.devicePixelRatio||1);dirty=true}
window.addEventListener('resize',fit);
window.addEventListener('blur',()=>{goal=-1;mouse=null;hover='';if(drag)release({pointerId:drag.pid},true);scrub=-1;dirty=true});
let last=0,lastMini='';
function tick(now){
 requestAnimationFrame(tick);if(!ok||document.hidden||now===last)return;
 const dt=clamp((now-last)/1000,.001,.075);last=now;
 const inHero=reader.hidden&&scrollY<h;
 if(playing)sec=audio.currentTime;
 if(inHero&&(dirty||(playing&&opened)||moving)){
  paint(dt);sync();dirty=false
 }else if(!inHero)dirty=true;
 const show=hasSong&&(!reader.hidden||scrollY>Math.min(h*.33,220));
 if(mini.hidden===show)mini.hidden=!show;
 if(show){
  const info=[cur,playing,Math.floor(sec),tracks[cur].duration].join();
  if(info!==lastMini){
   $('jump').textContent=songs[cur][0]+' ↑';$('mini-play').textContent=playing?'Ⅱ':'▶';$('mini-play').setAttribute('aria-label',playing?'暂停':'播放');
   $('mini-time').textContent=clock(sec)+' / '+clock(tracks[cur].duration);lastMini=info
  }
  $('mini-seek').value=Math.round(1000*sec/tracks[cur].duration)
 }
}
$('mini-play').onclick=toggle;
$('mini-seek').oninput=e=>seek(e.target.value/1000);
$('jump').onclick=()=>{focusTrack(cur);dirty=true;if(!reader.hidden){jumpHome=true;closeArticle()}else window.scrollTo({top:0,behavior:reduced?'auto':'smooth'})};
window.addEventListener('keydown',e=>{
 if($('contents').open||lib.open||e.ctrlKey||e.altKey||e.metaKey||!ok)return;
 if(e.key==='Escape'&&!reader.hidden){closeArticle();return}
 if(e.target.matches('input,textarea,select,[contenteditable=true]'))return;
 if(e.key==='/'&&reader.hidden){e.preventDefault();openList();return}
 if(e.key==='Escape'&&opened){e.preventDefault();leave();dirty=true;return}
 if(e.target.closest('input,button,a,.reel'))return;
 if(e.code==='Space'){e.preventDefault();if(!hasSong)run('case'+front);else toggle()}
 if(e.key==='Enter'&&reader.hidden&&scrollY<h&&!opened){e.preventDefault();run('case'+front);return}

});
// 播放期间打开正式文章，音频和曲库仍由外层页面持有。
const main=document.querySelector('.columnmain'),mast=document.querySelector('.topbar');
const postLinks=new Map();
for(const a of $('shelf').querySelectorAll('a[href]')){
 const slot=a.closest('[id^="slot-"]');
 if(slot)postLinks.set('#read-'+slot.id.slice(5),a);
}
function article(){
 const link=postLinks.get(location.hash);
 if(link){
  if(!hasSong){location.replace(link.href);return}
  const frame=document.createElement('iframe');
  frame.name='recordArticle';frame.title=link.getAttribute('aria-label')||'配乐文章';
  frame.src=link.href;fromLink=link;
  reader.hidden=false;main.inert=mast.inert=true;
  document.documentElement.classList.add('music-reading');
  reader.replaceChildren(frame);frame.focus({preventScroll:true});
 }else if(!reader.hidden){
  reader.replaceChildren();reader.hidden=true;main.inert=mast.inert=false;
  document.documentElement.classList.remove('music-reading');
  if(fromLink)fromLink.focus({preventScroll:true});fromLink=null;
  if(jumpHome){jumpHome=false;requestAnimationFrame(()=>window.scrollTo(0,0))}
  dirty=true
 }
}
function closeArticle(){if(fromLink&&!reader.hidden)history.back()}
$('shelf').addEventListener('click',e=>{
 if(!hasSong||e.defaultPrevented||e.button!==0||e.ctrlKey||e.shiftKey||e.metaKey||e.altKey)return;
 const link=e.target.closest('a[href]');
 for(const [hash,a] of postLinks)if(a===link){e.preventDefault();location.hash=hash;break}
});
window.addEventListener('message',e=>{
 if(e.data==='music:back'&&e.source===reader.firstElementChild?.contentWindow)closeArticle();
});
window.addEventListener('hashchange',article);
$('close').onclick=()=>lib.close();
lib.onclose=()=>{hover='';dirty=true};
$('featuredTitle').onclick=()=>$('shelf').scrollIntoView({behavior:reduced?'auto':'smooth'});
let chosen=0;
songs.forEach(([name,act],i)=>{
 const el=document.createElement('div');el.className='item';
 el.innerHTML='<button class="tune">'+pad(i+1)+'　'+name+'<small></small></button><button class="pick">换入音频</button>';
 el.querySelector('.tune').onclick=()=>{libraryMode=true;lib.close();choose(i);window.scrollTo(0,0)};
 el.querySelector('.pick').onclick=()=>{chosen=i;$('choose').value='';$('choose').click()};
 $('picks').append(el);rows.push(el.querySelector('small'));rows[i].textContent=act+' · 合成小样 · '+clock(tracks[i].duration)
});
function replace(i,url,features,label){
 const old=urls[i],resume=!audio.paused;
 urls[i]=url;tracks[i]={...features};songs[i][3]=label?'本地试听':names[i];rows[i].textContent=(label||songs[i][1]+' · 合成小样')+' · '+clock(features.duration);
 if(cur===i){loadTrack();if(resume)play()}
 if(old.startsWith('blob:'))URL.revokeObjectURL(old);dirty=true
}
let revision=0;
$('choose').onchange=async e=>{
 const file=e.target.files[0];if(!file)return;
 const i=chosen,version=++revision;$('msg').textContent='正在读取声音…';
 try{
  const ctx=new OfflineAudioContext(1,1,22050),buffer=await ctx.decodeAudioData(await file.arrayBuffer());
  if(version!==revision)return;
  const features={duration:buffer.duration};replace(i,URL.createObjectURL(file),features,file.name);$('msg').textContent='已换入第 '+(i+1)+' 首，点击曲名试听。'
 }catch(err){if(version===revision)$('msg').textContent='读取失败，请用浏览器支持的 MP3 或 WAV 音频。'}
};
$('reset').onclick=()=>{revision++;urls.forEach((u,i)=>{if(u!==assets.mp3[i])replace(i,assets.mp3[i],assets.features[i])});$('msg').textContent='已恢复全部合成小样。'};
async function start(){
 const imgs=await Promise.all(assets.photos.slice(37).map(src=>new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>resolve(im);im.onerror=reject;im.src=src})));
 imgs.forEach((im,k)=>photos[37+k]=im);
 await Promise.allSettled(['400 16px ColumnSong','700 32px ColumnSong','400 18px RecordSong','700 32px RecordSong'].map(s=>document.fonts.load(s,'霸王别姬')));
 loadSleeves();loadTrack();ok=true;fit();paint(.01);sync();$('loading').hidden=true;article();requestAnimationFrame(tick)
}
start().catch(e=>{$('loading').textContent='配乐资源加载失败，请完整解压工程并刷新页面';console.error(e)});
})();
