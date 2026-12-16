// The hollow-eyed travellers and the rusting relics of the basin.
export function outside(s) {
  let seed = 91631
  const random = () => ((seed = Math.imul(1664525, seed) + 1013904223 >>> 0) / 4294967296)
  const pick = a => a[Math.floor(random()*a.length)]
  const signs = [-1,1], pi = Math.PI

  const lit={lit:true}, iron='#2d2528', rust='#883f27', gold='#be864b', bone='#edce92'
  const black='#090711', ink='#170e21', slate='#29202e', gleam='#ff1805'
  function at(x,y,z) {
    const fn = k => (i,j,h,...rest) => s[k](i+x,j+y,h+z,...rest)
    const tr = ([i,j,h]) => [i+x,j+y,h+z]
    const line = (a,b,...args)=>s.beam(tr(a),tr(b),...args)
    const path = (points,w,col,o)=>points.slice(1).forEach((v,i)=>line(points[i],v,w,col,o))
    const ring = (a,b,c,r,w,col,n=16,axis='x',o={}) => {
      const pts=[]
      for(let i=0;i<=n;i++){
        const u=r*Math.cos(2*pi*i/n),v=r*Math.sin(2*pi*i/n)
        pts.push(axis==='x'?[a,b+u,c+v]:axis==='z'?[a+u,b+v,c]:[a+u,b,c+v])
      }
      path(pts,w,col,o)
    }
    return {b:fn('box'),e:fn('ball'),c:fn('cyl'),line,path,ring}
  }

  // A tired two-tone pickup with a timber bed and one working headlamp.
  {
    const {b,e,c,line,path,ring} = at(-1750,-240,0)
    const paint='#3b7370', dark='#20494b', bright='#5b8e7e', cream='#dfb985',
          chrome='#af9b7b', seat='#7b3327', leather='#482122', rubber='#191622'
    s.block(-1765,-240,82,510,188,148)
    b(-14,0,38,476,153,23,iron)
    b(-15,0,54,494,174,19,dark)
    b(4,0,60,152,142,5,leather)
    b(156,0,82,155,153,43,paint)
    b(154,0,102,151,141,10,bright,{pitch:-3})
    b(156,0,108,150,3,2,chrome,{pitch:-3})
    // Tailgate, slats, wheel housings and a spare, held down by crossed straps.
    b(-258,0,92,9,166,60,paint)
    b(-258,0,124,10,169,5,bright)
    b(-263,0,110,3,116,9,dark)
    b(-266,0,110,3,27,4,chrome)
    for(let k=-5;k<=5;k++) {
      b(-171,k*13,65,175,12.5,6,pick(['#6c4f39','#715436','#977456']))
      if(Math.abs(k)<4)b(-264,k*14,87,4,8,26,bright)
    }
    c(-172,10,81,78,78,25,rubber)
    c(-172,10,94,54,54,3,rust)
    c(-172,10,96,35,35,2,iron)
    for(const j of signs) {
      path([[-82,55*j,68],[-130,32*j+10,99],[-214,-23*j+10,99],[-251,-50*j,69]],5,leather)
      b(-179,67*j,75,85,23,18,dark)
      b(-179,67*j,84,62,22,6,paint)
      b(-265,54*j,65,5,22,6,iron)
      b(-75,68*j,140,10,29,52,cream)
      b(1,99*j,39,189,26,6,iron)
      for(let t=0;t<3;t++) b(1,(96+t*6)*j,42,183,2,1.5,chrome)
    }
    b(-75,0,88,11,172,58,paint)
    b(-75,0,121,10,164,9,cream)
    b(-75,0,165,10,155,15,cream)
    b(-15,0,174,132,160,10,cream)
    e(-16,0,178,129,157,12,'#ecc78e')
    b(-14,0,169,140,162,4,chrome)
    b(78,0,105,24,168,21,leather)
    b(65,0,107,6,163,12,chrome)
    for(let i=0;i<3;i++) {
      c(61,27+i*16,108,11,11,3,rubber,{pitch:90})
      line([59,27+i*16,108],[59,23+i*18,112],1,bone)
    }
    b(37,0,161,5,31,10,iron)
    line([37,0,160],[37,0,143],1,iron)
    e(37,0,141,6,6,6,gold)
    line([37,0,138],[37,0,129],2,gold)
    line([37,4,135],[37,-4,135],2,gold)
    line([26,49,111],[69,49,91],5,iron)
    ring(27,49,112,20,3,leather)
    for(const j of signs) line([27,49,112],[27,49+j*19,109],3,chrome)
    c(26,49,112,10,10,6,chrome,{pitch:90})
    line([12,0,62],[19,0,95],3,chrome)
    e(19,0,95,7,7,7,iron)
    for(const j of signs){
      const Y=j*83
      b(-16,j*45,68,67,69,13,seat)
      b(-50,j*45,103,16,69,66,seat,{pitch:12})
      for(let k=-3;k<=3;k++){
        b(-41,j*45+9*k,103,3,1.3,59,leather,{pitch:12})
        b(-13,j*45+9*k,75,55,1.3,1.2,leather)
      }
      b(-54,j*45,135,11,69,4,cream)
      line([88,Y,105],[45,74*j,169],7,cream)
      line([-74,Y,104],[-69,74*j,169],8,cream)
      line([-78,j*78,167],[50,j*78,167],3,chrome)
      b(-173,Y,90,183,23,61,paint)
      b(-173,94*j,99,182,3,10,cream)
      b(-173,96*j,94,182,3,3,chrome)
      b(-173,Y,123,185,25,6,bright)
      for(const x of [-249,-102]){
        b(x,95*j,90,10,4,64,dark)
        for(const h of [69,113])e(x,98*j,h,3,3,3,chrome)
      }
      b(-265,Y,100,7,22,38,rust)
      b(-270,Y,105,5,15,19,'#be231b')
      b(-270,Y,90,5,15,7,cream)
      b(171,Y,82,126,24,46,paint)
      b(172,95*j,96,124,3,6,chrome)
      e(168,Y,105,136,27,24,bright)
      for(const x of [-179,160]) {
        c(x,j*92,39,78,78,23,rubber,{roll:90})
        c(x,j*104,39,57,57,3,cream,{roll:90})
        c(x,j*106,39,47,47,3,iron,{roll:90})
        e(x,j*107,39,39,9,39,chrome)
        e(x,j*112,39,13,3,13,dark)
        for(let n=0;n<28;n++){
          const t=n*pi/14
          b(x+38*Math.cos(t),j*92,39+38*Math.sin(t),3,22,5,rubber,{pitch:t*180/pi})
          if(n%4===0)e(x+13*Math.cos(t),j*111,39+13*Math.sin(t),3,3,3,iron)
        }
        for(let k=0;k<14;k++){
          const ang=k*pi/14,pt=a=>[x+44*Math.cos(a),j*102,39+44*Math.sin(a)]
          line(pt(ang),pt(ang+pi/14),8,paint)
          line(pt(ang),pt(ang+pi/14),2,chrome)
        }
      }
      for(let k=0;k<24;k++){
        const X=pick([1,-1])*(115+random()*113)
        b(X,j*95.5,81+random()*12,random()*16+1,2,random()*5+1,pick([rust,dark,'#6a4031']),{pitch:random()*45})
      }
      for(const x of [-271,244]){
        if(j>0)b(x,0,48,12,204,14,chrome)
        b(x+Math.sign(x)*6,j*58,50,8,14,25,iron)
      }
      c(235,j*78,94,42,42,12,chrome,{pitch:90})
      c(242,j*78,94,35,35,5,iron,{pitch:90})
      e(244,j*78,94,10,30,30,j>0?'#ffe6a6':'#6e5542',j>0?lit:{})
      if(j<0)path([[249,-87,104],[250,-76,99],[250,-77,89],[249,-70,82]],2,iron)
      if(j>0)s.group('carDoor',-1640,-146,86)
      b(19,j*87,79,179,14,57,paint)
      b(19,j*95,99,179,3,10,cream)
      b(19,j*96,94,179,3,3,chrome)
      b(19,j*94,54,179,2,5,dark)
      b(19,j*78,88,175,3,32,leather)
      b(-41,j*99,88,24,6,4,chrome)
      b(5,j*75,89,42,6,6,seat)
      line([79,90*j,106],[79,111*j,119],3,chrome)
      e(79,111*j,119,7,20,16,chrome)
      for(let k=0;k<20;k++)b(100-163*random(),j*95,58+random()*7,random()*19,1,random()*6,rust)
      if(j>0)s.end()
    }
    s.light(-1470,-162,94,'#ffab53',430,560)
    b(235,0,78,7,115,43,iron)
    for(let i=-5;i<=5;i++)b(240,10*i,78,4,3,41,i===2?rust:chrome,{roll:i===2?10:0})
    for(const h of [58,78,98]) b(243,0,h,6,118,3,chrome)
    e(244,0,98,10,24,14,rust)
    b(-269,0,78,6,47,20,cream)
    for(let i=-3;i<=3;i++)b(-273,i*5,78,2,3,11,iron)
    // Bent radio aerial
    path([[118,-78,113],[118,-81,161],[99,-84,218]],1.6,iron)
    e(99,-84,218,4,4,4,chrome)
  }

  // The wheel of the eclipse. Missing slats, crooked outriggers and three iron chimes.
  {
    const {b,e,c,line,path,ring} = at(-300,1450,0)
    const timber=['#653b2a','#84523a','#4f3028','#765038'],span=z=>129-z*.126
    for(const i of signs)for(const j of signs){
      line([i*129,j*129,0],[i*span(844),j*span(844),844],20,pick(timber))
      b(i*129,j*129,22,44,44,44,'#736052',{solid:true})
      for(let k=0;k<4;k++){
        const z=20+k*185,w=span(z),u=span(z+185)
        if(i>0)line([w,j*w,z],[-w,j*w,z],13,pick(timber))
        if(j>0)line([i*w,w,z],[i*w,-w,z],13,pick(timber))
        line([i*w,j*w,z],[-i*u,j*u,z+185],7,pick(timber))
        line([i*w,j*w,z],[i*u,-j*u,z+185],7,pick(timber))
        b(i*w,j*w,z+10,25,25,8,iron)
      }
    }
    s.block(-300,1450,260,250,250,520)
    for(let k=0;k<21;k++)if(k!==3&&k!==14)b(-span(k*35)-10,0,k*35,7,58,5,pick(timber))
    for(const j of signs)line([-140,26*j,0],[-46,26*j,749],7,timber[0])
    b(0,0,748,225,208,18,iron)
    for(let k=-5;k<=5;k++)b(21*k,0,761,19,223+random()*23,9,pick(timber))
    b(0,0,845,83,63,176,iron)
    line([-65,0,846],[335,0,846],15,rust)
    line([35,0,805],[305,0,882],9,iron)
    for(let k=0;k<8;k++) b(216+k*15,0,852,14,11,43+k*14,pick(timber),{pitch:-17})
    for(let k=0;k<3;k++){
      const x=271+28*k,h=677+35*random()
      line([x,0,818],[x,0,h],2,iron)
      c(x,0,h,13,13,45,gold)
      e(x,0,h-28,12,12,12,rust)
    }
    s.group('rotor',-370,1450,846)
    const radial=(r,a,x=-70)=>[x,r*Math.cos(a),846+r*Math.sin(a)]
    ring(-69,0,846,189,5,iron,48)
    ring(-78,0,846,108,6,rust,36)
    for(let k=0;k<5;k++)line(radial(108,pi/2+k*2*pi/5,-90),radial(108,pi/2+(k+2)*2*pi/5,-90),5,gold)
    for(let k=0;k<18;k++) {
      const a=2*pi*k/18
      const r=k===11?169:263+random()*32
      line(radial(16,a),radial(r,a),6,iron)
      if(k===11||k===4)continue
      const col=pick(['#b37448','#934435','#87442a','#c6905c','#95593a'])
      for(let m=0;m<3;m++){
        const t=a+(m-1)*.09
        line(radial(122,t,-81),radial(r-15*random(),t,-81),16,col)
        line(radial(181,t,-81),radial(r-18*random(),t,-81),20,col)
        if(m===1)e(...radial(193,t,-93),7,7,7,iron)
      }
    }
    for(let k=0;k<3;k++)c(-91-k*14,0,846,79-21*k,79-21*k,15,[iron,rust,gold][k],{pitch:90})
    e(-131,0,846,18,28,28,'#cc3108',lit)
    s.end()
  }

  // Sparse ribbed saguaros. Keep the approach and the sightline to the wheel open.
  for(let k=0;k<48;k++){
    const a=random()*pi*2,r=2450+random()*13200
    const [x,y]=[[-1720,870],[-800,-1340],[-2500,1730],[1230,1560],[-40,-2270],[-3090,-740]][k]||[r*Math.cos(a),r*Math.sin(a)]
    const {e,c,line} = at(x,y,0)
    const h=123+random()*222,d=h*.128,green=pick(['#445438','#5e7143','#41634b','#646b39'])
    c(0,0,h/2,d,d,h,green,{solid:true})
    e(0,0,h,d,d,d,green)
    for(let n=0;n<7;n++){
      const t=n*pi*2/7
      c(.48*d*Math.cos(t),.48*d*Math.sin(t),h/2,d*.14,d*.14,h*.97,'#303f2d')
    }
    for(const j of signs){
      const z=h*(.23+random()*.34),u=h*(.22+.14*random()),w=d*.72
      const X=d*j*(random()-.5),Y=d*j*(1+random())
      line([0,0,z],[X,Y,z+9],w*.8,green)
      e(X,Y,z+9,w,w,w,green)
      c(X,Y,z+9+u/2,w,w,u,green)
      e(X,Y,z+9+u,w,w,w,green)
      if(random()<.29)e(X,Y,z+9+u+w/2,10,10,12,'#be4328')
    }
  }


  // The tenant. The red slits sit directly on a featureless mask.
  {
    s.group('witch',55,0,360)
    const {b,e,c,line,path,ring}=at(55,0,360)
    const cloth='#21152b',hem='#371831'
    for(let i=0;i<8;i++){
      const w=108-i*8
      c(5,0,10+i*11,w*.82,w,17,i%2?ink:cloth)
    }
    for(let i=0;i<21;i++){
      const a=i*2*pi/21
      line([4+23*Math.cos(a),24*Math.sin(a),91],[4+46*Math.cos(a),54*Math.sin(a),4+random()*9],9,i%3?ink:slate)
    }
    e(7,0,115,58,63,89,ink)
    e(12,0,141,60,87,45,cloth)
    c(3,0,97,61,64,15,black)
    ring(2,0,99,32,3,gold,16,'z')
    for(const j of signs){
      e(5,j*36,140,45,37,40,ink)
      line([4,j*39,135],[1,j*48,97],29,ink)
      line([0,j*48,100],[-19,j*52,128],21,cloth)
      e(-16,j*52,123,31,30,25,ink)
      e(-25,j*52,137,14,15,23,black)
      for(let k=-2;k<=2;k++) {
        const y=j*(52+3*k),z=161-Math.abs(k)*4
        path([[-25,y,142],[-28,y+1,z],[-35,y+1,z+3],[-38,y+1,z]],2.5,black)
      }
      path([[1,39*j,148],[-23,28*j,137],[-28,0,124]],2,gold)
      for(let i=0;i<10;i++){
        const x=-14+i*5,y=j*(21+random()*8)
        path([[x,y,187],[x+8,y*1.2,163],[x+17,y*1.38,141],[x+10,y*1.29,130],[x+19,y*1.65,105+random()*24]],3+random()*5,pick([black,ink,slate]))
      }
    }
    e(-29,0,124,8,14,19,'#982738')
    e(-6,0,181,49,57,67,black)
    e(-8,0,166,37,38,38,black)
    for(const j of signs) {
      e(-30,10*j,184,7,13,5,gleam,{roll:-14*j,...lit})
      e(-33,10*j,184,4,4,4,'#ff6542',lit)
    }
    for(let n=0;n<86;n++){
      const a=n/86*4.42-2.21, len=60+random()*67
      const shade=pick([ink,black,"#312332","#473841","#191520"])
      let pt=[Math.cos(a)*25,Math.sin(a)*31,193]
      for(let h=1;h<=9;h++){
        const t=h/9, v=a+.065*Math.sin(t*10+n)
        const next=[Math.cos(v)*(25+24*t)+t*13,Math.sin(v)*(31+t*25),193-len*t]
        line(pt,next,(1.2+random()*2.5)*(1-t*.7),shade)
        pt=next
      }
    }
    // Slumped, buckled conical hat patched with tarnished copper.
    e(-1,0,201,101,129,11,ink,{roll:4})
    e(-1,0,205,88,106,10,slate,{roll:4})
    for(let h=0;h<44;h++) {
      const i=h/5
      const w=68-6*i
      c(i*i*.61,i,209+7*i-i*i*.26,w,w,4,ink,{pitch:-7*i})
    }
    c(2,0,214,68,69,10,hem)
    b(-33,0,214,4,19,12,gold)
    b(-35,0,214,2,14,8,ink)
    path([[38,8,248],[57,10,246],[70,8,232]],8,ink)
    line([69,8,234],[72,9,220],2,gold)
    e(72,9,218,7,7,8,gold)
    s.end()
  }
  function cat(x,y,z,main=false) {
    const {b,e,c,line,path}=at(x,y,z)
    if(main)s.group('cat',x,y,z)
    const fur=main?black:pick([black,ink,'#362931'])
    const eye=main?'#ffc020':pick(['#f95118','#d9df7e'])
    e(6,0,14,34,27,27,fur)
    e(-2,0,25,21,23,35,fur,{pitch:18})
    e(-7,0,43,21,26,21,fur)
    c(-5,0,34,20,21,3,'#952523')
    e(-16,0,33,4,4,5,gold)
    for(const j of signs) {
      e(3,11*j,13,19,10,20,fur)
      e(-8,6*j,15,8,8,29,fur)
      e(-11,6*j,3,11,8,6,fur)
      for(let k=0;k<5;k++)b(-6,j*(8+k),50+k*2,7-k,10-k*2,4,fur)
      e(-16,5*j,44,4,6,4.5,eye,lit)
      e(-18,5*j,44,1,1.5,4,black)
      for(let k=-1;k<=1;k++)line([-16,j*5,40],[-18,j*20,40+k*4],.36,slate)
    }
    e(-18,0,40,2,4,2,'#74364b')
    path([[15,0,10],[24,-7,5],[23,-19,4],[12,-25,6],[3,-28,13],[4,-28,23],[10,-28,26]],5,fur)
    if(main)s.end()
  }
  cat(-100,-135,0,true)
  const vary=()=>Math.random()*40-20
  cat(79+vary(),178+vary(),360)
  cat(410+vary(),-191+vary(),360)
  cat(101,-262,445)

  function crow(x,y,z,nest=false){
    const {b,e,c,line,path}=at(x,y,z)
    if(nest) {
      for(let i=0;i<47;i++){
        const a=i*2.4,d=20+random()*9
        line([d*Math.cos(a),d*Math.sin(a),-17+i*.41],[d*1.4*Math.cos(a+1.4),d*1.4*Math.sin(a+1.4),-16+i*.41],3,pick([gold,rust,iron,'#775734']))
      }
      s.group('crow',x,y,z)
    }
    e(0,0,17,33,18,18,black,{pitch:-28})
    e(-11,0,28,17,15,16,ink)
    line([-17,0,28],[-30,0,30],4,iron)
    line([-17,0,25],[-28,0,nest?20:27],3,iron)
    for(const j of signs){
      e(-15,6*j,30,3,3,3,nest?gleam:bone,lit)
      line([1,4*j,12],[2,4*j,1],2,iron)
      line([-5,4*j,1],[5,4*j,1],1.5,iron)
      line([10,3*j,13],[29,5*j,7],5,ink)
      if(nest){
        path([[0,7*j,20],[3,21*j,38],[9,31*j,36]],7,ink)
        for(let k=0;k<6;k++)line([3+k*2,20*j,37],[5+4*k,(48-k)*j,32-k*2],4,k%2?ink:slate)
      }else e(3,j*7,18,29,6,14,slate,{pitch:-21})
    }
    if(nest)s.end()
  }
  crow(160,300,464,true)
  crow(-235,Math.random()<.5?-300:300,328)
  crow(830+vary(),-525+vary(),1140)
  if(Math.random()<.6)crow(22,1450,925)
  if(Math.random()<.75)crow(-1980+vary(),-323,126)

  // Seamed linen effigies and watchful hares.
  for(const [x,y] of [[362+vary(),285],[368+vary(),-286],[189+vary(),-169+vary()]]){
    const {e,line}=at(x,y,360)
    const rag=pick(['#93806a','#847367','#a58873'])
    e(-66,0,16,36,31,34,rag)
    e(-17,0,16,94,51,37,rag)
    e(44,0,12,89,34,25,rag)
    for(const t of [-49,-29,5,36,69]){
      const w=t<15?25:16
      line([t,-w,4],[t,-w+6,w+5],3,iron)
      line([t,w,4],[t,w-6,w+5],3,iron)
      line([t,-w+6,w+5],[t,0,w+10],3,iron)
      line([t,w-6,w+5],[t,0,w+10],3,iron)
    }
    for(let n=0;n<12;n++)line([-39+n*5,-3,34],[-36+n*5,3,34],1,iron)
  }
  for(const [x,y] of [[269,207+vary()],[218,172+vary()],[391,187+vary()]]) {
    const {e}=at(x,y,360)
    e(0,0,14,38,24,28,slate)
    e(-13,0,29,21,19,20,slate)
    e(19,0,13,10,10,10,bone)
    for(const j of signs){
      e(-12,j*6,46,7,7,31,ink,{roll:j*11})
      e(-19,j*7,30,3,3,3,gleam,lit)
      e(-7,j*8,4,21,8,8,ink)
    }
  }
}
