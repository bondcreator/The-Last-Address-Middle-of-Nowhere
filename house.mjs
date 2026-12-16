// Measured in centimetres. Origin at the front threshold, +X into the house.
export function house(s) {
  const b=(...a)=>s.box(...a), o=(...a)=>s.ball(...a), c=(...a)=>s.cyl(...a), l=(...a)=>s.beam(...a)
  const S={solid:true}, E={lit:true}, ink='#211820', iron='#383037', oak='#643c32', trim='#392531', gold='#b97a42', bone='#dfbf87', teal='#376262', flame='#ffb755', brick='#844338'
  const pick=a=>a[Math.floor(Math.random()*a.length)]
  const wood=()=>pick(['#674033','#815340','#744339','#724636','#614233'])
  const siding=()=>pick(['#998070','#866e64','#ac927e','#927568','#b29680'])
  const slate=()=>pick(['#382a38','#463044','#483949','#352534'])
  const signs=[-1,1]
  function moon(x,y,z,r) {
    for(let i=0;i<10;i++){
      const a=i*0.42-.52
      l([x,y+r*Math.cos(a),z-r*Math.sin(a)],[x,y+r*Math.cos(a+.42),z-r*Math.sin(a+.42)],r*(.11+.24*Math.sin(i*.35)),gold)
    }
    b(x,y,z+r*.27,5,r*.27,r*.27,bone,{roll:45})
  }
  function candle(x,y,z,h=23) {
    c(x,y,z+2,15,15,4,gold)
    c(x,y,z+h/2+3,9,9,h,bone)
    o(x,y,z+h+8,5,5,13,flame,E)
  }
  function planks(z,from,to,lo,hi){
    b((from+to)/2,(lo+hi)/2,z-11,to-from,hi-lo,16,ink)
    const n=Math.ceil((hi-lo)/26), w=(hi-lo)/n
    for(let i=0;i<n;i++){
      let x=from
      while(x<to){
        const end=Math.min(to,x+240+Math.random()*260)
        b((x+end)/2,lo+(i+.5)*w,z-3,end-x-1,w-1,6,wood())
        x=end
      }
    }
  }
  planks(0,0,1200,-800,800)
  planks(360,0,1200,-800,502)
  planks(360,0,150,502,800)
  planks(360,650,1200,502,800)
  planks(360,150,650,740,800)
  b(600,0,715,1200,1600,16,trim)
  for(const side of signs){
    b(600,side*800,354,1200,20,720,'#715554',S)
    b(0,side*437.5,124,20,725,248,'#795850',S)
    b(0,side*457.5,548,20,685,224,'#68434b',S)
    for(let z=15;z<720;z+=30){
      const gap=z<245?75:(z>440&&z<660?115:0)
      b(-13,side*(800+gap)/2,z,8,800-gap,29,siding(),{pitch:4})
      b(600,side*814,z,1205,8,29,siding())
    }
    for(const x of [0,1200]) b(x,side*800,353,37,40,730,trim)
    for(const z of [15,345,375,690]){
      b(600,side*786,z,1200,17,24,trim)
      b(16,side*465,z,14,670,22,trim)
    }
    for(const x of [100,380,730,1080]){
      b(x,side*788,170,22,22,340,oak)
      b(x,side*820,356,20,20,725,trim)
      if(side<0||x<150||x>650)b(x,side*250,325,23,500,34,trim)
    }
    for(let i=0;i<12;i++){
      let y=side*(200+Math.random()*540),z=90+Math.random()*565
      for(let k=0;k<5;k++){
        const yy=y+Math.random()*55-27, zz=z-Math.random()*25
        l([-19,y,z],[-19,yy,zz],4-k*.6,ink)
        y=yy;z=zz
      }
    }
  }
  b(1200,0,355,20,1600,720,'#775950',S)
  for(let z=15;z<720;z+=30)b(1214,0,z,8,1600,29,siding())
  b(0,0,342.5,20,1600,195,'#643e3b',S)
  b(0,0,690,20,1600,60,trim,S)
  s.block(0,0,550,20,230,220)
  // Narrow boarded windows and weather-beaten shutters.
  function windowFrame(y,z,w,h){
    b(-21,y,z,10,w+22,h+26,trim)
    b(-28,y,z,8,w,h,'#161a24')
    for(const a of signs){
      b(-35,y+a*w/2,z,16,10,h+12,oak)
      b(-32,y,z+a*h/2,29,w+38,13,oak)
      for(let j=0;j<3;j++)b(-26,y+a*(w/2+16+j*14),z,11,13,h-6,teal,{roll:2*a})
      for(const k of signs)b(-36,y+a*(w/2+30),z+k*h/3,12,46,10,trim)
    }
    b(-32,y,z,12,6,h,wood())
    b(-32,y,z,12,w,7,wood())
    b(-46,y,z-22,9,w+40,19,wood(),{roll:pick([-19,13,22])})
  }
  for(const a of signs){
    for(const z of [152,525])windowFrame(a*540,z,108,161)
    b(-32,a*124,550,42,21,234,trim)
    b(-55,a*126,550,10,5,225,gold)
    l([-31,a*146,657],[-31,0,738],20,trim)
    l([-38,a*117,656],[-38,0,718],7,gold)
    for(let i=0;i<4;i++)b(-27,a*(150+i*18),550,14,16,213,teal,{roll:a*3})
    for(const k of signs)b(-46,a*181,550+k*65,16,83,14,trim)
  }
  for(const z of [434,667])b(-27,0,z,80,300,17,trim)
  b(-65,0,433,9,286,6,gold)
  // Kicked eaves, steep crooked ridge and a second gable above the watcher.
  function tileRoof(x,length,points){
    for(const a of signs){
      for(let i=1;i<points.length;i++){
        const [y,z]=points[i-1], [u,v]=points[i], span=Math.hypot(y-u,z-v)
        const angle=Math.atan2(z-v,u-y)*180/Math.PI*a
        b(x,a*(y+u)/2,(z+v)/2,length,span+9,22,slate(),{roll:angle})
        for(const end of signs)l([x+end*length/2,y*a,z],[x+end*length/2,u*a,v],31,trim)
        for(let j=0;j<length/42;j++){
          b(x-length/2+20+j*42,a*(y+u)/2,(z+v)/2+12,41,span+Math.random()*12,10,slate(),{roll:angle})
        }
      }
    }
  }
  for(let i=0;i<13;i++)b(600,0,725+i*30,1200,Math.max(20,1250-i*98),30,wood())
  tileRoof(600,1440,[[0,1130],[300,885],[650,730],[902,680]])
  for(let i=0;i<16;i++)b(-64,0,730+i*30,175,Math.max(15,595-i*39),30,siding())
  tileRoof(-23,283,[[0,1210],[130,911],[260,754],[380,706]])
  moon(-170,0,844,69)
  l([-160,0,1200],[-160,0,1310],13,ink)
  moon(-160,0,1325,39)
  for(const a of signs){
    l([-134,0,1115],[-134,610*a,734],13,oak)
    l([-140,0,1110],[-140,250*a,745],13,oak)
    b(-139,a*601,730,40,141,19,trim)
  }
  b(830,-525,947,126,112,348,brick)
  for(let z=812;z<=1110;z+=32){
    b(830,-525,z,128,115,5,trim)
    b(765,-525+pick([-35,0,35]),z+17,5,6,30,trim)
  }
  b(830,-525,1126,154,143,28,trim)
  // Porch, hanging talismans and amber lanterns.
  planks(0,-265,0,-334,334)
  b(-125,0,311,294,692,21,trim,{pitch:6})
  for(let i=-8;i<=8;i++)b(-125,i*40,323,295,39,7,slate(),{pitch:6})
  for(const a of signs){
    b(-235,a*300,155,24,24,310,oak,S)
    b(-235,a*300,314,39,39,28,trim)
    l([-235,a*300,189],[-235,a*203,295],15,trim)
    l([-235,a*300,200],[-137,a*300,305],16,trim)
    for(let j=0;j<4;j++){
      const y=a*(135+j*16), end=219+j*13
      l([-252,y,299],[-252,y,end],2,ink)
      b(-252,y,end,6,10,10,gold,{roll:45})
    }
    b(-46,a*105,176,33,25,39,flame,E)
    for(const k of signs)b(-46,a*105,176+k*22,40,34,8,iron)
    s.light(-90,a*105,175,'#ff963e',320,1100)
  }
  for(const [x,y,z] of [[0,0,0],[500,0,360],[750,330,360],[750,-330,360]]){
    for(const a of signs)b(x,y+a*83,z+123,42,16,246,trim)
    b(x,y,z+254,44,196,19,trim)
    if(z){
      b(x,y,z+297,16,150,104,'#744f4b',S)
      if(x===500)moon(523,y,z+298,26)
    }
  }
  for(const a of signs){
    if(a<0)b(500,-437.5,535,16,725,350,'#52343c',S)
    else {
      b(500,288,535,16,426,350,'#52343c',S)
      b(500,770,535,16,60,350,'#52343c',S)
      b(500,620,662,16,240,96,'#52343c')
    }
    b(250,380*a,535,500,17,350,'#462636',S)
    b(750,127.5*a,535,16,255,350,'#806059',S)
    b(750,602.5*a,535,16,395,350,'#806059',S)
    for(const y of [120,236,450,650])if(a<0||y<500)b(512,y*a,534,12,14,348,trim)
    b(160,a*300,439,207,109,12,oak,S)
    for(const j of signs)for(const k of signs)b(160+j*87,a*300+k*42,397,14,14,74,trim,S)
  }
  b(980,0,535,454,16,350,trim,S)
  // Stair geometry follows the movement ramp. A guard prevents bypassing the landing.
  for(let i=0;i<20;i++){
    const x=162.5+i*25,z=(i+1)*18
    b(x,620,z-9,26,220,18,wood())
    b(x-12,620,z-3,6,225,5,trim)
    for(const a of signs)b(x,620+a*109,z+42,7,7,95,trim)
  }
  for(const a of signs){
    const y=620+a*109
    l([150,y,94],[650,y,454],13,oak)
    l([150,y,-6],[650,y,354],19,trim)
    b(150,y,54,18,18,108,trim)
    o(150,y,113,25,25,25,gold)
    s.block(400,y,218,500,10,436)
  }
  for(let y=518;y<736;y+=22)b(150,y,405,8,8,91,trim)
  b(150,620,451,15,230,14,oak)
  s.block(150,620,405,16,225,90)
  s.block(650,620,90,12,218,180)
  function rug(x,y,z,dx,dy,col){
    for(const [i,color] of [ink,bone,col,trim,col].entries())b(x,y,z+i*.6+.4,dx-10*i,dy-10*i,.8,color)
    for(let i=0;i<3;i++)b(x+dx*(i-1)*.27,y,z+3.2,45,45,1,gold,{yaw:45})
    for(const a of signs)for(let j=7;j<dy;j+=12)b(x+a*dx*.5,y-dy/2+j,z+1,17,4,2,bone)
  }
  function portrait(x,y,z,w,h,a=1){
    b(x,y,z,7,w,h,trim)
    b(x+a*4,y,z,3,w-8,h-8,gold)
    b(x+a*6,y,z,3,w-13,h-13,'#937960')
    o(x+a*8,y,z-h*.25,4,w*.61,h*.34,ink)
    o(x+a*8,y,z+h*.08,4,w*.38,h*.46,ink)
    for(const k of signs)o(x+a*10,y+k*w*.075,z+h*.08,3,3,3,bone,E)
  }
  function cabinet(x,y,z,n,width=195){
    b(x+18,y,z+20*n,7,width,40*n,ink)
    for(const a of signs)b(x,y+a*width/2,z+20*n,51,8,40*n,oak)
    for(let i=0;i<=n;i++)b(x,y,z+40*i,52,width,6,wood())
    s.block(x,y,z+20*n,52,width,40*n)
    for(let i=0;i<n;i++)for(let j=-width/2+16;j<width/2-8;j+=21){
      const h=14+Math.random()*20,base=z+i*40+3
      if(Math.random()<.5){
        c(x,y+j,base+.34*h,16,16,h*.68,pick([teal,brick,gold,'#52623b']))
        c(x,y+j,base+h*.77,8,8,h*.29,teal)
        c(x,y+j,base+h*.94,9,9,4,oak)
      } else for(const k of signs)b(x,y+j+k*5,base+h/2,24,9,h,pick([oak,bone,teal,iron,brick]))
    }
  }
  // Lounge and cathode ray set.
  const fabric=pick(['#653043','#435a47','#4b6471'])
  rug(307,-484,0,366,260,'#843634')
  b(282,-258,34,262,95,40,trim,S)
  b(282,-218,75,262,24,89,fabric,{roll:-8})
  for(const a of signs){
    b(282+a*119,-260,59,28,96,54,fabric)
    for(const k of signs)c(282+a*110,-258+k*33,11,14,14,22,oak)
  }
  for(let i=-1;i<=1;i++){
    o(282+i*72,-265,56,94,104,27,fabric)
    for(const a of signs)o(282+i*72+a*15,-232,91,5,6,5,gold)
  }
  b(292,-725,28,175,80,56,oak,S)
  b(292,-725,103,133,71,94,trim)
  b(282,-688,104,98,9,79,iron)
  o(282,-684,104,100,15,78,'#72968f',E)
  for(let i=-4;i<=4;i++)b(282,-676,104+i*6,68-Math.abs(i)*6,1,1,teal)
  for(const a of signs){
    o(344,-688,106+a*18,14,12,14,gold)
    l([292,-729,147],[292+a*51,-729,203],3,ink)
  }
  s.light(279,-640,116,'#97dfdc',291,750)
  for(const [y,z,w,h] of [[-330,155,72,105],[-494,180,110,145],[-642,133,68,97],[270,157,76,90],[382,212,89,117]])portrait(14,y,z,w,h)
  for(const [x,y] of [[512,-59],[770,-400],[906,283]]){
    l([x,y,339],[x,y,274],4,iron)
    c(x,y,267,46,46,22,brick)
    o(x,y,251,22,22,21,flame,E)
    s.light(x,y,219,'#ffb05d',656,2900)
  }
  cabinet(1154,170,0,6,210)
  // Stove and its two cauldrons.
  b(1124,-515,49,112,227,90,iron,S)
  b(1124,-515,91,125,239,11,ink)
  b(1065,-515,45,8,152,52,ink)
  b(1059,-515,45,7,134,33,'#ff5018',E)
  for(let i=-6;i<=6;i++)b(1054,-515+10*i,45,6,6,38,iron)
  c(1160,-515,214,41,41,252,iron)
  s.light(1009,-515,102,'#ff5a18',333,1536)
  for(let i=0;i<2;i++){
    const y=-570+i*110,x=1112
    c(x,y,98,75,75,7,'#ff4c1c',E)
    o(x,y,123,87,87,61,iron)
    c(x,y,145,89,89,8,ink)
    c(x,y,150,82,82,5,'#98a52c',E)
    for(let j=0;j<14;j++){
      const a=j*.449,r=25+Math.random()*10,d=3+Math.random()*6
      o(x+r*Math.cos(a),y+r*Math.sin(a),152,d,d,d,'#bcbf69')
    }
    o(x,y,165,46,55,52,'#bf7763')
    o(x-22,y,160,18,29,17,'#da9c81')
    for(const a of signs){
      o(x-31,y+a*6,160,3,5,8,ink)
      o(x-19,y+a*13,173,6,7,7,ink)
      b(x,y+a*19,185,10,15,22,'#a45147',{roll:34*a})
      b(x,y+a*47,132,20,16,6,iron)
    }
    s.group('steam'+i,x,y,190)
    for(let j=0;j<14;j++){
      const a=j*.55,d=3+j*.46
      o(x+11*Math.cos(a),y+14*Math.sin(a),195+j*4,d,d,7,'#b0a58a')
    }
    s.end()
  }
  cabinet(1154,-85,0,4,172)
  cabinet(1154,616,0,6,262)
  // Landing.
  rug(616,-417,360,180,570,'#71374b')
  s.light(630,-317,603,'#c97156',483,2140)
  s.light(615,374,610,'#ecb062',527,2400)
  for(const y of [-635,-485,-307,298])portrait(523,y,532,79,114)
  // Bedroom. Canopy, patchwork quilt, photographs and reliquary.
  const cover=pick(['#78404e','#3f5459','#6f553d'])
  b(980,-643,403,183,251,65,oak,S)
  b(980,-643,448,185,250,33,bone)
  b(980,-759,464,196,28,176,trim)
  b(980,-643,623,208,273,11,cover)
  for(const a of signs){
    for(const k of signs){
      c(980+a*96,-643+k*129,494,11,11,268,trim)
      o(980+a*96,-643+k*129,639,19,19,23,gold)
      for(let j=0;j<4;j++)c(980+a*(80+j*6),-643+k*119,531,11,30,180,cover)
    }
    o(980+a*43,-716,471,88,52,28,'#beaa89')
  }
  for(let i=0;i<6;i++)for(let j=0;j<6;j++)b(903+i*31,-676+j*29,467,31,29,8,pick([cover,cover,trim,brick]))
  rug(979,-320,360,260,312,cover)
  cabinet(1151,-148,360,5,211)
  for(let i=0;i<5;i++)portrait(1180,-292-i*43,470+Math.random()*75,39,58,-1)
  candle(1147,-182,563)
  s.light(1054,-273,560,'#ff945c',580,2890)
  // Bathroom. Dull tiles, damp stains, rust lines and a cracked mirror.
  const tile=()=>pick(['#777b62','#919583','#6c775e','#939884'])
  for(let i=0;i<11;i++)for(let j=0;j<20;j++)b(778+i*38,30+j*38,361,37,37,2,tile())
  for(let j=0;j<20;j++)for(let k=0;k<6;k++)b(1188,30+j*38,380+38*k,5,37,37,tile())
  for(let i=0;i<54;i++){
    const y=40+Math.random()*720,h=30+Math.random()*215
    b(1184,y,363+h/2,3,3+Math.random()*8,h,'#4c4731')
    o(1140-Math.random()*281,y,363,Math.random()*47+5,Math.random()*55+4,1,'#414532')
  }
  for(const a of signs)for(const k of signs)o(985+a*100,672+k*43,378,18,18,38,iron)
  o(985,672,419,309,149,99,'#b4ab88')
  c(985,672,458,318,160,16,'#aca67f')
  c(985,672,467,290,141,7,'#434d2d')
  for(let i=0;i<25;i++)o(985+Math.random()*187-96,672+Math.random()*85-43,472,18,10,4,tile())
  s.block(985,672,420,300,147,119)
  c(1145,675,436,10,10,151,iron)
  l([1145,675,511],[1094,675,511],10,iron)
  l([1094,675,511],[1094,675,493],10,iron)
  o(1081,137,401,86,70,67,'#aaa17f',S)
  c(1081,137,432,98,70,13,'#c1b793')
  c(1081,137,439,75,57,5,'#3e412d')
  b(1142,137,441,36,75,99,'#999277',S)
  c(1138,374,407,36,36,90,'#9e9378',S)
  o(1138,374,452,92,100,36,bone)
  c(1138,374,470,68,86,6,teal)
  b(1177,374,546,11,117,127,trim)
  b(1169,374,546,6,98,111,'#657a78')
  for(let j=0;j<9;j++)l([1165,350,540],[1165,331+Math.random()*84,495+Math.random()*97],2,ink)
  s.light(974,446,609,'#a5bf97',533,2700)
  // Witch chamber. Ring of salt, scorched floor and warding marks.
  for(const a of signs){
    for(let i=0;i<7;i++)candle(301+i*25,a*(324+Math.random()*31),360,17+Math.random()*39)
    for(let i=0;i<4;i++){
      const x=72+111*i
      l([x,a*362,529],[x+41,a*362,604],7,bone)
      l([x+41,a*362,604],[x+78,a*362,529],7,bone)
      l([x-8,a*362,560],[x+88,a*362,560],5,bone)
      l([x+41,a*362,644],[x+41,a*362,504],5,bone)
    }
  }
  for(const r of [150,163,193])for(let j=0;j<48;j++){
    const p=t=>[246+r*Math.cos(t*Math.PI/24),r*Math.sin(t*Math.PI/24),362]
    l(p(j),p(j+1),3,pick([bone,gold]))
  }
  s.light(354,-196,548,'#bf2752',387,1670)
  // Layers of vertical beadboard below the chair rail, with peeling paper above.
  for(const a of signs){
    for(let i=0;i<48;i++)b(12.5+i*25,a*786,55,24,8,90,wood())
    for(const z of [23,99,108,304])b(600,a*777,z,1183,11,9,trim)
    for(let j=0;j<3;j++){
      const x=[224,546,904][j], y=770*a
      b(x,y,189,134,14,173,trim)
      b(x,y-a*9,189,112,10,151,'#313343')
      b(x,y-a*14,189,6,8,153,oak)
      for(const k of signs)b(x,y-a*14,189+k*26,117,8,6,oak)
      b(x,y-a*18,105,151,49,12,oak)
      b(x,y-a*16,278,161,10,8,gold)
      for(const k of signs)for(let f=0;f<5;f++){
        const h=151+Math.random()*29
        c(x+k*(51+f*6),y-a*25,277-h/2,10,16,h,pick(['#81604e','#986b53','#724f45']))
      }
      b(x,a*821,189,134,10,173,trim)
      b(x,a*828,189,114,8,151,'#211d2a')
      b(x,a*834,189,7,9,150,oak)
      for(const k of signs)b(x,a*834,189+k*26,118,7,7,oak)
      b(x,a*835,105,150,30,12,oak)
      b(x,a*844,175,155,10,18,wood(),{pitch:pick([-15,22])})
    }
    for(const x of [52,378,701,1080]){
      for(let j=0;j<14;j++){
        const h=8+Math.random()*113
        b(x+j*5,a*787,299-h/2,6,7,h,pick(['#654e49','#5c4847','#694f4d']))
      }
    }
  }
  // A table abandoned mid-meal. Preserve the aisle between the table and stove.
  const tableX=780, tableY=-182
  b(tableX,tableY,77,130,205,8,oak,S)
  for(let i=0;i<6;i++)b(726+i*21.6,tableY,82,21,205,5,wood())
  for(const a of signs){
    for(const k of signs){
      b(tableX+a*51,tableY+k*83,37,12,12,74,trim)
      c(tableX+a*38,tableY+k*53,86,34,34,3,bone)
      c(tableX+a*38,tableY+k*53,88,27,27,2,'#907554')
      o(tableX+a*38,tableY+k*53,90,21,14,5,'#654029')
      b(tableX+a*38,tableY+k*29,86,26,3,2,iron)
    }
    const x=tableX+a*93,y=tableY+a*49
    b(x,y,46,49,49,7,wood(),S)
    for(const k of signs){
      b(x-a*20,y+20*k,24,6,6,48,trim)
      b(x+a*20,y+20*k,49,6,6,98,trim)
    }
    b(x+a*20,y,90,8,49,17,oak)
    for(let j=-1;j<=1;j++)b(x+a*20,y+j*10,68,5,6,43,trim)
  }
  candle(768,-180,85)
  candle(795,-193,85,31)
  // Copper pans hanging behind the stove and a battered wooden sideboard.
  for(const y of [-701,-658,-380,-330,-274]){
    const d=24+Math.random()*19
    l([1180,y,226],[1180,y,191],7,iron)
    c(1171,y,179,d,d,14,'#ad6240',{pitch:90})
    c(1163,y,179,d*.81,d*.81,4,oak,{pitch:90})
  }
  b(1154,-305,41,65,171,82,teal,S)
  b(1154,-305,85,72,175,9,wood())
  for(const a of signs){
    b(1118,-305+a*41,46,6,75,66,trim)
    b(1114,-305+a*41,46,4,67,58,teal)
    o(1108,-305+a*14,58,8,8,8,gold)
    for(let j=0;j<6;j++)c(1154,-304+a*45,91+j*4,34+j*.7,34+j*.7,3,bone)
  }
  // Fractured plaster and visible lath around the landing.
  for(const y of [-708,-398,186,445]){
    let x=516, z=700, v=y
    for(let i=0;i<11;i++){
      const next=v+Math.random()*55-30
      l([x,v,z],[x,next,z-19],Math.max(2,7-i*.5),ink)
      if(i%3===1)l([x,v,z],[x,v-26,z-9],2,ink)
      v=next; z-=19
    }
  }
}
