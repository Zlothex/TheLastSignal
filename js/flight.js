// Uçak: görünüm, uçuş fiziği, göstergeler
import * as T from 'three';
import * as E from './engine.js';
import * as W from './world.js';
import {L_} from './i18n.js';
import {buildCockpit,innerShell,nameDecal,makeDoor} from './cockpit.js';
const v=()=>new T.Vector3(),q=()=>new T.Quaternion(),clamp=T.MathUtils.clamp,V1=v(),V2=v(),V3=v(),Q1=q();
export const KT=.514444,MPH=.44704,FT=.3048;
export const GEAR=new T.Vector3(1.72,-1.98,0),TAILW=new T.Vector3(-5.75,-.42,0),REST=Math.atan2(1.56,7.47);
export const S={pos:v(),vel:v(),q:q(),rates:v(),thr:0,thrT:0,inP:0,inR:0,inY:0,brake:0,gear:1,gearT:1,flap:0,flapT:0,mix:.8,tank:0,fuel:[60,60,0],cap:[80,80,120],eng:null,wind:v(),turb:0,onG:true,crashed:null,story:true,ias:0,alt:0,vs:0,hdg:90,g:1,aoa:0,pitch:0,bank:0,on:false,landed:0,cargo:220,time:0,burst:0,stall:0,auto:null,lastVS:0,wet:0};
const eng=()=>({run:false,start:0,rpm:0,temp:25,oil:0,hp:1,plug:1,leak:0,fire:0,cut:false,ht:0,tol:.85+Math.random()*.35,bad:0,over:0});S.ev=[];
S.eng=[eng(),eng()];
export function resetEng(){S.eng=[eng(),eng()]}
export const P={};
export function create(){
  const g=P.g=new T.Group();g.rotation.order='YZX';const m=W.A.plane;P.m=m;g.add(m);E.scene.add(g);const f=n=>{let r;m.traverse(o=>{if(o.name=='G_'+n)r=o});return r};
  P.shell=f('Shell');P.pl=f('PropL');P.pr=f('PropR');P.gl=f('GearL');P.gr=f('GearR');P.g0=P.gl.position.y;for(const o of[P.gl,P.gr])for(const m of[...o.children])if(m.isMesh&&/P_(Steel|Dark|Frame)$/.test(m.name)&&m.geometry.index){const p=m.geometry.attributes.position,I=m.geometry.index.array,A=[],B=[];for(let i=0;i<I.length;i+=3)(Math.min(p.getX(I[i]),p.getX(I[i+1]),p.getX(I[i+2]))<1.22&&p.getY(I[i])>-1.30?B:A).push(I[i],I[i+1],I[i+2]);if(B.length){const g=m.geometry.clone();g.setIndex(B);m.geometry.setIndex(A);const d=new T.Mesh(g,m.material);d.name='Destek';d.castShadow=d.receiveShadow=true;o.add(d)}}
  nameDecal(P.shell);P.shell.traverse(o=>{if(o.isMesh&&o.material.name=='P_Glass'){E.winMask(o);o.castShadow=false}});P.shell.traverse(o=>{if(o.isMesh&&o.material.name=='P_Alu')o.customDepthMaterial=E.winDepth()});P.shellIn=innerShell(P.shell);
  const dm=new T.ShaderMaterial({transparent:true,depthWrite:false,side:2,uniforms:{a:{value:0},t:{value:0},c:E.SKY.uHor},vertexShader:'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec2 u;uniform float a,t;uniform vec3 c;void main(){float r=length(u);if(r>1.||r<.1)discard;float an=atan(u.y,u.x);float b=.5+.5*cos(an*3.+t);float s=smoothstep(1.,.96,r)*smoothstep(.1,.25,r);float tip=smoothstep(.91,.94,r)*smoothstep(.99,.97,r);vec3 k=mix(vec3(.05)+c*.30,vec3(.75,.45,.08),tip*.6);gl_FragColor=vec4(k,(.07+.16*b*b*b+tip*.03)*s*a);}`});
  P.disc=[];for(const p of[P.pl,P.pr]){const d=new T.Mesh(new T.CircleGeometry(1.36,48),dm.clone());d.material.uniforms.c=E.SKY.uHor;d.rotation.y=Math.PI/2;d.position.copy(p.position);d.position.x+=.03;p.parent.add(d);d.renderOrder=5;P.disc.push(d)}
  // iniş ışıkları
  m.traverse(o=>{if(o.isMesh&&o.material.name=='P_LL')P.LL=o.material});
  // alev & duman
  P.fx=[particles(260,0),particles(260,1),particles(320,2)];P.fx.forEach(p=>E.scene.add(p));cockpit()}
function particles(n,kind){const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(n*3),3));g.setAttribute('d',new T.BufferAttribute(new Float32Array(n*3),3));
  const m=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:kind?T.NormalBlending:T.AdditiveBlending,uniforms:{texN:{value:E.texN},h:{value:900},t:E.SKY.uTime,lit:E.SKY.uHor},vertexShader:'attribute vec3 d;varying vec3 k;uniform float h;void main(){k=d;vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=d.y>0.?h*d.y/-p.z:0.;}',
   fragmentShader:`varying vec3 k;uniform highp sampler3D texN;uniform float t;uniform vec3 lit;void main(){vec2 p=gl_PointCoord-.5;float r=length(p)*2.;float n=texture(texN,vec3(p*.55+k.z,k.x*.5+k.z)).a;float a=smoothstep(1.,.15,r+(n-.5)*1.3);if(a<.01)discard;
   ${kind==2?'vec3 c=lit*mix(vec3(.62,.56,.48),vec3(.72),step(.5,0.))*(.55+.7*n);gl_FragColor=vec4(c,a*.34*(1.-k.x)*(1.-k.x)*smoothstep(0.,.05,k.x));':kind?'vec3 c=mix(vec3(.02,.018,.016),vec3(.14)+lit*.18,k.x)*(.6+n);gl_FragColor=vec4(c,a*.55*(1.-k.x)*smoothstep(0.,.08,k.x));':'vec3 c=mix(vec3(5.,2.6,.7),vec3(2.2,.35,.03),k.x+(1.-a)*.5);gl_FragColor=vec4(c*a*(1.-k.x)*1.1,1.);'}}`});
  const o=new T.Points(g,m);o.frustumCulled=false;o.renderOrder=8+kind;o.userData={n,i:0,p:[...Array(n)].map(()=>({a:9,l:1,s:1,v:v(),z:Math.random()}))};return o}
export function emit(kind,pos,vel,size,life){const o=P.fx[kind],u=o.userData,i=u.i=(u.i+1)%u.n,p=u.p[i];p.a=0;p.l=life;p.s=size;p.v.copy(vel);p.k=kind;o.geometry.attributes.position.setXYZ(i,pos.x,pos.y,pos.z)}
export function fx(dt){for(const o of P.fx){const u=o.userData,A=o.geometry.attributes.position,D=o.geometry.attributes.d;let any=0;for(let i=0;i<u.n;i++){const p=u.p[i];if(p.a>p.l){D.setXYZ(i,1,0,0);continue}any=1;p.a+=dt;const k=p.a/p.l;A.setXYZ(i,A.getX(i)+p.v.x*dt,A.getY(i)+p.v.y*dt,A.getZ(i)+p.v.z*dt);p.v.multiplyScalar(1-dt*.5);D.setXYZ(i,Math.min(k,1),p.s*(p.k?.5+k*2.2:1-k*.35),p.z)}o.visible=!!any;A.needsUpdate=D.needsUpdate=true;o.material.uniforms.h.value=innerHeight*1.1}}
const exL=new T.Vector3(3.2,.0,-2.5),exR=new T.Vector3(3.2,.0,2.5);
export function engPos(i,out=v()){return out.copy(i?exR:exL).applyQuaternion(P.g.quaternion).add(P.g.position)}
// ---- park hâlindeki uçağın katı hacmi: yürüyen çarpar, kamera içine girmez ----
const VX=.12,X0=-8.2,Z0=-9,NX=134,NZ=150,NY=34;let vox=null,sdf=null;
function solid(){vox=new Uint8Array(NX*NY*NZ);const c=Math.cos(REST),s=Math.sin(REST),gnd=GEAR.x*s+GEAR.y*c,inv=P.g.matrixWorld.clone().invert(),m4=new T.Matrix4(),A=v(),B=v(),D=v();P.g.updateMatrixWorld(true);inv.copy(P.g.matrixWorld).invert();
  const mark=(x,y,z)=>{const X=x*c-y*s,Y=x*s+y*c-gnd,i=((X-X0)/VX)|0,j=(Y/VX)|0,k=((z-Z0)/VX)|0;if(i>=0&&i<NX&&j>=0&&j<NY&&k>=0&&k<NZ)vox[(j*NZ+k)*NX+i]=1};
  P.m.traverse(o=>{if(!o.isMesh||!o.geometry.index||/^(Ad|Kapi)$/.test(o.name)||(o.parent&&o.parent.name=='ShellIn')||P.disc.includes(o))return;m4.multiplyMatrices(inv,o.matrixWorld);const p=o.geometry.attributes.position,I=o.geometry.index.array;for(let t=0;t<I.length;t+=3){A.fromBufferAttribute(p,I[t]).applyMatrix4(m4);B.fromBufferAttribute(p,I[t+1]).applyMatrix4(m4);D.fromBufferAttribute(p,I[t+2]).applyMatrix4(m4);const n=Math.min(60,Math.ceil(Math.max(A.distanceTo(B),A.distanceTo(D),B.distanceTo(D))/(VX*.8)))||1;for(let a=0;a<=n;a++)for(let b=0;b<=n-a;b++){const u=a/n,w=b/n,q=1-u-w;mark(A.x*q+B.x*u+D.x*w,A.y*q+B.y*u+D.y*w,A.z*q+B.z*u+D.z*w)}}});
  // baş hizasının altındaki her şey engel; işaretli uzaklık alanı
  const H=Math.ceil(1.74/VX),out=new Float32Array(NX*NZ).fill(99),inn=new Float32Array(NX*NZ).fill(99);for(let k=0;k<NZ;k++)for(let i=0;i<NX;i++){let b=0;for(let j=1;j<H;j++)if(vox[(j*NZ+k)*NX+i]){b=1;break}(b?out:inn)[k*NX+i]=0}
  const dt=F=>{const q=1.414;for(let k=0;k<NZ;k++)for(let i=0;i<NX;i++){const n=k*NX+i;let d=F[n];if(i)d=Math.min(d,F[n-1]+1);if(k){d=Math.min(d,F[n-NX]+1);if(i)d=Math.min(d,F[n-NX-1]+q);if(i<NX-1)d=Math.min(d,F[n-NX+1]+q)}F[n]=d}for(let k=NZ-1;k>=0;k--)for(let i=NX-1;i>=0;i--){const n=k*NX+i;let d=F[n];if(i<NX-1)d=Math.min(d,F[n+1]+1);if(k<NZ-1){d=Math.min(d,F[n+NX]+1);if(i<NX-1)d=Math.min(d,F[n+NX+1]+q);if(i)d=Math.min(d,F[n+NX-1]+q)}F[n]=d}};dt(out);dt(inn);sdf=new Float32Array(NX*NZ);for(let n=0;n<sdf.length;n++)sdf[n]=(out[n]?out[n]-.5:-(inn[n]-.5))*VX}
const parked=()=>P.g&&S.onG&&Math.abs(S.pitch-REST)<.06&&Math.hypot(S.vel.x,S.vel.z)<.5;
const SD=(x,z)=>{const a=clamp((x-X0)/VX-.5,0,NX-1.01),b=clamp((z-Z0)/VX-.5,0,NZ-1.01),i=a|0,k=b|0,u=a-i,w=b-k,n=k*NX+i;return(sdf[n]*(1-u)+sdf[n+1]*u)*(1-w)+(sdf[n+NX]*(1-u)+sdf[n+NX+1]*u)*w};
export function pushOut(p,r=.34){if(!parked())return 0;if(!sdf)solid();eu.setFromQuaternion(S.q,'YZX');const c=Math.cos(eu.y),s=Math.sin(eu.y);let hit=0;for(let n=0;n<5;n++){const dx=p.x-S.pos.x,dz=p.z-S.pos.z,X=dx*c-dz*s,Z=dx*s+dz*c;if(X<X0+.3||X>X0+NX*VX-.3||Z<Z0+.3||Z>Z0+NZ*VX-.3)return hit;const d=SD(X,Z);if(d>=r)return hit;const e=.1;let gx=SD(X+e,Z)-SD(X-e,Z),gz=SD(X,Z+e)-SD(X,Z-e);const l=Math.hypot(gx,gz)||1;gx/=l;gz/=l;const m=Math.min(r-d,.35)+.002;hit+=m;const mx=gx*m,mz=gz*m;p.x+=mx*c+mz*s;p.z+=-mx*s+mz*c}return hit}
// baştan kameraya giden yolda uçak varsa kamerayı öne al (0..1)
export function camClip(a,b){if(!parked())return 1;if(!sdf)solid();eu.setFromQuaternion(S.q,'YZX');const c=Math.cos(eu.y),s=Math.sin(eu.y),gy=S.pos.y+GEAR.x*Math.sin(REST)+GEAR.y*Math.cos(REST),L=a.distanceTo(b),N=Math.ceil(L/.1);for(let n=2;n<=N;n++){const t=n/N,x=a.x+(b.x-a.x)*t-S.pos.x,y=a.y+(b.y-a.y)*t-gy,z=a.z+(b.z-a.z)*t-S.pos.z,i=((x*c-z*s-X0)/VX)|0,k=((x*s+z*c-Z0)/VX)|0,j=(y/VX)|0;if(i<1||k<1||j<1||i>=NX-1||k>=NZ-1||j>=NY-1)continue;for(const q of[0,1,-1,NX,-NX,NX*NZ,-NX*NZ])if(vox[(j*NZ+k)*NX+i+q])return Math.max(.16,(t*L-.28)/L)}return 1}
// ---- yerleştir ----
export function park(x,z,hd,st){const y=W.groundY(x,z)+.06;S.q.setFromEuler(new T.Euler(0,(90-hd)*Math.PI/180,REST,'YZX'));V1.copy(GEAR).applyQuaternion(S.q);S.pos.set(x,y-V1.y,z);S.vel.set(0,0,0);S.rates.set(0,0,0);S.onG=true;S.gear=S.gearT=1;S.crashed=null;S.thr=S.thrT=0;S.auto=null;S.flap=S.flapT=0;S.landed=0;S.brake=1;S.burst=0;sync(0);derive()}
export function airborne(x,y,z,hd,sp,gear=0){S.q.setFromEuler(new T.Euler(0,(90-hd)*Math.PI/180,.03,'YZX'));S.pos.set(x,y,z);S.vel.set(sp,0,0).applyQuaternion(S.q);S.rates.set(0,0,0);S.onG=false;S.gear=S.gearT=gear;S.crashed=null;S.flap=S.flapT=0;S.landed=0;S.brake=0;for(const e of S.eng){e.run=true;e.cut=false;e.rpm=1900;e.temp=165;e.oil=70}S.thr=S.thrT=.55;sync(0);derive()}
const eu=new T.Euler();
function derive(){eu.setFromQuaternion(S.q,'YZX');S.hdg=((90-eu.y*57.29578)%360+360)%360;S.pitch=eu.z;S.bank=eu.x;V1.copy(S.vel).sub(S.wind);S.ias=V1.length();S.vs=S.vel.y;S.alt=S.pos.y}
export function fuelTotal(){return S.fuel[0]+S.fuel[1]+S.fuel[2]}
export function mass(){return 3900+S.cargo+fuelTotal()*2.72}
export function startEng(i){const e=S.eng[i];if(e.run||e.start>0)return;e.start=2.6}
export function step(dt){ // bir kare
  S.time+=dt;let n=Math.ceil(dt/.012);n=Math.min(n,8);for(let i=0;i<n;i++)sub(dt/n);derive();dust(dt);sync(dt)}
let wasG=true;function dust(dt){const des=W.cur&&W.cur.id=='tuc',v=Math.hypot(S.vel.x,S.vel.z);if(S.onG){if(!wasG&&v>12)for(let k=0;k<26;k++)puff(k&1,1.1,1.5);if(des&&v>5&&Math.random()<dt*v*.9)puff(Math.random()<.5,.7+v*.012,2.4);if(des&&v<12)for(let i=0;i<2;i++)if(S.eng[i].run&&S.thr>.35&&Math.random()<dt*22*S.thr){V2.set(-2-Math.random()*3,GEAR.y+.1,(i?2.5:-2.5)+(Math.random()-.5)*2).applyQuaternion(S.q).add(S.pos);emit(2,V2,V3.set(-9-Math.random()*6,.5+Math.random(),(Math.random()-.5)*3).applyQuaternion(S.q),1.3,2.2)}}wasG=S.onG}
function puff(l,s,life){V2.set(GEAR.x-.3-Math.random()*.8,GEAR.y+.15,(l?1:-1)*Math.abs(2.5)+(Math.random()-.5)*.5).applyQuaternion(S.q).add(S.pos);emit(2,V2,V3.set((Math.random()-.5)*2+S.vel.x*.12,.5+Math.random()*1.3,(Math.random()-.5)*2+S.vel.z*.12),s*(.7+Math.random()*.6),life*(.7+Math.random()*.5))}
function engines(dt){const tk=S.tank;let th=0;S.thr+=(S.thrT-S.thr)*Math.min(1,dt*2.5);S.asym=0;
  S.eng.forEach((e,i)=>{if(e.start>0){e.start-=dt;e.rpm+=(260-e.rpm)*dt*2;if(e.start<1.2&&Math.random()<dt*9)emit(1,engPos(i,V2).add(V3.set(-1.5,-.5,0).applyQuaternion(S.q)),V3.set(-3,.6,Math.random()-.5).applyQuaternion(S.q),.7,1.4);if(e.start<=0){if(S.fuel[tk]>0&&!e.cut){e.run=true;e.rpm=700}}}
    if(e.run&&S.fuel[tk]<=0){e.dry=(e.dry||0)+dt;if(e.dry>2.2){e.run=false;e.dry=0}}else e.dry=0;
    const mixE=1-Math.pow((S.mix-(S.alt>1500?.62:.8))*1.3,2),miss=((1-e.plug)*.28+(1-e.hp)*.34)*(.5+.5*Math.sin(S.time*23+i*2)*Math.sin(S.time*7.3)),tgt=e.run?(560+1720*Math.pow(S.thr,.8)*(.72+.28*clamp(S.ias/70,0,1)))*clamp(mixE,.5,1)*(1-miss)*(e.dry?.5+.5*Math.sin(S.time*19):1):(S.ias>35?250:0);
    if(!(e.start>0))e.rpm+=(tgt-e.rpm)*Math.min(1,dt*1.8);
    const load=e.run?S.thr*(S.thr*.5+.6)*(1.25-clamp(S.ias/120,0,.6))*(1+(.8-S.mix)*.8):0,tT=e.run?95+150*load+(1-e.hp)*55+Math.max(0,S.thr-.84)*165+(S.env||20)*.4:25;e.temp+=(tT-e.temp)*dt*(e.run?.045:.02);e.oil+=((e.run?45+38*clamp(e.rpm/1800,0,1)-e.leak*40-Math.max(0,e.temp-215)*.4:0)-e.oil)*dt*1.5;
    if(e.run){const b=(.0042+.0115*S.thr)*(.55+S.mix*.6)*dt*(S.burn||1);S.fuel[tk]=Math.max(0,S.fuel[tk]-b);e.leakT=(e.leakT||0)+e.leak*dt}
    const t=e.run?Math.min(10800,330000/Math.max(S.ias,18))*Math.pow(clamp((e.rpm-480)/1750,0,1.05),1.6)*(.7+.3*e.plug)*(.35+.65*e.hp):e.rpm>50?-120:-60;e.th=t;th+=t;S.asym+=(i?1:-1)*t;
    // aşırı zorlanan motor: ısınır, bozulur, sonunda yanar
    if(e.run&&S.on){e.ht=e.temp>222?e.ht+dt*Math.min(2.2,(e.temp-214)/10)*e.tol:Math.max(0,e.ht-dt*.6);if(e.ht>17&&!e.bad){e.bad=1;e.hp=Math.max(.3,e.hp-.18);S.ev.push(['bad',i])}if(e.bad&&e.ht>8)e.hp=Math.max(.3,e.hp-dt*.012);if(e.ht>38&&!e.over){e.over=1;e.fire=.5;S.ev.push(['fire',i])}}
    if(e.over&&e.fire>0){const off=S.thr<.14||!e.run;e.fire=off?e.fire-dt*.20:Math.min(2.2,e.fire+dt*.09);e.hp=Math.max(.12,e.hp-dt*(off?.008:.045));if(e.hp<=.14&&e.run){e.run=false;e.cut=true;S.ev.push(['dead',i])}if(e.fire<=0){e.fire=0;e.ht=0;e.over=0;S.ev.push(['out',i])}}
    if(e.run&&e.bad&&e.hp<.9&&Math.random()<dt*26*(1-e.hp)*(.3+S.thr)){engPos(i,V2).add(V3.set(-2.4,-.35,0).applyQuaternion(S.q));emit(1,V2,V3.copy(S.vel).multiplyScalar(.55).add({x:0,y:.5,z:0}),.55+Math.random()*.4,1.3)}
    if(e.fire>0){for(let k=0;k<2;k++)if(Math.random()<dt*(k?40:95)*Math.min(1,.35+e.fire)){engPos(i,V2);V2.x+=(Math.random()-.5)*.7;V2.y+=(Math.random()-.5)*.8;V2.z+=(Math.random()-.5)*.7;emit(k,V2,V3.set((Math.random()-.5)*.5+S.vel.x*.72,1.3+Math.random()*1.6+S.vel.y*.72,(Math.random()-.5)*.5+S.vel.z*.72),k?1.0:.62*e.fire+.32,k?2.6:.7)}}});return th}
function sub(dt){const th=engines(dt),m=mass(),st=S.story;S.gear+=clamp(S.gearT-S.gear,-dt/3.2,dt/3.2);S.flap+=clamp(S.flapT-S.flap,-dt*.3,dt*.3);
  const air=V1.copy(S.vel).sub(S.wind);if(S.turb>0){const a=S.time;air.x+=Math.sin(a*1.7)*S.turb*.7;air.y+=(Math.sin(a*2.3)+Math.sin(a*5.1)*.5)*S.turb;air.z+=Math.sin(a*1.1+2)*S.turb*.8}
  const sp=air.length(),loc=V2.copy(air).applyQuaternion(Q1.copy(S.q).invert()),al=sp>3?Math.atan2(-loc.y,loc.x):S.onG?S.pitch:0,be=sp>3?Math.asin(clamp(loc.z/sp,-1,1)):0,rho=1.225*Math.exp(-S.pos.y/9000),qd=.5*rho*sp*sp,Sg=42.6;S.aoa=al;
  let cl=.30+5.0*al+S.flap*.55;const as=.265;S.stall=al>as-.03&&!S.onG?clamp((al-as+.03)/.05,0,1):0;if(al>as)cl=Math.max(.5,(.30+5*as+S.flap*.55)*(1-(al-as)*3.2));if(al<-.2)cl=-.6;
  const cd=.026+.048*cl*cl+.020*S.gear+.045*S.flap+.9*be*be;const F=V3.set(th-qd*Sg*cd,qd*Sg*cl,-qd*Sg*be*1.1);
  // rüzgâr ekseni yaklaşık: sürükleme hız yönünde
  const f=new T.Vector3(th,0,0).applyQuaternion(S.q);if(sp>.5){const d=air.clone().divideScalar(sp);f.addScaledVector(d,-qd*Sg*cd);const rgt=new T.Vector3(0,0,1).applyQuaternion(S.q),lf=rgt.clone().cross(d).normalize();f.addScaledVector(lf,qd*Sg*cl);f.addScaledVector(rgt,-qd*Sg*be*1.3)}
  f.y-=m*9.81;S.g=(f.y+m*9.81)/(m*9.81);
  // dönüş
  const ef=clamp(qd/1100,0,1.25),r=S.rates;let tp,tr,ty;
  if(!S.onG){if(st){const bT=S.inR*.78,pT=clamp(S.inP*.24+.0,-.22,.26)+(S.trim||0);const gam=Math.asin(clamp(S.vel.y/Math.max(sp,5),-1,1));let want=pT;if(sp<41)want=Math.min(want,-.02);tp=clamp((want-gam)*1.5,-.26,.26)+Math.abs(Math.sin(S.bank))*.05+(1/Math.max(Math.cos(S.bank),.5)-1)*.10;if(al>as-.045&&tp>0)tp=-.05;tr=clamp((bT-S.bank)*1.7,-.75,.75)}
    else{tp=S.inP*.55*ef+(.045+(S.trim||0)-al)*1.1*ef-S.stall*.5;tr=S.inR*.95*ef-S.bank*.05*ef+S.stall*Math.sin(S.time*3)*.5}
    ty=S.inY*.22*ef+be*1.5*ef+S.asym*6e-6*(st?.25:1)*(1-ef*.5);if(S.turb>0){tr+=Math.sin(S.time*3.1)*S.turb*.045;tp+=Math.sin(S.time*2.2)*S.turb*.02}
    const k=Math.min(1,dt*(st?3.6:2.8));r.z+=(tp-r.z)*k;r.x+=(tr-r.x)*k;r.y+=(-ty-r.y)*k}
  else{const w=Math.hypot(S.vel.x,S.vel.z);const lift=clamp((w-14)/16,0,1);const rot=w>36?clamp(S.inP,-.2,1)*.17:0;const pt=REST*(1-lift)+rot;r.z=clamp((pt-S.pitch)*2.2,-.3,.3);r.x=-S.bank*4;const steer=(S.inY+S.inR*.8)*clamp(w/3,0,1)*(.55-.38*clamp(w/25,0,1))+S.asym*3.2e-6*clamp(w/4,0,1)*(st?.35:1);r.y+=(-steer+(S.burst||0)*.115*clamp(w/16,0,1)-r.y)*Math.min(1,dt*3)}
  // açısal hız gövde ekseninde (x yuvarlanma, y sapma, z yunuslama)
  if(S.onG){eu.setFromQuaternion(S.q,'YZX');eu.y+=r.y*dt;eu.z+=r.z*dt;eu.x*=1-Math.min(1,dt*5);S.q.setFromEuler(eu)}else{const hl=Math.max(Math.cos(S.bank),.2),co=sp>20?9.81*Math.tan(clamp(S.bank,-1.1,1.1))/sp:0;Q1.set(r.x*dt/2,0,r.z*dt/2,1).normalize();S.q.multiply(Q1);Q1.set(0,(r.y-co*.92)*dt/2,0,1).normalize();S.q.premultiply(Q1);S.q.normalize()}
  eu.setFromQuaternion(S.q,'YZX');S.pitch=eu.z;S.bank=eu.x;
  S.vel.addScaledVector(f,dt/m);S.pos.addScaledVector(S.vel,dt);
  // yer
  const gy=W.groundY(S.pos.x,S.pos.z)+.06,wp=V1.copy(GEAR).applyQuaternion(S.q).add(S.pos),low=wp.y-gy;S.agl=low;
  if(low<=0){const wet=W.overWater(S.pos.x,S.pos.z),rough=W.cur&&(Math.abs(S.pos.z)>200||Math.abs(S.pos.x)>(W.cur.rwh||(st?1050:660)));
    if(!S.onG){S.lastVS=-S.vel.y;const lim=st?6.5:4.2;if(wet)S.crashed='water';else if(S.gear<.95)S.crashed='gear';else if(rough)S.crashed='terrain';else if(S.lastVS>lim||Math.abs(S.bank)>.30)S.crashed='hard';else{S.onG=true;S.landed=S.time;S.touch=S.lastVS}}
    S.pos.y-=low;if(S.vel.y<0)S.vel.y=0;
    const fw=V2.set(1,0,0).applyQuaternion(S.q);fw.y=0;fw.normalize();const vf=S.vel.dot(fw),sd=V3.set(-fw.z,0,fw.x),vs=S.vel.dot(sd);S.vel.addScaledVector(sd,-vs*Math.min(1,dt*6));const rr=(.18+S.brake*2.9*(1-.42*S.wet)*(S.burst?.72:1)+(S.burst?.55:0)+(Math.abs(S.pos.z)>25?.35:0)+(W.cur.rwh&&Math.abs(S.pos.x)>W.cur.rw+4?2.6:0))*Math.sign(vf),dv=clamp(rr*dt,-Math.abs(vf),Math.abs(vf));S.vel.addScaledVector(fw,-dv)}
  else if(low>.25&&S.onG&&S.vel.y>.1)S.onG=false;
  if(S.onG&&low<=0){for(const c of W.colliders)if(Math.hypot(S.pos.x-c.x,S.pos.z-c.z)<(c.r||Math.max(c.w,c.d)/2)+7&&S.vel.length()>2)S.crashed='build'}}
// ana takım: kaporta içindeki menteşeden geriye katlanır, tekerin altı dışarıda kalır
const HX=1.50,HY=-.56,GA=1.40;let pa=[0,0];
function sync(dt){const g=P.g;if(!g)return;g.position.copy(S.pos);g.quaternion.copy(S.q);
  S.eng.forEach((e,i)=>{const p=i?P.pr:P.pl;pa[i]+=dt*Math.min(e.rpm,260+e.rpm*.05)*.1047;p.rotation.x=pa[i];const b=clamp((e.rpm-240)/420,0,1);p.visible=b<.75;const d=P.disc[i];d.material.uniforms.a.value=b;d.material.uniforms.t.value=pa[i]*1.7;d.visible=b>.02});
  const k=S.gear;{const u=1-k,a=-(u*u*(3-2*u))*GA,c=Math.cos(a),s=Math.sin(a);for(const o of[P.gl,P.gr]){o.rotation.z=a;o.position.set(HX-(c*HX-s*HY),HY-(s*HX+c*HY),0);o.visible=true;for(const m of o.children)if(m.name.endsWith('P_Alu'))m.visible=k>.10;else if(m.name=='Destek')m.visible=k>.45}}
  if(C.gl){const dn=k>.98,mv=k>.02&&!dn;C.gl.emissiveIntensity=dn?1.1:0;C.gl.color.setHex(dn?0x1d6b2c:0x0c1a10);C.gr.emissiveIntensity=mv?1.3:0;C.gr.color.setHex(mv?0x9c140e:0x2a0806)}if(P.LL)P.LL.emissiveIntensity=S.lights?8:0;gauges()}
// ---- kokpit ----
const C=P.c={};
function dial(draw,N=320){const c=document.createElement('canvas');c.width=c.height=N;const g=c.getContext('2d');g.scale(N/640,N/640);draw(g);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t}
const IV='#eee4c6',FN='"Josefin Sans","DejaVu Sans",Arial,sans-serif';
function face(g,o){g.fillStyle='#0e0e0f';g.fillRect(0,0,640,640);g.translate(320,320);g.textAlign='center';g.textBaseline='middle';const A=(d,r)=>{d=d*Math.PI/180;return[r*Math.sin(d),-r*Math.cos(d)]};
  for(const[f,t,c]of o.arc||[]){g.strokeStyle=c;g.lineWidth=17;g.beginPath();g.arc(0,0,292,(o.a0+(o.a1-o.a0)*f-90)*Math.PI/180,(o.a0+(o.a1-o.a0)*t-90)*Math.PI/180);g.stroke()}
  const n=(o.lab.length-1),tot=n*o.min;g.strokeStyle=g.fillStyle=IV;for(let i=0;i<=tot;i++){const a=o.a0+(o.a1-o.a0)*i/tot,M=i%o.min==0;g.lineWidth=M?9:4;g.beginPath();g.moveTo(...A(a,300));g.lineTo(...A(a,M?248:272));g.stroke()}
  g.font='700 60px '+FN;o.lab.forEach((t,i)=>{if(t!=='')g.fillText(t,...A(o.a0+(o.a1-o.a0)*i/n,203))});g.font='600 40px '+FN;g.fillText(L_(o.name),0,-108);g.fillStyle='#b9b097';g.font='400 29px '+FN;g.fillText(L_(o.unit),0,122)}
const G='#3f8a46',YY='#c79a2c',RD='#b02d20';
const D={
 g0:{name:['HIZ','SPEED','FAHRT'],unit:['MİL/SAAT','MPH','MPH'],lab:[0,40,80,120,160,200,240],a0:20,a1:320,min:4,arc:[[.33,.79,G],[.79,.92,YY],[.92,1,RD]]},
 g1:{name:['İRTİFA','ALTITUDE','HÖHE'],unit:['x100 AYAK','x100 FEET','x100 FUSS'],lab:[0,1,2,3,4,5,6,7,8,9,''],a0:0,a1:360,min:5},
 g3:{name:['TIRMANMA','CLIMB','STEIGEN'],unit:['x1000 AYAK/DK','x1000 FT/MIN','x1000 FT/MIN'],lab:[2,1,0,1,2],a0:-240,a1:60,min:5},
 g4:{name:['DEVİR','R.P.M.','DREHZAHL'],unit:['x100','x100','x100'],lab:[5,10,15,20,25],a0:-140,a1:140,min:5,arc:[[.4,.82,G],[.92,1,RD]]},
 g5:{name:['YAKIT','FUEL','BENZIN'],unit:['GALON','GALLONS','GALLONEN'],lab:[0,20,40,60,80],a0:-130,a1:130,min:4,arc:[[0,.12,RD]]},
 g6:{name:['MOTOR ISI','ENG. TEMP','MOTORTEMP'],unit:['°C','°C','°C'],lab:[50,100,150,200,250],a0:-130,a1:130,min:5,arc:[[.3,.78,G],[.86,1,RD]]},
 g7:{name:['YAĞ','OIL','ÖL'],unit:['PSI','PSI','PSI'],lab:[0,25,50,75,100],a0:-130,a1:130,min:5,arc:[[.5,.9,G],[0,.3,RD]]},
 g8:{name:['EMME','MANIFOLD','LADEDR.'],unit:['İNÇ CIVA','IN. HG','IN. HG'],lab:[10,20,30,40,50],a0:-140,a1:140,min:5},
 g9:{name:['SAAT','CLOCK','UHR'],unit:['','',''],lab:['12',1,2,3,4,5,6,7,8,9,10,11,''],a0:0,a1:360,min:5}};
export const ND=[];export let dialList=[];
function cockpit(){const c=W.A.cockpit;C.g=c;P.g.add(c);c.visible=false;c.traverse(o=>{o.layers.set(1);if(o.isMesh){o.castShadow=false;o.receiveShadow=false}});
  buildCockpit(c,C);P.door=makeDoor(P.shell,c);
  const pan=C.pan=new T.Group();pan.position.set(3.33,.215,0);pan.rotation.z=-.1745;P.g.add(pan);pan.visible=false;relabel();C.front(pan,W.A.gauges.gauges);
  C.lamp=new T.PointLight(0xffa860,.3,1.6,1.6);C.lamp.position.set(2.9,.62,0);C.lamp.layers.set(1);P.g.add(C.lamp);C.fill=new T.PointLight(0xbcd0ff,.55,3.4,1.2);C.fill.position.set(1.7,.9,0);C.fill.layers.set(1);P.g.add(C.fill);C.fill.intensity=1.9;C.lamp.intensity=.55;C.lamp.position.set(2.75,.70,0);C.lamp.visible=C.fill.visible=false}
export function relabel(){const pan=C.pan;if(!pan)return;const keep=pan.children.filter(o=>o.userData.keep);pan.clear();keep.forEach(o=>pan.add(o));ND.length=0;dialList=[];const tx={};const js=W.A.gauges.gauges;const cg=new T.CircleGeometry(1,40),ng=new T.BufferGeometry();
  const shape=(l,w,t)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([0,-t,w, 0,l*.82,w*.7, 0,l,0, 0,l*.82,-w*.7, 0,-t,-w],3));g.setIndex([0,2,1,0,3,2,0,4,3,0,1,2,0,2,3,0,3,4]);return g};
  const nm=new T.MeshBasicMaterial({color:0xf6e8bf}),om=new T.MeshBasicMaterial({color:0xe08a30});const nA=shape(.78,.05,.2),nB=shape(.5,.085,.15),hub=new T.CircleGeometry(.1,20);
  const mul={};js.forEach(([t,by,bz,r],i)=>{const k=t.slice(0,-4),y=bz,z=-by;const grp=new T.Group();grp.position.set(-.006,y,z);grp.scale.setScalar(r);pan.add(grp);const add=(g,m,x,ry=-Math.PI/2)=>{const o=new T.Mesh(g,m);o.rotation.y=ry;o.position.x=x;o.layers.set(1);grp.add(o);return o};
    const nth=mul[k]=(mul[k]||0)+1;
    if(k=='g2'){const s=dial(g=>{g.fillStyle='#5f9cc0';g.fillRect(0,0,640,640);g.fillStyle='#5d3d22';g.fillRect(0,320,640,320);g.strokeStyle=IV;g.lineWidth=7;g.beginPath();g.moveTo(0,320);g.lineTo(640,320);for(const d of[-2,-1,1,2]){g.moveTo(320-60-20*Math.abs(d),320+d*52);g.lineTo(320+60+20*Math.abs(d),320+d*52)}g.stroke()});const m=new T.MeshBasicMaterial({map:s,color:0xbbbbbb}),o=add(cg,m,0);const b=dial(g=>{g.clearRect(0,0,640,640);g.strokeStyle='#f0a03a';g.lineWidth=15;g.beginPath();g.moveTo(130,320);g.lineTo(260,320);g.arc(320,320,60,Math.PI,0,true);g.moveTo(380,320);g.lineTo(510,320);g.stroke()});const bm=new T.MeshBasicMaterial({map:b,transparent:true});add(cg,bm,-.02);ND.push({k:'hor',o,t:s,grp});dialList.push({k:'horizon',grp});return}
    if(k=='g10'&&bz>.3)return;
    if(k=='g10'){const c=document.createElement('canvas');c.width=1440;c.height=160;const g=c.getContext('2d');g.fillStyle='#060606';g.fillRect(0,0,1440,160);g.fillStyle=g.strokeStyle=IV;g.textAlign='center';g.font='700 66px '+FN;for(let d=0;d<360;d+=5){const x=d*4;g.fillRect(x-2,0,4,d%10?24:42);if(d%30==0){const s={0:L_(['K','N','N']),90:L_(['D','E','O']),180:L_(['G','S','S']),270:L_(['B','W','W'])}[d]||d/10;for(const xx of[x,x+1440])g.fillText(s,xx,112)}}const t=new T.CanvasTexture(c);t.wrapS=T.RepeatWrapping;t.colorSpace=T.SRGBColorSpace;t.repeat.x=.25;const bk=dial(g=>{g.fillStyle='#0e0e0f';g.fillRect(0,0,640,640);g.fillStyle=IV;g.font='600 42px '+FN;g.textAlign='center';g.fillText(L_(['İSTİKAMET','HEADING','KURS']),320,140)});add(cg,new T.MeshBasicMaterial({map:bk,color:0xbbbbbb}),0);add(new T.PlaneGeometry(1.64,.62),new T.MeshBasicMaterial({map:t,color:0xd8d8d8}),-.02);add(new T.PlaneGeometry(.025,.66),om,-.03);ND.push({k:'hdg',t});dialList.push({k:'heading',grp});return}
    const d=D[k];tx[k]??=dial(g=>face(g,d));add(cg,new T.MeshBasicMaterial({map:tx[k],color:0xbbbbbb}),0);const piv=x=>{const p=new T.Group();p.position.x=x;grp.add(p);return p};const a=piv(-.05),n=new T.Mesh(nA,nm);n.layers.set(1);a.add(n);const h=new T.Mesh(hub,new T.MeshBasicMaterial({color:0x222222}));h.rotation.y=-Math.PI/2;h.position.x=-.01;h.layers.set(1);a.add(h);let b;if(k=='g1'||k=='g9'){b=piv(-.035);const m=new T.Mesh(nB,nm);m.layers.set(1);b.add(m)}
    ND.push({k,n:nth-1,a,b,d,v:0});dialList.push({k,grp,n:nth-1})});
  // cam yansıması
  pan.updateMatrixWorld(true)}
const smo={};
function gauges(){if(!C.pan||!E.inner)return;const rd=Math.PI/180;
  ND.forEach((x,i)=>{if(x.k=='hor'){x.o.rotation.set(0,0,0);x.o.rotation.order='YXZ';x.o.rotation.y=-Math.PI/2;x.o.rotation.z=S.bank;x.t.offset.y=clamp(S.pitch*.9,-.4,.4);return}if(x.k=='hdg'){x.t.offset.x=S.hdg/360-.125;return}
    const e=S.eng[x.n&1];let f=0;switch(x.k){case'g0':f=S.ias/MPH/240;break;case'g1':{const ft=S.alt/FT;f=(ft/1000)%1;x.b.rotation.x=ft/10000*Math.PI*2;break}case'g3':f=.5+clamp(S.vs/FT*60/4000,-.5,.5);break;case'g4':f=(e.rpm/100-5)/20;break;case'g5':f=S.fuel[x.n]/80;break;case'g6':f=(e.temp-50)/200;break;case'g7':f=e.oil/100;break;case'g8':f=e.run?.08+S.thr*.62:.5;break;case'g9':{const h=(S.clock||7.2)+S.time/3600;f=h%1;x.b.rotation.x=(h%12)/12*Math.PI*2;break}}
    f=clamp(f,-.02,1.02);if(x.k!='g1'&&x.k!='g9'){x.v+=(f-x.v)*.18;f=x.v+(e.run?Math.sin(S.time*40+i)*.002:0)}x.a.rotation.x=(x.d.a0+(x.d.a1-x.d.a0)*f)*rd});
  for(const y of[C.yl,C.yr])y.rotation.z=S.inP*.17;for(const w of C.wh)w.rotation.x=S.inR*1.1;C.lv[0].rotation.z=.44-1.04*S.thr;C.lv[1].rotation.z=.30-.72*S.thr;C.lv[2].rotation.z=.45-.95*(S.mix-.6)/.4;C.trim.rotation.z=S.time*0+(S.trim||0)*9-S.inP*.25}
let lastIn=null;export function inside(on){E.setInner(on);C.g.visible=C.pan.visible=true;C.lamp.visible=C.fill.visible=on;P.shell.visible=!on;P.shellIn.visible=on;if(C.caster)C.caster.visible=on;
  const n=P.g.children.length;if(lastIn!==on+'|'+n){lastIn=on+'|'+n;const l=on?1:0,set=o=>o.traverse(x=>{if(!x.isLight)x.layers.set(l)});set(C.g);set(C.pan);for(const c of P.g.children)if(c.userData.yaw!=null)set(c)}}
// ---- kameralar ----
export const CAM={mode:'chase',yaw:0,pit:0,d:19,p:v(),l:v(),init:true,zoom:1};
const sm=v(),EY=new T.Vector3(2.16,.80,-.36);
export function flightCam(dt,cam,shake){for(const c of P.g.children)if(c.userData.pilot)c.visible=CAM.mode!='cockpit';E.POST.dof.value=0;const g=P.g;
  if(CAM.mode=='cockpit'){inside(true);E.setNear(.6);const yaw=-CAM.yaw,pt=CAM.pit-.20;cam.fov=68;V1.copy(EY);if(shake){V1.y+=Math.sin(S.time*31)*.0006*shake+(S.turb?Math.sin(S.time*9)*.004*S.turb*shake:0)}V1.applyQuaternion(g.quaternion).add(g.position);cam.position.copy(V1);Q1.setFromEuler(new T.Euler(pt,yaw-Math.PI/2,0,'YXZ'));cam.quaternion.copy(g.quaternion).multiply(Q1);return}
  inside(false);E.setNear(.5);cam.fov=46;V1.set(1,0,0).applyQuaternion(g.quaternion);const hd=Math.atan2(-V1.z,V1.x),D=CAM.d*CAM.zoom;
  const a=hd+Math.PI-CAM.yaw,p=clamp(.16+CAM.pit,-.25,1.3);V2.set(Math.cos(a)*Math.cos(p)*D,Math.sin(p)*D+.6,-Math.sin(a)*Math.cos(p)*D);V2.add(g.position).addScaledVector(V3.copy(S.vel).multiplyScalar(-.022),1);
  const gy=W.groundY(V2.x,V2.z)+.8;if(V2.y<gy)V2.y=gy;if(CAM.init){CAM.p.copy(V2).sub(g.position);CAM.init=false}const rel=V2.sub(g.position);CAM.p.lerp(rel,1-Math.exp(-dt*4.5));cam.position.copy(g.position).add(CAM.p);if(shake&&S.turb)cam.position.y+=Math.sin(S.time*8)*.08*S.turb*shake;
  V3.set(0,1.6,0).add(g.position).addScaledVector(V1,3);cam.up.set(0,1,0);cam.lookAt(V3);cam.rotateZ(-S.bank*.10)}
