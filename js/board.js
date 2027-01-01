// Uçağa binme: kapı açılır, yolcular sırayla girer, kapı kapanır
import * as T from 'three';
import * as E from './engine.js';import * as W from './world.js';import * as F from './flight.js';import * as AU from './audio.js';
import {G} from './game.js';import {take} from './input.js';
const S=F.S,v=(x,y,z)=>new T.Vector3(x,y,z),ease=k=>k*k*(3-2*k);
const gnd=()=>W.cur.ground+.06,at=(x,y,z)=>v(x,y,z).applyQuaternion(S.q).add(S.pos);
// gövdeye göre yatay nokta (yükseklik yerden)
const fl=(x,z)=>{const e=new T.Euler().setFromQuaternion(S.q,'YZX'),c=Math.cos(e.y),s=Math.sin(e.y);return[S.pos.x+x*c+z*s,S.pos.z-x*s+z*c]};
const tween=(d,f)=>{const t0=G.t;return G.until(()=>{const k=Math.min(1,(G.t-t0)/d);f(ease(k),k);return k>=1})};
let step=null;function stool(){if(step){step.removeFromParent();step=null}const m=E.detail(new T.MeshStandardMaterial({color:0x6b4a2c,roughness:.8}),{s:1.6,b:.2,a:.5,k:'vec3(1.,1.,.2)'}),g=new T.Group(),b=(w,h,d,x,y,z)=>{const o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;g.add(o)};
  b(.62,.035,.28,0,.235,0);b(.035,.22,.24,-.27,.11,0);b(.035,.22,.24,.27,.11,0);b(.50,.03,.03,0,.10,.08);const[x,z]=fl(-2.07,-1.02);g.position.set(x,gnd(),z);g.rotation.y=new T.Euler().setFromQuaternion(S.q,'YZX').y;W.root.add(g);return step=g}
export function door(k){if(F.P.door)F.P.door.rotation.y=-1.75*k}
async function enter(a){ // yerden basamağa, oradan eşiğe
  a.goal=null;a.look=null;a.seat=1;const e=F.P.g.rotation,yaw=new T.Euler().setFromQuaternion(S.q,'YZX').y,g=gnd(),sill=at(-2.07,-.60,-.62).y,A=fl(-2.07,-1.50),B=fl(-2.07,-1.02),C=fl(-2.07,-.55),D=fl(-1.75,-.10);const ry=yaw; // kapıya dön: gövdenin +z yönü
  const p=a.g.position,r0=a.g.rotation.y;let dr=Math.atan2(Math.sin(ry-r0),Math.cos(ry-r0));await tween(.35,k=>a.g.rotation.y=r0+dr*k);
  const go=async(P,Q,y0,y1,d,duck0,duck1)=>{await tween(d,(k,l)=>{p.x=P[0]+(Q[0]-P[0])*l;p.z=P[1]+(Q[1]-P[1])*l;p.y=y0+(y1-y0)*ease(Math.min(1,l*1.5));a.speed=Math.hypot(Q[0]-P[0],Q[1]-P[1])/d*1.25;a.duck=duck0+(duck1-duck0)*l})};
  await go([p.x,p.z],A,g,g,.35,0,.1);AU.fxs('wood');await go(A,B,g,g+.25,.62,.1,.45);AU.fxs('step');await go(B,C,g+.25,sill,.72,.45,1);AU.fxs('stepd');await go(C,D,sill,sill-.02,.6,1,1);a.speed=0;a.duck=0;a.seat=0;a.g.visible=false}
G.board=async(o={})=>{const act=G.act,who=(o.who||['tom','clara']).map(n=>act[n]).filter(Boolean),wv=o.wave&&act[o.wave],c=act.clara;let skip=0;const on=e=>{if(e.type=='keydown'&&!/Enter|Escape/.test(e.code))return;skip=1};G.mode='cut';document.body.dataset.mode='cut';G.bars(1);G.obj(null);G.hint(null);S.thr=S.thrT=0;
  await G.fade(1,.35);stool();door(0);who.forEach((a,i)=>{const[x,z]=fl(-2.6-i*1.15,-4.3-i*.75);a.g.visible=true;a.pose='idle';a.look=null;a.pos(x,z,0);const[q,w]=fl(-2.07,0);a.face(q,w)});
  if(wv){const[x,z]=fl(-5.6,-5.4);wv.goal=null;wv.pos(x,z,0);wv.pose='idle';wv.look=c;wv.face(c.g.position.x,c.g.position.z)}
  const run=(async()=>{const g=W.cur.ground,cam=(a,b,o)=>{const[x,z]=fl(a[0],a[2]),[q,w]=fl(b[0],b[2]);const e=o.to&&fl(o.to[0],o.to[2]);G.shot(v(x,g+a[1],z),v(q,g+b[1],w),{...o,to:e?v(e[0],g+o.to[1],e[1]):undefined})};
   cam([-5.9,1.75,-7.2],[-2.4,1.15,-1.6],{to:[-5.2,1.65,-6.6],d:9,fov:38});await G.fade(0,.5);AU.fxs('clunk');await tween(1.25,k=>door(k));AU.fxs('metal');
   for(const a of who){const[x,z]=fl(-2.07,-1.85);const last=a==c&&wv;a.walkTo(x,z,1.5);
     if(last){await G.until(()=>!a.goal);a.speed=0;cam([-3.9,1.62,-.75],[-2.1,1.42,-2.0],{fov:34,d:6,dof:.35});const r0=a.g.rotation.y,ry=Math.atan2(wv.g.position.x-a.g.position.x,wv.g.position.z-a.g.position.z),d=Math.atan2(Math.sin(ry-r0),Math.cos(ry-r0));a.look=wv;await tween(.55,k=>a.g.rotation.y=r0+d*k);a.pose='wave';a.mood={smile:.8};await G.wait(1.5);
       wv.look=a;wv.face(a.g.position.x,a.g.position.z);wv.pose='wave';wv.mood={smile:.7};G.two(a,wv,{dist:2.6,fov:40});if(o.say)await o.say();else await G.wait(2.3);a.pose='idle';a.look=null;await G.wait(.35);cam([-5.2,1.6,-5.2],[-2.2,1.2,-1.0],{to:[-4.9,1.55,-4.8],d:7,fov:36})}
     else await G.until(()=>!a.goal);await enter(a)}
   await G.wait(.25);AU.fxs('metal');await tween(1.0,k=>door(1-k));AU.fxs('thudd');await G.wait(.7)})();
  addEventListener('keydown',on);const btn=document.getElementById('start');btn.textContent='›';
  try{await Promise.race([run,G.until(()=>skip&&G.t>0||take('Pst'))])}finally{removeEventListener('keydown',on)}run.catch(()=>{});
  G.tl=(G.tl||0)+1;document.getElementById('sub').classList.remove('on');await G.fade(1,.45);for(const a of who){a.speed=0;a.goal=null;a.duck=0;a.seat=0;a.pose='idle';a.look=null}if(wv)wv.pose='idle';door(0);if(step){step.removeFromParent();step=null}};
