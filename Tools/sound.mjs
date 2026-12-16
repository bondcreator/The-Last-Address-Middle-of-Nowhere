/* Run node Tools/sound.mjs from project root. Add --speech on Windows to
   regenerate and process the spoken lines using the desktop voices. */
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
const dir='Content/Raw/',R=22050, tau=2*Math.PI, {sin,exp,abs,min,max,tanh}=Math;
mkdirSync(dir,{recursive:true});
let seed=2001;
const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
const hiss=()=>rand()*2-1, tone=p=>sin(tau*p);
let a;
function start(d){a=new Float32Array(Math.round(R*d))}
function add(at,d,fn){
 const offset=Math.round(at*R),count=Math.round(R*d);
 for(let i=0;i<count;i++)a[(i+offset)%a.length]+=fn(i/R,i/count,i)*min(1,i/35,(count-i-1)/90);
}
function save(name,vol=.87){
 let peak=.0001,energy=0;
 for(const v of a)peak=max(peak,abs(v));
 if(!Number.isFinite(peak)||peak<.001)throw Error(name);
 const b=Buffer.alloc(44+a.length*2);
 b.write('RIFF');b.writeUInt32LE(b.length-8,4);b.write('WAVEfmt ',8);
 b.writeUInt32LE(16,16);b.writeUInt16LE(1,20);b.writeUInt16LE(1,22);
 b.writeUInt32LE(R,24);b.writeUInt32LE(2*R,28);b.writeUInt16LE(2,32);b.writeUInt16LE(16,34);
 b.write('data',36);b.writeUInt32LE(b.length-44,40);
 a.forEach((v,i)=>{let out=v/peak*vol;energy+=out*out;b.writeInt16LE(Math.round(out*32767),44+i*2)});
 writeFileSync(dir+name+'.wav',b);console.log(name,a.length/R,10*Math.log10(energy/a.length));
}
function echo(delay,gain){
 let raw=a.slice(),shift=Math.round(delay*R);
 for(let i=shift;i<a.length;i++)a[i]+=gain*raw[i-shift];
}
function rumble(d,amount){
 let x=0,y=0,z=0;
 add(0,d,(_,u)=>{x+=.045*(hiss()-x);y+=.08*(x-y);z+=.009*(y-z);
 return (y-z)*(1+.42*tone(u*3)+.22*tone(u*7))*amount});
}
function knock(at,f,level,d=.24){
 let x=0;
 add(at,d,(t,u)=>{x+=.31*(hiss()-x);return level*exp(-7*u)*(tone(f*t+.5*tone(3*u)*exp(-10*u))+.42*tone(f*t*2.16)+x*3)});
}
function groan(at,f,d,level){
 let p=0;
 add(at,d,(t,u)=>{
   p+=f/R*(1+.21*tone(.83*u)+.023*tone(7*u)+.006*hiss());
   let tooth=tanh(2.4*tone(p)+tone(p*2)+.6*tone(p*3)+.24*hiss());
   return level*tooth*(.51+.35*tone(24*t+.4*tone(4*u))+.14*hiss())*sin(Math.PI*u);
 });
}
if(process.argv.includes('--speech')){
 execFileSync('powershell.exe',['-NoProfile','-Command',String.raw`
 $ErrorActionPreference='Stop'
 Add-Type -AssemblyName System.Speech
 function Speak-Line($name,$voice,$rate,$words){
   $v=New-Object System.Speech.Synthesis.SpeechSynthesizer
   $v.SelectVoice($voice)
   $v.Rate=$rate
   $v.SetOutputToWaveFile("$pwd\Content\Raw\$name.wav")
   $v.Speak($words)
   $v.Dispose()
 }
 Speak-Line gps 'Microsoft David Desktop' 0 'I wonder why my G P S took me here.'
 Speak-Line cat 'Microsoft Zira Desktop' -2 'You smell just like the last one.'
 `]);
}
for(const name of ['gps','cat']){
 const wav=readFileSync(dir+name+'.wav'),idx=wav.indexOf('data')+8;
 if(idx===44&&!process.argv.includes('--speech'))continue;
 if(wav.readUInt32LE(24)!==R||wav.readUInt16LE(22)!==1||wav.readUInt16LE(34)!==16)throw Error('Unexpected speech format');
 let src=new Int16Array(wav.buffer,wav.byteOffset+idx,wav.readUInt32LE(idx-4)/2);
 function voice(i){let j=Math.floor(i);return ((src[j]||0)*(1-i+j)+(src[j+1]||0)*(i-j))/32768}
 if(name==='cat'){
  start(3.95);
  add(0,3.95,(t,u,i)=>tanh(2*(voice(i*.873)+.34*voice((i-700)*.858)+.17*voice((i-1300)*.69))));
  echo(.098,.3);echo(.18,.21);
 }else{
  start(src.length/R);add(0,a.length/R,(t,u,i)=>tanh(voice(i)*2.2));echo(.058,.08);
 }
 save(name,.96);
}
start(18);rumble(18,1.2);
for(let j=0;j<13;j++){
 const f=rand()*92+168;
 add(rand()*18,4+rand()*8,(t,u)=>.031*tone(t*f+2*tone(u*1.5))*sin(Math.PI*u)**3);
}
save('wind');
start(12);rumble(12,.54);
for(let i=0;i<8;i++){
 let t=i*1.5;
 groan(t+.04,168+rand()*32,.89,.45);groan(t+.7,464+rand()*50,.43,.15);
 knock(t,82,.35);knock(t+.082,237,.18);
 for(let j=0;j<24;j++)knock(t+rand()*.68,330+rand()*1100,rand()*.18,.026+rand()*.04);
}
save('turbine');
start(12);rumble(12,.4);
let low=0;add(0,12,()=>{low+=.46*(hiss()-low);return low*.24});
for(let i=0;i<3400;i++){
 const level=.03+rand()**6*.32,f=880+rand()*2300;
 add(rand()*12,.035+rand()*.079,(t,u)=>level*exp(-6*u)*(.4*tone(t*f*(1+.36*u))+hiss()));
}
save('rain');
start(32);
for(const f of [48.5,49,73.25,97.5,98.5,145.5,152,196.25,293.5]){
 let phase=rand();
 add(0,32,(t,u)=>tone(t*f+phase+.15*tone(u*5))*((.33+.21*tone(u*2+phase)+.12*tone(u*7+phase))*72/f));
}
function bell(at,f,amp,d){
 for(const ratio of [1,2.01,3.87,5.31])add(at,d,(t,u)=>amp*tone(t*f*ratio+.02*tone(t*4.5))*min(1,t*82)*exp(-u*(3+ratio))/ratio);
}
for(const [at,f] of [[.7,392],[1.4,415],[3,293],[5.85,196],[10.6,392],[11.4,415],[13,392],[15.1,207.65],[17.3,196],[21,293],[22.2,277],[25,207.65],[26.3,196],[29.5,146.8]]){
 bell(at,f,.86,5);bell(at+.28,f*.502,.31,4);
}
for(let i=0;i<5;i++)add(i*6,8,(t,u)=>.22*sin(Math.PI*u)**2*tone(196*t+1.1*t*t+.16*tone(4*t)));
save('music');
start(9);
for(const at of [.15,.64,1.1,2.5,2.87,3.31,4.04,5.9,6.5,6.87,7.7]){
 let p=0,f=360+rand()*114;
 add(at,.27+rand()*.18,(t,u)=>{
  p+=f/R*(1+.24*sin(Math.PI*u)-.2*u+.09*hiss()+.028*tone(t*49));
  return sin(Math.PI*u)**.56*tanh(1.35*(tone(p)+tone(2*p)+.48*tone(3*p)+.32*hiss()))*(.8+.2*tone(t*68));
 });
}
echo(.103,.24);echo(.18,.16);save('crow');
start(6);rumble(6,.62);
for(let i=0;i<330;i++){
 let f=90+rand()*530,amp=rand()*.5;
 add(rand()*6,.03+.1*rand(),(t,u)=>amp*tone(f*t*(1+.65*u))*exp(-5*u));
}
save('boil');
start(.38);knock(.014,67,.8);knock(.104,94,.53);
for(let i=0;i<80;i++)knock(rand()*.21,300+rand()*1150,.11,.024);
save('steps');
start(1.8);knock(.08,230,.5);knock(.16,75,.64);groan(.19,185,1.27,.61);groan(.31,550,.63,.18);knock(1.49,64,.71);save('door');
start(2);bell(.01,622,1,1.94);bell(.14,932,.65,1.86);bell(.32,1244,.4,1.65);save('chime');
start(.65);for(let t of [.02,.26])add(t,.22,(t,u)=>tanh(3*tone(t*84)+tone(91*t))*exp(-2*u));save('wrong');
start(1.5);knock(.03,520,.45);knock(.17,122,.5);knock(.24,61,.86);bell(.33,311,.42,1.16);bell(.43,466,.3,1.06);save('unlock');
start(2.7);rumble(2.7,1);
for(let i=0;i<9;i++)add(0,1.21,(t,u)=>.21*u*tone((59+i*2)*t+207*t*t*t+.1*tone(7*t)));
knock(1.18,56,1.2,.98);knock(1.22,89,.63,.68);bell(1.21,1396,.52,1.48);echo(.133,.33);echo(.19,.26);save('spell');
start(2.5);knock(.12,231,.41);knock(.19,96,.72);groan(.21,278,.49,.27);groan(1.54,202,.31,.23);
knock(1.88,52,1,.48);knock(1.91,107,.7,.29);knock(1.97,426,.31,.17);echo(.1,.18);save('car');
