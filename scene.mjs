import {house} from './house.mjs'
import {outside} from './outside.mjs'
import fs from 'node:fs'
const groups={},blocks=[],lights=[]
let active
const s={
 group(name,...pivot){if(groups[name])throw Error(name);groups[name]=active={pivot,shapes:[]}},
 end(){active=groups.land},
 block(...b){blocks.push(b)},
 light(...a){lights.push(a)},
 beam([x,y,z],[a,b,c],d,col,opt={}){
  let X=a-x,Y=b-y,Z=c-z
  s.box((x+a)/2,(y+b)/2,(z+c)/2,Math.hypot(X,Y,Z),d,d,col,{...opt,yaw:Math.atan2(Y,X)*180/Math.PI,pitch:Math.atan2(Z,Math.hypot(X,Y))*180/Math.PI})
 }
}
for(const k of ['box','ball','cyl'])s[k]=(x,y,z,w,d,h,color,{yaw=0,pitch=0,roll=0,solid=false,lit=false}={})=>{
 const row=[x,y,z,w,d,h,yaw,pitch,roll]
 if(!row.every(Number.isFinite)||!/^#?[0-9a-f]{6}$/i.test(color))throw Error(JSON.stringify([...row,color]))
 active.shapes.push([...row,color.replace('#',''),k,+lit])
 if(solid)s.block(x,y,z,w,d,h)
}
s.group('land',0,0,0)
house(s);outside(s)
const r=Math.random
const E={lit:true}
s.box(0,0,-20,140000,140000,36,'#ad7851')
for(let i=0;i<1900;i++){
 const a=r()*6.28,d=1000+r()*7200,x=Math.sin(a)*d,y=Math.cos(a)*d
 if(x>-350&&x<1450&&Math.abs(y)<900)continue
 let j=2+Math.pow(r(),4)*26
 s.box(x,y,-2,j*1.4,j,j*.52,['#835337','#9b6a42','#6d5141','#916849'][i%4],{yaw:r()*360,pitch:r()*24})
 if(i%9===0)for(let k=0;k<8;k++)s.beam([x,y,-3],[x+30*r()-15,y+30*r()-15,r()*28],1.4,'#bc9155')
}
for(let i=0;i<65;i++){
 let a=r()*6.28
 s.ball(Math.cos(a)*24000,Math.sin(a)*24000,-320,6000+r()*10000,6500+r()*6000,900+r()*1500,'#77534b')
}
for(const [i,[x,y,z]] of [[0,0,0],[750,-330,360],[750,330,360],[500,0,360]].entries()){
 s.group('door'+i,x,y-75,z)
 const wood=i===3?'#371527':'#59362b'
 for(let k=-4;k<=4;k++)s.box(x,y+k*16.6,z+122,9,16.4,244,wood)
 for(let a of [-1,1]){
 for(let b of [-1,1])s.box(x+5*a,y+b*65,z+122,5,18,244,'#352726')
 for(let h of [11,105,233])s.box(x+5*a,y,z+h,6,146,16,'#392729')
 s.box(x+9*a,y+51,z+101,3,10,27,'#806038')
 s.ball(x+15*a,y+51,z+101,11,10,10,'#d09c51')
 if(i===3)for(let k=0;k<12;k++)s.box(x+7*a,y+(k%3-1)*9,z+164-Math.floor(k/3)*10,4,6,6,'#f65473',E)
 }
 s.end()
}
s.light(113,0,557,'#ff0711',410,4200)
s.light(543,0,383,'#c51886',260,1550)
s.group('backlight',0,0,0);s.box(137,0,546,5,273,280,'#420008',E);for(let j=0;j<22;j++)s.ball(133-j*.6,0,548,3,310-j*11,315-j*11,'#'+(67+3*j).toString(16)+'0009',E);s.end()
for(let i=0;i<4;i++){
 s.group('orb'+i,0,0,0)
 s.ball(0,0,0,15,15,15,'#ffffff',E)
 for(let k=0;k<17;k++)s.ball(30*r()-15,30*r()-15,50*r()-25,1,1,2,'#ffffe6',E)
 s.end()
}
s.group('spell',0,0,0)
s.ball(0,0,0,42,42,42,'#ff245d',E)
for(let i=0;i<85;i++)s.ball(r()*75-38,r()*75-38,r()*75-38,4,4,4,'#bd49ff',E)
s.end()
for(let i=0;i<8;i++){
 s.group('veil'+i,500,0,360)
 for(let k=0;k<16;k++)s.ball(510+r()*73,r()*140-70,362+r()*10,2+r()*4,3,3,k%2?'#e30758':'#9525d9',E)
 s.end()
}
s.group('rain',0,0,0)
for(let i=0;i<2700;i++)s.box(r()*2600-1300,r()*2600-1300,r()*1800-900,.82,.82,35,'#b6c6da',{roll:-10})
s.end()
s.group('sun',0,0,0);s.ball(0,0,0,1550,1550,1550,'#ffcb79',E)
s.group('moon',0,0,0);s.ball(0,0,0,1480,1480,1480,'#bdd8ee',E)
s.end()
const spots=[[175,-140],[510,-660],[550,-200],[730,60],[1040,-190],[335,350],[895,310],[400,-410],[218,138],[730,-405],[925,-600],[650,220]]
const texts=[
 ["Count the eyes in the window. She borrowed them both.","One boot came home. Its twin is upstairs. How many did I sew?","How many ends has the thread she tied around your wrist?","Count the hands on a clock that has no seconds."],
 ["Count the reflections in a mirror with no glass.","How many candles still burn after she blows them all out?","Count the passengers left in your empty truck.","How many drops are left in a perfectly dry well?"],
 ["Count the shadows cast in absolute darkness.","Count the teeth a crow leaves beneath its pillow.","Count the heartbeats of a porcelain doll.","How many corners does a wedding ring have?"],
 ["How many moons follow you home from this desert?","Count the eyes of a sewing needle.","How many keys remain if I steal all but one?","Count the mouths that spoke to you at the door."]]
fs.writeFileSync("Content/Raw/world"+(process.argv[2]??"")+".json",JSON.stringify({groups,blocks,lights,spots,texts},(k,v)=>typeof v==='number'?+v.toFixed(3):v))
console.log(Object.values(groups).reduce((n,g)=>n+g.shapes.length,0),'shapes',blocks.length,'blocks',Object.keys(groups))
