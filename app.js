// Draws three networks from the terms-*.js files and rotates between them. No libraries.
(()=>{
const $=i=>document.getElementById(i),TAU=Math.PI*2,still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const other=(e,n)=>e.a===n?e.b:e.a,outs=n=>n.links.filter(e=>e.a===n);
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
const add=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],unit=v=>{const r=Math.hypot(...v)||1;return v.map(x=>x/r)},rv=()=>unit([rnd()-.5,rnd()-.5,rnd()-.5]),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const PIECES=[3,3,2,2],K=20,fog=document.createElement('canvas'),fx=fog.getContext('2d');
const tint=(c,k)=>'#'+[1,3,5].map((i,q)=>Math.round(parseInt(c.slice(i,i+2),16)*(1-k)+[235,232,225][q]*k).toString(16).padStart(2,'0')).join(''),shade=(c,k)=>'#'+[1,3,5].map(i=>Math.round(parseInt(c.slice(i,i+2),16)*k).toString(16).padStart(2,'0')).join('');
// The network on show: its groups, terms (N), connections (E) and drawing style (KIND).
const FULL=26; // Seconds for a network to grow to full size
let G,N,by,E,FAR,busy,KIND,GROUPS,glow={},cur=0;
// A network is worked out in small steps (each yield is a place to pause), so that the page keeps moving meanwhile.
function* build(w){
seed=7;GROUPS=w.groups;KIND=w.id;
G=Object.fromEntries(GROUPS.map(([id,name,color,about,icon])=>[id,{id,name,color,about,icon,pale:tint(color,.62),mid:tint(color,.25),dark:shade(color,.5),deep:shade(color,.74)}]));
N=w.terms.map(([id,name,g,def,org],i)=>({i,id,name,g,def,org,links:[],a:0}));by=Object.fromEntries(N.map(n=>[n.id,n]));
E=w.links.map(([a,verb,b])=>({a:by[a],b:by[b],verb,on:0}));E.forEach(e=>{e.a.links.push(e);e.b.links.push(e)});
glow={};GROUPS.forEach(([id,,c])=>{const s=document.createElement('canvas');s.width=s.height=128;const x=s.getContext('2d'),g=x.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,c+'aa');g.addColorStop(.3,c+'48');g.addColorStop(1,c+'00');x.fillStyle=g;x.fillRect(0,0,128,128);glow[id]=s});

// ---- Layout: links pull, all points push apart, groups lean together. Same result on every visit.
{
 const dir=GROUPS.map((g,i)=>{const y=1-2*(i+.5)/GROUPS.length,r=Math.sqrt(1-y*y),t=i*2.4;return[r*Math.cos(t),y*.7,r*Math.sin(t)]});
 N.forEach(n=>{const d=dir[GROUPS.findIndex(g=>g[0]===n.g)];n.p=d.map(v=>v*.6+(rnd()-.5)*.9)});
 for(let k=0;k<500;k++){yield;const t=.05*(1-k/500)+.002,F=N.map(()=>[0,0,0]);
  for(let i=0;i<N.length;i++)for(let j=0;j<i;j++){const a=N[i].p,b=N[j].p,d=a.map((v,q)=>v-b[q]),r2=d[0]**2+d[1]**2+d[2]**2+.002,f=.05/r2;d.forEach((v,q)=>{F[i][q]+=v*f;F[j][q]-=v*f})}
  E.forEach(e=>{const d=e.a.p.map((v,q)=>e.b.p[q]-v),r=Math.hypot(...d),f=1.6*r;d.forEach((v,q)=>{F[e.a.i][q]+=v*f;F[e.b.i][q]-=v*f})});
  N.forEach((n,i)=>{const d=dir[GROUPS.findIndex(g=>g[0]===n.g)];F[i].forEach((v,q)=>{v+=(d[q]*.8-n.p[q])*1.5;n.p[q]+=Math.max(-1,Math.min(1,v))*t})})}
 const c=[0,1,2].map(q=>N.reduce((s,n)=>s+n.p[q],0)/N.length);N.forEach(n=>n.p=n.p.map((v,q)=>v-c[q]));
 // Even out the depth so that the center is not crowded.
 [...N].sort((a,b)=>Math.hypot(...a.p)-Math.hypot(...b.p)).forEach((n,k)=>{const r=Math.hypot(...n.p)||1,want=.3+.7*Math.cbrt((k+1)/N.length);n.p=n.p.map(v=>v/r*want)});
 N.forEach(n=>{n.ph=[rnd()*TAU,rnd()*TAU,rnd()*TAU];n.r=4.6+Math.sqrt(n.links.length)*1.5});
}

// ---- Neurons. Each term gets a cell body with branching dendrites. Each link is an axon from the first term to the second.
for(const n of N){yield;n.pts=[[0,0,0]];n.seg=[];n.spines=[];n.arms=[];n.ph=Array.from({length:9},()=>rnd()*TAU);n.sp=Array.from({length:6},()=>.16+rnd()*.2);n.spin=(rnd()-.5)*.16;
 // A branch grows in short steps that wander, thins as it goes, and splits.
 const grow=(from,dir,len,lv,wd)=>{let at=from;const m=PIECES[lv];for(let k=0;k<m;k++){dir=unit(add(dir,rv(),.3));n.pts.push(add(n.pts[at],dir,len/m));const w=wd*(1-.42*(k+.5)/m);(n.seg[lv*3+k]=n.seg[lv*3+k]||{w:0,c:0,l:[]}).l.push([at,n.pts.length-1]);const g=n.seg[lv*3+k];g.w+=w;g.c++;
   if(lv>0){const q=n.pts[n.pts.length-1],p=n.pts[at];for(let z=0;z<2;z++){const t=rnd(),b=p.map((v,x)=>v+(q[x]-v)*t);n.spines.push([b,add(b,rv(),.0052+rnd()*.004)])}}
   at=n.pts.length-1;if(from===0&&k===0)n.arms.push(at)}
  if(lv<3){const kids=rnd()<.82?2:1;for(let k=0;k<kids;k++)grow(at,unit(add(dir,rv(),.7)),len*(.62+rnd()*.3),lv+1,wd*(kids>1?.5:.56))}};
 // One long main dendrite and several shorter ones, as in a pyramidal cell.
 const arms=5+Math.min(2,n.links.length>>2),tw=rnd()*TAU;for(let k=0;k<arms;k++){const y=1-2*(k+.5)/arms,r=Math.sqrt(1-y*y),t=tw+k*2.4,big=k===0;grow(0,unit(add([r*Math.cos(t),y,r*Math.sin(t)],rv(),.25)),(.05+rnd()*.022)*(big?1.65:1),0,big?.62:.42)}
 n.seg=n.seg.filter(Boolean).map(g=>({w:g.w/g.c,l:g.l}))}
yield;
E.forEach(e=>{const d=add(e.b.p,e.a.p,-1),L=Math.hypot(...d),u=unit(d),m=add(e.a.p,d,.5),o=unit(add(add(m,u,-(m[0]*u[0]+m[1]*u[1]+m[2]*u[2])),rv(),.12)),v=cross(u,o),w=[rnd()*TAU,rnd()*TAU];
 e.o=o;e.v=v;e.ph=[rnd()*TAU,rnd()*TAU];e.L=L;e.end=1-Math.min(.3,.05/L);
 e.off=Array.from({length:K+1},(_,k)=>{const t=k/K,b=Math.sin(Math.PI*t);return add(o.map(x=>x*L*.13*b),add(o.map(x=>x*Math.sin(t*9+w[0])),v,Math.cos(t*8+w[1])),L*.03*b)});
 // The axon ends in a small spray of twigs with synaptic swellings.
 e.tips=Array.from({length:4+(rnd()*2|0)},()=>{const t=add(rv().map(x=>x*(.022+rnd()*.022)),u,-.03);return[add(t,add(u.map(x=>x*-.05),t),-.5).map((x,q)=>(t[q]+u[q]*-.05)/2+(rnd()-.5)*.014),t]})});
// Distant, out-of-focus neurons behind the network.
FAR=Array.from({length:30},(_,i)=>({n:N[(i*7)%N.length],x:rnd()*1.16-.08,y:rnd()*1.16-.08,k:.5+rnd()*.5,ph:rnd()*TAU,sp:.05+rnd()*.06}));
yield;if(KIND==='eco')plants();if(KIND==='social')people();
// Growth: the network starts with its most connected term. New terms then join the ones already there, a few seconds apart at first and faster later.
const first=[...N].sort((a,b)=>b.links.length-a.links.length)[0],order=[first],seen=new Set(order);for(let i=0;order.length<N.length;i++){const n=order[i];if(!n){const m=N.find(x=>!seen.has(x));seen.add(m);order.push(m);continue}n.links.map(e=>other(e,n)).sort(()=>rnd()-.5).forEach(m=>{if(!seen.has(m)){seen.add(m);order.push(m)}})}
order.forEach((n,i)=>n.t0=i?1+(FULL-5)*(i/N.length)**.72:0);
busy=N.filter(n=>outs(n).length>2);
// Keep the structure of the first network: terms in the same place in the list take the same position, movement, growth order and paths.
const A=NETWORKS[0].net;if(A)yield* share(A);
w.net={G,N,by,E,FAR,busy,glow}}
// Works on a network for about ms milliseconds, then puts back the network on show. Returns true when it is finished.
const state=()=>({G,N,by,E,FAR,busy,KIND,GROUPS,glow,seed}),use=s=>{({G,N,by,E,FAR,busy,KIND,GROUPS,glow,seed}=s)};
function work(job,ms){const shown=state(),t=performance.now();if(job.state)use(job.state);let done;do done=job.steps.next().done;while(!done&&performance.now()-t<ms);job.state=state();use(shown);return done}
let job=null;const start=w=>({w,steps:build(w)});
function ready(w){if(w.net)return;work(job&&job.w===w?job:start(w),Infinity)}
// The other networks are prepared while the first one is on show, so that changing to them does not hold up the page.
const idle=window.requestIdleCallback?f=>requestIdleCallback(f,{timeout:120}):f=>setTimeout(f,30);
let before=0; // Steps are longer on a computer that already draws slowly, so that the work still finishes in time
function prepare(){if(!job||job.w.net){const w=NETWORKS.find(w=>!w.net);if(!w){job=null;return}job=start(w)}work(job,Math.max(5,Math.min(40,(performance.now()-before)*.15)));before=performance.now();idle(prepare)}

function* share(A){
 const C=Math.min(A.N.length,N.length),old=N.slice(0,C),extra=N.slice(C),far=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);
 old.forEach((n,i)=>{const m=A.N[i];n.p=[...m.p];n.sp=m.sp;n.ph=m.ph;n.spin=m.spin;n.t0=m.t0});
 // Extra terms go one by one to the open place that is close to their connections and to their group, then all ease apart a little.
 if(extra.length){const spots=Array.from({length:900},()=>rv().map(v=>v*1.06*Math.cbrt(rnd()))),done=new Set(old),left=new Set(extra);
  while(left.size){yield;const n=[...left].sort((a,b)=>b.links.filter(e=>done.has(other(e,b))).length-a.links.filter(e=>done.has(other(e,a))).length)[0],pals=n.links.map(e=>other(e,n)).filter(m=>done.has(m)),kin=extra.filter(m=>m.g===n.g&&done.has(m));let best=1e9;
   for(const p of spots){let gap=9;for(const m of done)gap=Math.min(gap,far(p,m.p));const v=(pals.reduce((t,m)=>t+far(p,m.p),0)/(pals.length||1))+(kin.length?1.6*kin.reduce((t,m)=>t+far(p,m.p),0)/kin.length:0)+(gap<.27?(.27-gap)*22:0);if(v<best){best=v;n.p=p}}
   done.add(n);left.delete(n);n.t0=Math.min(FULL-4,Math.max(7,Math.min(FULL,...pals.map(m=>m.t0))+2.5)+rnd()*5)}
  for(let k=0;k<120;k++){yield;for(const n of extra)for(const m of N){if(m===n)continue;const r=far(n.p,m.p)||.01;if(r<.33)n.p=n.p.map((v,q)=>v+(v-m.p[q])/r*(.33-r)*.12)}}
  extra.forEach(n=>{const r=Math.hypot(...n.p);if(r>1.08)n.p=n.p.map(v=>v*1.08/r)})}
 // With fewer terms, those that remain spread out from the same places to fill the whole page.
 if(N.length<A.N.length){for(let k=0;k<300;k++){yield;const c=[0,1,2].map(q=>mean(N)[q]/N.length);N.forEach(n=>n.p=n.p.map((v,q)=>v-c[q]));const F=N.map(n=>n.p.map(v=>-v*.55));
   for(let i=0;i<N.length;i++)for(let j=0;j<i;j++){const d=add(N[i].p,N[j].p,-1),f=.05/(far(N[i].p,N[j].p)**2+.004);d.forEach((v,q)=>{F[i][q]+=v*f;F[j][q]-=v*f})}
   N.forEach((n,i)=>n.p=n.p.map((v,q)=>v+Math.max(-1,Math.min(1,F[i][q]))*.02))}
  [...N].sort((a,b)=>Math.hypot(...a.p)-Math.hypot(...b.p)).forEach((n,k)=>{const r=Math.hypot(...n.p)||1,want=.3+.7*Math.cbrt((k+1)/N.length);n.p=n.p.map(v=>v/r*want)});
  const t=Math.min(...N.map(n=>n.t0));N.forEach(n=>n.t0-=t)}
 // Paths between the same two places keep the same curve, scaled when the places have moved.
 const at=new Map(A.E.map(e=>[[e.a.i,e.b.i].sort()+'',e]));E.forEach(e=>{const L=far(e.a.p,e.b.p),m=at.get([e.a.i,e.b.i].sort()+''),k=L/(m||e).L,off=(m||e).off.map(o=>o.map(v=>v*k));e.off=m&&m.a.i!==e.a.i?off.reverse():off;if(m){e.o=m.o;e.v=m.v;e.ph=m.ph}e.L=L})}

// Plants: leaves along the outer branches. Each group has its own kind of leaf.
const LEAF={loss:[1,.46,.8],climate:[.8,.74,.9],pollution:[1.55,.17,1]};
const SEA=new Set(['fish','whale','jellyfish','turtle','crab','coral','kelp']); // These sit among seaweed
function plants(){N.forEach(n=>{const sea=SEA.has(n.org),[len,wid,dense]=sea?[1.75,.15,1]:LEAF[n.g];n.leaves=[];n.dir=rnd()<.5?-1:1;n.seg.forEach((g,k)=>{if(k<(n.org?2:4)||(n.org&&k>6))return;g.l.forEach(([a,b])=>{if(rnd()>(n.org?.85:dense*(k<6?.55:.95)))return;n.leaves.push({at:b,from:a,l:(.015+rnd()*.009)*len,w:wid,t:(rnd()-.5)*1.7,s:rnd()*3|0})})})});
 // Side roots and fungal threads along each connection
 E.forEach(e=>{e.hair=Array.from({length:Math.round(8+e.L*22)},()=>({k:1+rnd()*(K-3),v:rv().map(x=>x*(.016+rnd()*.03)),w:rv().map(x=>x*.012)}))})}

// People: one person for each term, with a few others around them.
// Each term's people come from CAST, further down, in a different mix for each term.
const person=(i,size)=>({i,size,ph:rnd()*TAU,flip:rnd()<.5?-1:1});
function people(){E.forEach(e=>{e.end=1});const grown=CAST.map((p,i)=>i).filter(i=>!CAST[i].kid),used={};
 N.forEach(n=>{const at=used[n.g]=(used[n.g]??GROUPS.findIndex(g=>g[0]===n.g)*2-1)+1,main=grown[at%grown.length];n.me=person(main,1);const c=3+Math.min(2,n.links.length>>2),t0=rnd()*TAU,pool=CAST.map((p,i)=>i).filter(i=>i!==main).sort(()=>rnd()-.5);
 n.crowd=Array.from({length:c},(_,k)=>{const i=pool[k],t=t0+k/c*TAU+(rnd()-.5)*.6,r=.112+rnd()*.035;return{...person(i,CAST[i].kid?.4:.54+rnd()*.1),o:[r*Math.cos(t),(rnd()-.5)*.02-.02,r*Math.sin(t)]}})})}

// ---- State
const cv=$('net'),cx=cv.getContext('2d');let W=0,H=0,yaw=.5,pitch=-.12,vel=0,paused=still,hover=null,sel=null,grp=null,route=null,lit=null,timers=[],ty=null,tp=null,zoom=1,tz=1,open=0,slow=0,avg=16,pulses=[],T=0,age=still?1e3:0,last=0,raf=0,next=.4;
function size(){W=cv.clientWidth;H=cv.clientHeight;const d=Math.min(2,devicePixelRatio||1,Math.max(1,Math.sqrt([3.6e6,2.2e6,0][slow]/(W*H||1))));cv.width=W*d;cv.height=H*d;cx.setTransform(d,0,0,d,0,0);kick()}

// ---- Signals travel along an axon from the first term to the second. A neuron that fires sends signals down all of its axons at once.
const send=(e,left,fired)=>{if(pulses.length<170&&(e.g1===1||route||sel))pulses.push({e,t:0,left,fired})};
function fire(n,left,fired=new Set){n.a=1;fired.add(n);outs(n).forEach(e=>send(e,left,fired))}
// For a chosen term, signals also come in from the terms that affect it, so that every connection is active.
function spread(n,left){const fired=new Set;fire(n,left,fired);n.links.forEach(e=>{if(e.b===n)send(e,0,fired)})}
// Each neuron fires at most once in a chain, so that a chain ends.
function arrive(p){const n=p.e.b;n.a=Math.max(n.a,.6);p.e.on=1;if(p.left>0&&!p.fired.has(n))fire(n,p.left-1,p.fired)}

// Lower numbers are slower.
const DRIFT=.15,TURN=.004,SIGNAL=.2;
function step(dt){
 T+=dt*DRIFT;age+=dt*(sel||route||grp?9:1); // Growth finishes quickly when someone explores
 if(!drag){yaw+=(ty===null&&!sel&&!route?dt*TURN:0)+vel;vel*=.93}
 N.forEach(n=>n.a*=Math.exp(-dt*1.3));E.forEach(e=>e.on*=Math.exp(-dt*2.5));
 pulses=pulses.filter(p=>{p.t+=dt*SIGNAL;if(p.t<1)return true;arrive(p);return false});
 if(age>4&&(next-=dt)<0){next=2+Math.random()*2.5;if(sel){spread(sel,0);next=6}else if(!route){const S=lit?[...lit].filter(n=>outs(n).length):busy.filter(n=>n.g1===1);if(S.length)fire(S[Math.random()*S.length|0],2)}}
}
// The network is stretched to fill the window. Each neuron keeps its natural shape.
let RX,RY,RN,U,CX,CY,cyw,syw,cp,sp;
const turn=p=>{const x=p[0]*cyw+p[2]*syw,z=-p[0]*syw+p[2]*cyw;return[x,p[1]*cp-z*sp,p[1]*sp+z*cp]};
function proj(p){const[x,y,z]=turn(p),s=3.4/(3.4-z),u=x*s,v=y*s,m=1+.42*Math.min(1,Math.abs(u*v)*2);return{x:CX+u*m*RX,y:CY-v*m*RY,z,s}}
function near(n,o){const x0=o[0]*n.cs+o[2]*n.sn,z0=o[2]*n.cs-o[0]*n.sn,[x,y,z]=turn([x0,o[1],z0]),s=3.4/(3.4-n.q.z-z);return{x:n.q.x+x*s*RN,y:n.q.y-y*s*RN,s,z}}
// Each neuron drifts along its own slow, wandering course. Close neighbors ease apart.
function drift(){
 N.forEach(n=>{n.w=n.p.map((v,q)=>v+.105*Math.sin(T*n.sp[q]+n.ph[q])+.05*Math.sin(T*n.sp[q+3]*1.9+n.ph[q+3]));const a=T*n.spin+.22*Math.sin(T*.31+n.ph[6]);n.cs=Math.cos(a);n.sn=Math.sin(a)});
 for(let i=0;i<N.length;i++)for(let j=0;j<i;j++){const a=N[i].w,b=N[j].w,d=add(a,b,-1),r=Math.hypot(...d);if(r<.24&&r>1e-4){const f=(.24-r)*.45/r;for(let q=0;q<3;q++){a[q]+=d[q]*f;b[q]-=d[q]*f}}}}
function backdrop(b){const k=7,w=Math.ceil(W/k),h=Math.ceil(H/k);if(fog.width!==w||fog.height!==h){fog.width=w;fog.height=h}fx.clearRect(0,0,w,h);fx.lineCap='round';
 for(const f of FAR){const x0=(f.x+.03*Math.sin(T*f.sp+f.ph))*w,y0=(f.y+.03*Math.cos(T*f.sp*.8+f.ph))*h,R=RN*f.k*1.35/k,a=f.ph+T*.03,ca=Math.cos(a),sa=Math.sin(a);fx.strokeStyle=fx.fillStyle=G[f.n.g].color;fx.globalAlpha=.2*b*f.k;
  if(KIND==='social'){const h=60*U*f.k/k;for(const[dx,m]of[[0,1],[-.5,.8],[.46,.86]]){const X=x0+dx*h,y=y0+(1-m)*h*.4;fx.beginPath();fx.arc(X,y-h*m*.4,h*m*.08,0,TAU);fx.fill();fx.beginPath();fx.ellipse(X,y,h*m*.13,h*m*.34,0,0,TAU);fx.fill()}continue}
  f.n.seg.forEach((g,q)=>{if(q>7)return;fx.lineWidth=Math.max(.35,g.w*11*U*f.k/k);fx.beginPath();g.l.forEach(([i,j])=>{const p=f.n.pts[i],o=f.n.pts[j];fx.moveTo(x0+(p[0]*ca+p[2]*sa)*R,y0-p[1]*R);fx.lineTo(x0+(o[0]*ca+o[2]*sa)*R,y0-o[1]*R)});fx.stroke()});if(KIND==='eco'){fx.beginPath();f.n.leaves.forEach((l,i)=>{if(i%2)return;const p=f.n.pts[l.at],x=x0+(p[0]*ca+p[2]*sa)*R,y=y0-p[1]*R,q=l.l*R*.5;fx.moveTo(x+q,y);fx.arc(x,y,q,0,TAU)});fx.fill()}else{fx.beginPath();fx.arc(x0,y0,11*U*f.k/k,0,TAU);fx.fill()}}
 cx.imageSmoothingEnabled=true;cx.imageSmoothingQuality='high';cx.globalAlpha=1;cx.drawImage(fog,0,0,w*k,h*k)}

// Animals, fungi and other organisms, each on a small sprig in the color of its group
const SIZE=Object.fromEntries(Object.entries(ORGANISMS).map(([k,o])=>[k,o.size]));
const wave=document.createElement('canvas'),wctx=wave.getContext('2d');
function drawOrganism(n,r,s,al,gs){const o=ORGANISMS[n.org];if(!o.pics.length)return;const size=r*8.3*o.size,px=size*(cv.width/W),c=o.pics[px<130?2:px<260?1:0]||o.pics[0],k=size/Math.max(c.width,c.height),w=c.width*k,h=c.height*k,ph=n.ph[4],t=T*(o.speed||1)*2.4+ph,A=(o.amount||0)*size;
 cx.save();cx.translate(n.q.x,n.q.y-size*.1+(o.hover||0)*s*U*2*Math.sin(T*2.2+n.ph[5]));cx.scale(n.dir,1);cx.rotate((o.turn||0)+.035*Math.sin(T*1.6+ph));
 if(o.move==='wings'){const f=1-o.amount*(.5+.5*Math.sin(t));o.axis==='y'?cx.scale(1,f):cx.scale(f,1)}
 // Waving parts are first drawn in narrow strips on a spare canvas, each shifted a little more toward the tip
 let pic=c,pw=w,ph2=h,sw=c.width,sh=c.height;if((o.move==='tail'||o.move==='hang'||o.move==='stem')&&slow<2){const N=px<90?8:18,m0=Math.ceil(.12*Math.max(c.width,c.height)),q=wave,g=wctx;sw=c.width+m0*2;sh=c.height+m0*2;if(q.width<sw||q.height<sh){q.width=Math.max(q.width,sw);q.height=Math.max(q.height,sh)}else g.clearRect(0,0,sw+1,sh+1);const u=A/k;
  for(let i=0;i<N;i++){const m=(i+.5)/N;if(o.move==='tail'){const a=Math.floor(i*c.width/N),b=Math.min(c.width,Math.floor((i+1)*c.width/N)),e=(1-m)**2*1.6*u*Math.sin(t+m*3.4);if(b>a)g.drawImage(c,a,0,b-a,c.height,m0+a,m0+e,b-a,c.height)}
   else{const a=Math.floor(i*c.height/N),b=Math.min(c.height,Math.floor((i+1)*c.height/N)),e=(o.move==='hang'?Math.max(0,m-.3)**1.3*1.7:(1-m)**1.5)*u*Math.sin(t+m*(o.move==='hang'?5:2.2));if(b>a)g.drawImage(c,0,a,c.width,b-a,m0+e,m0+a,c.width,b-a)}}
  pic=q;pw=sw*k;ph2=sh*k}
 const put=()=>cx.drawImage(pic,0,0,sw,sh,-pw/2,-ph2/2,pw,ph2);
 cx.globalAlpha=Math.max(al,(lit?.99:.86)*n.f);put();if(n.a>.03){cx.globalAlpha*=Math.min(.6,n.a*.6);cx.globalCompositeOperation='soft-light';put()}cx.restore()}
function drawPlant(n,Q,r,s,al,gd,c){
 cx.strokeStyle=SEA.has(n.org)?c.deep:'#75593b';n.seg.forEach((g,k)=>{if((k>7&&(slow>1||n.f<1))||(n.org&&k>6))return;cx.globalAlpha=al*(k<3?.95:.75);cx.lineWidth=Math.max(.5,r*g.w*.72);cx.beginPath();g.l.forEach(([a,b])=>{cx.moveTo(Q[a].x,Q[a].y);cx.lineTo(Q[b].x,Q[b].y)});cx.stroke()});
 // Leaves in three shades, moving slightly in the air
 const sh=[c.deep,c.color,c.mid],u=RN*s*gd*1.18;for(let q=0;q<3;q++){cx.fillStyle=sh[q];cx.globalAlpha=al*.9;cx.beginPath();for(const f of n.leaves){if(f.s!==q||(slow>1&&f.at%2))continue;const P=Q[f.at],F=Q[f.from],t=Math.atan2(P.y-F.y,P.x-F.x)+f.t+.16*Math.sin(T*3.2+f.at),L=f.l*u*(1+n.a*.12),w=L*f.w,cs=Math.cos(t),sn=Math.sin(t),ex=P.x+L*cs,ey=P.y+L*sn,mx=P.x+L*.42*cs,my=P.y+L*.42*sn;cx.moveTo(P.x,P.y);cx.quadraticCurveTo(mx-w*sn,my+w*cs,ex,ey);cx.quadraticCurveTo(mx+w*sn,my-w*cs,P.x,P.y)}cx.fill()}
 if(slow<1&&n.q.z>-.3){cx.strokeStyle=c.pale;cx.globalAlpha=al*.55;cx.lineWidth=.5*s*U;cx.beginPath();for(const f of n.leaves){const P=Q[f.at],F=Q[f.from],t=Math.atan2(P.y-F.y,P.x-F.x)+f.t+.16*Math.sin(T*3.2+f.at),L=f.l*u*.8;cx.moveTo(P.x,P.y);cx.lineTo(P.x+L*Math.cos(t),P.y+L*Math.sin(t))}cx.stroke()}
 // The base of the stem
 if(n.org)return;
 cx.globalAlpha=al;cx.fillStyle='#6a4f34';cx.beginPath();cx.arc(n.q.x,n.q.y,r*.42,0,TAU);cx.fill();cx.fillStyle=n.a>.05?'#fffaf0':'#a88a64';cx.globalAlpha=al*(.7+.3*n.a);cx.beginPath();cx.arc(n.q.x-r*.08,n.q.y-r*.1,r*.24,0,TAU);cx.fill()}
// Pictures of people. Each group has its own set, drawn once in small steps of movement and then reused.
const mix=(a,b,k)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-k)+parseInt(b.slice(i,i+2),16)*k).toString(16).padStart(2,'0')).join('');
const SKIN=['#f0cfb4','#d9a57c','#b97f56','#8f5c3a','#6b432b','#e3b592','#c8916a','#54331f'],HAIR=['#2a211c','#4a3222','#7a5532','#15120f','#9a9186','#b58a4c','#3a2a20','#c9c2b6'];
const CLOTH=['#e9e2d2','#c9bfa9','#8c8778','#4c5560','#34404d','#6e5a48','#a3a9a6','#2f3431'];
// s skin, h hair color, c hairstyle (0 short, 1 long, 2 bun, 3 cropped, 4 full), p pose (0 standing, 1 hand on hip, 2 walking), b beard, g glasses, v headscarf, bag, kid.
// w outfit: jacket, dress, sweater, tee, coat, skirt, shirt. The group color is always in the outfit.
const CAST=[{s:3,h:3,c:4,p:0,w:'jacket'},{s:0,h:5,c:1,p:1,w:'dress'},{s:2,h:0,c:2,p:2,w:'sweater',bag:1},{s:5,h:4,c:0,p:1,w:'coat',b:1},{s:4,h:3,c:3,p:2,w:'tee'},{s:6,h:0,c:0,p:0,w:'shirt',v:1},{s:1,h:1,c:0,p:2,w:'tee',kid:1},{s:7,h:3,c:2,p:0,w:'skirt'},{s:0,h:7,c:2,p:0,w:'coat',g:1},{s:6,h:3,c:0,p:1,w:'jacket',b:1,g:1},{s:3,h:6,c:1,p:2,w:'skirt',bag:1},{s:5,h:2,c:1,p:0,w:'dress',kid:1}];
const place=(x,y,h,f)=>([a,b])=>[x+a*h*f,y+(b-1)*h];
function limb(X,p0,p1,p2,w0,w1,w2,h){const A=[p0,p1,p2].map(X),n=(a,b)=>{const d=[b[0]-a[0],b[1]-a[1]],r=Math.hypot(...d)||1;return[-d[1]/r,d[0]/r]},N=[n(A[0],A[1]),n(A[0],A[2]),n(A[1],A[2])],W=[w0,w1,w2].map(v=>v*h),s=k=>A.map((q,i)=>[q[0]+N[i][0]*W[i]*k,q[1]+N[i][1]*W[i]*k]),L=s(1),R=s(-1),p=new Path2D,c=(a,b,d)=>[2*b[0]-(a[0]+d[0])/2,2*b[1]-(a[1]+d[1])/2];p.moveTo(...L[0]);p.quadraticCurveTo(...c(...L),...L[2]);p.arc(...A[2],W[2],Math.atan2(N[2][1],N[2][0]),Math.atan2(N[2][1],N[2][0])+Math.PI,true);p.quadraticCurveTo(...c(...R),...R[0]);p.closePath();return p}
function parts(o,x,y,h,f=1){const X=place(x,y,h,f),S=(...a)=>{const p=new Path2D;a.forEach(([t,...v])=>{const q=v.map(X).flat();t==='M'?p.moveTo(...q):t==='L'?p.lineTo(...q):t==='Q'?p.quadraticCurveTo(...q):t==='C'?p.bezierCurveTo(...q):p.closePath()});return p},E=(cx,cy,rx,ry,a=0,b=TAU)=>{const p=new Path2D;p.ellipse(...X([cx,cy]),rx*h,ry*h,0,a,b);return p},kd=o.kid?1.25:1,r={};
 r.head=E(.006,.077,.049*kd,.062*kd);r.neck=S(['M',[-.024,.12]],['L',[.026,.12]],['L',[.034,.178]],['L',[-.032,.178]],['Z']);
 r.ear=E(-.04*kd,.082,.01,.015);
 const p=o.p,sw=(o.sw||0)*(p===2?.034:.013),aw=(o.sw||0)*(p===2?.03:.012);r.legL=limb(X,[-.036,.5],p===2?[-.03+sw*.5,.73]:[-.05+sw*.5,.73],p===2?[-.085+sw,.945]:[-.058+sw,.95],.05,.034,.02,h);r.legR=limb(X,[.036,.5],p===1?[.062-sw*.5,.73]:[.048-sw*.5,.73],p===2?[.085-sw,.94]:[.066-sw,.95],.05,.034,.02,h);
 const shoe=(a,b)=>S(['M',[a-.024,b]],['Q',[a-.026,b-.026],[a,b-.026]],['Q',[a+.03,b-.012],[a+.052,b-.004]],['Q',[a+.058,b+.012],[a+.045,b+.012]],['L',[a-.022,b+.012]],['Z']);r.shoes=[shoe((p===2?-.088:-.06)+sw,.975),shoe((p===2?.082:.064)-sw,.973)];
 r.torso=S(['M',[-.034,.163]],['C',[-.075,.176],[-.108,.178],[-.114,.225]],['C',[-.104,.31],[-.083,.36],[-.08,.42]],['C',[-.08,.47],[-.088,.5],[-.09,.545]],['Q',[0,.565],[.09,.545]],['C',[.088,.5],[.08,.47],[.08,.42]],['C',[.083,.36],[.104,.31],[.114,.225]],['C',[.108,.178],[.075,.176],[.036,.163]],['Q',[0,.19],[-.034,.163]],['Z']);
 if(o.k)r.skirt=S(['M',[-.08,.43]],['C',[-.1,.55],[-.13,.66],[-.142,.74]],['Q',[0,.785],[.142,.74]],['C',[.13,.66],[.1,.55],[.08,.43]],['Z']);
 r.armL=p===1?limb(X,[-.095,.212],[-.165,.33],[-.082,.425],.029,.024,.017,h):limb(X,[-.095,.212],[-.138-aw*.4,.36],p===2?[-.1-aw,.49]:[-.13-aw,.5],.029,.024,.017,h);
 r.armR=p===2?limb(X,[.095,.212],[.15+aw*.4,.34],[.175+aw,.47],.029,.024,.017,h):limb(X,[.095,.212],[.134+aw*.4,.36],[.124+aw,.505],.029,.024,.017,h);
 r.handL=E(...(p===1?[-.074,.43]:p===2?[-.096-aw,.512]:[-.13-aw,.522]),.017,.021);r.handR=E(...(p===2?[.18+aw,.49]:[.124+aw,.527]),.017,.021);
 r.sleeveL=p===1?limb(X,[-.095,.212],[-.128,.262],[-.146,.305],.031,.03,.029,h):limb(X,[-.095,.212],[-.112,.27],[-.124,.325],.031,.03,.029,h);r.sleeveR=limb(X,[.095,.212],[.112,.27],[.124,.325],.031,.03,.029,h);
 r.scarf=S(['M',[-.052,.142]],['Q',[0,.172],[.054,.142]],['Q',[.07,.178],[.05,.196]],['Q',[0,.214],[-.05,.196]],['Q',[-.068,.178],[-.052,.142]],['Z'],['M',[.012,.19]],['L',[.052,.186]],['L',[.056,.315]],['L',[.022,.318]],['Z']);
 r.coat=S(['M',[-.114,.222]],['C',[-.1,.34],[-.094,.42],[-.112,.68]],['L',[-.02,.69]],['L',[.004,.3]],['L',[.02,.69]],['L',[.112,.68]],['C',[.094,.42],[.1,.34],[.114,.222]],['C',[.1,.176],[.06,.176],[.04,.166]],['L',[.004,.3]],['L',[-.036,.166]],['C',[-.06,.176],[-.1,.176],[-.114,.222]],['Z']);
 r.strap=S(['M',[-.07,.18]],['L',[-.05,.176]],['L',[.098,.45]],['L',[.082,.46]],['Z']);r.bag=S(['M',[.066,.44]],['L',[.146,.44]],['Q',[.152,.53],[.14,.54]],['L',[.07,.54]],['Q',[.06,.53],[.066,.44]],['Z']);
 r.hijab=S(['M',[-.058,.1]],['C',[-.082,-.02],[.075,-.03],[.068,.085]],['C',[.066,.13],[.075,.17],[.088,.2]],['Q',[0,.245],[-.088,.2]],['C',[-.07,.165],[-.056,.14],[-.058,.1]],['Z']);r.face=E(.014,.08,.036,.048);
 const c=o.c,k=kd;r.hairB=c===1?S(['M',[-.056*k,.07]],['C',[-.07,.15],[-.075,.2],[-.055,.235]],['Q',[0,.25],[.058,.232]],['C',[.075,.19],[.068,.14],[.06*k,.07]],['Z']):c===2?E(-.03,.004,.032,.029):c===4?E(0,.055,.078,.076):null;
 r.hair=c===3?S(['M',[-.056,.09]],['C',[-.07,-.01],[.07,-.02],[.063,.085]],['Q',[.05,.05],[.03,.045]],['Q',[-.02,.06],[-.044,.05]],['Z'],):S(['M',[-.046*k,.094]],['C',[-.075*k,-.005],[.012,-.012],[.036*k,.018]],['C',[.062*k,.028],[.064*k,.062],[.055*k,.088]],['Q',[.046*k,.054],[.028*k,.044]],['Q',[-.012,.056],[-.032*k,.046]],['Q',[-.04*k,.07],[-.046*k,.094]],['Z']);
 if(o.b)r.beard=S(['M',[-.042,.085]],['Q',[-.04,.15],[.006,.152]],['Q',[.052,.15],[.054,.085]],['Q',[.04,.112],[.006,.108]],['Q',[-.028,.112],[-.042,.085]],['Z']);
 return r}
function paintPerson(g,o,x,y,h,c,small){
 const r=parts(o,x,y,h,1),X=place(x,y,h,1),sk=SKIN[o.s],hr=HAIR[o.h],n=(o.s*3+o.h)%CLOTH.length,neutral=CLOTH[n],dark=CLOTH[[3,4,5,7][n%4]],light=CLOTH[[0,1,6][n%3]],F=(p,k)=>{if(p){g.fillStyle=k;g.fill(p)}},down=(k,a=.2)=>mix(k,'#000000',a),up=(k,a=.18)=>mix(k,'#ffffff',a);
 const W={jacket:{top:c,leg:dark,inner:'#f3efe6'},dress:{top:c,skirt:c,leg:down(sk,.06)},sweater:{top:light,leg:down(c,.22)},tee:{top:c,leg:neutral===c?dark:n%2?'#5b6f86':'#b7a98e',bare:1},coat:{top:down(c,.1),coat:neutral,leg:dark,scarf:c},skirt:{top:light,skirt:c,leg:down(sk,.06)},shirt:{top:up(c,.1),leg:dark}}[o.w],shade3=k=>{const G=g.createLinearGradient(...X([-.12,.2]),...X([.12,.32]));G.addColorStop(0,down(k,.2));G.addColorStop(.55,k);G.addColorStop(1,up(k));return G};
 const arm=W.coat||W.top,bare=W.bare;
 g.save();g.globalAlpha=.16;F((()=>{const p=new Path2D;p.ellipse(x+h*.03,y-h*.012,h*.17,h*.03,0,0,TAU);return p})(),'#22211d');g.restore();
 if(!o.v)F(r.hairB,hr);F(r.legL,down(W.leg,.16));F(r.legR,W.leg);r.shoes.forEach(p=>F(p,n%3?'#2a2622':'#6a4a34'));
 F(r.armL,down(bare?sk:arm,.2));if(bare)F(r.sleeveL,down(arm,.2));F(r.handL,down(sk,.08));F(r.neck,mix(sk,'#5a2a10',.25));F(r.torso,shade3(W.top));if(W.skirt)F(o.w==='skirt'||o.w==='dress'?r.skirt||null:null,shade3(W.skirt));
 if(W.inner){g.save();g.clip(r.torso);F((()=>{const p=new Path2D;p.moveTo(...X([-.02,.16]));p.lineTo(...X([.028,.16]));p.lineTo(...X([.008,.3]));p.closePath();return p})(),W.inner);g.restore();if(!small){g.strokeStyle=down(W.top,.35);g.lineWidth=h*.005;g.beginPath();g.moveTo(...X([.008,.3]));g.lineTo(...X([.01,.55]));g.stroke()}}
 if(o.w==='shirt'&&!small){g.strokeStyle=down(W.top,.3);g.lineWidth=h*.004;g.beginPath();g.moveTo(...X([.005,.2]));g.lineTo(...X([.006,.55]));g.stroke()}
 if(o.w==='sweater'&&!small){g.save();g.clip(r.torso);g.fillStyle=down(W.top,.1);for(const q of[.3,.345]){g.beginPath();g.rect(x-h*.13,y+(q-1)*h,h*.26,h*.014);g.fill()}g.restore()}
 if(W.coat)F(r.coat,shade3(W.coat));if(o.bag){F(r.strap,'#5d4632')}
 if(o.v){F(r.head,sk);F(r.hijab,mix(c,'#ebe8e1',.35));F(r.face,sk)}else{F(r.ear,mix(sk,'#5a2a10',.18));const G=g.createLinearGradient(...X([-.05,.05]),...X([.055,.08]));G.addColorStop(0,mix(sk,'#5a2a10',.22));G.addColorStop(.6,sk);F(r.head,G);F(r.beard,hr);F(r.hair,hr)}
 if(W.scarf)F(r.scarf,W.scarf);
 if(!small){g.fillStyle='#2a211c';for(const e of[.008,.034]){g.beginPath();g.arc(...X([e,.08]),h*.0052,0,TAU);g.fill()}g.strokeStyle=mix(sk,'#5a1a10',.55);g.lineWidth=h*.005;g.lineCap='round';g.beginPath();g.moveTo(...X([.01,.108]));g.quadraticCurveTo(...X([.021,.115]),...X([.034,.107]));g.stroke();
  if(o.g){g.strokeStyle='#2a2622';g.lineWidth=h*.0042;for(const e of[.006,.035]){g.beginPath();g.arc(...X([e,.08]),h*.0125,0,TAU);g.stroke()}}}
 F(r.armR,bare?sk:up(arm,.06));if(bare)F(r.sleeveR,up(arm,.06));F(r.handR,sk);if(o.bag)F(r.bag,'#7a5b40')}
const STEPS=4,pics=new Map;
function picture(i,g,step,small){const k=i+g+step+small;let c=pics.get(k);if(!c){const h=small?84:210;c=document.createElement('canvas');c.width=Math.ceil(h*.56);c.height=Math.ceil(h*1.07);const o={...CAST[i],sw:step/STEPS,k:CAST[i].w==='dress'||CAST[i].w==='skirt'?1:0};paintPerson(c.getContext('2d'),o,c.width/2,h*1.03,h,G[g].color,small);pics.set(k,c)}return c}
function figure(p,x,y,h,al,g,hot){
 // h is the height, and (x, y) is the middle of the body
 const small=h*(cv.width/W)<62,step=Math.round(Math.sin(T*(CAST[p.i].p===2?3:1.7)+p.ph)*STEPS),c=picture(p.i,g,step,small?1:0),k=h/(small?84:210),w=c.width*k,H=c.height*k,top=y+h*.5-h*1.03;
 cx.globalAlpha=al;if(p.flip<0){cx.save();cx.translate(x,0);cx.scale(-1,1);cx.drawImage(c,-w/2,top,w,H);cx.restore()}else cx.drawImage(c,x-w/2,top,w,H);
 if(hot>.03){const q=h*.55;cx.globalAlpha=al*Math.min(.7,hot*.7);cx.globalCompositeOperation='soft-light';cx.drawImage(c,x-w/2,top,w,H);cx.globalCompositeOperation='source-over'}}
function drawPeople(n,s,al,gs,gd){const c=G[n.g];al=Math.max(al,.55*n.f);const H=n.r*U*s*gs*(N.length>60?6.6:7.3),all=n.crowd.map(p=>({p,q:near(n,p.o.map(v=>v*gd))}));
 cx.strokeStyle=c.color;cx.globalAlpha=al*.5*gd;cx.lineWidth=1*s*U;cx.beginPath();all.forEach(({q})=>{cx.moveTo(n.q.x,n.q.y+H*.2);cx.lineTo(q.x,q.y+H*.18)});cx.stroke();
 [...all.map(o=>({...o,h:H*o.p.size*gd,z:o.q.z})),{p:n.me,q:n.q,h:H,z:0}].sort((a,b)=>a.z-b.z).forEach(o=>{if(o.h>2)figure(o.p,o.q.x,o.q.y+(H-o.h)*.36,o.h,al*(o.p===n.me?1:.92),n.g,o.p===n.me?n.a:n.a*.5)})}

function draw(){
 cx.clearRect(0,0,W,H);const wd=W>1000,o=open;CX=wd?W/2-180*o:W/2;CY=wd?H/2:H*(.5-.2*o);RX=(wd?W-360*o-230*o:W*.96)*.5*zoom*(wd?1:1-.12*o);RY=H*.48*zoom*(wd?1-.24*o:1-.55*o);RN=Math.sqrt(W*H)*.42*Math.sqrt(zoom)*(wd?1:1-.15*o);U=RN/345;cyw=Math.cos(yaw);syw=Math.sin(yaw);cp=Math.cos(pitch);sp=Math.sin(pitch);
 // The network grows in: cell bodies, then dendrites, then axons.
 const part=(g,a,z)=>{const t=Math.max(0,Math.min(1,(g-a)/(z-a)));return 1-(1-t)**3},big=.72+.28*part(age,0,FULL+2);RX*=big;RY*=big;
 N.forEach(n=>n.g1=Math.max(0,Math.min(1,(age-n.t0)/3.4)));E.forEach(e=>e.g1=Math.max(0,Math.min(1,(age-Math.max(e.a.t0,e.b.t0)-.7)/3.2)));
 backdrop(part(age,0,4));drift();cx.lineCap='round';cx.lineJoin='round';
 N.forEach(n=>{n.q=proj(n.w);n.f=!lit||lit.has(n)?1:.13;n.near=Math.max(.3,Math.min(1,.7+.4*n.q.z))*n.f});
 // Axons, which bend as their neurons move
 for(const e of E){const on=route?route.has(e):sel?e.a===sel||e.b===sel:!!hover&&(e.a===hover||e.b===hover),c=G[e.a.g],w1=.02*Math.sin(T*.42+e.ph[0]),w2=.02*Math.cos(T*.35+e.ph[1]);
  e.P=e.off.map((o,k)=>{const t=k/K,b=Math.sin(Math.PI*t),y=b*Math.sin(t*7-T*.35+e.ph[1])*.012;return proj([0,1,2].map(q=>e.a.w[q]+(e.b.w[q]-e.a.w[q])*t*e.end+o[q]+e.o[q]*b*(w1+y)+e.v[q]*b*w2))});
  const ga=part(e.g1,0,1);if(ga<=0)continue;const s=U*(e.a.q.s+e.b.q.s)/2,n=Math.max(1,Math.round(K*ga)),z=on&&lit?1:Math.max(.26,Math.min(1,.62+.4*(e.a.q.z+e.b.q.z)/2))*(!lit||(grp&&e.a.f===1&&e.b.f===1)?1:.12);
  const run=(i,j)=>{if(j<=i)return;cx.beginPath();cx.moveTo(e.P[i].x,e.P[i].y);for(let k=i+1;k<j;k++)cx.quadraticCurveTo(e.P[k].x,e.P[k].y,(e.P[k].x+e.P[k+1].x)/2,(e.P[k].y+e.P[k+1].y)/2);cx.lineTo(e.P[j].x,e.P[j].y);cx.stroke()};
  if(KIND==='neural'){
  // Myelin: long pale sleeves with narrow gaps between them
  if(n>4){cx.lineCap='butt';cx.setLineDash([34*s,3.5*s]);const m=Math.min(n,K-3);cx.strokeStyle=c.mid;cx.globalAlpha=(on?.75:.34)*z;cx.lineWidth=4.3*s;run(3,m);cx.strokeStyle=c.pale;cx.globalAlpha=(on?1:.8)*z;cx.lineWidth=2.9*s;run(3,m);cx.setLineDash([]);cx.lineCap='round'}
  cx.strokeStyle=c.color;cx.globalAlpha=(on?1:.6)*z;cx.lineWidth=(on?1.3:.85)*s;run(0,n);cx.lineWidth=1.7*s;run(0,Math.min(3,n));cx.lineWidth=3*s;run(0,Math.min(1,n));}
  else if(KIND==='eco'){
   // A root that thins into fungal threads, with fine side threads
   cx.strokeStyle='#7d6447';cx.globalAlpha=(on?.95:.5)*z;for(let q=0;q<4;q++){const i0=Math.round(q*n/4),i1=Math.round((q+1)*n/4);cx.lineWidth=[3.4,2.4,1.6,1.1][q]*s;run(i0,i1)}
   cx.strokeStyle=c.color;cx.globalAlpha=(on?1:.5)*z;cx.lineWidth=(on?1.3:.7)*s;run(0,n);
   if(slow<2){cx.strokeStyle='#8f7a5d';cx.globalAlpha=(on?.8:.42)*z;cx.lineWidth=.6*s;cx.beginPath();for(const h of e.hair){if(h.k>n-1)continue;const k=h.k|0,f=h.k-k,A=e.P[k],B=e.P[k+1],x=A.x+(B.x-A.x)*f,y=A.y+(B.y-A.y)*f;cx.moveTo(x,y);cx.quadraticCurveTo(x+(h.v[0]*.5+h.w[0])*RN*A.s,y+(h.v[1]*.5+h.w[1])*RN*A.s,x+h.v[0]*RN*A.s,y+h.v[1]*RN*A.s)}cx.stroke()}}
  else{
   // A social tie: a soft band with a clear line inside
   cx.strokeStyle=c.pale;cx.globalAlpha=(on?.95:.5)*z;cx.lineWidth=(on?6:4)*s;run(0,n);cx.strokeStyle=c.color;cx.globalAlpha=(on?1:.62)*z;cx.lineWidth=(on?1.7:1)*s;run(0,n)}
  if(n===K&&KIND!=='social'){const P=e.P[K];cx.strokeStyle=KIND==='eco'?'#7d6447':c.color;cx.globalAlpha=(on?1:.72)*z;cx.lineWidth=.8*s;cx.beginPath();const D=e.tips.map(([m,t])=>[near(e.b,m),near(e.b,t)]);D.forEach(([m,t])=>{cx.moveTo(P.x,P.y);cx.quadraticCurveTo(m.x,m.y,t.x,t.y)});cx.stroke();if(KIND==='neural'){cx.fillStyle=c.color;cx.beginPath();D.forEach(([,t])=>{const r=(1.5+e.on*2.4)*s;cx.moveTo(t.x+r,t.y);cx.arc(t.x,t.y,r,0,TAU)});cx.fill()}
   if(e.on>.05){const h=20*s;cx.globalAlpha=e.on*.8;cx.drawImage(glow[e.a.g],P.x-h,P.y-h,h*2,h*2)}}}
 // Neurons, far to near
 const order=[...N].sort((a,b)=>a.q.z-b.q.z);
 for(const n of order){const gs=part(n.g1,0,.45),gd=part(n.g1,.12,1),s=n.q.s,c=G[n.g],r=n.r*s*U*(1+n.a*.08)*gs,al=n.near,hot=(n===hover||n===sel?1:n.a);if(r<=0)continue;
  const h=r*(4+n.a*5);cx.globalAlpha=Math.min(1,.16+hot*.75)*n.f;cx.drawImage(glow[n.g],n.q.x-h,n.q.y-h,h*2,h*2);
  if(KIND==='social'){drawPeople(n,s,al,gs,gd);continue}
  const Q=n.pts.map((p,i)=>i?near(n,p.map(v=>v*gd)):n.q),edge=[];
  if(KIND==='eco'){if(n.org){cx.globalAlpha=.38*n.f*gs;const m=r*5.6;cx.drawImage(glow[n.g],n.q.x-m,n.q.y-m,m*2,m*2)}drawPlant(n,Q,r,s,al,gd,c);if(n.org)drawOrganism(n,r,s,al,gs);continue}
  if(gd>0){cx.strokeStyle=c.color;n.seg.forEach((g,k)=>{if(k>7&&(slow>1||n.q.z<-.35||n.f<1))return;cx.globalAlpha=al*(k<3?.96:k<6?.86:k<8?.72:.56);cx.lineWidth=Math.max(.45,r*g.w*1.2);cx.beginPath();g.l.forEach(([a,d])=>{cx.moveTo(Q[a].x,Q[a].y);cx.lineTo(Q[d].x,Q[d].y)});cx.stroke()});
   // Dendritic spines, on the nearer cells
   if(n.q.z>-.25&&W>600&&slow<1&&n.f===1){cx.globalAlpha=al*.6;cx.lineWidth=.75*s*U;cx.beginPath();n.spines.forEach(([a,b])=>{const p=near(n,a),q=near(n,b);cx.moveTo(p.x,p.y);cx.lineTo(q.x,q.y)});cx.stroke()}
   n.arms.forEach((a,k)=>{const x=Q[a].x-n.q.x,y=Q[a].y-n.q.y;edge.push([Math.atan2(y,x),Math.min(1.25,Math.hypot(x,y)/(r*1.5))*(k?.55:.85)])})}
  // The cell body swells toward each dendrite
  const M=30,V=[];for(let i=0;i<M;i++){const t=i/M*TAU;let q=.84+.05*Math.sin(t*3+n.ph[7])+.04*Math.sin(t*5+n.ph[8]);for(const[g,l]of edge){let d=Math.abs(t-g)%TAU;if(d>Math.PI)d=TAU-d;q+=l*Math.exp(-d*d*11)}q=Math.min(q,2);V.push([n.q.x+r*q*Math.cos(t),n.q.y+r*q*Math.sin(t)])}
  cx.beginPath();for(let i=0;i<=M;i++){const u=V[i%M],v=V[(i+1)%M],x=(u[0]+v[0])/2,y=(u[1]+v[1])/2;i?cx.quadraticCurveTo(u[0],u[1],x,y):cx.moveTo(x,y)}cx.closePath();
  cx.globalAlpha=Math.max(al,.5*n.f);cx.fillStyle=c.color;cx.fill();const g=cx.createRadialGradient(n.q.x-r*.32,n.q.y-r*.38,r*.05,n.q.x-r*.1,n.q.y-r*.1,r*1.25);g.addColorStop(0,c.pale);g.addColorStop(.45,c.mid);g.addColorStop(1,c.color+'00');cx.globalAlpha*=.8;cx.fillStyle=g;cx.fill();
  if(n.a>.02){cx.globalAlpha=Math.min(1,n.a)*.6*n.f;cx.fillStyle='#fffaf0';cx.fill()}
  // Nucleus and nucleolus
  const nx=n.q.x+r*.1*Math.cos(n.ph[7]),ny=n.q.y+r*.1*Math.sin(n.ph[7]);cx.globalAlpha=al*.5;cx.fillStyle=c.pale;cx.beginPath();cx.ellipse(nx,ny,r*.46,r*.4,n.ph[8],0,TAU);cx.fill();cx.globalAlpha=al*.75;cx.fillStyle=c.dark;cx.beginPath();cx.arc(nx+r*.08,ny-r*.05,r*.12,0,TAU);cx.fill()}
 // Signals: a bright stretch of axon with a hot core that fades behind it
 for(const p of pulses){const P=p.e.P,c=G[p.e.a.g];if(!P||p.e.a.f<1||p.e.b.f<1||p.e.g1<1)continue;const at=t=>{const u=Math.max(0,Math.min(.9999,t))*K,k=u|0,v=u-k;return[P[k].x+(P[k+1].x-P[k].x)*v,P[k].y+(P[k+1].y-P[k].y)*v,P[k].s*U]};
  const[x,y,s]=at(p.t),h=24*s,len=.13,m=9;cx.globalAlpha=.9;cx.drawImage(glow[p.e.a.g],x-h,y-h,h*2,h*2);
  if(KIND==='social'){for(let k=0;k<3;k++){const t=p.t-k*.035;if(t<0)continue;const a=at(t);cx.globalAlpha=1-k*.24;cx.fillStyle=c.color;cx.beginPath();cx.arc(a[0],a[1],(4.4-k*.7)*a[2],0,TAU);cx.fill();cx.fillStyle='#fffaf0';cx.beginPath();cx.arc(a[0],a[1],(2.3-k*.4)*a[2],0,TAU);cx.fill()}continue}
  for(const[col,wide]of[[c.color,5.2],['#fffaf0',2.4]]){cx.strokeStyle=col;for(let k=0;k<m;k++){const t=p.t-len*(1-k/m);if(t<0)continue;const a=at(t),b=at(t+len/m);cx.globalAlpha=((k+1)/m)**1.6;cx.lineWidth=wide*a[2]*(.35+.65*(k+1)/m);cx.beginPath();cx.moveTo(a[0],a[1]);cx.lineTo(b[0],b[1]);cx.stroke()}}}
 labels();cx.globalAlpha=1}

// ---- Labels: nearest and chosen first. One that would cover another, the headline or a control is left out.
let blocks=[];
function blocked(){const c=cv.getBoundingClientRect();blocks=[...document.querySelectorAll('#nets,#groups,#tools,#panel:not([hidden])'+(open<.3&&!grp?',h1 span,.front p,.front a':''))].map(e=>{const b=e.getBoundingClientRect();return[b.left-c.left-6,b.top-c.top-4,b.right-c.left+6,b.bottom-c.top+4]})}
function labels(){
 const b=1;if(!(frame++%15))blocked();
 const boxes=[...blocks],body=N.filter(n=>n.f===1&&n.g1>.3).map(n=>{const r=n.r*n.q.s*U*(n.org?2.1*SIZE[n.org]:.8),v=KIND==='social'?r*4.2:r;return[n.q.x-r,n.q.y-v,n.q.x+r,n.q.y+v,n]}),rank=n=>(n===sel||n===hover?100:0)+(lit&&lit.has(n)?20:0)+n.q.z+n.links.length*.03+(n.shown?.5:0),hit=(B,o)=>B[0]<o[2]&&B[2]>o[0]&&B[1]<o[3]&&B[3]>o[1];
 cx.textBaseline='middle';cx.lineJoin='round';
 for(const n of[...N].sort((a,b)=>rank(b)-rank(a))){if((n.f<1&&n!==hover)||n.g1<.5){n.shown=false;n.la=0;continue}
  const big=n===sel||n===hover,fs=Math.round((W<600?11.5:13.5)*Math.min(1.2,.78+.24*n.q.s)*(big?1.2:1)*2)/2;cx.font=(big?700:600)+' '+fs+'px Manrope,system-ui,sans-serif';const w=cx.measureText(n.name).width,r=n.r*n.q.s*U*(n.org?2.7*SIZE[n.org]:KIND==='social'?1.45:1.25)+5,h=fs*.62,up=n.org?n.r*n.q.s*U*.7*SIZE[n.org]:KIND==='social'?n.r*n.q.s*U*2.6:0;
  const spots=[[n.q.x+r,n.q.y],[n.q.x-r-w,n.q.y],[n.q.x-w/2,n.q.y-r-h-up],[n.q.x-w/2,n.q.y+r+h+up]],tryAt=[n.side||0,0,1,2,3];let ok=null;
  for(const k of tryAt){const[x,y]=spots[k],B=[x-3,y-h,x+w+3,y+h];if(B[0]<4||B[2]>W-4||B[1]<4||B[3]>H-4||boxes.some(o=>hit(B,o))||body.some(o=>o[4]!==n&&hit(B,o)))continue;ok=[x,y];n.side=k;boxes.push(B);break}
  n.shown=!!ok;n.la=(n.la||0)+((ok?1:0)-(n.la||0))*.18;if(!ok)continue;
  cx.globalAlpha=b*(paused?1:n.la)*(big||lit?1:Math.max(.66,Math.min(1,.86+.4*n.q.z)));cx.lineWidth=5;cx.strokeStyle='rgba(235,232,225,.9)';cx.strokeText(n.name,...ok);cx.fillStyle='#22211d';cx.fillText(n.name,...ok)}}
const lighter=()=>{if(slow<2){slow++;avg=16;size()}};
let frame=0,inView=true; // Drawing stops while the networks are scrolled out of view
function ease(dt){const k=1-Math.exp(-dt*4);
 if(ty!==null){let d=(ty-yaw)%TAU;if(d>Math.PI)d-=TAU;if(d<-Math.PI)d+=TAU;yaw+=d*k;pitch+=(tp-pitch)*k;if(Math.abs(d)<.003&&Math.abs(tp-pitch)<.003)ty=null}
 zoom+=(tz-zoom)*k;const want=$('panel').hidden?0:1;open+=(want-open)*k;return ty!==null||Math.abs(tz-zoom)>.002||Math.abs(want-open)>.003}
function loop(t){
 // About 60 drawings a second are enough. Faster screens skip every other one, which halves the work.
 if(t-last<10.5){raf=requestAnimationFrame(loop);return}
 raf=0;const raw=t-last,dt=Math.min(.05,raw/1000||.016);last=t;if(!paused){step(dt);rotate(dt)}const moving=ease(paused&&still?1:dt);
 // A slower computer draws less detail from the next network on (see show), where the change is hidden by the fade.
 // Only a very slow one changes at once. This comes before drawing, because a change of size clears the canvas.
 if(age>6&&raw<200){avg+=(raw-avg)*.03;if(avg>90)lighter()}
 draw();
 // size() may already have asked for the next frame. A second request would start a second loop.
 if(!raf&&inView&&(!paused||moving||drag))raf=requestAnimationFrame(loop)}
function kick(){if(!raf){last=performance.now();raf=requestAnimationFrame(loop)}}

// ---- Choosing
const el=(t,x,c)=>{const e=document.createElement(t);if(x)e.textContent=x;if(c)e.className=c;return e},dot=(c,icon)=>{const i=el('i');if(icon){i.className='icon';i.style.color=c;i.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true">'+icon+'</svg>'}else i.style.background=c;return i},btn=(x,f)=>{const b=el('button',x);b.type='button';b.onclick=f;return b};
const low=n=>/^Indigenous/.test(n.name)?n.name:n.name[0].toLowerCase()+n.name.slice(1),term=(n,x)=>btn(x||n.name,()=>pick(n,true));
function face(p){ty=Math.atan2(-p[0],p[2]);tp=Math.max(-1,Math.min(1,Math.atan2(p[1],Math.hypot(p[0],p[2]))))*.6;vel=0}
const mean=S=>[0,1,2].map(q=>[...S].reduce((s,n)=>s+n.p[q],0));
function clear(){sel=route=grp=lit=null;timers.forEach(clearTimeout);timers=[];$('panel').hidden=true;$('go').value='';marks()}
function marks(){$('groups').classList.toggle('some',!!grp);for(const b of $('groups').children)b.setAttribute('aria-pressed',b.dataset.g===grp);document.body.classList.toggle('explore',!!grp||!$('panel').hidden)}
function openPanel(kids){const x=btn('×',()=>{clear();cv.focus();kick()});x.className='close';x.setAttribute('aria-label','Close');$('panel').replaceChildren(x,...kids);$('panel').hidden=false;$('panel').scrollTop=0;marks()}
const title=t=>{const h=el('h2',t);h.tabIndex=-1;return h};
function pick(n,focus){clear();sel=n;lit=new Set([n,...n.links.map(e=>other(e,n))]);$('go').value=n.id;const e=el('p',G[n.g].name,'eyebrow');e.prepend(dot(G[n.g].color,G[n.g].icon));const h=title(n.name),ul=el('ul');
 n.links.forEach(k=>{const li=el('li');k.a===n?li.append(el('b',n.name),' '+k.verb+' ',term(k.b,low(k.b))):li.append(term(k.a),' '+k.verb+' ',el('b',low(n)));ul.append(li)});
 openPanel([e,h,el('p',n.def),el('p',n.links.length+' connections','eyebrow'),ul]);if(focus)h.focus();face(n.p);pulses=[];if(!paused){spread(n,2);next=9}kick()}
let ends;
function paths(focus){clear();const a=by[ends[0]],b=by[ends[1]],prev=new Map([[a,null]]),q=[a];for(const n of q)n.links.forEach(e=>{const o=other(e,n);if(!prev.has(o)){prev.set(o,e);q.push(o)}});
 const way=[];for(let n=b;prev.get(n);n=other(prev.get(n),n))way.unshift(prev.get(n));
 route=new Set(way);lit=new Set([a,b,...way.flatMap(e=>[e.a,e.b])]);const h=title('Find a path'),pickers=el('div','','pick');
 ['From','To'].forEach((t,i)=>{const l=el('label',t),s=el('select');s.id='end'+i;opts(s);s.value=ends[i];s.onchange=()=>{ends[i]=s.value;paths();$('end'+i).focus()};l.append(s);pickers.append(l)});
 const ul=el('ul');way.forEach(e=>{const li=el('li');li.append(term(e.a),' '+e.verb+' ',term(e.b,low(e.b)));ul.append(li)});
 openPanel([h,pickers,el('p',a===b?'Choose two different terms.':'One of the shortest routes, in '+way.length+(way.length>1?' steps':' step')),ul,btn('Try another pair',()=>{do ends=[0,1].map(()=>N[Math.random()*N.length|0].id);while(ends[0]===ends[1]||by[ends[0]].links.some(e=>other(e,by[ends[0]])===by[ends[1]]));paths(true)})]);
 if(focus)h.focus();face(mean(lit));pulses=[];if(!paused)way.forEach((e,i)=>timers.push(setTimeout(()=>{if(route)send(e,0,new Set)},500+i*1000/SIGNAL)));kick()}

// ---- Drag to turn, choose a neuron, use the keys
let drag=null;const at=e=>{const c=cv.getBoundingClientRect(),x=e.clientX-c.left,y=e.clientY-c.top;let best=null,bd=e.pointerType==='touch'?26:16;N.forEach(n=>{if(!n.q||n.g1<.3)return;const d=Math.hypot(n.q.x-x,n.q.y-y)-n.r*n.q.s*U*(n.org?2.4:KIND==='social'?1.7:1)+(n.f<1?8:0);if(d<bd){bd=d;best=n}});return best};
cv.addEventListener('pointerdown',e=>{if(e.button)return;drag={x:e.clientX,y:e.clientY,m:0};vel=0;ty=null;cv.setPointerCapture(e.pointerId)});
cv.addEventListener('pointermove',e=>{if(drag){const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.m+=Math.abs(dx)+Math.abs(dy);drag.x=e.clientX;drag.y=e.clientY;if(drag.m>5){vel=dx*.003;yaw+=vel;pitch=Math.max(-.9,Math.min(.9,pitch-dy*.003))}}else if(e.pointerType!=='touch'){hover=at(e);cv.classList.toggle('hit',!!hover)}kick()});
cv.addEventListener('pointerup',e=>{const d=drag;drag=null;if(d&&d.m<=5){const n=at(e);n?pick(n):clear()}kick()});
cv.addEventListener('pointercancel',()=>{drag=null});cv.addEventListener('pointerleave',()=>{hover=null;kick()});
cv.addEventListener('keydown',e=>{const k={ArrowLeft:[-.15,0],ArrowRight:[.15,0],ArrowUp:[0,-.12],ArrowDown:[0,.12]}[e.key];if(k){e.preventDefault();ty=null;yaw+=k[0];pitch=Math.max(-.9,Math.min(.9,pitch+k[1]));kick()}});
addEventListener('keydown',e=>{if(e.key==='Escape'&&(!$('panel').hidden||grp)){clear();kick()}});

// ---- Controls
// Topics are in alphabetical order, unless the network has keepOrder. Then they stay in the order of its file.
const sorted=()=>NETWORKS[cur].keepOrder?GROUPS:[...GROUPS].sort((a,b)=>a[1].localeCompare(b[1]));
function opts(s,first){if(first){const o=el('option',first);o.value='';s.append(o)}sorted().forEach(([id,name])=>{const g=document.createElement('optgroup');g.label=name;N.filter(n=>n.g===id).sort((a,b)=>a.name.localeCompare(b.name)).forEach(n=>{const o=el('option',n.name);o.value=n.id;g.append(o)});s.append(g)})}
$('go').onchange=e=>{e.target.value?pick(by[e.target.value]):clear();kick()};
// ---- Rotating between the networks. It waits while someone explores, drags or has paused.
const HOLD=45;let held=0,changing=false;
function show(i){if(avg>27)lighter();ready(NETWORKS[0]);cur=i;const w=NETWORKS[i];ready(w);({G,N,by,E,FAR,busy,glow}=w.net);GROUPS=w.groups;KIND=w.id;ends=[...w.pair];hover=null;pulses=[];next=.6;held=0;age=still?1e3:0;N.forEach(n=>{n.a=0;n.la=0});
 $('groups').replaceChildren();$('groups').classList.toggle('many',GROUPS.length>6);sorted().forEach(([id,name,c,,icon])=>{const b=btn(name,()=>{const on=grp===id;clear();if(!on){grp=id;lit=new Set(N.filter(n=>n.g===id));face(mean(lit))}marks();blocked();kick()});b.dataset.g=id;b.prepend(dot(c,icon));$('groups').append(b)});
 $('go').replaceChildren();opts($('go'),'Choose a term');cv.setAttribute('aria-label','Moving network. '+w.about+'. Use the arrow keys to turn it, or choose a term from the menu.');
 [...$('nets').children].forEach((b,k)=>b.setAttribute('aria-pressed',k===i));$('panel').hidden=true;sel=route=grp=lit=null;marks()}
function change(i){if(changing||i===cur){held=0;return}clear();if(still||paused){show(i);if(paused)age=1e3;blocked();kick();return}changing=true;cv.style.opacity=0;setTimeout(()=>{show(i);cv.style.opacity=1;changing=false;blocked();kick()},900)}
NETWORKS.forEach((w,i)=>{const b=btn(w.tab,()=>change(i));b.append(el('span','','bar'));$('nets').append(b)});
function rotate(dt){if(!sel&&!route&&!grp&&!drag&&!changing&&document.activeElement!==$('go'))held+=dt;const b=$('nets').children[cur];if(b)b.lastChild.style.transform='scaleX('+Math.min(1,held/HOLD)+')';if(held>=HOLD)change((cur+1)%NETWORKS.length)}
const zoomBy=f=>{tz=Math.max(.6,Math.min(2.4,tz*f));kick()};$('in').onclick=()=>zoomBy(1.2);$('out').onclick=()=>zoomBy(1/1.2);
$('way').onclick=()=>paths(true);$('reset').onclick=()=>{clear();tz=1;ty=.5;tp=-.12;pulses=[];kick()};
const label=()=>$('pause').textContent=paused?'Play':'Pause';$('pause').onclick=()=>{paused=!paused;label();kick()};label();
addEventListener('organism',()=>kick());new IntersectionObserver(s=>{inView=s[s.length-1].isIntersecting;if(inView)kick()},{rootMargin:'-1px'}).observe(cv);new ResizeObserver(()=>{size();blocked()}).observe(cv);show(0);size();document.fonts&&document.fonts.load('600 13px Manrope').then(kick);
setTimeout(prepare,1500);
window.__net={get N(){return N},get E(){return E},live:()=>pulses,get cur(){return cur},hurry:()=>{held=HOLD-.5},grow:v=>{age=v},get age(){return age}};
})();
