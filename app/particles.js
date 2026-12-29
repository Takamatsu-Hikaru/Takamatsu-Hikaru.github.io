// A screen-space sight with its origin at the centre of the particle field.
// Passive listeners keep native selection, links and scrolling intact.
function mountSight(sky, signal) {
  const layer = document.createElement('div');
  layer.className = 'sky-sight';
  layer.setAttribute('aria-hidden', 'true');
  layer.innerHTML = `
    <div class="sight-point" hidden>
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor">
        <path class="sight-contrast" d="M5 1.5H1.5V5 M11 1.5H14.5V5 M1.5 11V14.5H5 M11 14.5H14.5V11"/>
        <path d="M5 1.5H1.5V5 M11 1.5H14.5V5 M1.5 11V14.5H5 M11 14.5H14.5V11"/>
        <circle cx="8" cy="8" r="1.8" fill="currentColor" stroke="var(--paper)" />
      </svg>
      <span class="sight-values"><i>x</i><span></span><i>y</i><span></span></span>
    </div>`;
  document.body.append(layer);
  const point = layer.firstElementChild;
  const values = point.lastElementChild;
  const [axisX, axisY] = values.querySelectorAll('span');
  const bind = (el, type, fn) => el.addEventListener(type, fn, {passive:true, signal});
  let x = 0, y = 0, active = false, frame = 0, pressTimer = 0;
  function signed(v) {
    const n = Math.round(v);
    return (n < 0 ? '−' : '+') + String(Math.abs(n)).padStart(3,'0');
  }
  function update() {
    frame = 0;
    const w = document.documentElement.clientWidth, h = window.innerHeight;
    if (!active || x < 0 || y < 0 || x >= w || y >= h) return hide();
    const target = document.elementFromPoint(x, y);
    if (!target || target.closest('input, textarea, [contenteditable="true"], iframe')) {
      point.hidden = true;
      return;
    }
    const rect = sky.getBoundingClientRect();
    const u = signed(x - rect.left - rect.width / 2);
    const v = signed(rect.top + rect.height / 2 - y);
    if (axisX.textContent !== u) axisX.textContent = u;
    if (axisY.textContent !== v) axisY.textContent = v;
    point.hidden = false;
    point.classList.toggle('aim', sky.contains(target));
    point.classList.toggle('link', !sky.contains(target) && !!target.closest('a, button, summary'));
    point.style.transform = 'translate3d('+x+'px,'+y+'px,0)';
    values.style.transform = 'translate('+(x > w-118 ? 'calc(-100% - 13px)' : '14px')+','+
      (y > h-38 ? 'calc(-100% - 12px)' : '13px')+')';
  }
  function schedule() {
    if (active && !frame) frame = requestAnimationFrame(update);
  }
  function hide() {
    active = false;
    cancelAnimationFrame(frame);
    frame = 0;
    point.hidden = true;
    point.classList.remove('pressed');
  }
  function move(e) {
    if (e.pointerType !== 'mouse') return hide();
    active = true;
    x = e.clientX;
    y = e.clientY;
    schedule();
  }
  bind(window, 'pointermove', move);
  bind(window, 'pointerdown', e => {
    move(e);
    if (!active || e.button !== 0) return;
    cancelAnimationFrame(frame);
    update();
    if (point.hidden) return;
    point.classList.add('pressed');
    clearTimeout(pressTimer);
    pressTimer = setTimeout(() => point.classList.remove('pressed'), 145);
    const ring = document.createElement('span');
    ring.className = 'sight-echo';
    ring.style.left = x+'px';
    ring.style.top = y+'px';
    ring.addEventListener('animationend', () => ring.remove(), {once:true});
    layer.append(ring);
  });
  bind(window, 'scroll', schedule);
  bind(window, 'resize', schedule);
  bind(window, 'blur', hide);
  bind(window, 'pointercancel', hide);
  bind(document.documentElement, 'pointerleave', hide);
  bind(document, 'visibilitychange', () => { if (document.hidden) hide(); });
  bind(document, 'keydown', e => { if (e.key === 'Tab') hide(); });
  const bounds = new ResizeObserver(schedule);
  bounds.observe(sky);
  bounds.observe(document.body);
  signal.addEventListener('abort', () => {
    hide();
    clearTimeout(pressTimer);
    bounds.disconnect();
    layer.remove();
  }, {once:true});
}

// Six continuous particle fields. x is the canvas half-width, y points up.
// Every sample retains its index, grain, strand and motion seed through morphs.
export function mountParticles(host) {
  if (!host) return;
  host.innerHTML = "<button type=\"button\" class=\"sky\" aria-label=\"Pause\" aria-describedby=\"art-help\" aria-keyshortcuts=\"ArrowLeft ArrowRight F Escape\" aria-expanded=\"false\">\n  <canvas aria-hidden=\"true\"></canvas>\n</button>\n<span class=\"visually-hidden\" id=\"art-help\">Click or press Space to pause or play. Left and right arrows change shape. Double-click or press F to enlarge. Escape returns to the page.</span>";
  const find = selector => host.querySelector(selector);
  const sky = find('.sky'), canvas = find('canvas');
  const {sin,cos,sqrt,abs,floor,min,max,PI} = Math, TAU = PI*2;
  const columns = 1792, rows = 96, n = columns * rows;
  const HOLD = 10, MORPH = 3.60;
  const arr = (length=n) => new Float32Array(length);
  const sat = a=>a<0?0:a>1?1:a;
  const smooth = a=>a*a*(3-2*a);
  const fract = a=>a-floor(a);
  let seed = 53289;
  function rand(){
    seed = Math.imul(seed,1664525)+1013904223|0;
    return (seed>>>0)/4294967296;
  }
  const U=arr(), V=arr(), A=arr(), B=arr(), C=arr(), J=arr(), K=arr(), D=arr(), S=arr();
  for(let i=0;i<n;i++) {
    U[i]=(floor(i/rows)+rand())/columns;
    V[i]=(i%rows+rand())/rows;
    A[i]=rand(); B[i]=rand(); C[i]=rand();
    J[i]=(rand()+rand()+rand()-1.5);
    K[i]=(rand()+rand()+rand()-1.5);
    D[i]=.24+.68*rand();
    S[i]=.39+.45*rand();
  }
  const p=arr(n*5), q=arr(n*5), inter=arr(n*5), frozen=arr(n*5);
  function put(buf,i,x,y,size,opacity,tone=.12) {
    let k=i*5;
    buf[k+4]=tone;buf[k]=x;buf[k+1]=y;buf[k+2]=size;buf[k+3]=min(.97,max(0,opacity))*smooth(sat((.652-abs(y))*10))*smooth(sat((1-abs(x))*10));
  }

  // Value noise evaluated along each curtain, not independently per grain.
  const turbulence=Float32Array.from({length:1024},()=>rand()*2-1);
  const heightSample=arr(), thick=arr(), edgeFall=arr();
  for(let i=0;i<n;i++){
    heightSample[i]=-.34*Math.log(1-.954*V[i]);
    const v=abs(2*V[i]-1);
    thick[i]=v*v;
    edgeFall[i]=Math.exp(-5.2*v*v*v*v*v*v);
  }
  function noise(z){
    const j=floor(z),g=smooth(z-j);
    return turbulence[j&1023]*(1-g)+turbulence[(j+1)&1023]*g;
  }
  function wave(s,t) {
    return .62*noise(3.9*s+t*.105)+.24*noise(9.3*s-t*.16)+
      .105*noise(s*24.5+.21*t)+.046*noise(s*57-.26*t)+.018*noise(s*135+t*.19);
  }
  function aurora(out,t) {
    const pitch=.642+.014*sin(t*.36),cp=cos(pitch),sp=sin(pitch);
    for(let c=0;c<columns;c++){
      const near=(c%3!==1),s=2*(c+.5)/columns-1;
      const z=s+(near?13.3:7.9);
      const depth=1+.154*wave(z,t)+.081*cos(4.42*s+.44*t+(near?1.7:4.9));
      const dx=.154*(wave(z+.003,t)-wave(z-.003,t))/.006-.358*sin(4.42*s+.44*t+(near?1.7:4.9));
      const h=near?.644:.769;
      const x0=1.245*s;
      const base=cp*depth+sp*h;
      const tangent=abs(1.245*base-x0*dx*cp);
      const facing=.21+.49/(1+3.8*tangent*tangent/(.38+dx*dx));
      const drift=1.65*s-.136*t;
      const sheet=near?.71:.32;
      const bright=sheet*(.25+.92*facing)*(.8+.27*noise(5.2*z+t*.23)+.33*cos(3.4*drift+.7));
      const ray=max(.18,.84+.38*noise(z*77+t*.33)+.29*noise(274*z-t*.57)+.17*noise(537*z+t*.86));
      for(let i=c*rows;i<(c+1)*rows;i++){
        if(A[i]<.0026){
          const tw=.67+.3*cos(9*C[i]+t*(.41+B[i]));
          put(out,i,1.98*s,1.25*(V[i]-.5),.42+.9*B[i]**5,D[i]*tw*.62,.11);
          continue;
        }
        const veil=A[i]>.858;
        const v=heightSample[i];
        const alt=h+(veil?.027*J[i]:v*1.63+.014*K[i]);
        const dist=cp*depth+sp*alt;
        const x=(x0+(U[i]-.5-.5*s)*2.58)/dist+(veil?.025:.014+.038*v)*K[i];
        const y=(alt*cp-depth*sp)/dist-.18;
        const mask=smooth(sat((1-abs(x))/.32))*smooth(sat((.63-y)/.29));
        const intensity=bright*mask*(.52+.72*D[i]);
        if(veil){
          const diameter=1+4.2*B[i];
          put(out,i,x,y,diameter,intensity*.174/(.36+diameter*.54),.1);
        }else{
          const glow=(1-v)*(1-v)*(.45+.55*sat(v*45));
          put(out,i,x,y,.43+.39*B[i],intensity*ray*glow*1.21,.08+.12*B[i]);
        }
      }
    }
  }

  // Parametric cross sections on a 3D closed spine; the frame rotates
  // by half a turn. Interpolate both tangents, then light the actual normal.
  const strip=arr((columns+1)*6);
  function mobius(out,t) {
    const turn=.71+.14*sin(.27*t-.38), ca=cos(turn),sa=sin(turn);
    const tilt=.985+.05*sin(.35*t+.56),ct=cos(tilt),st=sin(tilt);
    const yaw=.26+.053*cos(.33*t),cy=cos(yaw),sy=sin(yaw);
    const phase=1.214+.058*t;
    function rotate(k,x,y,z){
      const right=x*ca-y*sa, up=x*sa+y*ca;
      const dep=z*cy-right*sy;
      strip[k]=right*cy+z*sy;
      strip[k+1]=up*ct+dep*st;
      strip[k+2]=dep*ct-up*st;
    }
    for(let c=0;c<=columns;c++){
      const a=TAU*c/columns+.057*t;
      const co=cos(a),si=sin(a), twist=a*.5+phase;
      const r=.302+.029*sin(2*a+.1*t);
      rotate(6*c,.648*co,.495*si,.134*sin(2*a+.83));
      rotate(6*c+3,r*co*cos(twist),r*si*cos(twist),r*sin(twist));
    }
    for(let c=0;c<columns;c++){
      const k=c*6,bx=strip[k],by=strip[k+1],bz=strip[k+2];
      const wx=strip[k+3],wy=strip[k+4],wz=strip[k+5];
      const tx=strip[k+6]-bx,ty=strip[k+7]-by,tz=strip[k+8]-bz;
      const dx=strip[k+9]-wx,dy=strip[k+10]-wy,dz=strip[k+11]-wz;
      const ax=ty*wz-tz*wy,ay=tz*wx-tx*wz,az=tx*wy-ty*wx;
      const nx=dy*wz-dz*wy,ny=dz*wx-dx*wz,nz=dx*wy-dy*wx;
      for(let i=c*rows;i<(c+1)*rows;i++){
        const v=2.54*(V[i]-.5),slip=U[i]*columns-c;
        const X=ax+v*nx,Y=ay+v*ny,Z=az+v*nz;
        const inv=1/sqrt(X*X+Y*Y+Z*Z);
        const dot=(-.43*X+.72*Y+.55*Z)*inv*(Z<0?-1:1);
        const dark=smooth(sat(.49-.57*dot));
        const rim=thick[i], stray=C[i]>.952;
        const h=(.0015+.052*rim)*J[i]*inv;
        const fuzz=.002+.017*rim+(stray?.085:0);
        const x=bx+v*wx+slip*(tx+v*dx)+h*X+fuzz*K[i];
        const y=by+v*wy+slip*(ty+v*dy)+h*Y+fuzz*J[i];
        const z=bz+v*wz+slip*(tz+v*dz)+h*Z;
        const zoom=.963/(1-.282*z);
        const prob=(.365+.525*dark)*edgeFall[i];
        const keep=smooth(sat((prob-A[i]+.042)/.084));
        const size=(.65+.485*B[i])*(1.13-.23*dark)*(1-.31*rim)*(1+.21*z);
        const tone=sat(.716-.67*dark+.16*(D[i]-.53));
        put(out,i,x*zoom+.042,y*zoom-.019,size,keep*(.74+.26*z)*(stray?.35:1),tone);
      }
    }
  }

  // An orbiting volume with a far-side upper image, a fainter secondary image
  // below the shadow, and a thin concentration near the photon orbit.
  const radius=arr(), speed=arr(), phase0=arr(), halo=arr(), amp=arr();
  for(let i=0;i<n;i++){
    const r=.286+.681*V[i]**1.15+.004*sin(176*V[i])+.004*cos(69*V[i]);
    radius[i]=r;
    speed[i]=.283/(r*sqrt(r));
    const stream=B[i]<.42;
    phase0[i]=stream?TAU*(Math.floor(A[i]*12)/12-.85*r)+J[i]*.23:U[i]*TAU;
    halo[i]=.265+.011*J[i]+.079*A[i]**3;
    amp[i]=smooth(sat((1.04-r)*3.1))*(.72+.36*B[i])*(.74+.26*cos(97*r)+.16*cos(185*r));
  }
  function hole(out,t) {
    const rot=.22+.065*sin(t*.35), cr=cos(rot),sr=sin(rot);
    const lean=.144+.025*sin(t*.48);
    for(let i=0;i<n;i++){
      const a=phase0[i]+speed[i]*t, cs=cos(a), sn=sin(a);
      let x,y,alpha,size;
      if(C[i]<.19) {
        const r=halo[i];
        x=r*cs; y=r*sn;
        alpha=(.62-.23*sn+.17*cs)*(1-.7*A[i]);
        size=.9;
      } else {
        const mist=C[i]>.93;
        const r=radius[i]+(mist?.057:.011)*J[i];
        const z=r*sn;
        x=r*cs;
        let jitter=(mist?.1:.007+.014*V[i])*K[i];
        y=lean*z+jitter;
        let gain=1;
        if(sn>0){
          const lens=.258+.086*V[i];
          const m=lens*lens-x*x;
          const arch=sqrt(.5*(m+sqrt(m*m+.000087)));
          y+=arch*smooth(min(1,sn*4.4));
          if(C[i]<.34) {y=-.87*y;gain=.52;}
          else {gain=1.1;}
        }
        alpha=amp[i]*(.94-.5*cs)*gain*(mist?.28:1)*(.38+.62*smooth(sat((r-.275)*22)));
        size=1.08+.14*cs-.13*sn;
      }
      put(out,i, x*cr-y*sr, x*sr+y*cr-.029, S[i]*size,D[i]*alpha,sat(.18+.21*cs+.04*sn+.056*J[i]));
    }
  }

  // A little depth around every neuron; links are particle streams too.
  const layers=[3,5,6,4,2],nodes=[],links=[];
  let base=0;
  for(let l=0;l<layers.length;l++){
    for(let j=0;j<layers[l];j++){
      const id=base+j;
      nodes.push({l,j,id,x0:(l-2)*.399, y0:((layers[l]-1)*.5-j)*.197, z0:rand()-.5});
      if(l<4) for(let k=0;k<layers[l+1];k++) {
        const key=links.length;
        links.push({l,id,key,from:id,to:base+layers[l]+k,
          curve:(rand()-.5)*.11, weight:.34+.68*rand(), lag:.17*rand(),
          route:(j*2+k+l)%3});
      }
    }
    base+=layers[l];
  }
  const dirsX=arr(),dirsY=arr(),nodeR=arr(),idMap=new Uint16Array(n),classification=new Uint8Array(n);
  for(let i=0;i<n;i++) {
    const node=A[i]<.42;
    classification[i]=node?0:A[i]<.79?1:2;
    idMap[i]=node?floor(U[i]*nodes.length):floor(U[i]*links.length);
    const phi=TAU*C[i],v=V[i];
    const r=B[i]<.12?.047+.004*J[i]:.025*sqrt(-2*Math.log(1-.998*v));
    dirsX[i]=cos(phi);dirsY[i]=sin(phi);nodeR[i]=r;
  }
  function network(out,t) {
    const clock=t/3.82, cycle=floor(clock), step=fract(clock)*5.15-.16;
    const ready=smooth(sat((t+.32)*4));
    for(const o of nodes) {
      const d=.032*sin(t*.74+o.l*.87)+.027*o.z0;
      o.x=o.x0+d*(.38+o.y0)+.009*cos(t*.78+o.id*2.4);
      o.y=o.y0+.009*sin(t*.96+o.id*3.26)+.018*sin(.7*t+o.l);
      const beat=abs(step-o.l-.02);
      o.hot=ready*smooth(sat(1-min(beat,5.15-beat)*2.1));
      const spin=t*(.44+.22*o.z0)+o.id;
      o.cr=cos(spin);o.sr=sin(spin);
    }
    for(const e of links) {
      const a=nodes[e.from], b=nodes[e.to];
      e.x=a.x;e.y=a.y;e.dx=b.x-a.x;e.dy=b.y-a.y;
      const len=sqrt(e.dx*e.dx+e.dy*e.dy);
      e.pad=.053/len;
      e.nx=-e.dy/len;e.ny=e.dx/len;
      e.offset=.26*sin(t*1.48+e.key*2.4);
      e.front=(step-e.l-e.lag)*1.29;
      e.hit=e.front>-.12 && e.front<1.40;
      e.prominent=(e.route+cycle)%3===0;
      e.energy=e.hit?ready*(e.prominent?1:.29):0;
    }
    for(let i=0;i<n;i++) {
      if(classification[i]===0) {
        const o=nodes[idMap[i]],r=nodeR[i]*(1+.24*o.hot);
        const x=dirsX[i]*o.cr-dirsY[i]*o.sr,y=dirsX[i]*o.sr+dirsY[i]*o.cr;
        const shade=(B[i]<.12?.55:.34)+.41*o.hot;
        put(out,i,o.x+x*r,o.y+y*r,S[i]*(1+.23*o.hot),D[i]*shade,sat(.14+.17*y-.12*o.hot+.11*B[i]));
      } else {
        const e=links[idMap[i]],packet=classification[i]===2;
        // The trace never wraps from the last neuron to the first. A pulse
        // entrains nearby grains, then leaves them drifting along their path.
        const v=V[i]+V[i]*(1-V[i])*e.offset;
        const behind=e.front-v;
        const lit=packet?e.energy*smooth(sat((behind+.067)*13))*smooth(sat(1.12-behind*3.2)):0;
        const drift=lit*(behind-.042)*.62;
        const u=e.pad+(v+drift)*(1-2*e.pad);
        const w=4*u*(1-u)*e.curve+(.005+.005*lit)*K[i];
        const x=e.x+u*e.dx+w*e.nx, y=e.y+u*e.dy+w*e.ny;
        const intensity=(packet?.115:.27)*e.weight+1.55*lit;
        put(out,i,x,y,(.79+1.29*lit)*S[i],D[i]*intensity,.24-.19*lit);
      }
    }
  }
  // Original astronomical dial. The letter skeletons follow the Elder Futhark
  // chart at https://commons.wikimedia.org/wiki/File:Runic_letters_elder_futhark.svg
  // Four compass stations follow the composition in the 1572 manuscript:
  // https://commons.wikimedia.org/wiki/File:Key_of_Solomon_magic_circle.jpg
  function makeSeal() {
    const paths=[];
    let group=0,total=0;
    function segment(a,b,gain=1,width=1,tag=-1){
      const dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy);
      if(len<.00001)return;
      total+=len*gain;
      paths.push({ax:a[0],ay:a[1],dx,dy,group,width,tag,end:total});
    }
    const polar=(r,a)=>[r*sin(a),r*cos(a)];
    function ring(r,gain=1,width=1,cx=0,cy=0,from=0,to=TAU) {
      const steps=Math.max(16,Math.ceil(r*380*(to-from)/TAU));
      let prev=[cx+r*sin(from),cy+r*cos(from)];
      for(let j=1;j<=steps;j++) {
        const a=from+(to-from)*j/steps,b=[cx+r*sin(a),cy+r*cos(a)];
        segment(prev,b,gain,width);prev=b;
      }
    }
    function kite(a,r,h,w,gain=1){
      const pt=polar(r,a),sx=w*cos(a),sy=-w*sin(a);
      for(const sign of [-1,1]){
        const wing=[pt[0]+sign*sx,pt[1]+sign*sy];
        segment(polar(r-h,a),wing,gain);segment(wing,polar(r+h,a),gain);
      }
    }
    // The outer scale is fixed to a slower frame than the letters.
    ring(.539,1,.96);ring(.53,.45,1.3);
    for(let k=0;k<144;k++){
      const a=k*TAU/144,major=k%6===0;
      segment(polar(.552,a),polar(major?.581:.561,a),major?.9:.56);
    }
    for(let k=0;k<4;k++){
      const a=k*PI/2;
      kite(a,.558,.064,.018,1.05);
      const [x,y]=polar(.57,a+PI*.25);
      ring(.021,.9,1,x,y);ring(.009,.68,1,x,y);
    }
    // A compact monoline alphabet on a 4 by 6 grid.
    group=1;
    const letters=[
      '1610 1240 1442','06004246','2620 214324','060042 0244',
      '0600310346 033135','401346','0046 0640','06004204',
      '0006 4046 0145','2026 0145','2026','002204 422446',
      '062020 202642','0602424046 0444','2026 002340','4043040646',
      '2620 032043','060032033506','0600234046','06004440 4004',
      '060042','0220422602','0006464006 0046','064220022446'
    ];
    // Read each pair of digits as the x/y coordinates of a pen vertex.
    for(let j=0;j<24;j++){
      const a=j*TAU/24;
      function glyph(x,y){
        const r=.472+(.5-y/6)*.063;
        return polar(r,a+(x-2)*.022);
      }
      for(const stroke of letters[j].split(' ')){
        for(let k=2;k<stroke.length;k+=2)
          segment(glyph(+stroke[k-2],+stroke[k-1]),glyph(+stroke[k],+stroke[k+1]),1.28,.99,j);
      }
      const [x,y]=polar(.472,a+PI/24);
      ring(.004,.85,1,x,y);
    }
    ring(.42,.94);ring(.411,.42,1.24);
    // Two inscribed triangles with small faceted stations at their tips.
    group=2;
    for(let k=0;k<6;k++){
      const a=k*TAU/6;
      const [x,y]=polar(.362,a);
      const a0=polar(.362,a), a1=polar(.362,a+TAU/3);
      const inset=h=>[a0[0]*(1-h)+a1[0]*h,a0[1]*(1-h)+a1[1]*h];
      segment(inset(.043),inset(.957),.95,1.05);
      ring(.027,1,.9,x,y);ring(.008,.9,1.2,x,y);
      ring(.309,.68,.91,0,0,a+.225,a+TAU/6-.225);
      kite(a+TAU/12,.309,.04,.011,.99);
    }
    group=3;
    ring(.175,.82);ring(.159,.52);
    for(let k=0;k<8;k++){
      const a=k*PI/4;
      const tip=polar(k%2?.103:.151,a),v=polar(.032,a+PI/8);
      segment(tip,v,1.65,1.1);segment(tip,polar(.032,a-PI/8),1.65,1.1);
      segment(polar(.016,a),tip,.65,1.4);
    }
    ring(.018,1.85,1.8);
    group=4;
    // Distant traces form a lightweight, broken orbital halo.
    for(let j=0;j<6;j++){
      const a=j*TAU/6;ring(.587,.26,1.4,0,0,a+.16,a+.78);
    }
    const x=arr(),y=arr(),phase=arr(),ink=arr(),band=new Uint8Array(n),scatter=arr();
    for(let i=0;i<n;i++){
      const target=rand()*total;
      let lo=0,hi=paths.length-1;
      while(lo<hi){
        const mid=(lo+hi)>>1;
        if(paths[mid].end<target)lo=mid+1;else hi=mid;
      }
      const seg=paths[lo],w=rand();
      const posX=seg.ax+seg.dx*w,posY=seg.ay+seg.dy*w;
      let grain=rand(),cloud=grain>.86,free=grain>.955;
      const jitter=seg.width*(grain<.58?.0023:cloud?.033:.0077);
      x[i]=free?1.86*(U[i]-.5):posX+jitter*J[i];
      y[i]=free?1.22*(B[i]-.5):posY+jitter*K[i];
      phase[i]=seg.tag>=0?seg.tag/24:fract(Math.atan2(posX,posY)/TAU+1);
      band[i]=free?5:seg.group;
      ink[i]=grain<.58?.69:cloud?.13:.225;
      scatter[i]=cloud?1:0;
    }
    return {x,y,band,phase,ink,scatter};
  }
  const seal=makeSeal();
  const rw=[0,0,0,0,0],rh=[0,0,0,0,0],bloom=[0,0,0,0,0];
  function runes(out,t){
    const a=.127*t;
    const clock=[-.25*a,a,-1.52*a+.16,.17*a,.63*a];
    const focus=.5+.5*cos(t*2);
    for(let k=0;k<5;k++){
      const expand=smooth(sat((t+[.24,.53,1,1.6,.1][k])/1.65));
      const rad=.82+.18*expand+.011*cos(1.1*t-k*.77);
      rw[k]=rad*cos(clock[k]);rh[k]=rad*sin(clock[k]);
      bloom[k]=.2+.8*expand;
    }
    const pass=fract(t*.23),tilt=.076*sin(t*.56),depth=.965+.025*cos(t*.63);
    for(let i=0;i<n;i++){
      const g=seal.band[i],u=seal.phase[i],f=seal.scatter[i];
      if(g===5){
        const x=seal.x[i]+.018*sin(t*.39+C[i]*6);
        const y=seal.y[i]+.025*cos(t*.42+V[i]*6);
        const envelope=smooth(sat((1-abs(x))/.41))*smooth(sat((.61-abs(y))/.22));
        put(out,i,x,y,S[i]*(A[i]>.965?2.1:.72),envelope*(.072+.34*A[i]**9),.18);
        continue;
      }
      const x0=seal.x[i],y0=seal.y[i];
      const delta=abs(pass-u);
      const pulse=smooth(sat(1-min(delta,1-delta)*7));
      const wake=g===1?smooth(sat((t-u*2.15+.04)*2.5)):bloom[g];
      const flare=g===3?focus:pulse;
      const burst=1+f*(.19*flare+.12*D[i]);
      const x=(x0*rw[g]+y0*rh[g])*burst, y=(y0*rw[g]-x0*rh[g])*burst;
      const d=1+.073*y;
      const size=(.76+.46*S[i])*(f?1.39:.79)*(1+.32*flare);
      const strength=seal.ink[i]*D[i]*(.014+.986*wake)*(.64+.92*flare);
      put(out,i,(x+y*tilt)*d,y*depth*d-.012,size,strength,.23-.17*flare);
    }
  }

  // The spiral pattern turns more slowly than the individual stars.
  // Keep the stellar populations and ragged dust lanes fixed between frames.
  function makeGalaxy(){
    const orbit=arr(), theta=arr(), omega=arr(), height=arr(), flux=arr(), diam=arr();
    for(let i=0;i<n;i++){
      const u=U[i], v=V[i], b=B[i], j=J[i], k=K[i], s=S[i], d=D[i];
      let r=0, a=TAU*v, z=0, size=s, gain=0, rate=0;
      if(C[i]<.024){
        // A few nearer stars across the entire field, with slow parallax.
        orbit[i]=1.98*(u-.5);height[i]=1.29*(v-.5);
        diam[i]=.32+.48*d+1.27*b**17;flux[i]=.09+.61*b**6;continue;
      }
      if(C[i]<.151){
        const h=sqrt(-2*Math.log(1-.9998*u));
        r=h*(.016+.213*b**1.28);
        z=(.023+.115*b)*j;
        rate=.26+.18/(.43+r);
        gain=(.23+.77*d)*(.73-.44*b);
        size=.39+.53*s+.41*(1-b)**4;
        if(v<.10){size=2.7+3.8*d;gain*=.048;}
      }else if(C[i]<.32){
        // A diffuse disk under the arms.
        r=.367*sqrt(-2*Math.log(1-.995*u));
        z=(.048+.12*b**4)*k;
        rate=.043+.132/(.22+r);
        size=.35+.47*s+.73*d**8;
        gain=(.18+.55*d)*(.88-.50*r);
      }else{
        // Two long arms split into shorter spurs, with intermittent clusters.
        const arm=v<.5?0:1, w=2*v-arm, main=w<.78;
        const h=arm*17.1+(main?0:6.7);
        r=.088+.97*(.17*u+.83*u**.82);
        const knots=.58*noise(16*r+h)+.32*noise(41*r+h)+.17*noise(109*r+h);
        const waviness=.095*noise(12*r+h)+.043*noise(34*r+h)+.019*noise(87*r+h);
        const ridge=b<.38, cloud=b>.82;
        const pitch=3.09+.14*arm;
        const spread=(1-.47*knots)*(ridge?.126:cloud?.65:.254);
        const lane=ridge?-.07:b<.64?.29:-.33;
        const spur=main?0:1.11+.43*sin(5.45*r+arm)+.29*r;
        a=PI*arm+.10-pitch*Math.log((r+.066)/.64)+.21*arm+spur+
          waviness+lane+spread*j*(1+.075/r);
        r+=(.003+.018*r+(cloud?.041:0))*k;
        z=(.014+.026*r+(cloud?.082:0))*k;
        const edge=smooth(sat((1.04-r)/.37))*smooth(sat((r-.075)/.125));
        const light=.79+.68*knots+.18*cos(24*r+h);
        gain=(main?1:.68)*(ridge?.72:cloud?.40:.67)*light*(.32+.73*d)*edge;
        size=.34+.64*s+.98*d**15;
        rate=.079+.036/(.28+r)+.009*j;
        // Nebulosity and young stellar associations follow the pattern speed.
        if(w<.095){
          const knot=floor(62*u), v0=8.34+3.15*knot+arm*218;
          const u0=(knot+.5+.43*noise(v0))/62;
          const r0=.15+.75*u0, scale=.48+.62*(1+noise(v0+3));
          const phi=PI*arm+.1-pitch*Math.log((r0+.066)/.64)+.21*arm+.26*noise(v0+9);
          r=r0+.016*scale*j;
          a=phi+.036*scale*k/r0;
          z=.011*scale*(b-.5);
          rate=.079+.036/(.28+r0);
          const haze=d>.69;
          size=haze?2.1+1.65*b:.56+1.06*b;
          gain=(haze?.058:.67)*(.36+.66*d)*(.48+.51*noise(v0+16))*smooth(sat((1-r0)*4));
        }
      }
      orbit[i]=r;theta[i]=a;omega[i]=rate;height[i]=z;
      flux[i]=gain;diam[i]=size;
    }
    return {orbit,theta,omega,height,flux,diam};
  }
  const stars=makeGalaxy();
  // Near-field pinpoints have a small diffraction cross made of the same grains.
  const foreground=[[-.67,.37,1.0],[.57,-.32,.82],[-.42,-.43,.55],
    [.27,.48,.63],[.84,.09,.5],[-.85,-.21,.41],[.21,-.16,.45]];
  function galaxy(out,t){
    const {orbit,theta,omega,height,flux,diam}=stars;
    const tilt=.635+.072*sin(.34*t-.18), ct=cos(tilt),st=sin(tilt);
    const bank=.30+.052*cos(.29*t), cr=cos(bank),sr=sin(bank);
    const grains=112;
    for(let l=0;l<foreground.length;l++){
      const [x,y,weight]=foreground[l];
      const pulse=.77+.23*cos(t*(.84+.049*l)+l*2.85);
      const cx=x+.011*sin(.24*t+l), cy=y-.009*cos(.32*t+l);
      for(let i=l*grains;i<(l+1)*grains;i++){
        const point=i%grains, dx=((point%44+.5)/22-1)*weight*pulse;
        if(point>=88){
          put(out,i,cx+.012*J[i],cy+.012*K[i],(2.2+7*D[i])*weight,.039*pulse,.13);
        }else{
          const long=point<44, h=.048*dx, w=.0011*J[i]*(1-.65*abs(dx));
          put(out,i,cx+(long?w:.87*h),cy+(long?h:w),.67+.35*C[i],.76*(1-abs(dx)/weight)**2*pulse,.01);
        }
      }
    }
    for(let i=grains*foreground.length;i<n;i++){
      const r=orbit[i],z=height[i];
      if(omega[i]===0){
        const tw=.70+.30*sin(27*A[i]+t*(.58+D[i]));
        const edge=smooth(sat((1-abs(r))/.25))*smooth(sat((.65-abs(z))/.18));
        put(out,i,r+.012*cos(.24*t+B[i]),z+.009*sin(.32*t+A[i]),diam[i],flux[i]*tw*edge,.07);
        continue;
      }
      const a=theta[i]+omega[i]*t, X=r*cos(a),Y=r*sin(a);
      const y=Y*st+z*ct, depth=Y*ct-z*st;
      const zoom=.994/(1+.094*depth);
      const shine=diam[i]>.92?.87+.26*cos(13*A[i]+t*(.8+B[i])):1;
      const tone=.055+.12*B[i]+.11*depth;
      put(out,i,(X*cr-y*sr)*zoom,(X*sr+y*cr)*zoom,diam[i]*zoom,flux[i]*shine*(1-.27*depth),max(.01,tone));
    }
  }

  const fields=[aurora,mobius,hole,network,runes,galaxy];
  const galaxyId=fields.indexOf(galaxy);

  // Match the two poses in screen space. Multiple projection angles avoid
  // visible straight seams between slices. Every destination is used once.
  const countGroups=32, groupSize=n/countGroups, stripes=16;
  const members=new Uint32Array(n), toIndex=new Uint32Array(n);
  const ordA=new Uint32Array(groupSize),ordB=new Uint32Array(groupSize);
  const bins=new Uint32Array(768), ranks=new Uint16Array(n);
  const first=new Uint32Array(groupSize),xs=new Uint16Array(groupSize);
  const stagger=arr(),bendX=arr(),bendY=arr();
  for(let i=0;i<n;i++){
    const slot=floor(rand()*(i+1));
    members[i]=members[slot];members[slot]=i;
  }
  function prefix(size,offset){
    for(let r=0;r<size;r++){const amount=bins[r];bins[r]=offset;offset+=amount;}
  }
  function sortSlice(buf,base,angle,out) {
    const cx=cos(angle),cy=sin(angle);
    bins.fill(0);
    for(let j=0;j<groupSize;j++){
      const i=members[base+j],k=i*5;
      const x=buf[k],y=buf[k+1];
      const a=min(767,max(0,384+301*(cx*x+cy*y)))|0;
      xs[j]=a;
      ranks[i]=min(255,max(0,128+101*(cx*y-cy*x)))|0;
      bins[a]++;
    }
    prefix(768,0);
    for(let j=0;j<groupSize;j++)first[bins[xs[j]]++]=members[base+j];
    const span=groupSize/stripes;
    for(let j=0;j<groupSize;j+=span){
      bins.fill(0,0,256);
      for(let k=j;k<j+span;k++)bins[ranks[first[k]]]++;
      prefix(256,j);
      for(let k=j;k<j+span;k++){
        const i=first[k];out[bins[ranks[i]]++]=i;
      }
    }
  }
  // A live surface coasts as it leaves; the next surface reaches its regular
  // speed when the transition finishes. Both temporal tangents are preserved.
  const coast=u=>MORPH*.25*(1-(1-u)**4);
  function* plan(a,b,source,target){
    const spiral=target===galaxyId||source===galaxyId;
    const turn=spiral?.52:target===2?.32:source===2?.31:target===4?-.29:source===4?-.19:.06;
    const spin=spiral?.18:target===2||source===2 ? .21 : target===4||source===4 ? -.22 : .11;
    for(let g=0;g<countGroups;g++){
      const theta=((g+.5)/countGroups-.5)*1.38;
      sortSlice(a,g*groupSize,theta-turn*.5,ordA);
      sortSlice(b,g*groupSize,theta+turn*.5,ordB);
      for(let j=0;j<groupSize;j++)toIndex[ordA[j]]=5*ordB[j];
      if(g%4===3)yield;
    }
    for(let i=0;i<n;i++){
      if(i&&i%32768===0)yield;
      const k=5*i,l=toIndex[i];
      const ax=a[k], ay=a[k+1], bx=b[l], by=b[l+1];
      const dx=bx-ax,dy=by-ay, x=.5*(ax+bx), y=.5*(ay+by);
      const r=sqrt(x*x+y*y);
      const wave=target===galaxyId?(.51-r)*1.58:source===galaxyId?.60*x-.85*y:target===4?(.435-r)*2.05:target===2?.69*y-.57*x:
                 target===3?-.92*x:source===4?.86*x:-.86*x-.45*y;
      stagger[i]=max(-.83,min(.83,wave+.078*J[i]+.060*K[i]));
      const curve=spin+.046*K[i];
      const w=sin(4.1*x+1.7*y+source*1.8);
      bendX[i]=-dy*curve+.033*w+.003*J[i];
      bendY[i]=dx*curve+.046*w+.004*K[i];
    }
  }
  const carryX=arr(),carryY=arr();
  function morph(a,b,out,u,interrupted,softEdges){
    const lead=u*(1-u);
    const momentum=interrupted?u*MORPH*Math.exp(-5.5*u*MORPH):0;
    for(let i=0;i<n;i++){
      const k=i*5,l=toIndex[i],v=u+stagger[i]*lead;
      const m=v*v*v*(10+v*(-15+6*v)), inv=1-m, arc=4*m*inv;
      const x=inv*(a[k]+momentum*carryX[i])+m*b[l]+arc*bendX[i];
      const y=inv*(a[k+1]+momentum*carryY[i])+m*b[l+1]+arc*bendY[i];
      const sa=a[k+2], sb=b[l+2], size=sa*inv+sb*m;
      out[k]=x;out[k+1]=y;
      out[k+2]=size;
      out[k+4]=a[k+4]*inv+b[l+4]*m;
      const alpha=(a[k+3]*inv*sa+b[l+3]*m*sb)/max(.01,size);
      const feather=softEdges?smooth(sat((1-abs(x))/.14))*smooth(sat((.65-abs(y))/.10)):1;
      out[k+3]=alpha*(1-.12*arc)*(1-arc*(1-feather));
    }
  }
  function prepare(source,target,start,fromHold=false){
    if(!fromHold)fields[source](p,start+coast(.5));
    fields[target](q,-coast(.5));
    const steps=plan(fromHold?frozen:p,q,source,target);
    while(!steps.next().done) { /* manual switch */ }
  }
  function transit(source,target,start,u,fromHold=false){
    if(!fromHold)fields[source](p,start+coast(u));
    fields[target](q,-coast(1-u));
    morph(fromHold?frozen:p,q,inter,u,fromHold,source===galaxyId || target===galaxyId);
    return inter;
  }

  // Prepare the upcoming automatic route in short slices while the old
  // surface is still playing. The hold itself uses only p.
  function* upcoming(source,target,start){
    fields[source](inter,start+coast(.5)); yield;
    fields[target](q,-coast(.5)); yield;
    yield* plan(inter,q,source,target);
  }

  // One transparent point pass. The paper and the type remain ordinary HTML.
  let gl=canvas.getContext('webgl',{alpha:true,preserveDrawingBuffer:false,antialias:false,depth:false});
  let program,stream,inkLoc,scLoc,ptrLoc,pulseLoc,c2d;
  let pulseStart=-Infinity, tapX=0, tapY=0;
  const PULSE_MS=780;
  const px=[3,3,0];
  function setup(){
    if(!gl){c2d=canvas.getContext('2d');return;}
    function shader(kind,code){
      const sh=gl.createShader(kind);
      gl.shaderSource(sh,code);gl.compileShader(sh);
      if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));
      return sh;
    }
    program=gl.createProgram();
    gl.attachShader(program,shader(gl.VERTEX_SHADER,
      'attribute vec4 a; attribute float shade; uniform vec3 scale,ptr,pulse; varying float amount,tone;'+
      'void main(){ vec2 p=a.xy; vec2 diff=p-ptr.xy;'+
      'p+=diff*(.31*ptr.z*exp(-dot(diff,diff)*28.));'+
      'if(pulse.z<1.){vec2 delta=p-pulse.xy;float d=length(delta);'+
      'float t=pulse.z;float edge=(d-.64*t*(2.-t))/(.047+.066*t);'+
      'float push=.055*smoothstep(0.,.09,t)*(1.-t)*(1.-t)*exp(-edge*edge);'+
      'p+=delta*(push/max(.01,d));}'+
      'gl_Position=vec4(p.x,p.y*scale.x,0.,1.);'+
      'gl_PointSize=max(1.,a.z*scale.y);amount=a.w*scale.z;tone=shade;}'));
    gl.attachShader(program,shader(gl.FRAGMENT_SHADER,
      'precision mediump float; varying float amount,tone;uniform vec3 ink;'+
      'void main(){float r=length(gl_PointCoord-.5);'+
      'float paper=ink.r>.5?.09:.982;gl_FragColor=vec4(mix(ink,vec3(paper),tone),amount*(1.-smoothstep(.19,.5,r)));}'));
    gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);
    inkLoc=gl.getUniformLocation(program,'ink');
    scLoc=gl.getUniformLocation(program,'scale');
    ptrLoc=gl.getUniformLocation(program,'ptr');
    pulseLoc=gl.getUniformLocation(program,'pulse');
    stream=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,stream);
    gl.bufferData(gl.ARRAY_BUFFER,p.byteLength,gl.DYNAMIC_DRAW);
    const attr=gl.getAttribLocation(program,'a');
    gl.enableVertexAttribArray(attr);gl.vertexAttribPointer(attr,4,gl.FLOAT,false,20,0);
    const tone=gl.getAttribLocation(program,'shade');
    gl.enableVertexAttribArray(tone);gl.vertexAttribPointer(tone,1,gl.FLOAT,false,20,16);
    gl.enable(gl.BLEND);
    gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
  }
  setup();
  let wide=1, high=1;
  function sizeCanvas(){
    const rect=sky.getBoundingClientRect();
    const dpr=min(2.45,max(2,devicePixelRatio||1),2300/max(1,rect.width));
    wide=canvas.width=max(1,Math.round(rect.width*dpr));
    high=canvas.height=max(1,Math.round(rect.height*dpr));
    if(gl)gl.viewport(0,0,wide,high);
  }
  function paint(buf){
    const dark=document.documentElement.dataset.theme==='dark';
    const scale=wide/600;
    const t=sat((performance.now()-pulseStart)/PULSE_MS);
    if(gl){
      gl.clear(gl.COLOR_BUFFER_BIT);
      if(dark) gl.uniform3f(inkLoc,.986,.977,.948);
      else gl.uniform3f(inkLoc,.094,.097,.096);
      gl.uniform3f(scLoc,wide/high,1.99*scale,1.0);
      gl.uniform3f(ptrLoc,px[0],px[1],px[2]);
      gl.uniform3f(pulseLoc,tapX,tapY,t);
      gl.bufferSubData(gl.ARRAY_BUFFER,0,buf);
      gl.drawArrays(gl.POINTS,0,n);
    } else {
      c2d.clearRect(0,0,wide,high);
      c2d.fillStyle=dark?'#f9f8ee':'#0c0c0b';
      for(let k=0;k<buf.length;k+=5){
        const d=buf[k+2]*scale*1.22;
        c2d.globalAlpha=buf[k+3]*(1-buf[k+4]);
        let x=buf[k],y=buf[k+1];
        if(t<1){
          const dx=x-tapX,dy=y-tapY,r=sqrt(dx*dx+dy*dy);
          const edge=(r-.64*t*(2-t))/(.047+.066*t);
          const push=.055*smooth(sat(t/.09))*(1-t)**2*Math.exp(-edge*edge)/max(.01,r);
          x+=dx*push;y+=dy*push;
        }
        c2d.fillRect((x+1)*wide*.5-d*.5,high*.5-y*wide*.5-d*.5,d,d);
      }
    }
  }

  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let paused=reduced.matches, visible=true, current=galaxyId, next=-1, clock=0, age=0, mixAge=0;
  let originTime=0, last=0,raf=0,live=true,hovering=false,takeSnapshot=false,drawn=p;
  const dur=()=>reduced.matches ? .01 : MORPH;
  const labels=['Aurora','Möbius strip','Black hole','Neural network forward pass','Runic circle','Galaxy'];
  const labelsZh=['极光','莫比乌斯环','黑洞','神经网络前向传播','符文阵','银河'];
  const help=find('#art-help'), instructions=help.textContent;
  const chinese=()=>document.documentElement.lang.startsWith('zh');
  function localize(){
    help.textContent=chinese()?'点击或按空格键暂停或播放，左右方向键切换形状。双击或按 F 放大，按 Esc 返回。':instructions;
    if(host.classList.contains('focused'))host.setAttribute('aria-label',chinese()?'粒子动画':'Particle studies');
    mark();
  }
  const offsets=fields.map(()=>0);
  function mark(){
    const chosen=next<0?current:next;
    sky.setAttribute('aria-label',chinese()?labelsZh[chosen]+(paused?' 播放':' 暂停'):labels[chosen]+(paused?' Play':' Pause'));
    host.dataset.phase=next<0?'hold':'morph';
    host.dataset.motif=String(chosen);
  }
  let pending=null,planned=-1;
  const sample=arr(n*5);
  function redirect(){
    // A second click carries forward the outgoing particles' velocity.
    sample.set(inter);
    const step=Math.max(1e-5,Math.min(.014,mixAge));
    transit(current,next,originTime,sat((mixAge-step)/dur()),takeSnapshot);
    for(let i=0,k=0;i<n;i++,k+=5){
      carryX[i]=(sample[k]-inter[k])/step;
      carryY[i]=(sample[k+1]-inter[k+1])/step;
    }
    frozen.set(sample);
    inter.set(sample);
  }
  function select(id,automatic=false){
    if(id===(next<0?current:next))return;
    if(next>=0)redirect();
    takeSnapshot=next>=0;
    const ready=automatic&&planned===id;
    pending=null; planned=-1;
    mixAge=0;age=0;
    if(paused) {
      current=id;next=-1;takeSnapshot=false;
      offsets[id]=-clock+(id===3?1.17:id===4?3:0);
    }else{
      originTime=clock+offsets[current];
      next=id;offsets[id]=-clock-dur();
      if(!ready)prepare(current,id,originTime,takeSnapshot);
    }
    mark();request();
  }
  function request(){
    if(visible&&live&&!document.hidden&&!raf)raf=requestAnimationFrame(tick);
  }
  function render(){
    if(next>=0)drawn=transit(current,next,originTime,sat(mixAge/dur()),takeSnapshot);
    else {fields[current](p,clock+offsets[current]);drawn=p;}
    paint(drawn);

  }
  function tick(now){
    raf=0;
    if(!live||document.hidden||!visible)return;
    if(last&&!paused&&now-last<13){request();return;}
    const dt=last?min(.08,(now-last)*.001):0;last=now;
    if(!paused)clock+=dt;
    if(next>=0&&!paused){
      mixAge+=dt;
      if(mixAge>=dur()){
        current=next;next=-1;takeSnapshot=false;age=0;mark();
      }
    }else if(!paused) {
      age+=dt;
      const after=(current+1)%fields.length;
      if(age>=HOLD)select(after,true);
      else if(age>=HOLD-1.55 && planned<0){
        if(!pending)pending=upcoming(current,after,clock+offsets[current]+HOLD-age);
        if(pending.next().done){planned=after;pending=null;}
      }
    }
    // The click wave uses wall time even as the main animation comes to rest.
    const waving=now-pulseStart<PULSE_MS;
    if(!paused||waving)px[2]+=((hovering&&!paused?1:0)-px[2])*.13;
    else px[2]=0;
    render();
    if(!paused||waving)request();else last=0;
  }
  function toggle(){
    paused=!paused;
    last=0;
    mark();request();
  }
  function zoom(){
    pulseStart=-Infinity;
    hovering=false;px[2]=0;
    const open=host.classList.toggle('focused');
    sky.setAttribute('aria-expanded',String(open));
    if(open){
      host.setAttribute('role','dialog');host.setAttribute('aria-modal','true');
      host.setAttribute('aria-label',chinese()?'粒子动画':'Particle studies');
    }else{
      host.removeAttribute('role');host.removeAttribute('aria-modal');host.removeAttribute('aria-label');
    }
    sky.focus({preventScroll:true});
    sizeCanvas();render();
  }
  const events=new AbortController();
  const on=(el,type,fn)=>el.addEventListener(type,fn,{signal:events.signal});
  mountSight(sky,events.signal);
  on(sky,'click',e=>{
    if(e.detail>0&&!reduced.matches){
      const rect=canvas.getBoundingClientRect();
      tapX=2*(e.clientX-rect.left)/rect.width-1;
      tapY=(rect.height-2*(e.clientY-rect.top))/rect.width;
      pulseStart=performance.now();
    }
    toggle();
  });
  on(sky,'dblclick',zoom);
  on(host,'keydown',e=>{
    if(e.altKey||e.metaKey||e.ctrlKey)return;
    if(e.key==='Escape'&&host.classList.contains('focused')){e.preventDefault();zoom();}
    if(e.key.toLowerCase()==='f'&&!e.repeat){e.preventDefault();zoom();}
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
      const idx=((next>=0?next:current)+(e.key==='ArrowLeft'?fields.length-1:1))%fields.length;
      e.preventDefault();select(idx);
    }
    if(e.key==='Tab'&&host.classList.contains('focused'))e.preventDefault();
  });
  on(canvas,'pointermove',e=>{
    if(e.pointerType==='touch'||paused||reduced.matches)return;
    const r=canvas.getBoundingClientRect();
    px[0]=2*(e.clientX-r.left)/r.width-1;
    px[1]=(r.height-2*(e.clientY-r.top))/r.width;
    hovering=true;
  });
  on(canvas,'pointerleave',()=>{hovering=false;});
  on(canvas,'webglcontextlost',e=>{e.preventDefault();live=false;});
  on(canvas,'webglcontextrestored',()=>{setup();sizeCanvas();live=true;last=0;request();});
  on(document,'visibilitychange',()=>{last=0;request();});
  const locale=new MutationObserver(localize);
  locale.observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
  const theme=new MutationObserver(request);
  theme.observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
  const resize=new ResizeObserver(()=>{sizeCanvas();request();});
  resize.observe(sky);
  const view=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;last=0;request();});
  view.observe(host);
  localize();sizeCanvas();request();
  return ()=>{
    live=false;
    events.abort();locale.disconnect();theme.disconnect();resize.disconnect();view.disconnect();cancelAnimationFrame(raf);
    if(gl){gl.deleteBuffer(stream);gl.deleteProgram(program);}
    host.replaceChildren();
  };
}
