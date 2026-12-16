import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const raw=f=>JSON.parse(readFileSync(new URL('../Content/Raw/'+f+'.json',import.meta.url)))
const {blocks,groups,texts,spots}=raw('world'+(process.argv[2]??''))
assert.equal(new Set(raw('fortunes')).size,100)
assert.equal(texts.length,4)
for(const g of Object.values(groups))for(const row of g.shapes)assert(row.slice(0,9).every(Number.isFinite))
const clear=([x,y,z])=>!blocks.some(([a,b,c,w,d,h])=>Math.abs(a-x)<w/2+27&&Math.abs(b-y)<d/2+27&&z+171>c-h/2&&z+10<c+h/2)
function travel(locked) {
 const visited=new Set(),queue=[[-200,0,0]]
 for(let k=0;k<queue.length;k++){
  const [x,y,z]=queue[k]
  for(const [i,j] of [[x-10,y],[x+10,y],[x,y-10],[x,y+10]]){
   if(i< -250||i>1200||Math.abs(j)>800)continue
   const h=j>510&&j<730&&i>=150&&i<=650?(i-150)*.72:z>180?360:0
   const p=[i,j,h],id=p.join()
   if(visited.has(id)||Math.abs(h-z)>24)continue
   if(locked&&h===360&&Math.abs(i-500)<34&&Math.abs(j)<99)continue
   if(!clear(p))continue
   visited.add(id);queue.push(p)
  }
 }
 return ([a,b,c],dist=50)=>queue.some(([x,y,z])=>Math.hypot(x-a,y-b,z-c)<dist)
}
const before=travel(true),after=travel(false)
assert.equal(spots.length,12)
assert.equal(new Set(spots.map(String)).size,12)
for(const name of ["nightshift","wind","rain","turbine","music","boil","crow","door","car","steps","chime","cat","gps","wrong","unlock","spell"]){
 const data=readFileSync(new URL("../Content/Raw/"+name+".wav",import.meta.url))
 assert.equal(data.toString("ascii",0,4),"RIFF")
 assert.equal(data.readUInt16LE(20),1)
 assert.equal(data.readUInt16LE(22),1)
 assert.equal(data.readUInt32LE(24),22050)
 assert.equal(data.readUInt16LE(34),16)
 assert.equal(data.readUInt32LE(40),data.length-44)
}
for(let i=0;i<8;i++)for(const [x,y,z] of groups["veil"+i].shapes){
 assert(x>=500&&x<=600&&Math.abs(y)<=75&&z>=360&&z<385,"Aura detached from witch door")
}
for(let i=0;i<4;i++)assert.equal(texts[i].length,4)
for(let i=0;i<4;i++)assert(groups["door"+i].shapes.length>0)
for(let x=-1750;x<=100;x+=5)assert(clear([x,0,0]),"Approach blocked at "+x)
for(const p of spots)assert(before([...p,0]),'Unreachable orb '+p)
for(const p of [[680,610,360],[860,330,360],[860,-330,360],[600,0,360],[900,-480,0]])assert(before(p),'Unreachable point '+p)
assert(!before([290,0,360]),'Witch room lock bypass')
assert(after([290,0,360]),'Cannot approach witch')
console.log('PASS: all 12 clue sites, 495 combinations, kitchen, stairs, bedroom, bathroom, sealed and unlocked witch room, 100 unique fortunes.')
