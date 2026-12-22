/* 台词首屏 · 追光浮尘 v11。沿用 v3 电影原帧和工程配图。新增台词为选段，部分配图采用相近场景。
台词资料说明
原有 48 句来自随项目提供的 v3 预览。新增 36 条按单句或短节选整理，结合原工程的台词、人物、配乐三栏文章及以下公开资料核对。不同转录版本的个别语气词、儿化和标点存在差异。本页统一为简体并按竖排断句。配图为情境配图，同一人物或主题可能对应多句对白。
https://blog.sina.com.cn/s/blog_13efe50ce0102z44f.html
https://www.bilibili.com/opus/778352678169215044
https://m.fx361.com/news/2023/0318/23088558.html
https://aipiaxi.com/article-detail/585733
https://cnhbtc.com/dyjdtc/dyjdtc4383.html
https://media.neliti.com/media/publications/166997-ID-an-analysis-of-ju-xian-in-movie-farewell.pdf#page=5
https://m.aipiaxi.com/xj-web/h5/article/89525
https://www.sohu.com/a/638741868_121617121
https://m.ggrj.com/view.php?aid=814
https://www.shuonow.com/post-3023.html
https://www.scribd.com/document/731393600/%E9%9C%B8%E7%8E%8B%E5%88%AB%E5%A7%AC-Farewell-My-Concubine-1993-CHINESE-1080p-BluRay-H264-AAC-VXT-chs
https://www.sohu.com/a/638741868_121617121 */
(() => {

'use strict';
const quotes=[
  [46,"一辈子\n就是一辈子","程蝶衣","一辈子的约定","蝶衣追着师哥要一句准话。对他来说，一起唱戏这件事，哪怕少了一个时辰，也算不得一辈子。"],
  [7,"不疯魔\n不成活","段小楼","戏里戏外","小楼说起蝶衣唱戏的痴劲，语气里既有佩服，也有担心。他卸了妆便能走下戏台，蝶衣却还在等自己的霸王。"],
  [27,"你是真虞姬\n我乃假霸王","段小楼","霸王与虞姬","台上，他能按戏里的规矩与虞姬生死相依。走到台下，小楼承认自己只是演霸王的人。"],
  [2,"二十二年","程蝶衣","走台 · 重逢","空荡的场馆里，小楼把两人没在一块儿唱戏的年月说少了一年。蝶衣轻轻纠正他，几句话就把故事带回了从前。"],
  [22,"娘　手冷\n水都冻冰了","小豆子","入科 · 冬日","母亲带着小豆子来投戏班。大人们在决定他今后的生计，孩子只知道水结了冰，自己的手很冷。"],
  [15,"我本是男儿郎\n又不是女娇娥","小豆子","背戏 · 思凡","师父让小豆子背小尼姑的唱词。他一开口，又把戏里的身份换回了自己。几个字的次序，成了一道过不去的关。"],
  [34,"他们怎么\n成的角儿啊","小癞子","出逃 · 看戏","两个孩子偷偷溜去看戏。小癞子看见台上的霸王，又想起练功挨的打。做个名角的风光和代价，在这一刻挤到了一起。"],
  [13,"得挨多少打呀","小癞子","出逃 · 台下","小癞子和小豆子挤在人群中，轮流驮着对方看戏。望着满台的衣冠，他问起的却是戏班里最熟悉的疼。"],
  [45,"不关师哥的事\n您打我","小豆子","回班 · 认错","小豆子跑回了戏班。看见师哥正替自己挨打，他站了出来，求师父把板子落在自己身上。"],
  [35,"人\n得自个儿\n成全自个儿","关师傅","说戏 · 成全","师父讲罢垓下诀别，把唱戏的规矩说成了做人的道理。多年以后，蝶衣用自己的一生回答了这句话。"],
  [10,"从一而终啊","关师傅","说戏 · 诀别","霸王让虞姬走，虞姬不肯。师父把故事收在四个字上，小豆子后来一遍遍在台上唱的，正是这场离别。"],
  [23,"十一年","程蝶衣","走台 · 重逢","小楼说两个人有十年没见了，蝶衣又替他补上了一年。他把没同台的日子和没见面的日子，分开记得清清楚楚。"],
  [4,"赶出来了\n花满楼不留\n许过婚的人","菊仙","出楼 · 登门","菊仙自己赎了身，拎着行李来找小楼。到了门前，她把这次出走说成了一件身不由己的事。"],
  [39,"疑是虞姬再现啦","袁四爷","赏戏 · 虞姬","隔着一面镜子，袁四爷细看蝶衣的妆容。他说自己曾有一两刻恍惚，仿佛眼前真是两千年前的虞姬。"],
  [25,"我本是女娇娥\n又不是男儿郎","程蝶衣","入戏 · 思凡","幼时背不过去的几句唱词，后来成了蝶衣在台上最熟悉的声音。两个称谓调换了位置，也贯穿了他的一生。"],
  [2,"二十一年了","段小楼","走台 · 久别","听戏的人还记得这对搭档。小楼随口报了个年数，蝶衣在一旁接过了话头。"],
  [23,"我们哥俩\n也有十年没见面了","段小楼","走台 · 故人","多年后，两人走进同一座场馆。小楼说起这段分别，蝶衣连那差的一年都记得。"],
  [2,"我是您二位的戏迷","戏院主","走台 · 再见","还没开灯，戏院主先认出了来走台的人。眼前是两位上了年纪的演员，他记得的却是当年台上的霸王和虞姬。"],
  [23,"我去给您开灯去啊","戏院主","走台 · 开灯","寒暄过后，戏院主去开灯。空旷的场地交给了师兄弟二人，一段久远的往事从这里开始。"],
  [7,"京剧院来走台的","段小楼","走台 · 开场","有人从暗处问起两人的来意，小楼答得平常。走台原本只是演出之前的一次排练。"],
  [22,"您老好歹给收下他","艳红","投班 · 托付","艳红带着儿子去见班主。她把自己的难处一一说出来，只求戏班给孩子一条出路。"],
  [22,"他祖师爷不赏饭吃","班主","投班 · 门槛","班主看了孩子的手，便认定他上不了台。这句话给母子二人出了一道残酷的难题。"],
  [15,"娘","小豆子","入科 · 离别","小豆子在陌生的院子里叫母亲。从这一天起，等着他的是师父、师兄和数不完的规矩。"],
  [45,"过来\n跟我睡吧","小石头","初识 · 冬夜","同伴们欺生，小石头却给新来的小豆子腾出地方。天冷，两个人挤在了一处。"],
  [45,"小豆子　忍着点","小石头","练功 · 压腿","小石头知道师弟疼，练功时悄悄帮他省力。师父盯上了这点小动作。"],
  [35,"要想人前显贵\n您必定人后受罪","关师傅","练功 · 规矩","孩子们还在苦练基本功。师父把台上的风光和台下的疼痛，放在同一句话里说给他们听。"],
  [35,"今儿个是破题\n文章还在后头哪","关师傅","练功 · 开头","练功的日子刚刚开始。师父拿做文章打比方，眼下吃的这点苦只算开了个头。"],
  [15,"我本是\n我本是","小豆子","背戏 · 停顿","关师傅又点了《思凡》。小豆子记得起句，却停在那个“是”字上。师父和同伴都在等着他接下去。"],
  [35,"你本是什么呀","关师傅","背戏 · 追问","师父催着小豆子往下背。小尼姑的唱词到了男孩嘴里，总在同一个地方卡住。"],
  [15,"男儿郎","小豆子","背戏 · 回答","师父问戏里的尼姑究竟是男是女。小豆子又说出了自己最熟悉的三个字。"],
  [35,"一字不差\n伸手","关师傅","背戏 · 责罚","小石头把霸王的唱段背得分毫不差，师父照样要他伸手。挨这一下，是要他下回也记得。"],
  [33,"虞兮虞兮　奈若何","小石头","背戏 · 项羽","小石头背起了项羽的垓下歌。此时他还在戏班的院子里，日后才会披上霸王的行头。"],
  [45,"留神\n别进水","小石头","学戏 · 伤手","小豆子的手受了伤。师哥在旁提醒他要仔细，手要是毁了，以后可就唱不了戏了。"],
  [22,"枕席底下\n有三大子儿\n就给你了","小豆子","学戏 · 嘱托","又挨了打，小豆子悄悄向师哥交代自己的积蓄。孩子能留给最亲近的人的，只有藏在枕下的三个铜子。"],
  [34,"天下最好吃的\n冰糖葫芦数第一","小癞子","戏班 · 念想","孩子们谈起各自吃过的零嘴。小癞子认定，等自己成了角儿，就要天天拿冰糖葫芦当饭吃。"],
  [34,"我要是成了角儿\n天天得拿\n冰糖葫芦当饭吃","小癞子","戏班 · 愿望","小癞子给自己想了一个很具体的未来。台上受人喝彩，台下有吃不完的糖葫芦。"],
  [22,"师哥　枕席底下\n那三个大子儿\n你别忘了","小豆子","出逃 · 回头","迈出戏班时，小豆子又想起那点积蓄。临走前，他回头喊的还是师哥。"],
  [28,"角儿来了\n角儿来了","小癞子","出逃 · 戏园","街上人潮涌动。小癞子认得一条近道，拉着小豆子往戏园里挤。"],
  [28,"您这可是星宿下凡啦","戏院主","戏园 · 迎客","名角还没上台，戏院主已经迎了出来。两个学徒从人群里看见了另一种唱戏的日子。"],
  [28,"您今儿就一声喷嚏\n也得是满堂彩儿","戏院主","戏园 · 满堂彩","受欢迎的角儿一露面，戏院主便忙着奉承。挤在台下的孩子们还要踮起脚才能看见他。"],
  [13,"你先驮着我\n呆会儿我驮你","小癞子","看戏 · 人群","前排的大人挡住了视线，两个孩子想出轮流驮着对方的办法，终于能看清台上的霸王。"],
  [34,"我什么时候\n才能成角儿啊","小癞子","看戏 · 眼泪","小癞子一边看，一边掉眼泪。他想起做学徒时受的苦，又舍不得眼前的好戏。"],
  [13,"离了小石头\n你就活不了","小癞子","回班 · 师哥","小豆子想回戏班了。小癞子一眼就看穿了他的心思，师哥还留在那个院子里。"],
  [45,"师父\n是我自个儿跑的","小豆子","回班 · 认错","出了戏园，小豆子又走回戏班。他开口认下逃跑的事，想替挨打的师哥解围。"],
  [45,"豆子\n说呀　说呀","小石头","回班 · 求饶","师弟挨打，师哥在旁边急得直喊。他知道向师父讨一句饶或许还能少挨几下。"],
  [10,"人纵有万般能耐\n可终也敌不过天命啊","关师傅","说戏 · 垓下","师父给孩子们讲霸王的末路。曾经横扫千军的项羽，在四面楚歌里听着兵马散去。"],
  [27,"让虞姬走\n虞姬不肯","关师傅","说戏 · 别姬","霸王叫乌骓马离开，马不走。他又让虞姬走，虞姬也没有走。孩子们听着师父讲起最后那支剑舞。"],
  [5,"里面有个叫青木的\n很懂戏","程蝶衣","知音 · 青木","蝶衣说起那场惹来非议的演出，却先提起台下一位听得懂戏的人。旁人追问的是他给谁唱过戏，他记住的却是谁听懂了。"],
  [2,"您二位有二十多年\n没在一块唱了吧","戏院主","走台 · 久别",""],
  [28,"各位爷\n多捧场了啊","戏班众人","街头 · 卖艺",""],
  [22,"您别嫌弃我们","艳红","入科 · 求情",""],
  [22,"都是下九流\n谁嫌弃谁呀","班主","入科 · 门槛",""],
  [106,"立腰\n立腰","师傅","练功 · 规矩",""],
  [13,"朕都耗了一炷香了","小癞子","练功 · 玩笑",""],
  [33,"那你就是正宫娘娘了","小石头","堂会 · 说剑",""],
  [94,"师哥\n我准送你这把剑","小豆子","堂会 · 许诺",""],
  [94,"这可是把真家伙","那爷","堂会 · 真剑",""],
  [35,"一个人有一个人的命","关师傅","雪夜 · 弃婴",""],
  [116,"二位果然是不负盛名","袁四爷","后台 · 初见",""],
  [27,"按老规矩是定然七步\n而你只走了五步","袁四爷","论戏 · 台步",""],
  [41,"来　给师哥勾勾脸","段小楼","后台 · 画脸",""],
  [99,"就让我跟你\n好好唱一辈子戏\n不行吗","程蝶衣","后台 · 相求",""],
  [46,"差一年　一个月\n一天　一个时辰\n都不算一辈子","程蝶衣","后台 · 相约",""],
  [132,"菊仙小姐\n失陪了","程蝶衣","后台 · 初遇",""],
  [97,"哟　可吓死我啦","菊仙","花满楼 · 赎身",""],
  [132,"我段小楼说话算数","段小楼","后台 · 定亲",""],
  [4,"我得堂堂正正地\n进你段家的门","菊仙","定亲 · 正名",""],
  [114,"菊仙小姐\n您在哪儿学的戏呀","程蝶衣","后台 · 绣鞋",""],
  [132,"我哪儿学过戏呀","菊仙","后台 · 回话",""],
  [99,"师哥\n你别走","程蝶衣","后台 · 挽留",""],
  [109,"一笑万古春\n一啼万古愁","袁四爷","赏戏 · 风华",""],
  [94,"又不上台\n要剑干什么","段小楼","新婚 · 还剑",""],
  [115,"小楼　从今往后\n你唱你的\n我唱我的","程蝶衣","新婚 · 分道",""],
  [115,"青木要是活着\n京戏就传到\n日本国去了","程蝶衣","法庭 · 辩白",""],
  [115,"你们杀了我吧","程蝶衣","法庭 · 绝望",""],
  [111,"不到园林\n怎知春色如许","程蝶衣","牡丹亭 · 惊梦",""],
  [114,"京剧得好看\n得美","程蝶衣","论戏 · 行头",""],
  [85,"你们都骗我","程蝶衣","火光 · 决裂",""],
  [85,"我也揭发","程蝶衣","火光 · 反击",""],
  [85,"那京戏它能不亡吗","程蝶衣","火光 · 质问",""],
  [23,"错了\n又错了","段小楼","重逢 · 思凡",""],
  [23,"来　我们再来","段小楼","重逢 · 再唱",""],
  [94,"大王\n快将宝剑赐予妾身","程蝶衣","别姬 · 求剑",""],
  [23,"蝶衣\n小豆子","段小楼","别姬 · 谢幕",""]
];
// 按台词对应的剧照编号延迟解码，无需联网。
const source = {...dialogueFrames1, ...dialogueFrames2};
/* 场面绘制与页面事件分离，所有剧照均从本地解码。 */
function Stage(canvas,make,photos,quotes){
 const g=canvas.getContext('2d',{alpha:false}),PI=Math.PI,T=PI*2;
 const clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n));
 const S=(x,a=0,b=1)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
 const lerp=(a,b,t)=>a+(b-a)*t;
 let seed=308;
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 const gauss=()=>rand()+rand()+rand()-1.5;
 let w,h,dpr,unit,phone,back,stars,film,pieces;
 const cream='#f8eddb';
 function surface(x=w,y=h,d=dpr){
   const el=make(Math.round(x*d),Math.round(y*d)),c=el.getContext('2d');
   c.setTransform(d,0,0,d,0,0);return [el,c];
 }
 function alpha(c,a){c.globalAlpha=clamp(a)}
 function rect(c,x,y,b,d,col,a=1){alpha(c,a);c.fillStyle=col;c.fillRect(x,y,b,d)}
 function fill(c,im,x,y,b,d,a=1){if(a>.002){alpha(c,a);c.drawImage(im,x,y,b,d)}}
 function dot(c,x,y,r,color,a=1){
   if(r<.05||a<.005)return;
   alpha(c,a);c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,T);c.fill();
 }
 function ink(c,t,x,y,size,col,a=1,gap=0,align='center'){
   if(a<=0)return;
   alpha(c,a);c.fillStyle=col;c.font=size+'px DialogueSerif, "Songti SC", SimSun, serif';
   c.textBaseline='middle';c.textAlign='center';
   const step=size+gap;
   x+=align==='center'?-(t.length-1)*step/2:align==='left'?size/2:-size/2-(t.length-1)*step;
   for(const i of t){c.fillText(i,x,y);x+=step}
 }
 const cycle=6.15,first=1.12;
 const begins=[5,14,55,71,72,63,67,68,66,1,61,62,2,70,9,45,46,15,3,16,11,80,81,82,83];
 const order=[...begins,...quotes.map((_,i)=>i).filter(i=>!begins.includes(i))];
 const mod=(v,k)=>v-Math.floor(v/k)*k;
 let grainScale,clock=0,side=true,hold=null,release=null,beamScale=1;

 // v3 电影原帧中的灯在 (1026,251)。用同一坐标换算光柱的实际边缘和粒子轨道。
 const center=y=>.5;
 const width=y=>beamScale*(.008+.151*clamp(y-(phone?.129:.096),0,.59));
 const inLight=(u,v)=>(1-S(Math.abs(u-center(v))/width(v),1,1.35))*S(v,.092,.14)*(1-S(v,.77,.87));
 function scenery(){
   const [paper,c]=surface();
   const crop=phone?1000:874;
   const scale=Math.min(h/crop,w/520);
   beamScale=scale*crop/w;
   const top=251-(phone?.129:.096)*crop;
   const sw=2048*scale,sh=1311*scale,x=w*.5-1026*scale,y=-top*scale;
   rect(c,0,0,w,h,'#000');
   fill(c,photos.stage,x,y,sw,sh);
   const wings=c.createLinearGradient(0,0,w,0);
   for(const [pos,k] of [[0,1],[.12,1],[.26,.67],[.40,.17],[.50,.03],[.6,.17],[.74,.67],[.88,1],[1,1]]){
     wings.addColorStop(pos,'rgba(0,0,0,'+k+')');
   }
   rect(c,0,0,w,h,wings);
   const floor=c.createLinearGradient(0,0,0,h);
   for(const [pos,k] of [[0,.42],[.089,.04],[.29,.24],[.55,.012],[.75,.04],[.894,.42],[.98,1],[1,1]]){
     floor.addColorStop(pos,'rgba(0,0,0,'+k+')');
   }
   rect(c,0,0,w,h,floor);
   back=paper;
 }
 function positions(){
   seed=281763;
   grainScale=clamp(Math.sqrt(w*h/1024000),.84,1.22);
   const span=quotes.length*cycle;
   stars=quotes.map((_,i)=>{
     const slot=order.indexOf(i);
     const sign=[5,14,0,15,16].includes(i)?-1:[1,2,3,11].includes(i)?1:rand()<.5?-1:1;
     const entry=slot===0?.323:slot===1?.36:.235+rand()*.124;
     const count=6+Math.floor(rand()*3),lanes=[];
     for(let k=0;k<count;k++)lanes.push(rand());
     return {i,slot,sign,entry,count,lanes,period:span/count,at:first+slot*cycle,
       x:0,y:0,r:2.48+rand()*.57,ph:rand()*T,rate:.23+rand()*.23}
   });
 }
 function size(W,H,D=1){
   w=W;h=H;phone=w/h<.90;unit=clamp(Math.min(w/1440,h/820),.63,1.6);
   dpr=Math.min(D,2,2340/Math.max(w,h),Math.sqrt(3300000/(w*h)));
   canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);g.setTransform(dpr,0,0,dpr,0,0);
   scenery();positions();wind(null);film=null;pieces=null;hold=release=null;
 }
 function signature(c,t,x,y,s,a){
   const b=s*1.61,d=s*(t.length*1.21+.68);
   c.save();c.translate(x,y);c.rotate(-.027);
   rect(c,-b/2,-d/2,b,d,'#b22c1b',a);
   alpha(c,.76*a);c.strokeStyle='#ed9a75';c.lineWidth=.68;c.strokeRect(-b/2+1.93,-d/2+1.93,b-3.86,d-3.86);
   for(let j=0;j<t.length;j++)ink(c,t[j],0,s*1.21*(j-(t.length-1)/2),s,'#fff4e2',a);
   c.restore();
 }
 // 以换行分列，用全角空格留出半个字的停顿。印章落在末列下端。
 const extent=str=>str.length-(str.match(/　/g)||[]).length*.43;
 function say(i,a){
   const [,str,who]=quotes[i],cols=str.split('\n'),n=cols.length;
   const right=side, textWidth=phone?w*.412:w*.338;
   const last=extent(cols[n-1]),depth=Math.max(...cols.map((s,j)=>extent(s)+j*.47));
   const fs=Math.min(112,h*(phone?.068:.100),h*.66/(depth*1.127+.12),textWidth/(n*1.34+.64));
   const lead=fs*1.127,dx=fs*1.38,ss=clamp(fs*.31,phone?10:12,23);
   const center=w*(right?(phone?.776:.753):(phone?.224:.247));
   const startX=clamp(center+(n-1)*dx/2+ss*.82,
       (n-1)*dx+fs*.62+ss*1.84+8,w-fs*.58-8);
   const sealH=ss*(who.length*1.21+.68);
   const stampY=Math.max(0,(last-1+.47*(n-1))*lead+fs*.41-sealH*.5);
   const top=clamp(h*(phone?.458:.474)-lead*(depth-1)*.49,
               h*.13+fs*.49,h*.90-Math.max((depth-1)*lead+fs*.5,stampY+sealH*.51))+(1-a)*8;
   g.save();
   g.shadowBlur=phone?11:20;g.shadowColor='#090404e3';
   for(let j=0;j<n;j++){
     let y=top+j*.47*lead;
     const x=startX-j*dx;
     for(const ch of cols[j]){
       if(ch==='　')y+=lead*.57;
       else {ink(g,ch,x,y,fs,cream,a);y+=lead}
     }
   }
   g.restore();
   signature(g,who,startX-(n-1)*dx-fs*.62-ss,top+stampY,ss,a);
 }
 // 只让鼠标掠过带动附近的浮尘。推力在命中区域内退到零，避免追着光点跑。
 let mouse=null,previous=null,gust=0;
 function wind(x,y){
   if(x===null){mouse=previous=null;gust=0;return}
   mouse={x,y};
   if(!previous)previous=mouse;
 }
 function disturb(dt){
   if(!dt)return;
   const dx=mouse?mouse.x-previous.x:0,dy=mouse?mouse.y-previous.y:0;
   const dist2=dx*dx+dy*dy,travel=Math.sqrt(dist2);
   const radius=clamp(Math.min(w,h)*.135,63,122);
   gust=Math.max(gust*Math.exp(-dt*6.8),clamp(travel/(dt*525)));
   const sweep=travel<radius*2.1&&dist2>.01;
   for(const p of stars){
     if(p.ox===undefined){p.ox=p.oy=p.vx=p.vy=0}
     if(!p.a||p===hold?.obj){p.ox=p.oy=p.vx=p.vy=0;continue}
     let ax=0,ay=0;
     if(mouse&&!p.fixed){
       const u=p.x-previous.x,v=p.y-previous.y;
       const f=sweep?clamp((u*dx+v*dy)/dist2):1;
       const X=u-f*dx,Y=v-f*dy,r=Math.sqrt(X*X+Y*Y);
       if(r>17&&r<radius){
         const near=S(r,17,34)*(1-S(r,36,radius));
         const power=near*(2.3+gust*16)*(.93+.13*Math.sin(p.ph));
         ax=power*X/r;ay=power*Y/r;
       }
     }
     // 阻尼弹簧的解析步进。停手时不弹跳，低帧率下也不会飞走。
     const omega=13.8+p.r*.7,decay=Math.exp(-omega*dt);
     const ex=p.ox-ax,ey=p.oy-ay;
     const tx=p.vx+omega*ex,ty=p.vy+omega*ey;
     p.vx=(p.vx-omega*tx*dt)*decay;p.vy=(p.vy-omega*ty*dt)*decay;
     p.ox=clamp(ax+(ex+tx*dt)*decay,-13,13);p.oy=clamp(ay+(ey+ty*dt)*decay,-13,13);
     const strength=p.lane===0?S(Math.abs(p.age-cycle*.5),cycle*.5,cycle*.5+.43):1;
     const gain=strength*Math.min(1,13/(Math.hypot(p.ox,p.oy)||1));
     p.x+=p.ox*gain;p.y+=p.oy*gain;
   }
   previous=mouse;
 }
 function update(t){
   if(t===clock&&stars[0].a!==undefined)return;
   const dt=clamp(t-clock,0,.08);clock=t;
   for(const e of stars){
     const a=t-e.at,turn=Math.floor(a/e.period+(e.entry+.06)/1.12);
     const age=a-e.period*turn,k=mod(turn,e.count),q=e.rate*age;
     const v=e.entry+age*(1.12/e.period)+.0038*(Math.sin(q+e.ph)-Math.sin(e.ph))+.0024*Math.sin(q*1.62);
     let u;
     if(k===0){
       // 每次穿入光柱都由真正的入光位置触发。其余时段以不同速度在暗处浮动。
       const drift=beamScale*(.00585*age+.0034*Math.sin(q*.89)+.0017*Math.sin(q*1.53));
       u=center(v)+e.sign*(width(e.entry)-drift);
     }else{
       const f=e.lanes[k],wing=f<.5?-1:1;
       const sway=(phone?.031:.023)*(.62*Math.sin(q*.59+e.ph*k)+.32*Math.sin(q*1.12)+.22*Math.sin(q*1.71-e.ph));
       const start=width(v)+.058;
       u=.5+wing*(lerp(start,.432,Math.abs(f*2-1))+sway);
     }
     e.x=clamp(w*u,18,w-18);e.y=h*v;e.lane=k;e.age=age;
     e.size=grainScale*e.r;
     // 每颗灰尘保留自己的周期和相位，叠入微弱的二次谐波；入光、遮挡等效果单独计算。
     const phase=e.ph+T*t/(2.1+1.5*e.lanes[0]);
     e.shimmer=.35*Math.sin(phase)+.06*Math.sin(2*phase+T*e.lanes[1]);
     e.a=.365*(1+e.shimmer)*S(v,.071,.16)*(1-S(v,.876,.971));
     e.fixed=hold?e===hold.obj:(k===0&&age>=0&&age<cycle);
   }
   if(release){
     const {obj,x,y,t0}=release,k=S(t-t0,0,1.15);
     if(k>=1)release=null;
     else if(Math.hypot(x-obj.x,y-obj.y)<.10*h){
       obj.x=lerp(x,obj.x,k);obj.y=lerp(y,obj.y,k)
     }else obj.a*=k;
   }
   if(hold){
     hold.obj.x=hold.x;hold.obj.y=hold.y;hold.obj.a=.91+.18*hold.obj.shimmer;
   }
   disturb(dt);
   // 给漂移过程中靠得太近的两点留出独立命中空间，锁定当前选中的粒子。
   const sep=clamp(Math.sqrt(w*h)*.034,23,45);
   for(let pass=0;pass<(phone?9:5);pass++){
     for(let j=0;j<stars.length;j++){
       const p=stars[j];if(p.a<.016)continue;p.x=clamp(p.x,18,w-18);
       for(let k=0;k<j;k++){
         const s=stars[k];if(s.a<.016||s.fixed&&p.fixed)continue;
         let dx=p.x-s.x,dy=p.y-s.y;
         if(Math.abs(dx)>sep||Math.abs(dy)>sep)continue;
         let length=Math.hypot(dx,dy);
         if(length>=sep)continue;
         if(length<.0001){dx=1;length=1}
         const push=(sep-length)*.8/length*S(Math.min(p.a,s.a),.012,.07);
         const force=p.fixed?0:s.fixed?1:.5;
         p.x+=force*push*dx;p.y+=force*push*dy;
         s.x-=(1-force)*push*dx;s.y-=(1-force)*push*dy;
       }
     }
   }
   for(const p of stars){
     p.x=clamp(p.x,18,w-18);
     p.visible=p.a>=.037;
     p.light=inLight(p.x/w,p.y/h);
   }
 }
 function entering(t){
   if(t<first)return null;
   update(t);
   for(let e of stars){
     if(e.lane!==0||e.age<0||e.age>=cycle)continue;
     const u=e.x/w,v=e.y/h;
     if(Math.abs(u-center(v))>width(v)+.00001)continue;
     const mix=S(e.age,0,.66)*(1-S(e.age,cycle-.86,cycle-.18));
     return {pt:e,mix,i:e.i,side:e.sign<0,remaining:cycle-e.age};
   }
   return null;
 }
 function pin(obj){
   if(hold?.obj===obj)return;
   if(hold){release={...hold,t0:clock};hold=null}
   if(obj){
     hold={obj,x:obj.x,y:obj.y};if(release?.obj===obj)release=null;
     side=obj.x<w*.5;
   }
 }
 function find(x,y,touch=false){
   let pick=null,best=Infinity;
   for(const p of stars){
     if(!p.visible)continue;
     const dist=Math.hypot(x-p.x,y-p.y);
     const selected=p===hold?.obj;
     const range=touch?(selected?31:26):(selected?20:16);
     const score=selected?dist*.87:dist;
     if(dist<=range&&score<best){best=score;pick=p}
   }
   return pick;
 }
 function mote(x,y,r,a,emphasis=0){
   if(a<.003)return;
   const d=r*(3.06+emphasis*1.42);
   const gr=g.createRadialGradient(x,y,0,x,y,d);
   gr.addColorStop(0,'#fff1ca');gr.addColorStop(.32,'rgba(255,200,124,.48)');gr.addColorStop(1,'rgba(244,158,80,0)');
   rect(g,x-d,y-d,2*d,2*d,gr,a*(.455+.46*emphasis));
   dot(g,x,y,r*1.10,'#f1d4ac',a*.32);
   dot(g,x,y,r*.88,emphasis>.2?'#ffe3b5':'#efdeca',a*.76);
   dot(g,x,y,r*.59,'#fff6da',a);
 }
 function dust(i,mix,manual){
   const strength=manual?1:S(mix,0,.77);
   const active=i<0?null:manual?hold?.obj:stars[i];
   for(const p of stars){
     const selected=p===active;
     const sideFade=(p.x>w*.5)===side?.68:0;
     const dim=lerp(sideFade,.88,p.light);
     const opacity=selected?lerp(p.a,.92+.18*p.shimmer,strength):p.a*(1-strength*dim);
     p.drawAlpha=p.visible?opacity:0;
     if(!selected&&p.visible)mote(p.x,p.y,p.size,opacity);
   }
   if(active&&active.visible)mote(active.x,active.y,active.size,active.drawAlpha,strength);
   if(manual&&hold&&i>=0&&hold.obj.visible){
     const {x,y}=hold;
     g.save();alpha(g,1);g.strokeStyle='#f04432';g.lineWidth=phone?1.5:1.65;
     g.beginPath();g.arc(x,y,phone?13.5:clamp(16*unit,13,21),0,T);g.stroke();
     g.restore();
   }
 }
 const focus={
   41:[.51,.4,.94],85:[.525,.37,.96],94:[.52,.49,.95],97:[.605,.43,.94],
   99:[.548,.446,.95],106:[.52,.34,.91],109:[.477,.392,1.01],111:[.402,.355,1.04],
   114:[.562,.39,1.04],115:[.49,.401,1],116:[.468,.426,.95],132:[.49,.405,.91],
   2:[.49,.40,.92],4:[.652,.393,.90],5:[.44,.39,.99],7:[.506,.361,.92],
   10:[.5,.469,1.04],13:[.55,.407,.95],15:[.493,.404,1.02],22:[.447,.362,.87],
   23:[.49,.351,.88],25:[.498,.383,1.10],27:[.51,.37,.98],28:[.438,.445,.89],
   33:[.498,.483,1],34:[.434,.212,1.32],35:[.50,.275,1.19],39:[.56,.312,.96],
   45:[.49,.32,.97],46:[.489,.374,.98]
 };
 function prepare(i){
   if(film?.i===i&&film.side===side)return;
   const [id]=quotes[i],im=photos[id],right=!side;
   const [fx,fy,zoom]=focus[id],mobile=phone;
   const dh=mobile?Math.min(h*.76,w*1.27):Math.min(h*1.03,w*.73);
   const width=Math.min(w*.8,dh*2.5),height=dh;
   const aimX=(right?.683:.317)*w,aimY=h*(mobile?.45:.438);
   const f=id===15||id===25;
   const pair={41:.48,85:.49,94:.50,99:.55,106:.52,116:.48,132:.51,2:.49,5:.45,7:.463,10:.405,13:.586,23:.512,27:.51,33:.492,45:.51,46:.485};
   const duo=mobile&&id in pair;
   const zoomPhone=mobile&&[97,109,111,114,115].includes(id);
   const ratio=zoomPhone?w*({97:1.48,109:1.28,111:1.49,114:1.57,115:1.54}[id])/im.width:duo?w*(id===23?1.36:id===10?.88:1.035)/im.width:f?Math.min(h*.17,w*(mobile?.177:.114))/(im.width*(id===15?.119:.137)):Math.max(height/im.height,width*.87/im.width)*zoom;
   const left=(zoomPhone?w*(right?.752:.248):duo?w*(right?.734:.266):aimX)-(duo?pair[id]:fx)*im.width*ratio,top=aimY-fy*im.height*ratio;
   const dim=Math.min(1.5,dpr,1840/w);
   const [shot,c]=surface(w,h,dim);
   c.drawImage(im,left,top,im.width*ratio,im.height*ratio);
   let W=shot.width,H=shot.height,raw=c.getImageData(0,0,W,H),arr=raw.data;
   const u0=left/w,u1=(left+im.width*ratio)/w,v0=top/h;
   const v1=(top+im.height*ratio*(id===34?.669:id===35?.828:1))/h;

   seed=4567;
   for(let y=0,q=0;y<H;y++){
     const v=y/H;
     const vFade=Math.min(.153,(v1-v0)*.24);
     const vy=S(v,v0,v0+vFade)*(1-S(v,v1-vFade,v1))*S(v,.012,.205)*(1-S(v,.762,.991));
     const curves=.019*Math.sin(v*8)-.027*Math.cos(v*4);
     for(let x=0;x<W;x++,q+=4){
       if(!arr[q+3])continue;
       const u=x/W,dist=right?1-u:u;
       const feather=1-S(dist+curves+(.5-rand())*.023,mobile?(duo?.395:.30):.41,mobile?.65:.79);
       const vx=S(u,u0,u0+.14)*(1-S(u,u1-.14,u1))*(.60+.40*S(dist,.00,.19));
       arr[q+3]=255*vy*feather*vx;
     }
   }
   c.save();c.resetTransform();c.putImageData(raw,0,0);c.restore();
   film={i,shot,side};
   // 每粒浮尘在各自位置解体。相邻区域的细尘受同一股气流牵引，起落时间有自然的差异。
   const origins=stars.filter(e=>e.visible);
   if(!origins.length)origins.push(stars[i]);
   const key=stars[i].visible?stars[i]:origins[0];
   const d=Math.min(1.65,dpr,1670/w,Math.sqrt(1550000/(w*h)));
   const [field,painter]=surface(w,h,d);
   const pw=field.width,ph=field.height,pixels=painter.createImageData(pw,ph);
   const scale=Math.min(pw,ph),dir=right?1:-1;
   seed=9119+317*i;
   const off=rand()*T;
   const groups=origins.map((o,k)=>{
     const u=o.x/w,v=o.y/h;
     const dist=Math.hypot(o.x-key.x,o.y-key.y)/Math.hypot(w,h);
     const launch=o===key?0:.008+.086*dist+.057*rand();
     const breeze=.58*Math.sin(6*u-3*v+off)+.42*Math.cos(11*v+2*u);
     const sx=.056*dir+.113*breeze+.043*gauss();
     const sy=-.075+.108*Math.cos(7.5*u+6.3*v-off)+.036*gauss();
     return {x:o.x*d,y:o.y*d,launch,sx,sy,r:o.size,init:o.drawAlpha??o.a,rest:o===key?.365*(1+o.shimmer):o.a,
       wake:.46+.31*rand(),weight:o===key?1.45:.59+.42*rand(),glide:.7+rand()*.65};
   });
   const step=clamp(Math.sqrt(pw*ph/(phone?101000:198000)),1.64,3.15);
   // 同一区域的离散时刻和去向相关，回程会像薄雾一样从不同地方剥离。
   const stride=19, data=new Float32Array(Math.ceil(pw/step)*Math.ceil(ph/step)*stride);
   let n=0;
   for(let yy=1;yy<ph-1;yy+=step){
     for(let xx=1;xx<pw-1;xx+=step){
       const x=xx+(rand()-.5)*step*.93,y=yy+(rand()-.5)*step*.93;
       const u=clamp(Math.round(x*W/pw),0,W-1),v=clamp(Math.round(y*H/ph),0,H-1);
       const at=(v*W+u)*4,opacity=arr[at+3]/255;
       if(opacity<.048)continue;
       const red=arr[at],grn=arr[at+1],blu=arr[at+2];
       const light=(.29*red+.54*grn+.17*blu)/255;
       if(rand()>Math.sqrt(opacity)*clamp(.28+Math.sqrt(light)*1.14,.21,1))continue;
       const o=groups[n%groups.length],a=x/pw,b=y/ph;
       const warp=Math.sin(8.2*a-4.6*b+off)+.48*Math.cos(17.4*b+4.1*a);
       const eddy=Math.cos(6.4*b+5.9*a+1.5*warp)+.41*Math.sin(22*a-9*b);
       const ripple=Math.sin(31*a+12*b+2*eddy)+.38*Math.cos(29*b-51*a+warp);
       const m=n++*stride, dx=x-o.x,dy=y-o.y;
       const start=o.launch+.068*rand(),pace=.383+.14*rand()+.036*(1-light)+.022*warp;
       const drift=.64+.75*rand(),scatter=gauss();
       // 起始控制点跟随原粒的受风方向，末端控制点取自剧照上的连续风场。
       data[m]=o.x;data[m+1]=o.y;data[m+2]=dx;data[m+3]=dy;
       data[m+4]=start;data[m+5]=1/pace;
       data[m+6]=scale*(o.sx*drift+.047*scatter+.054*warp);
       data[m+7]=scale*(o.sy*drift+.048*gauss()+.035*eddy);
       data[m+8]=pw*(.094*eddy+.067*gauss())-.083*dy;
       data[m+9]=ph*(.107*warp+.26*gauss())+.092*dx;
       data[m+10]=(.82+rand()*.45)*Math.pow(opacity,.86)*(1+.33*(1-S(light,0,.35)));
       data[m+11]=red;data[m+12]=grn;data[m+13]=blu;
       data[m+14]=rand();
       data[m+15]=o.weight*(.101+rand()*.205+1.32*rand()**6);
       data[m+16]=clamp(.095+.055*warp+.05*eddy+.038*ripple+.065*rand(),0,.266);
       data[m+17]=scale*(.135*eddy+.086*ripple-.08*dir+.088*gauss());
       data[m+18]=scale*(.092*warp+.071*ripple-.146+.12*gauss());
     }
   }
   // 平滑的局部偏移让同一小片的细尘呈现流向，避开等角放射和僵硬直线。
   const nx=new Float32Array(pw),ny=new Float32Array(ph);
   for(let x=0;x<pw;x++)nx[x]=Math.sin(13*x/scale+off)+.44*Math.sin(29*x/scale-off);
   for(let y=0;y<ph;y++)ny[y]=Math.sin(14*y/scale-off)+.32*Math.sin(37*y/scale+off);
   pieces={nx,ny,scale,field,painter,pw,ph,pixels,buf:new Uint32Array(pixels.data.buffer),d,groups,
     data:data.subarray(0,n*stride),stride,step};
 }
 // 最后一批细尘还在移动时就开始显影。过渡期间持续更新位置，不缓存或定格粒子画面。
 function gather(t,leave){
   const {nx,ny,scale,field,painter,pw,ph,pixels,buf,d,groups,data,stride,step}=pieces;
   if(t>=.75&&!leave){fill(g,film.shot,0,0,w,h);return}
   const developing=S(t,.553,.75)*(1-S(leave,0,.181));
   if(developing>0)fill(g,film.shot,0,0,w,h,developing);
   const rgba=pixels.data;
   buf.fill(0xff000000);
   function deposit(idx,k,r,b,c){
     rgba[idx]+=k*r;rgba[idx+1]+=k*b;rgba[idx+2]+=k*c;
   }
   const pol=step*step*.595,spread=pw*4;
   const initLight=(phone?.79:1)*clamp(Math.sqrt(46500*stride/data.length),.82,1.35),full=S(t,.09,.61);
   for(let m=0;m<data.length;m+=stride){
     const age=t-data[m+4];if(age<=0)continue;
     const q=Math.min(1,age*data[m+5]),j=q*q*(3-2*q);
     const breeze=4*q*(1-q),a=breeze*(1-q),b=breeze*q;
     const u=data[m],v=data[m+1],random=data[m+14];
     let x=u+data[m+2]*j+a*data[m+6]+b*data[m+8];
     let y=v+data[m+3]*j+a*data[m+7]+b*data[m+9];
     const solid=S(j,.51,.97);
     let chroma=S(j,.058,.71);
     let energy=lerp(data[m+15]*initLight*(.87+1.38*j),data[m+10]*pol,solid)*S(q,0,.146);
     if(leave>0){
       const f=clamp((leave-data[m+16])/(.43+.28*random));
       if(f>=1)continue;
       const back=f*f*(3-2*f),flow=4*f*(1-f)*(.18+.82*full);
       // 一部分余光很快消逝，少量亮屑沿弯曲路径回到原来可点击的浮尘。
       x+=(u-x)*back+flow*((1-f)*data[m+17]-f*data[m+7]);
       y+=(v-y)*back+flow*((1-f)*data[m+18]+f*data[m+6]);
       chroma*=1-S(f,.12,.83);
       const residual=data[m+15]*(.59+1.2*random)*(.13+.87*full);
       energy=lerp(energy,residual,S(f,.018,.31))*(1-S(f,.31+.48*random,.70+.29*random));
     }
     if(energy<.004)continue;
     const drift=scale*(.030*breeze+.095*leave*(1-leave)*full);
     const vx=nx[clamp(x|0,0,pw-1)],vy=ny[clamp(y|0,0,ph-1)];
     x+=drift*(vy+.44*vx*vy);
     y+=drift*(vx-.48*vx*vy);
     if(x<2||x>pw-3||y<2||y>ph-3)continue;
     const i0=x|0,j0=y|0,fx=x-i0,fy=y-j0,at=(j0*pw+i0)*4;
     energy*=1-.72*S(side?x/pw:1-x/pw,.56,.68)*(1-solid*(1-leave));
     const r=lerp(247,data[m+11],chroma)*energy;
     const b0=lerp(204+random*33,data[m+12],chroma)*energy;
     const c=lerp(148+random*58,data[m+13],chroma)*energy;
     deposit(at,(1-fx)*(1-fy),r,b0,c);
     deposit(at+4,fx*(1-fy),r,b0,c);
     deposit(at+spread,(1-fx)*fy,r,b0,c);
     deposit(at+spread+4,fx*fy,r,b0,c);
     const glow=.147-.098*solid;
     deposit(at-4,glow*(1-fx),r,b0,c);deposit(at+8,glow*fx,r,b0,c);
     deposit(at-spread,glow*(1-fy),r,b0,c);deposit(at+spread*2,glow*fy,r,b0,c);
   }
   painter.putImageData(pixels,0,0);
   g.save();g.globalCompositeOperation='screen';fill(g,field,0,0,w,h,1-developing);g.restore();
   if(t<.3||leave){
     for(const o of groups){
       const k=1-S(t-o.launch,0,.090*o.glide);
       const gain=S(leave,o.wake,o.wake+.205);
       const strength=lerp(o.init*k,o.rest,gain);
       mote(o.x/d,o.y/d,o.r,strength);
     }
   }
 }
 function draw(time,i=-1,mix=0,p=0,manual=false,leave=0){
   update(time);
   g.globalAlpha=1;g.globalCompositeOperation='source-over';
   fill(g,back,0,0,w,h);
   if(p>0&&film){
     rect(g,0,0,w,h,'#050404',S(p*.75,.014,.442)*(1-S(leave,.18,.87)));
     gather(p*.75,leave);
   }else dust(i,mix,manual);
   if(i>=0&&mix>.001)say(i,mix*(1-S(leave,.085,.70)));
   g.globalAlpha=1;
 }
 return {size,draw,wind,update,entering,order,get moving(){return gust>.04},pin,find,prepare,orient(right){side=right},clear(){film=null;pieces=null},get stars(){return stars}};
}

async function openStage(){
  const el=id=>document.getElementById(id),stage=el('stage'),canvas=el('view');
  const photos={},mq=matchMedia('(prefers-reduced-motion: reduce)');
  const make=(w,h)=>{const a=document.createElement('canvas');a.width=w;a.height=h;return a};
  // 首次点击后才解码本句的剧照。舞台沿用含人物与长影的电影原帧。
  async function decode(key){
    if(photos[key])return;
    const im=new Image();
    await new Promise((ok,fail)=>{im.onload=ok;im.onerror=fail;im.src=source[key]});
    photos[key]=im;
  }
  await Promise.all([document.fonts.load('18px DialogueSerif').catch(()=>{}),decode('stage')]);
  const scene=Stage(canvas,make,photos,quotes),order=scene.order;
  let display=-1,mix=0,progress=0,dir=0,started=false,touch=null;
  let time=0,last=0,raf=0,down=null,resizeId=0,waiting=0,token=0;
  let target=null,manual=false,cooldown=0,leaving=0;
  function lineText(i){return quotes[i][1].replace(/\n/g,'　')}
  function caption(i){return i<0?'':quotes[i][2]+'　'+lineText(i)}
  function text(s){const n=el('current');if(n.textContent!==s)n.textContent=s}
  function fit(){
    scene.size(stage.clientWidth,stage.clientHeight,window.devicePixelRatio||1);
    scene.update(time);
    if(started){
      if(!waiting)scene.prepare(display);
    }else{target=touch=null;manual=false;cooldown=0;canvas.style.cursor='default'}
    paint();wake()
  }
  function paint(){scene.draw(time,display,mix,progress,manual&&!started,leaving)}
  // 滚到帖子区后暂停绘制；回到首屏时沿用离开时的进度。
  let visible=true;
  function wake(){if(!raf&&visible&&!document.hidden)raf=requestAnimationFrame(frame)}
  if('IntersectionObserver' in window){
    new IntersectionObserver(([entry])=>{
      visible=entry.isIntersecting;
      if(!visible)scene.wind(null);
      last=0;wake()
    }).observe(stage)
  }
  function idle(){
    started=manual=false;dir=progress=leaving=0;target=touch=null;scene.pin(null);mix=0;display=-1;
    scene.clear();text('');cooldown=.72;canvas.style.cursor='default';
  }
  function frame(ts){
    raf=0;
    if(!visible||document.hidden){last=0;return}
    const dt=last?Math.min(.078,(ts-last)/1000):.016;
    const changing=dir!==0||scene.moving||(manual&&mix!==1)||cooldown>0;
    if(last&&!changing&&dt<.031){wake();return}
    last=ts;
    if(!mq.matches&&!started)time+=dt;
    if(dir>0){
      progress=Math.min(1,progress+dt/(mq.matches?.14:1.56));
      if(progress>=1)dir=0
    }else if(dir<0){
      // 收场从当前帧开始，中途返回也不会先跳到完整剧照。
      const span=.34+.74*progress;
      leaving=Math.min(1,leaving+dt/(mq.matches?.13:span));
      if(leaving>=1)idle()
    }
    scene.update(time);
    if(started||manual){
      mix=Math.min(1,mix+dt/(mq.matches?.01:.167));
    }else if(cooldown>0){
      cooldown=Math.max(0,cooldown-dt);
      mix=Math.max(0,mix-dt/(mq.matches?.01:.206));
      if(mix===0){display=-1;text('')}
    }else{
      const cue=scene.entering(time);
      if(cue&&cue.mix>0&&(display===cue.i||cue.remaining>1.5)){
        if(cue.i!==display)mix=0;
        display=cue.i;mix=Math.min(cue.mix,mix+dt/.38);scene.orient(cue.side)
      }else{display=-1;mix=0}
    }
    paint();
    if(dir||(manual&&mix!==1)||cooldown>0||(!mq.matches&&!started))wake();else last=0
  }
  function show(p){
    if(started||target===p)return;
    target=p;manual=!!p;scene.pin(p);
    if(p){
      if(p.i!==display)mix=mq.matches?1:.35;
      display=p.i;cooldown=0;text(caption(display))
    }else{cooldown=.88;text('')}
    canvas.style.cursor=p?'pointer':'default';wake()
  }
  async function converge(p){
    if(!p||started)return;
    show(p);scene.wind(null);touch=null;started=true;dir=0;progress=0;
    const rev=++token;waiting=rev;last=0;mix=1;
    canvas.style.cursor='pointer';wake();
    try{
      await decode(quotes[p.i][0]);
      if(rev!==token)return;
      scene.prepare(p.i);waiting=0;progress=.002;dir=1;last=0;
      text(caption(p.i)+'　'+quotes[p.i][3]+'。点击画面或按 Esc 返回。');wake()
    }catch(error){
      if(rev!==token)return;
      console.error(error);waiting=0;idle();text('剧照读取失败，请重新选择。');wake();
    }
  }
  function reset(){
    if(!started){touch=null;show(null);return}
    if(waiting){token++;waiting=0;idle();wake();return}
    if(dir<0)return;
    dir=-1;leaving=0;last=0;canvas.style.cursor='default';wake();
  }
  function xy(e){const box=canvas.getBoundingClientRect();return [e.clientX-box.left,e.clientY-box.top]}
  canvas.addEventListener('pointermove',e=>{
    if(started||e.pointerType!=='mouse')return;
    touch=null;const [x,y]=xy(e);
    show(scene.find(x,y,false));
    if(!mq.matches)scene.wind(x,y);
  });
  canvas.addEventListener('pointerleave',e=>{
    if(!started&&e.pointerType==='mouse'){scene.wind(null);touch=null;show(null)}
  });
  canvas.addEventListener('pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return;
    const [x,y]=xy(e),finger=e.pointerType!=='mouse';
    down={x,y,finger,p:scene.find(x,y,finger),id:e.pointerId,wasStill:started}
  });
  canvas.addEventListener('pointercancel',()=>{down=null});
  canvas.addEventListener('pointerup',e=>{
    if(!down||down.id!==e.pointerId)return;
    const [x,y]=xy(e),s=down;down=null;
    if(Math.hypot(x-s.x,y-s.y)>14)return;
    if(started){if(s.wasStill)reset();return}
    if(s.wasStill)return;
    if(!s.p){touch=null;show(null);return}
    if(s.finger&&touch!==s.p){touch=s.p;show(s.p);return}
    converge(s.p)
  });
  canvas.addEventListener('keydown',e=>{
    if(e.altKey||e.ctrlKey||e.metaKey)return;
    if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End'].includes(e.key)){
      e.preventDefault();if(started)return;
      const d=e.key==='ArrowRight'||e.key==='ArrowDown'?1:-1;
      let k=order.indexOf(display);
      k=e.key==='Home'?0:e.key==='End'?order.length-1:k<0?0:(k+d+order.length)%order.length;
      show(scene.stars[order[k]])
    }else if(e.key==='Enter'||e.key===' '){
      e.preventDefault();if(e.repeat)return;
      if(started)reset();else if(display>=0)converge(target||scene.stars[display]);else show(scene.stars[order[0]])
    }
  });
  window.addEventListener('keydown',e=>{
    if(e.key==='Escape')reset();
  });
  mq.addEventListener('change',()=>{scene.wind(null);last=0;wake()});
  window.addEventListener('resize',()=>{clearTimeout(resizeId);resizeId=setTimeout(fit,90)});
  document.addEventListener('visibilitychange',()=>{scene.wind(null);last=0;wake()});
  fit();el('initial').hidden=true;
}
openStage().catch(error=>{
  const message=document.getElementById('initial');
  message.classList.remove('sr');
  message.textContent='请解压完整工程后重新打开台词专栏';
  console.error(error)
});


})();
