// Local time is the only persistent clock. The 24-second animation loop
// drives the smaller motions and can be paused independently.
export function mountShore(){
 const panel=document.getElementById('lighthouse');
 const clock=document.getElementById('shore-clock');
 if(!panel||!clock)return;
 const hh=clock.querySelector('[data-hh]'),mm=clock.querySelector('[data-mm]');
 const face=clock.querySelector('span');
 const tour=new URLSearchParams(location.search).has('tour');
 let started=null,shown=-1;
 function labelClock(){
   const zh=document.documentElement.lang.startsWith('zh');
   clock.setAttribute('aria-label',(zh?(tour?'预览时间 ':'本地时间 '):(tour?'Preview time ':'Local time '))+clock.dateTime);
 }
 const locale=new MutationObserver(labelClock);
 locale.observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
 function sync(now){
   const date=new Date();
   const local=date.getHours()+date.getMinutes()/60+date.getSeconds()/3600+date.getMilliseconds()/3600000;
   const h=tour&&started!==null?(16.5+Math.max(0,now-started)/2000)%24:local;
   const m=Math.floor(h*60+.000001)%1440;
   if(shown!==m){
     shown=m;
     const value=String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0');
     face.textContent=value;
     clock.dateTime=value;labelClock();
     hh.style.transform='rotate('+(m*.5)+'deg)';
     mm.style.transform='rotate('+(m*6)+'deg)';
   }
   return h;
 }
 let visible=false,live=true,primed=false,raf=0,last=0,t=0,draw,gl,clean=()=>{};
 let canvas=panel.querySelector('canvas'),fieldW=2090,wings=1;
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const tap=new Float32Array([0,0,1]),hover=new Float32Array(3);
 let target=[0,0,0];
 const schedule=()=>{if(live&&visible&&draw&&!raf&&!document.hidden)raf=requestAnimationFrame(tick)};
 function tick(now){
   raf=0;
   if(!visible||!live||document.hidden||!draw)return;
   if(last&&now-last<31){schedule();return}
   const dt=last&&!reduce.matches?Math.min((now-last)*.001,.12):0;
   last=now;t=(t+dt)%24;
   for(let i=0;i<3;i++)hover[i]+=(target[i]-hover[i])*(1-Math.exp(-dt*11));
   tap[2]=Math.min(1,tap[2]+dt*.71);
   draw(t,hover,tap,sync(now));
   if(!reduce.matches||tour)schedule();
 }
 function size(){
   const box=panel.getBoundingClientRect();
   if(box.height<1)return;
   fieldW=Math.round(box.width*1100/box.height);
   wings=Math.max(0,Math.min(1,(fieldW-1610)/480));
   if(draw){
    const w=gl?Math.min(2540,Math.max(1440,Math.round(box.width*Math.max(1.53,devicePixelRatio||1)))):1070;
    const h=Math.round(w*1100/fieldW);
    if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
   }
   last=0;schedule();
 }
 function prepare(){
   if(!live||primed)return;
   primed=true;
   // Low water • a particle study. All geometry uses a 1500 x 960 sheet.
const W=1500,H=960,sea=598,sunX=486,sunY=490,R=91,lx=1010,ly=346;
const {sin,cos,sqrt,floor,abs,min,max,exp,PI}=Math,T=2*PI;
const stride=11;
let zone=0;
const clamp=x=>max(0,min(1,x)), mix=(a,b,x)=>a+(b-a)*x;
const ease=x=>(x=clamp(x),x*x*(3-2*x)),bell=x=>exp(-x*x);
let seed=5678123;
const rand=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)*2.3283064365386963e-10;
const g=()=>(rand()+rand()+rand()+rand()-2)*1.732;
const table=Float32Array.from({length:65536},()=>rand()*2-1);
function noise(x,y=0){
 const i=floor(x),j=floor(y),p=(i+373*j)&65535,u=ease(x-i),v=ease(y-j);
 return mix(mix(table[p],table[(p+1)&65535],u),mix(table[(p+373)&65535],table[(p+374)&65535],u),v);
}
function fb(x,y=0) {
 return noise(x,y)+.53*noise(x*2.08+17,y*2.1)+.26*noise(x*4.2,y*4.3+16)+.14*noise(x*9+3,y*9.2)+.06*noise(x*19,y*19);
}
const hex=n=>[n>>16,n>>8&255,n&255];
const blend=(a,b,t)=>[mix(a[0],b[0],t),mix(a[1],b[1],t),mix(a[2],b[2],t)];
function ramp(list,z){
 const t=clamp(z)*(list.length-1),i=min(list.length-2,floor(t));return blend(list[i],list[i+1],t-i);
}
const colors=(...v)=>v.map(hex);
const [milk,snow,lemon,orange,plum,slate,ink,coal,seafoam,spray,copper,rose,flame]=colors(
 0xfff8d5,0xfffdf5,0xffdc94,0xffaa65,0x96658a,0x536c8a,0x203d57,0x172b42,0x85ccc8,0xdff6ea,0xcf6853,0xf7a49c,0xff885a);
let pts=new Float32Array(1360000*stride),count=0;
function dot(x,y,d,c,a,type=0,aux=0,l=0){
 if(a<.012||x<-65||x>W+65||y<-65||y>H+65)return;
 if(count===pts.length){const copy=new Float32Array(pts.length+3000000);copy.set(pts);pts=copy;}
 const p=pts;let i=count;
 p[i++]=x;p[i++]=y;p[i++]=d;p[i++]=type;
 p[i++]=min(255,max(0,c[0]+l));p[i++]=min(255,max(0,c[1]+l));p[i++]=min(255,max(0,c[2]+l));p[i++]=min(1,a);
 p[i++]=rand()*T;p[i++]=aux;p[i++]=zone;count=i;
}
const strata=[];
function layer(name){strata.push([name,count/stride]);}
const skyColors=colors(0x5287af,0x7cb3d0,0xb1d2dd,0xefd0c8,0xffba95,0xffcb9a);
function sky(x,y){
 const q=(x-750)/780,v=y/sea;
 const delta=.036*noise(x/380,y/240)+.055*(.65-q*q);
 let c=ramp(skyColors,v+delta);
 c=blend(c,hex(0xd0a9bc),.34*bell((y-349)/125)*ease(q*q));

 return c;
}
function atmosphere(){
 for(let y=-10;y<sea+10;y+=5)for(let x=-10;x<W+12;x+=5){
   dot(x+g()*1.8,y+g()*1.8,23+rand()*9,sky(x,y),.64,0,0,g()*3);
 }
 zone=1;
 for(let j=0;j<46500;j++){
   const x=rand()*W,y=rand()*sea;
   dot(x,y,.7+rand()*3.6,rand()<.54?snow:slate,.045+.18*rand()**3,1,j%2?1:.5);
 }
 const saved=seed;
 zone=14;stars();
 zone=3;moon();
 seed=saved;zone=2;
 for(let i=0;i<19200;i++){
   const a=rand()*T,r=R*sqrt(rand())+g()*1.7;
   dot(sunX+r*cos(a),sunY+r*sin(a),1.3+rand()**2*5,blend(snow,milk,rand()*.72),.5+rand()*.5,2);
 }
 for(let i=0;i<9000;i++){
   const a=rand()*T,r=R+g()*(.7+rand()**3*24);
   dot(sunX+r*cos(a),sunY+r*sin(a),.9+rand()*2.4,snow,.35+rand()*.65,2);
 }
 layer('light');
}
// Wind-sheared isodensity surfaces. Warm thin edges, cool dense tops.
const darkCloud=colors(0xffcf93,0xff9074,0xe58389,0xab7f9c,0x7379a3,0x566f94);
const hotCloud=colors(0xffefb1,0xffbc79,0xfc8067,0xec7580,0xbe788b,0xa8738a);
const thinCloud=colors(0xfff2c5,0xffc496,0xfba390,0xee9a98,0xc28ca9,0x9493ae);
function cloud(cx,cy,rx,ry,slope,curve,seed,kind,strength,N){
 const palette=kind===0?darkCloud:kind===1?hotCloud:thinCloud;
 const skew=slope*rx,grain=kind===2?1.5:1;
 for(let i=0;i<N;i++){
   let u=rand()*2.74-1.37,v=rand()*2.82-1.41;
   let x=cx+u*rx; if(x<-35||x>W+35)continue;
   let h=1+.18*noise(3*u,seed);
   let y=cy+u*skew+v*ry*h+curve*u*u;
   if(y<-22||y>sea-3)continue;
   const ax=x/max(67,ry*2.6)+seed,ay=(v+.22*noise(ax,seed))*1.57+seed*5;
   const w=fb(ax*1.12,ay*.65+7);
   let b=fb(ax+.20*w,ay+.38*w)*.57+.32*w+.17*noise(u*7.5,seed);
   let fill=1-u*u*1.05-v*v+b;
   const rag=rand();
   if(fill<-.55*rag**5)continue;
   const warm=.11*bell((y-475)/205);
   const relief=clamp(.13+.41*fill-.22*v+.075*w+.12*noise(x/35,y/21)+.09*noise(x/13,y/9));
   let c=ramp(palette,relief+.06*g());
   c=blend(c,hex(0xffb16a),.57*warm);
   c=blend(c,milk,.56*warm**2);
   if(fill<.12 && v>-.25)c=blend(c,lemon,.44);
   const scatter=(.75+rand()**5*(7+7*rag)+max(0,-fill)*17)*grain;
   x+=scatter*g();y+=scatter*g()*.63;
   const coarse=rand()<.175;
   const op=(.28+.72*ease((fill+.08)*2.3))*(.84+.16*noise(x/97,y/63))*strength;
   dot(x,y,coarse?5+rand()*10:1.03+rand()**1.6*3.5,c,op*(coarse?.37:.45+.56*rand()),1,1+scatter*.08,g()*9);
 }
}
function strand(x0,y0,x1,y1,bend,thick,c,a,N,kind=1){
 const s=rand()*878;
 for(let j=0;j<N;j++){
   const t=rand(),v=g(),k=4*t*(1-t),fan=thick*(.25+k)*(.64+noise(t*5,s)*.3);
   const x=mix(x0,x1,t)+g()*fan*.68;
   const y=mix(y0,y1,t)+bend*k+fan*(v*(.58+rand()**3)+.34*fb(t*8,s));
   dot(x,y,.86+rand()**1.8*3.7,c,a*(.2+.8*k)*(.4+.63*rand()),kind,1+abs(v)*.32,g()*8);
 }
}
function sunset(){
 for(let i=0;i<47;i++){
   const x=rand()*1600-50,y=rand()*366-60,L=(.26+rand())*446;
   strand(x,y,x+L,y-L*(.15+.45*rand()),40*rand(),2+14*rand(),[milk,snow,rose,plum][i%4],.13+rand()*.24,650);
 }
 cloud(57,63,351,87,.19,-57,59,0,.81,41800);
 cloud(897,65,378,19,-.31,-45,134,2,.48,12800);
 cloud(1090,147,544,65,-.39,-60,43,2,.91,66400);
 cloud(1280,206,475,138,-.35,-65,140,0,1,108000);
 cloud(861,277,283,48,-.27,-25,447,1,.97,30100);
 cloud(1450,274,333,87,-.39,4,69,1,1,43600);
 cloud(122,290,324,58,.22,-20,10,2,.90,50000);
 cloud(53,364,335,64,.16,-32,54,0,1,54200);
 cloud(125,398,246,29,.1,-11,7,1,.97,26000);
 cloud(343,263,158,23,-.16,-12,251,2,.96,14500);
 cloud(626,334,187,18,-.1,-4,187,2,.95,13200);
 cloud(1217,419,485,46,-.11,-20,15,2,.97,54400);
 cloud(1350,461,407,39,-.068,-15,36,0,.97,43200);
 cloud(827,414,206,29,-.16,-12,73,1,.95,23500);
 cloud(87,506,250,27,.05,-8,127,1,.98,23800);
 for(let j=0;j<65;j++){
   const x=rand()*1640-120,y=280+rand()*235,L=rand()**1.5*395+32;
   const d=(x-sunX)*.00042*(sea-y)/260;
   strand(x,y,x+L,y-L*d,-rand()*10,rand()**2*8+2.3,[milk,lemon,rose,orange,flame,rose][j%6],.44,40+floor(L*2.1));
 }
 for(let j=0;j<19;j++){
   let x=rand()*1720-300,y=512+rand()*80,l=rand()*490;
   strand(x,y,x+l,y+g()*6,3,2+rand()*4,[orange,flame,rose,milk,rose][j%5],.53,20+floor(l*1.95));
 }
 layer('cloud');
}

const waterPal=colors(0xd59c99,0x90a2b7,0x6da0b1,0x5297a8,0x317f94,0x296778);
const column=colors(0xffcf97,0xffb785,0xffab89,0xed9590,0xd78b95,0x89869b);
function waterColor(x,z,s){
 const reflection=.18*(1-z);
 const lee=bell((x-lx)/(241+z*69))*(.8-.52*z);
 let c=ramp(waterPal,z+.056*noise(x/194,z*9));
 c=blend(c,hex(0x334c72),lee);
 c=blend(c,ramp(column,z),reflection);

 c=blend(c,seafoam,.32*bell((x-1500)/307)*ease(z*2));
 return blend(c,s>0?milk:ink,clamp(abs(s)*.48));
}
function coast(){
 for(let j=0;j<4;j++){
   const left=j%2===0,close=j>=2;
   const reach=[389,678,229,383][j];
   const near=close?hex(0x73728e):hex(0xc79197);
   for(let i=0;i<12800;i++){
    let u=rand(),x=left?u*reach:W-u*reach;
    const ht=max(0,1-u)**.64*((close?62:57)+34*fb(x*.012,j*3.5)+7*noise(x*.142,j));
    const y=sea-rand()*ht;
    const c=blend(near,rose,.4*bell((x-sunX)/390)+.36*bell((sea-y)/17));
    dot(x+g()*.8,y+g()*1.23,1.1+rand()*4.1,c,.43+rand()*.44,0,0,g()*8);
   }
 }
}
function ocean(){
 for(let y=sea+3;y<H+12;y+=5)for(let x=-10;x<W+12;x+=5){
   const z=(y-sea)/(H-sea);
   dot(x+g()*1.2,y+g()*.9,y<sea+10?13:24+rand()*5,waterColor(x,z,.1*g()),.76,0,0,g()*3);
 }
 for(let j=0;j<5000;j++){
   const x=rand()*W;
   dot(x,sea+g()*.66,1.2+rand()*2.1,slate,.61+rand()*.38,2);
 }
 for(let i=0;i<38600;i++){
   const x=rand()*W,z=rand();
   dot(x,sea+4+z*361,1.12+rand()*3.2,rand()<.48?milk:ink,.08+rand()*.32,3,z);
 }
 // Ripple length and steepness grow with closeness to the viewer.
 for(let j=0;j<3250;j++){
   const z=rand()**1.48,x=rand()*1560-30,y=sea+3+366*z;
   const len=(5+rand()**2*99)*(1+z*1.6);
   const slope=g()*(.004+z*.031),s=rand()*981;
   const crest=rand(),n=floor((.53+rand()*1.38)*len);
   let c=waterColor(x,z,(crest-.51)*2.14);
   const amber=.15*(1-z*.46);
   if(crest>.79)c=blend(c,rand()<.47?rose:orange,amber*.9);
   if(crest<.27)c=blend(c,ink,.1+rand()*.57);
   if(crest>.92)c=blend(c,seafoam,.53-.42*amber);
   const beam=rand()<.16*amber;
   if(beam)c=blend(rose,lemon,rand());
   for(let i=0;i<n;i++){
     const t=rand()-.5,u=t*len;
     const depth=(1.4+z*5.7)*(.5+noise(t*4,s)*.5);
     const yy=y+u*slope+(z*6+.6)*noise(t*3.6,s)+g()*(.26+depth*.55);
     const d=rand()<.19?4+rand()*5:1.04+rand()*2.8;
     const a=(1-3.3*t*t)*(.34+rand()*.62);
     dot(x+u+g()*1.6,yy,d,c,a*(d>4?.52:1),beam?4:3,z,g()*11);
   }
 }
 layer('water');zone=7;const firstGlint=count;
 for(let j=0;j<716;j++){
   let z=rand()**1.9;
   const w=72+z*117,x=sunX+g()*w*(.42+rand()**2),y=sea+.8+366*z;
   const len=(6+62*rand()**2)*(.94+z*1.45);
   const strength=clamp(1.14-.56*z-.49*abs(x-sunX)/w+.23*rand());
   const c=blend(orange,snow,clamp(strength*1.23+.08*g()));
   const n=floor(len*(1.38+rand()*1.68));
   const a=rand()*T;
   for(let i=0;i<n;i++){
     const u=rand()-.5;
     const yy=y+g()*(.43+1.38*z)+(1.6*z+.46)*sin(u*5+a);
     const d=1.28+rand()**1.6*(2.28+z*2.3);
     dot(x+len*u,yy,d,c,(1-3*u*u)*(.6+.4*rand())*(.34+strength*.85),4,z);
   }
   if(rand()<.35*strength)dot(x,y,8+rand()*25,lemon,.19+.24*strength,4,z);
 }
 for(let j=0;j<9700;j++){
   const z=rand(),x=sunX+g()*(115+z*185);
   dot(x,sea+z*366,1.14+rand()**4*4.6,rand()<.64?milk:orange,.27+.76*rand(),4,z);
 }
 const lastGlint=count;
 pts.copyWithin(lastGlint,firstGlint,lastGlint);
 count+=lastGlint-firstGlint;
 for(let i=lastGlint;i<count;i+=stride)pts[i+10]=8;
 layer('sunway');
}
function swell(x0,x1,y,bend,tilt,height,seed){
 for(let i=0;i<10500;i++){
   let u=rand(),x=mix(x0,x1,u),s=4*u*(1-u);
   const y1=y+tilt*(u-.5)+bend*s+height*(.16*fb(x*.009,seed)+.048*noise(x*.06,seed));
   let v=rand(),yy=y1+height*v*s;
   const light=clamp((.32-v)*3);
   const tint=blend(ink,hex(0x218496),light);
   const shade=blend(tint,seafoam,.6*light**3);
   dot(x+g()*3,yy+g()*1.6,1.4+rand()*4.7,shade,(1-v)*s*.79,3,(y1-sea)/362,g()*10);
   if(i%2===0){
     const bloom=clamp(.35+fb(x/50,seed)*.7);
     const mist=rand()**5*bloom;
     const color=rand()<.32?seafoam:blend(spray,milk,.7*bell((x-sunX)/314));
     dot(x+g()*5,y1+g()*(1.2+mist*height*.21)-mist*8,1+rand()**2*2.4,color,s*(.15+.85*bloom),5,(y1-sea)/362);
   }
 }
}
function breakers(){
 swell(-135,365,810,-23,-17,27,7);
 swell(798,1752,793,-12,-20,24,72);
 swell(498,1532,924,-53,-92,70,511);
 swell(-121,536,908,-22,51,48,97);
 swell(870,1720,990,-37,-59,59,51);
 layer('breakers');
}
function compose(){
 zone=0;atmosphere();zone=4;sunset();zone=5;coast();zone=6;ocean();
 zone=9;shadow();zone=10;breakers();zone=11;gulls();zone=12;outcrop();
 zone=13;tower();
}


// Reflections are horizontal fragments rather than a mirrored copy of land.
function shadow(){
 for(let j=0;j<560;j++){
   const z=rand()**1.6,x=lx+g()*(27+139*(1-z)),y=648+260*z;
   const h=9+rand()*50;
   const light=abs(x-lx)<49&&rand()<.47;
   let c=light?blend(hex(0xa3b1c5),milk,rand()):ink;
   for(let i=0;i<58;i++){
     dot(x+h*(rand()-.5),y+g()*1.2,1.5+rand()*3.5,c,(.16+rand()*.53)*(1-z*.89),3,(y-sea)/362);
   }
 }
 for(let j=0;j<43;j++){
   const z=rand(),x=lx+g()*(5+z*24),y=684+183*z;
   for(let i=0;i<38;i++)dot(x+g()*8,y+g()*.78,1.28+rand()*2.4,rand()<.35?milk:orange,.74-z*.48,4,(y-sea)/362);
 }
}
const [umber,rockBlue,stone,mauve,honey,vermilion,chalk,,steel]=colors(0x794953,0x344664,0x4d5470,0xbb8d8f,0xffc275,0xb55243,0xffefc6,0xbbc4d9,0x30415d);
function line(ax,ay,bx,by,w,c,a=.9,fuzz=.25,kind=0,u=0){
 const length=sqrt((bx-ax)**2+(by-ay)**2),n=Math.ceil((length+.5)*4.7*max(1,w*.58));
 for(let i=0;i<n;i++){
   const v=rand(),spread=fuzz*(.7+2.2*rand()**6);
   dot(mix(ax,bx,v)+g()*spread,mix(ay,by,v)+g()*spread,1+rand()*w,c,a*(.66+.38*rand()),kind,u,g()*9);
 }
}
function slab(x1,x2,top,foot,c,dens=.9,fuzz=.54,sz=2.55){
 const n=floor((x2-x1)*dens);
 for(let j=0;j<n;j++){
  const x=mix(x1,x2,(j+rand())/n),a=top(x),b=foot(x);
  if(b<a)continue;
  const m=Math.ceil((b-a)*dens);
  for(let i=0;i<m;i++){
    let y=mix(a,b,(i+rand())/m);
    const grain=fuzz*(.66+rand()**4*2.15);
    dot(x+g()*grain,y+g()*grain,1.04+rand()*sz,c(x,y),.7+.3*rand(),0,0,g()*8.5);
  }
 }
}
function rect(x,y,w,h,c){slab(x,x+w,()=>y,()=>y+h,()=>c,1.46,.26,2.04)}
function ridge(x){
 const k=x-lx;
 const cliff=651-95*exp(-((k-19)**2)/26300)-19*bell((k+135)/53)-15*bell((k-208)/62)
   +min(1,abs(k)*.021)*(13*fb(x*.016,4)+6*noise(x*.093,9));
 return min(cliff,554+max(0,k-151,-k-40)*.99+2.7*fb(x*.077,65))+g()*1.2;
}
function outcrop(){
 // The high edge faces the sun. Individual ledges overlap the cliff below.
 slab(759,1301,ridge,x=>658+5*noise(x/72), (x,y)=>{
   const q=fb((x+.58*y)*.036,y*.043);
   const c=blend(coal,rockBlue,clamp(.57+q*.63));
   return blend(c,umber,clamp((.6+q*.52)*ease((607-y)/88)));
 },.94,1.35,4.1);
 for(let j=0;j<182;j++){
   const x=797+rand()*464;
   const y0=ridge(x);
   const y=mix(y0+4,653,rand());
   if(y>659)continue;
   const w=6+rand()**2*34,h=(.3+rand()*.55)*w;
   const lean=rand()*.47+.19;
   const tint=rand(),topColor=blend(mauve,stone,tint*.84),face=blend(coal,rockBlue,rand());
   slab(x-w,x+w,
    q=>y-h*max(0,min(1,1+(q-x)/w,1.3-(q-x)/w)*1.45)+1.4*noise(q/4,j),
    q=>min(661,y+3+.28*h+1.8*noise(q/13,j)),(q,b)=>{
     const a=(q-x+(b-y+h)*.64)/w;
     let sun=a<-.38+lean*.24+.09*noise(q*.4,j);
     const c=sun?blend(umber,topColor,.72):face;
     return blend(c,coal,clamp((b-y+h)*.79/h+.15*noise(b*.66,j)));
    },.65,.69,4.04);
   if(rand()<.68)line(x-w*.72,y-h*.62,x-w*.38,y-h,1.26,tint<.53?mauve:orange,.56,.87);
 }
 // Rock pools and white water on a broken strandline.
 for(let j=0;j<6800;j++){
   const x=lx+g()*175,y=658+g()*8.2+noise(x/32)*4;
   const b=clamp(1.4-abs(x-lx)/272);
   dot(x,y,1+rand()*3.8,rand()<.73?ink:spray,b*(.15+rand()*.64),3,.17);
 }
 for(let j=0;j<68;j++){
   const x=730+rand()*594, y=627+rand()*48;
   if(y<654&&x>785&&x<1253)continue;
   const w=rand()**1.8*34+5,h=w*(.26+rand()*.56);
   slab(x-w,x+w,q=>y-h*max(0,1-abs(q-x)/w)**.63+noise(q*.35,j)*1.2,()=>y,
    (q,b)=>blend(coal,stone,clamp((x-q)/w+.23*noise(q*.4,b*.14))),.94,.62,2.6);
   if(w>9)line(x-w*1.42,y,x+w*1.4,y,1.6,seafoam,.66,1);
 }
 for(let j=0;j<215;j++){
    const x=851+rand()*316,y=ridge(x)+3,hh=rand()**2*14+3;
    for(let k=0;k<4;k++){
      const glint=rand()<.12;
      line(x,y,x+rand()*hh*.66-2,y-hh*rand(),.8,glint?honey:ink,.8,.52);
    }
 }
 layer('rocks');
}
function keeper(x,y){
 const roof=q=>y-33-max(0,22-abs(q-x)*.91);
 rect(x+48,y-68,9,26,stone);rect(x+46,y-69,12,3,ink);
 slab(x-23,x+24,roof,()=>y+5,q=>blend(chalk,mauve,(q-x+23)*.008),1.28,.33,2.8);
 rect(x+23,y-31,55,38,stone);
 slab(x,x+83,q=>y-56+max(0,q-x-58)*.98,q=>y-33-max(0,23-(q-x)*.94),
   (q,b)=>blend(umber,vermilion,clamp(.7+noise(q*.8,b*.35)*.45)),1.26,.4,2.4);
 line(x-27,y-31,x,y-56,3.3,vermilion);
 line(x,y-56,x+24,y-32,2,umber);
 line(x,y-56,x+58,y-56,1.28,orange);
 line(x+21,y-32,x+82,y-32,2.8,coal);
 for(const dx of [-15,8,33,51,66]){
   rect(x+dx,y-23,6,11,coal);if(dx>20||dx===8)rect(x+dx+1,y-22,3,7,honey);
 }
 rect(x-4,y-19,9,22,umber);rect(x-3,y-40,5,7,ink);
}
function tower(){
 const x=lx;
 // Raked light over limewash. Grain sizes shrink on the masonry.
 const r=y=>19.25+.103*(y-382);
 const wall=colors(0xffdd9f,0xfff4d2,0xffebc7,0xeab9a4,0x9894ac,0x767e9e,0x526787);
 slab(x-42,x+42,q=>max(380,382+(abs(q-x)-19.25)/.103),()=>566,(q,y)=>{
   const u=(q-x)/r(y),f=clamp((u+1)*.49);
   let c=ramp(wall,f+.027*noise(q/3,y/9));
   if(y<393+(q-x)*.18)c=blend(c,stone,.62);
   if(y>548)c=blend(c,rockBlue,.68);
   return c;
 },1.46,.44,2.48);
 line(x-19.6,384,x-37,552,1.4,milk,.86,.54);
 rect(x-39,557,80,8,ink);
 for(let j=0;j<3;j++){
   let y=404+j*42,b=x-10+j*.49;
   rect(b-1,y,8,14,umber);rect(b,y,6,13,coal);
   rect(b+1,y+2,3,7,j===0?honey:slate);
   line(b-2,y+14,b+7,y+14,1.1,stone);
   rect(x+15+j*3,y+9,3.4,9.8,ink);
 }
 rect(x-14,530,14,27,umber);rect(x-12,532,11,24,coal);rect(x-9,536,4,7,honey);
 // Projecting cornice, watch room, lantern glazing, copper cupola.
 slab(x-31,x+31,()=>375,q=>min(389,390-max(0,abs(q-x)-17)*1.06),
    (q,y)=>blend(slate,coal,.58+.34*noise(q/7,y/4)),1.6,.31,2.1);
 rect(x-22,363,44,12,steel);rect(x-19,360,38,6,umber);
 rect(x-20,333,40,28,ink);
 rect(x-17,334,34,25,honey);rect(x-11,334,24,24,lemon);rect(x-6,334,12,24,milk);
 for(let dx of [-18,-10,8,17])line(x+dx,333,x+dx,360,1.8,ink,.99,.14);
 line(x-21,356,x+21,356,1.3,umber);
 line(x-22,332,x+22,332,2.7,ink);
 slab(x-21,x+21,q=>331-18*sqrt(max(0,1-((q-x)/21)**2)),()=>332,
    q=>ramp([honey,copper,umber,steel,ink],.5+(q-x)/42),1.62,.23,2.1);
 line(x-23,332,x+23,332,1.36,coal);
 line(x,315,x,298,1.5,ink,.98,.19);rect(x-2,310,4,6,ink);
 dot(x,302,5.1,umber,1);dot(x-1,300,2.5,milk,.95);
 line(x-8,305,x+10,305,.65,umber,.87,.12);
 for(let i=0;i<=12;i++){
   const dx=31*sin(PI*(i/12-.5));
   line(x+dx,359,x+dx,375,1,ink,.97,.18);
 }
 for(let y of [359,367,374,377])line(x-31,y,x+31,y,y===377?4:1.5,ink,.97,.16);
 line(x-31,373,x-3,373,.93,orange,.82,.11);
 keeper(x+68,561);
 for(let j=0;j<3000;j++){
   const q=x-53+rand()*219,h=562+3*noise(q/16,12)+g()*2.2;
   dot(q,h,1+rand()*3.3,rand()<.94?rockBlue:honey,.78);
 }
 for(let j=0;j<60;j++){
   const q=x+108+rand()*55;
   line(q,569,q+g()*2.7,562-rand()*13,1.04,rand()<.16?copper:coal,.85,.47);
 }
 for(let j=0;j<3300;j++){
   const a=T*rand(),d=(rand()**2)*48;
   dot(x+cos(a)*d,ly+sin(a)*d*.78,.92+rand()*2.9,d<8?milk:honey,.62*bell(d/18),6);
 }
 // Each side of the rotating lantern is made of loose suspended grains.
 for(let j=0;j<14300;j++){
   const u=rand(),sign=rand()<.5?-1:1;
   const h=(1+u*27)*g();
   dot(x+u*sign*355,ly+h-u*6,1+rand()*3.25,milk,(.085+.23*rand())*(1-u),7,sign);
 }
 layer('lantern');
}
function gulls(){
 const flock=[[151,338,11],[192,309,15],[214,335,8],[261,348,9],[703,386,10],[757,363,16],[808,337,9],[1221,226,6],[1248,216,9]];
 let j=0;
 for(let [x,y,r] of flock){
   for(let i=0;i<164;i++){
    const t=2*rand()-1, s=abs(t);
    const wing=r*(.39*sin(s*2.64)+s*.09);
    dot(x+t*r,y-wing+t*r*.15+g()*.38,1+rand()*(1.4-s),rand()<.72?ink:umber,.9,8+j,t*r);
   }
   j++;
 }
 layer('birds');
}

// A wall clock, not an ephemeris. At 06:00 / 18:00 the solar centre
// crosses the horizon. All parameters are periodic across midnight.
function daylight(hours){
 const angle=(hours-6)*T/24,alt=sin(angle),east=cos(angle);
 const day=ease((alt-.21)/.46),sunset=ease((alt+.11)/.24)-day;
 const night=1-ease((alt+.41)/.32),dusk=1-day-sunset-night;
 const sX=796+382*east,sY=598-457*alt,mX=796-382*east,mY=598+464*alt;
 const radius=1.029-.28*ease(alt/.86);
 const sun=ease((alt+.18)/.35),luna=ease((.03-alt)/.28);
 const lamp=1-ease((alt-.06)/.47);
 return [day,sunset,dusk,night,sX,sY,mX,mY,radius,sun,luna,lamp];
}
function moon(){
 // One permanent full disc, dappled with maria and a powdery rim.
 for(let i=0;i<26600;i++){
   const th=T*rand(),r=i<23800?62*sqrt(rand()):62+g()*(1+rand()**3*12);
   const x=cos(th)*r,y=sin(th)*r;
   let c=blend(hex(0xfffde7),hex(0x9cb8d2),.42*clamp(.75*fb(x*.075,y*.068)+.37*noise(x*.16,y*.16)-.27));
   dot(x+sunX,y+sunY,1.06+rand()**1.4*3.5,c,.47+rand()*.52,2);
 }
}
function stars(){
 // A thin, broken band of stardust, plus scattered points of varying magnitude.
 for(let i=0;i<16840;i++){
   const x=rand()*W;
   let y=350-.39*x+39*noise(x/240)+g()*(31+rand()*57);
   if(y<0||y>496)continue;
   dot(x,y,.9+1.8*rand(),rand()<.63?hex(0x8fb3e1):hex(0xbd8ed0),.025+.4*rand()**3,2);
 }
 for(let i=0;i<1500;i++){
   let x=rand()*W,y=rand()*575,m=rand()**6;
   const c=rand()<.27?milk:hex(0xc8e5ff);
   const a=(.36+.64*rand())*(1-ease((y-410)/195));
   dot(x,y,1.25+3.15*m,c,a,2);
   if(m>.55)dot(x,y,4+11*m,c,a*.2,2);
   if(m>.895)for(let j=0;j<22;j++){
      let q=rand()-.5;
      dot(x+(j%2?0:8*q),y+(j%2?11*q:0),1.35,c,a*(.56-abs(q)),2);
   }
 }
}

function raster(data,w,h,t,hour){
 const [day,sunset,dusk,night,sX,sY,mX,mY,radius,sun,luna,lamp]=daylight(hour);
 const sat=clamp;
 const scale=w/fieldW,f=h/1100;
 data.fill(0);
 const p=pts,omega=t*T/24;
 for(let i=0;i<count;i+=stride){
  let x=p[i],y=p[i+1],d=p[i+2],k=p[i+3],a=p[i+7],ph=p[i+8],u=p[i+9];
  let r=p[i+4],g=p[i+5],b=p[i+6];
  const zone=p[i+10];
  {
  // Palette and projected light, shared with the offline point renderer.
let br=(.28*r+.54*g+.18*b)/255.;
let v=sat(y/598.);
let z=sat((y-598.)/362.);

if(zone==0.){
 let jitter=(ph-3.)*1.08;
 let top=v*v;
 r=r*sunset+day*(60.+146.*v)+dusk*(49.+174.*top)+night*(8.+36.*top)+jitter;
 g=g*sunset+day*(145.+96.*v)+dusk*(68.+68.*top)+night*(17.+55.*top)+jitter;
 b=b*sunset+day*(204.+51.*v)+dusk*(130.+21.*top)+night*(44.+75.*top)+jitter;
 let sr=((x-sX)*(x-sX)+(y-sY)*(y-sY));
 let mr=((x-mX)*(x-mX)+(y-mY)*(y-mY));
 let halo=exp(-sr/111000.)*(.53*sunset+.25*day+.39*dusk);
 r=mix(r,255.,halo);g=mix(g,210.+38.*day,halo);b=mix(b,139.+109.*day,halo);
 let hot=exp(-sr/26100.)*sun*(1.-.47*day);
 r=mix(r,255.,hot);g=mix(g,222.+31.*day,hot);b=mix(b,163.+86.*day,hot);
 let limb=sat(exp(-sr/(12200.-6800.*day))*1.28*sun);
 r=mix(r,255.,limb);g=mix(g,249.,limb);b=mix(b,207.+44.*day,limb);
 let haloM=luna*(.36*exp(-mr/53000.)+.44*exp(-mr/6630.));
 r=mix(r,169.,haloM);g=mix(g,214.,haloM);b=mix(b,252.,haloM);
}else if(zone==1.){
 a*=1.-night*.68;
}else if(zone==14.){
 a*=(night+.24*dusk)*(.74+.26*sin(omega*4.+ph));
}else if(zone==2.||zone==3.){
 if(zone==2.){
   x=sX+(x-486.)*radius;y=sY+(y-490.)*radius;
   g=mix(137.,g,sun);b=mix(85.,b,sun);r+=day*2.;g+=day*3.;b+=day*4.;
   a*=sat((690.-sY)/70.);
 }else{
   x=mX+x-486.;y=mY+y-490.;
   a*=luna;
 }
 a*=sat((598.-y)*.7);
}else if(zone==4.){
 let halo=exp(-((x-sX)*(x-sX)/160000.+(y-sY)*(y-sY)/62000.));
 let rim=sat((br-.52)*2.37);

 let silver=exp(-((x-mX)*(x-mX)+(y-mY)*(y-mY))/28000.)*luna;
 let dlight=day;

 r=sunset*mix(r,255.,halo*.76)+dlight*(138.+118.*rim)+dusk*(69.+168.*rim)+night*(18.+53.*rim)+silver*55.;
 g=sunset*mix(g,181.+63.*halo,halo*.77)+dlight*(177.+78.*rim)+dusk*(62.+78.*rim)+night*(32.+58.*rim)+silver*83.;
 b=sunset*mix(b,112.+68.*halo,halo*.69)+dlight*(208.+46.*rim)+dusk*(121.+19.*rim)+night*(69.+61.*rim)+silver*98.;
 a*=(1.-night*.35)*(1.-.79*silver);
}else if(zone==5.){

 r=day*(39.+109.*br)+sunset*r+dusk*(46.+99.*br)+night*(10.+18.*br);
 g=day*(85.+108.*br)+sunset*g+dusk*(42.+68.*br)+night*(22.+22.*br);
 b=day*(133.+78.*br)+sunset*b+dusk*(76.+85.*br)+night*(46.+44.*br);
}else if(zone==6.||zone==9.||zone==10.){
 let q=sat((br-.44)*1.9);

 let dawnX=(x-sX)/(354.+z*41.);
 let moonX=(x-mX)/(197.+67.*z);
 let gold=exp(-dawnX*dawnX)*(sunset+.39*dusk)*(.91-.57*z)*(.42+.58*q);
 let glitter=exp(-moonX*moonX)*luna*(.38+.62*q);
 let edge=exp(-dawnX*dawnX*5.)*(1.-.4*z);
 let oldR=r,oldG=g,oldB=b;
 r=day*(9.+159.*q+31.*br)+sunset*r+dusk*(20.+115.*br)+night*(1.+24.*br);
 g=day*(83.+123.*br+31.*q)+sunset*g+dusk*(29.+93.*br)+night*(9.+52.*br);
 b=day*(122.+107.*br+10.*q)+sunset*b+dusk*(67.+107.*br)+night*(22.+90.*br);
 if(zone==6.){
   r=mix(r,255.,gold)+glitter*41.+edge*day*25.;
   g=mix(g,141.+60.*q+23.*edge,gold)+glitter*60.+edge*day*19.;
   b=mix(b,114.+29.*q,gold)+glitter*69.+edge*day*11.;
   if(k==4.)a*=.43;
 }else if(zone==9.){
   if(k==4.){r=oldR;g=oldG;b=oldB;a*=lamp;}
   else if(br<.39){r*=.48;g*=.59;b*=.68;}
 }else{
   let crest=k==5.?1.:0.;
   r=mix(r,oldR*.92,day*.68)+crest*night*38.;
   g=mix(g,oldG,day*.73)+crest*night*67.;
   b=mix(b,oldB,day*.73)+crest*night*74.;
 }
}else if(zone==7.){
 x=sX+(x-486.)*(1.-.23*day);
 r=mix(r,231.,day);g=mix(g,248.,day);b=mix(b,255.,day);
 a*=sun*(1.-.52*day);
}else if(zone==8.){
 x=mX+(x-486.)*.7;
 r=76.+145.*br;g=132.+106.*br;b=167.+88.*br;
 a*=luna*(.22+.56*br);
}else if(zone==11.){
 a*=1.-night-.67*dusk;
}else if(zone==12.||zone==13.){
 let beam=0.;
 if(zone==13.){
  if(k==6.||k==7.)beam=1.;
  if(y>330.&&y<360.&&abs(x-1010.)<19.&&br>.59)beam=1.;
  if(y>395.&&y<553.&&g>117.&&g<211.&&r>216.&&b<152.&&(x<1043.||y>534.))beam=1.;
  if(k==6.){a*=lamp;d*=1.+night*.53;}
  if(k==7.)a*=lamp*(.87+night*.85);
 }

 let rx=night*(5.+87.*br)+dusk*(18.+143.*br)+day*(.65*r+.35*br*255.)+sunset*r;
 let gx=night*(10.+119.*br)+dusk*(20.+138.*br)+day*(.77*g+.23*br*248.)+sunset*g;
 let bx=night*(23.+139.*br)+dusk*(43.+162.*br)+day*(.82*b+.18*br*287.)+sunset*b;
 r=mix(rx,r,beam*lamp);g=mix(gx,g,beam*lamp);b=mix(bx,b,beam*lamp);
 if(zone==13.&&y>388.&&y<549.&&abs(x-1010.)<19.25+.103*(y-382.)&&br>.31&&beam<.5){
   let side=(x-1010.)/(19.25+.103*(y-382.));
   let flip=sat((sX-754.)/171.)*(day+sunset+.15*dusk);
   let shade=sat(.55+.81*side);
   let gleam=sat((br-.32)*7.)*flip;
   let speckle=(ph-3.)*3.;
   r=mix(r,103.+146.*shade+speckle,gleam);
   g=mix(g,124.+115.*shade+speckle,gleam);
   b=mix(b,161.+46.*shade+speckle,gleam);
 }
 if(zone==12.&&br<.52){r*=.68+sunset*.32;g*=.74+sunset*.26;b*=.78+sunset*.22;}
}

  }
  if(k===1){
    const z=clamp((600-y)*.0033),gust=omega+.004*y+.0016*x;
    const curl=sin(.012*x+.018*y-omega*2);
    x+=z*(28*sin(gust)+6*curl+4*sin(y*.046+omega*2))+u*2.6*sin(ph+omega*3);
    y+=z*(4.6*cos(gust)+3.2*curl)+1.3*u*cos(ph+omega*2);
    a*=.88+.12*cos(ph+omega*5);
  }else if(k===2){
    a*=.86+.14*sin(ph+omega*6);
    y+=.45*cos(ph+omega*2);
  }else if(k>=3&&k<=5){
    const s=.08+u,u1=.020*x-.045*y+omega*5,u2=.041*x+.081*y-omega*7;
    const ripple=sin(.058*x+.255*y-omega*11);
    const glimmer=cos(.038*x+.16*y-omega*9);
    x+=s*(9*cos(u1)+3.4*cos(u2)+2.3*sin(ph+omega*9));
    y+=s*(6.2*sin(u1)+2.8*sin(u2)+ripple+sin(ph+omega*6));
    if(k===3)a*=.85+.15*glimmer;
    if(k===4){
      const flash=.48+.36*glimmer+.18*sin(ph+omega*15)+.17*ripple;
      a*=clamp(.13+flash);
      d*=.81+.54*flash;
    }
    if(k===5){
      const crest=max(0,cos(u1+ph*.11));
      y-=crest*(2.1+3.3*cos(ph+omega*10));
      a*=.76+.22*ripple;
    }
  }else if(k===6){
    a*=.52+.36*cos(omega*6)+.12*sin(ph+omega*6);
  }else if(k===7){
    const q=cos(omega*3+.54);
    x=1010+(x-1010)*abs(q);
    y+=abs(x-1010)*(.12*sin(omega*3+.54)+.022);
    a*=max(0,u*q)**2;
  }else if(k>=8){
    const j=k-8,b=omega*2+j*.68;
    x+=1600*(omega/T)+12*sin(b)+21*sin(j*1.63+omega);
    x=x+50-floor((x+50)/1600)*1600-50;
    const wing=sin(omega*36+j*2.67)*max(0,sin(omega*4+j))-.18;
    y+=9*sin(omega*3+j*.31)+22*cos(b)+abs(u)*.52*wing;
  }
  // Backlit cloud particles thin out near the moving discs, after wind displacement.
if(zone==4.){
 let ds=((x-sX)*(x-sX)+(y-sY)*(y-sY))/(radius*radius);
 let dm=(x-mX)*(x-mX)+(y-mY)*(y-mY);
 let lightS=sat((12900.-ds)/5800.)*sat((681.-sY)/156.);
 let lightM=sat((5900.-dm)/2600.)*luna;
 a*=1.-.96*lightS;
 a*=1.-.83*lightM;
 let bloom=exp(-ds/24200.)*sun;
 r=mix(r,255.,bloom*.74);g=mix(g,216.+32.*day,bloom*.69);b=mix(b,157.+75.*day,bloom*.72);
}

 if(a<.01)continue;
  // The silhouette follows the wind in the sky and the longer, flatter swells
// below. Coverage falls first for the broad grains, then for individual dots.
let ax=abs(x-750.);
let uEdge=sat((ax-412.)/350.);
let skyward=sat((589.-y)/550.);
let tide=sat((y-622.)/340.);
let rise=sin(x*.007+1.1)+.46*sin(x*.021+y*.008)+.23*sin(x*.059-y*.013);
let run=sin(y*.021+x*.004)+.45*sin(y*.066+x*.006)+.15*sin(y*.17);
let slope=skyward*skyward*.44+tide*tide*.29;
let side=sat((756.-ax)/295.-slope+.14*run+.09*rise);
let high=sat((y+10.)/218.-.19*rise-.11*sin(x*.004));
let low=sat((969.-y)/243.+.165*rise+.07*run);
let mass=side*high*low;
// A bird leaves as a silhouette. Displacing its individual dots would
// briefly turn each wing into a moving dark patch.
if(zone==11.){
  let air=sat((mass-.18)*1.45);
  a*=air*air*air; mass=1.;
}
let outside=1.-mass;
let depth=mass*mass;
let h1=ph*.15915494;
let h2=ph*37.1903-floor(ph*37.1903);
let h3=ph*163.93-floor(ph*163.93);
let h4=ph*926.541-floor(ph*926.541);
let sail=outside*(.58+.42*outside);
let flutter=sin(ph+omega*2.);
let scatter=sail*(.32+1.42*h2*h2);
let vx=(x-750.)/750.;
x+=vx*uEdge*uEdge*168.*wings;
if(zone==0.||zone==6.&&k==0.){
  a*=depth*depth*depth;
  d*=.75+.25*mass;
  x+=sail*17.*(h2-.5);
  y+=sail*19.*(h3-.5);
}else{
  let fleck=sat((mass*.98-h1+.2)*4.);
  let loose=sat((mass+.09)*2.)*(.55+.45*h4);
  a*=mass*(fleck*.66+.34*loose);
  if(zone==1.){
    d*=1.+.39*outside;
    a*=1.+3.6*outside;
  }
  let coarse=sat((d-4.)*.17);
  a*=1.-coarse*(1.-depth);
  d=mix(d,min(d,3.8),outside);
  let reach=mix(68.,109.,uEdge);
  x+=scatter*((h3-.46)*reach*1.48+vx*19.+flutter*16.);
  y+=scatter*((h4-.48)*76.+(tide-skyward)*17.+9.*cos(ph-omega*3.));
}
// Use the transparent overscan for strays, without leaking a canvas seam.
let rail=sat((fieldW*.5-abs(x-750.))/74.);
let ends=sat((y+70.)/62.)*sat((1030.-y)/62.);
a*=rail*ends;

 if(a<.008)continue;x=(x-750+fieldW*.5)*scale-.5;y=(y+70)*f-.5;
  let rad=max(.63,d*scale*.5);
  let y0=max(0,Math.ceil(y-rad)),y1=min(h-1,floor(y+rad));
  let x0=max(0,Math.ceil(x-rad)),x1=min(w-1,floor(x+rad));
  let rr=1/(rad*rad);
  for(let row=y0;row<=y1;row++){
   const dy=1-(row-y)**2*rr;
   let j=(row*w+x0)*4;
   for(let col=x0;col<=x1;col++,j+=4){
    const m=dy-(col-x)**2*rr;
    if(m<=0)continue;
    const al=a*m*(1.6-.6*m);
    data[j]+=al*(r-data[j]);data[j+1]+=al*(g-data[j+1]);data[j+2]+=al*(b-data[j+2]);data[j+3]+=al*(255-data[j+3]);
   }
  }
 }

 for(let j=0;j<data.length;j+=4){const a=data[j+3];if(a>0&&a<255){const s=255/a;data[j]*=s;data[j+1]*=s;data[j+2]*=s;}}
}
// All the dots stay resident on the GPU. Only the time and the disturbance
// uniforms change while the postcard is on screen.
const vs=`
precision highp float;
attribute vec4 pos;
attribute vec4 ink;
attribute vec3 variation;
uniform vec4 palette;
uniform vec4 orbits;
uniform vec4 luminance;
float sat(float n){return clamp(n,0.,1.);}
uniform float omega,scale,fieldW,wings;
uniform vec3 drift;
uniform vec3 impulse;
varying vec4 col;
void main(){
  float x=pos.x,y=pos.y,d=pos.z,k=pos.w,a=ink.a;
  float ph=variation.x,u=variation.y,zone=variation.z;
  float r=ink.r,g=ink.g,b=ink.b;
  float day=palette.x,sunset=palette.y,dusk=palette.z,night=palette.w;
  float sX=orbits.x,sY=orbits.y,mX=orbits.z,mY=orbits.w;
  float radius=luminance.x,sun=luminance.y,luna=luminance.z,lamp=luminance.w;
  {
  // Palette and projected light, shared with the offline point renderer.
float br=(.28*r+.54*g+.18*b)/255.;
float v=sat(y/598.);
float z=sat((y-598.)/362.);

if(zone==0.){
 float jitter=(ph-3.)*1.08;
 float top=v*v;
 r=r*sunset+day*(60.+146.*v)+dusk*(49.+174.*top)+night*(8.+36.*top)+jitter;
 g=g*sunset+day*(145.+96.*v)+dusk*(68.+68.*top)+night*(17.+55.*top)+jitter;
 b=b*sunset+day*(204.+51.*v)+dusk*(130.+21.*top)+night*(44.+75.*top)+jitter;
 float sr=((x-sX)*(x-sX)+(y-sY)*(y-sY));
 float mr=((x-mX)*(x-mX)+(y-mY)*(y-mY));
 float halo=exp(-sr/111000.)*(.53*sunset+.25*day+.39*dusk);
 r=mix(r,255.,halo);g=mix(g,210.+38.*day,halo);b=mix(b,139.+109.*day,halo);
 float hot=exp(-sr/26100.)*sun*(1.-.47*day);
 r=mix(r,255.,hot);g=mix(g,222.+31.*day,hot);b=mix(b,163.+86.*day,hot);
 float limb=sat(exp(-sr/(12200.-6800.*day))*1.28*sun);
 r=mix(r,255.,limb);g=mix(g,249.,limb);b=mix(b,207.+44.*day,limb);
 float haloM=luna*(.36*exp(-mr/53000.)+.44*exp(-mr/6630.));
 r=mix(r,169.,haloM);g=mix(g,214.,haloM);b=mix(b,252.,haloM);
}else if(zone==1.){
 a*=1.-night*.68;
}else if(zone==14.){
 a*=(night+.24*dusk)*(.74+.26*sin(omega*4.+ph));
}else if(zone==2.||zone==3.){
 if(zone==2.){
   x=sX+(x-486.)*radius;y=sY+(y-490.)*radius;
   g=mix(137.,g,sun);b=mix(85.,b,sun);r+=day*2.;g+=day*3.;b+=day*4.;
   a*=sat((690.-sY)/70.);
 }else{
   x=mX+x-486.;y=mY+y-490.;
   a*=luna;
 }
 a*=sat((598.-y)*.7);
}else if(zone==4.){
 float halo=exp(-((x-sX)*(x-sX)/160000.+(y-sY)*(y-sY)/62000.));
 float rim=sat((br-.52)*2.37);

 float silver=exp(-((x-mX)*(x-mX)+(y-mY)*(y-mY))/28000.)*luna;
 float dlight=day;

 r=sunset*mix(r,255.,halo*.76)+dlight*(138.+118.*rim)+dusk*(69.+168.*rim)+night*(18.+53.*rim)+silver*55.;
 g=sunset*mix(g,181.+63.*halo,halo*.77)+dlight*(177.+78.*rim)+dusk*(62.+78.*rim)+night*(32.+58.*rim)+silver*83.;
 b=sunset*mix(b,112.+68.*halo,halo*.69)+dlight*(208.+46.*rim)+dusk*(121.+19.*rim)+night*(69.+61.*rim)+silver*98.;
 a*=(1.-night*.35)*(1.-.79*silver);
}else if(zone==5.){

 r=day*(39.+109.*br)+sunset*r+dusk*(46.+99.*br)+night*(10.+18.*br);
 g=day*(85.+108.*br)+sunset*g+dusk*(42.+68.*br)+night*(22.+22.*br);
 b=day*(133.+78.*br)+sunset*b+dusk*(76.+85.*br)+night*(46.+44.*br);
}else if(zone==6.||zone==9.||zone==10.){
 float q=sat((br-.44)*1.9);

 float dawnX=(x-sX)/(354.+z*41.);
 float moonX=(x-mX)/(197.+67.*z);
 float gold=exp(-dawnX*dawnX)*(sunset+.39*dusk)*(.91-.57*z)*(.42+.58*q);
 float glitter=exp(-moonX*moonX)*luna*(.38+.62*q);
 float edge=exp(-dawnX*dawnX*5.)*(1.-.4*z);
 float oldR=r,oldG=g,oldB=b;
 r=day*(9.+159.*q+31.*br)+sunset*r+dusk*(20.+115.*br)+night*(1.+24.*br);
 g=day*(83.+123.*br+31.*q)+sunset*g+dusk*(29.+93.*br)+night*(9.+52.*br);
 b=day*(122.+107.*br+10.*q)+sunset*b+dusk*(67.+107.*br)+night*(22.+90.*br);
 if(zone==6.){
   r=mix(r,255.,gold)+glitter*41.+edge*day*25.;
   g=mix(g,141.+60.*q+23.*edge,gold)+glitter*60.+edge*day*19.;
   b=mix(b,114.+29.*q,gold)+glitter*69.+edge*day*11.;
   if(k==4.)a*=.43;
 }else if(zone==9.){
   if(k==4.){r=oldR;g=oldG;b=oldB;a*=lamp;}
   else if(br<.39){r*=.48;g*=.59;b*=.68;}
 }else{
   float crest=k==5.?1.:0.;
   r=mix(r,oldR*.92,day*.68)+crest*night*38.;
   g=mix(g,oldG,day*.73)+crest*night*67.;
   b=mix(b,oldB,day*.73)+crest*night*74.;
 }
}else if(zone==7.){
 x=sX+(x-486.)*(1.-.23*day);
 r=mix(r,231.,day);g=mix(g,248.,day);b=mix(b,255.,day);
 a*=sun*(1.-.52*day);
}else if(zone==8.){
 x=mX+(x-486.)*.7;
 r=76.+145.*br;g=132.+106.*br;b=167.+88.*br;
 a*=luna*(.22+.56*br);
}else if(zone==11.){
 a*=1.-night-.67*dusk;
}else if(zone==12.||zone==13.){
 float beam=0.;
 if(zone==13.){
  if(k==6.||k==7.)beam=1.;
  if(y>330.&&y<360.&&abs(x-1010.)<19.&&br>.59)beam=1.;
  if(y>395.&&y<553.&&g>117.&&g<211.&&r>216.&&b<152.&&(x<1043.||y>534.))beam=1.;
  if(k==6.){a*=lamp;d*=1.+night*.53;}
  if(k==7.)a*=lamp*(.87+night*.85);
 }

 float rx=night*(5.+87.*br)+dusk*(18.+143.*br)+day*(.65*r+.35*br*255.)+sunset*r;
 float gx=night*(10.+119.*br)+dusk*(20.+138.*br)+day*(.77*g+.23*br*248.)+sunset*g;
 float bx=night*(23.+139.*br)+dusk*(43.+162.*br)+day*(.82*b+.18*br*287.)+sunset*b;
 r=mix(rx,r,beam*lamp);g=mix(gx,g,beam*lamp);b=mix(bx,b,beam*lamp);
 if(zone==13.&&y>388.&&y<549.&&abs(x-1010.)<19.25+.103*(y-382.)&&br>.31&&beam<.5){
   float side=(x-1010.)/(19.25+.103*(y-382.));
   float flip=sat((sX-754.)/171.)*(day+sunset+.15*dusk);
   float shade=sat(.55+.81*side);
   float gleam=sat((br-.32)*7.)*flip;
   float speckle=(ph-3.)*3.;
   r=mix(r,103.+146.*shade+speckle,gleam);
   g=mix(g,124.+115.*shade+speckle,gleam);
   b=mix(b,161.+46.*shade+speckle,gleam);
 }
 if(zone==12.&&br<.52){r*=.68+sunset*.32;g*=.74+sunset*.26;b*=.78+sunset*.22;}
}

  }
  if(k==1.){
    float z=clamp((600.-y)*.0033,0.,1.),gust=omega+.004*y+.0016*x;
    float curl=sin(.012*x+.018*y-omega*2.);
    x+=z*(28.*sin(gust)+6.*curl+4.*sin(y*.046+omega*2.))+u*2.6*sin(ph+omega*3.);
    y+=z*(4.6*cos(gust)+3.2*curl)+1.3*u*cos(ph+omega*2.);
    a*=.88+.12*cos(ph+omega*5.);
  }else if(k==2.){
    a*=.86+.14*sin(ph+omega*6.);
    y+=.45*cos(ph+omega*2.);
  }else if(k>=3.&&k<=5.){
    float s=.08+u,u1=.020*x-.045*y+omega*5.,u2=.041*x+.081*y-omega*7.;
    float ripple=sin(.058*x+.255*y-omega*11.);
    float glimmer=cos(.038*x+.16*y-omega*9.);
    x+=s*(9.*cos(u1)+3.4*cos(u2)+2.3*sin(ph+omega*9.));
    y+=s*(6.2*sin(u1)+2.8*sin(u2)+ripple+sin(ph+omega*6.));
    if(k==3.)a*=.85+.15*glimmer;
    if(k==4.){
      float flash=.48+.36*glimmer+.18*sin(ph+omega*15.)+.17*ripple;
      a*=clamp(.13+flash,0.,1.);
      d*=.81+.54*flash;
    }
    if(k==5.){
      float crest=max(0.,cos(u1+ph*.11));
      y-=crest*(2.1+3.3*cos(ph+omega*10.));
      a*=.76+.22*ripple;
    }
  }else if(k==6.){
    a*=.52+.36*cos(omega*6.)+.12*sin(ph+omega*6.);
  }else if(k==7.){
    float q=cos(omega*3.+.54);
    x=1010.+(x-1010.)*abs(q);
    y+=abs(x-1010.)*(.12*sin(omega*3.+.54)+.022);
    float l=max(0.,u*q);
    a*=l*l;
  }else if(k>=8.){
    float j=k-8.,b=omega*2.+j*.68;
    x+=1600.*(omega/6.28318530718)+12.*sin(b)+21.*sin(j*1.63+omega);
    x=mod(x+50.,1600.)-50.;
    float wing=sin(omega*36.+j*2.67)*max(0.,sin(omega*4.+j))-.18;
    y+=9.*sin(omega*3.+j*.31)+22.*cos(b)+abs(u)*.52*wing;
  }
  // Backlit cloud particles thin out near the moving discs, after wind displacement.
if(zone==4.){
 float ds=((x-sX)*(x-sX)+(y-sY)*(y-sY))/(radius*radius);
 float dm=(x-mX)*(x-mX)+(y-mY)*(y-mY);
 float lightS=sat((12900.-ds)/5800.)*sat((681.-sY)/156.);
 float lightM=sat((5900.-dm)/2600.)*luna;
 a*=1.-.96*lightS;
 a*=1.-.83*lightM;
 float bloom=exp(-ds/24200.)*sun;
 r=mix(r,255.,bloom*.74);g=mix(g,216.+32.*day,bloom*.69);b=mix(b,157.+75.*day,bloom*.72);
}

 vec2 p=vec2(x,y);
  if(k>=1. && k<=5.){
    if(drift.z>.01){
      vec2 delta=p-drift.xy;
      float w=exp(-dot(delta,delta)/5600.)*drift.z;
      p+=w*(delta*.18+vec2(-delta.y,delta.x)*(.18+.2*sin(ph)));
    }
    if(impulse.z<1.){
      vec2 delta=p-impulse.xy;
      float t=impulse.z,rr=length(delta);
      float q=(rr-t*(2.-t)*312.)/(21.+31.*t);
      float push=exp(-q*q)*smoothstep(0.,.12,t)*(1.-t)*(1.-t);
      p+=push*(delta*(37./max(1.,rr))+vec2(sin(ph),cos(ph))*14.);
    }
  }
  x=p.x;y=p.y;
// The silhouette follows the wind in the sky and the longer, flatter swells
// below. Coverage falls first for the broad grains, then for individual dots.
float ax=abs(x-750.);
float uEdge=sat((ax-412.)/350.);
float skyward=sat((589.-y)/550.);
float tide=sat((y-622.)/340.);
float rise=sin(x*.007+1.1)+.46*sin(x*.021+y*.008)+.23*sin(x*.059-y*.013);
float run=sin(y*.021+x*.004)+.45*sin(y*.066+x*.006)+.15*sin(y*.17);
float slope=skyward*skyward*.44+tide*tide*.29;
float side=sat((756.-ax)/295.-slope+.14*run+.09*rise);
float high=sat((y+10.)/218.-.19*rise-.11*sin(x*.004));
float low=sat((969.-y)/243.+.165*rise+.07*run);
float mass=side*high*low;
// A bird leaves as a silhouette. Displacing its individual dots would
// briefly turn each wing into a moving dark patch.
if(zone==11.){
  float air=sat((mass-.18)*1.45);
  a*=air*air*air; mass=1.;
}
float outside=1.-mass;
float depth=mass*mass;
float h1=ph*.15915494;
float h2=ph*37.1903-floor(ph*37.1903);
float h3=ph*163.93-floor(ph*163.93);
float h4=ph*926.541-floor(ph*926.541);
float sail=outside*(.58+.42*outside);
float flutter=sin(ph+omega*2.);
float scatter=sail*(.32+1.42*h2*h2);
float vx=(x-750.)/750.;
x+=vx*uEdge*uEdge*168.*wings;
if(zone==0.||zone==6.&&k==0.){
  a*=depth*depth*depth;
  d*=.75+.25*mass;
  x+=sail*17.*(h2-.5);
  y+=sail*19.*(h3-.5);
}else{
  float fleck=sat((mass*.98-h1+.2)*4.);
  float loose=sat((mass+.09)*2.)*(.55+.45*h4);
  a*=mass*(fleck*.66+.34*loose);
  if(zone==1.){
    d*=1.+.39*outside;
    a*=1.+3.6*outside;
  }
  float coarse=sat((d-4.)*.17);
  a*=1.-coarse*(1.-depth);
  d=mix(d,min(d,3.8),outside);
  float reach=mix(68.,109.,uEdge);
  x+=scatter*((h3-.46)*reach*1.48+vx*19.+flutter*16.);
  y+=scatter*((h4-.48)*76.+(tide-skyward)*17.+9.*cos(ph-omega*3.));
}
// Use the transparent overscan for strays, without leaking a canvas seam.
float rail=sat((fieldW*.5-abs(x-750.))/74.);
float ends=sat((y+70.)/62.)*sat((1030.-y)/62.);
a*=rail*ends;

 gl_Position=vec4((x-750.)*2./fieldW,1.-(y+70.)/550.,0.,1.);
  gl_PointSize=max(1.26,d*scale);
  col=vec4(vec3(r,g,b)/255.,a);
}`;
const fs=`precision mediump float;
varying vec4 col;
void main(){
 vec2 d=gl_PointCoord*2.-1.;
 float m=max(0.,1.-dot(d,d));
 gl_FragColor=vec4(col.rgb,col.a*m*(1.6-.6*m));
}`;
function painter(canvas,gl){
 function compile(kind,source){
    const shader=gl.createShader(kind);
    gl.shaderSource(shader,source);
    gl.compileShader(shader);
    if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));
    return shader;
 }
 const prog=gl.createProgram();
 gl.attachShader(prog,compile(gl.VERTEX_SHADER,vs));
 gl.attachShader(prog,compile(gl.FRAGMENT_SHADER,fs));
 gl.linkProgram(prog);
 if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(prog));
 gl.useProgram(prog);
 const buffer=gl.createBuffer();
 gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
 gl.bufferData(gl.ARRAY_BUFFER,pts.subarray(0,count),gl.STATIC_DRAW);
 for(const [key,n,base] of [['pos',4,0],['ink',4,4],['variation',3,8]]){
   const id=gl.getAttribLocation(prog,key);
   gl.enableVertexAttribArray(id);gl.vertexAttribPointer(id,n,gl.FLOAT,false,stride*4,base*4);
 }
 const [time,size,ptr,pulse,light,orbit,lum]=['omega','scale','drift','impulse','palette','orbits','luminance'].map(key=>gl.getUniformLocation(prog,key));
 gl.enable(gl.BLEND);
 gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
 gl.clearColor(0,0,0,0);
 const viewW=gl.getUniformLocation(prog,'fieldW'),stretch=gl.getUniformLocation(prog,'wings');
 return (t,hover,tap,hour)=>{
   const q=daylight(hour);
   gl.uniform4f(light,...q.slice(0,4));gl.uniform4f(orbit,...q.slice(4,8));gl.uniform4f(lum,...q.slice(8));
   gl.viewport(0,0,canvas.width,canvas.height);
   gl.clear(gl.COLOR_BUFFER_BIT);
   gl.uniform1f(time,t*T/24);
   gl.uniform1f(size,canvas.width/fieldW);gl.uniform1f(viewW,fieldW);gl.uniform1f(stretch,wings);
   gl.uniform3fv(ptr,hover);gl.uniform3fv(pulse,tap);
   gl.drawArrays(gl.POINTS,0,count/stride);
 };
}

   compose();
   try{
     gl=canvas.getContext('webgl',{alpha:true,premultipliedAlpha:true,depth:false,stencil:false,antialias:false});
     if(gl)draw=painter(canvas,gl);
   }catch(err){
     console.warn(err);gl=null;
     const next=canvas.cloneNode(false);canvas.replaceWith(next);canvas=next;
   }
   if(gl){
     const lost=e=>{e.preventDefault();draw=null};
     const restored=()=>{draw=painter(canvas,gl);size()};
     canvas.addEventListener('webglcontextlost',lost);
     canvas.addEventListener('webglcontextrestored',restored);
     clean=()=>{
       canvas.removeEventListener('webglcontextlost',lost);
       canvas.removeEventListener('webglcontextrestored',restored);
       if(!gl.isContextLost())gl.getExtension('WEBGL_lose_context')?.loseContext();
     };
   }else{
     const ctx=canvas.getContext('2d',{alpha:true});
     let frame;
     draw=(elapsed,_p,_t,hour)=>{
       if(!frame||frame.width!==canvas.width||frame.height!==canvas.height)frame=ctx.createImageData(canvas.width,canvas.height);
       raster(frame.data,frame.width,frame.height,elapsed,hour);
       ctx.putImageData(frame,0,0);
     };
   }
   size();
 }
 function coords(e){
   const q=panel.getBoundingClientRect();
   let dx=((e.clientX-q.left)/q.width-.5)*fieldW;
   const over=Math.abs(dx)-412,b=168*wings/(350*350);
   if(over>0&&b>0)dx=Math.sign(dx)*(412+2*over/(1+Math.sqrt(1+4*b*over)));
   return [750+dx,(e.clientY-q.top)*1100/q.height-70];
 }
 function move(e){
   if(reduce.matches||e.pointerType==='touch')return;
   const [x,y]=coords(e);
   if(!target[2]){hover[0]=x;hover[1]=y}
   target=[x,y,1];
 }
 const leave=()=>{target[2]=0};
 const ripple=e=>{if(!reduce.matches)tap.set([...coords(e),0])};
 const resume=()=>{last=0;schedule()};
 const prefetch=new IntersectionObserver(([entry])=>{
   if(entry.isIntersecting){prefetch.disconnect();prepare()}
 },{rootMargin:'420px 0px'});
 const view=new IntersectionObserver(([entry])=>{
   visible=entry.isIntersecting;
   if(visible){
     if(started===null)started=performance.now();
     prepare();resume();
   }else{cancelAnimationFrame(raf);raf=0}
 });
 const resize=new ResizeObserver(size);
 sync(performance.now());
 const interval=setInterval(()=>{if(visible&&!document.hidden&&reduce.matches)schedule()},1000);
 resize.observe(panel);view.observe(panel);prefetch.observe(panel);
 panel.addEventListener('pointermove',move);
 panel.addEventListener('pointerdown',ripple);
 panel.addEventListener('pointerleave',leave);
 document.addEventListener('visibilitychange',resume);reduce.addEventListener('change',resume);
 return ()=>{
   live=false;locale.disconnect();cancelAnimationFrame(raf);clearInterval(interval);
   resize.disconnect();view.disconnect();prefetch.disconnect();
   panel.removeEventListener('pointermove',move);
   panel.removeEventListener('pointerdown',ripple);
   panel.removeEventListener('pointerleave',leave);
   document.removeEventListener('visibilitychange',resume);reduce.removeEventListener('change',resume);
   clean();
 };
}
