// Karakterler: duruş, yürüyüş, konuşma, göz kırpma, bakış
import * as T from 'three';
import {actor,groundY} from './world.js';
import {scene} from './engine.js';
const q1=new T.Quaternion(),q2=new T.Quaternion(),v1=new T.Vector3(),v2=new T.Vector3(),AX={X:new T.Vector3(1,0,0),Y:new T.Vector3(0,0,-1),Z:new T.Vector3(0,1,0)};
export const POSE={
 idle:{upperarm_l:[['Y',33],['X',3]],upperarm_r:[['Y',-33],['X',3]],lowerarm_l:[['X',-12],['Z',-8]],lowerarm_r:[['X',-12],['Z',8]]},
 hips:{upperarm_l:[['Y',14],['X',14]],lowerarm_l:[['Y',52],['X',-18]],upperarm_r:[['Y',-14],['X',14]],lowerarm_r:[['Y',-52],['X',-18]]},
 cross:{upperarm_l:[['Y',36],['X',-22]],lowerarm_l:[['X',-66],['Z',-62]],upperarm_r:[['Y',-36],['X',-16]],lowerarm_r:[['X',-58],['Z',66]]},
 map:{upperarm_l:[['Y',34],['X',-16]],lowerarm_l:[['X',-70],['Z',-18]],upperarm_r:[['Y',-34],['X',-16]],lowerarm_r:[['X',-70],['Z',18]],head:[['X',16]]},
 point:{upperarm_r:[['Y',-30],['X',-62]],lowerarm_r:[['X',-22]],upperarm_l:[['Y',33]],lowerarm_l:[['X',-12]]},
 wave:{upperarm_r:[['Y',52]],lowerarm_r:[['Y',56]],upperarm_l:[['Y',33]],lowerarm_l:[['X',-12]]},
 talk:{upperarm_r:[['Y',-32],['X',-16]],lowerarm_r:[['X',-62],['Z',-10]],upperarm_l:[['Y',33],['X',2]],lowerarm_l:[['X',-16],['Z',-8]]},
 work:{upperarm_r:[['Y',-24],['X',-72]],lowerarm_r:[['X',-32],['Z',12]],upperarm_l:[['Y',24],['X',-66]],lowerarm_l:[['X',-36],['Z',-12]],head:[['X',-12]]},
 sit:{thigh_l:[['X',-82],['Z',4]],thigh_r:[['X',-82],['Z',-4]],calf_l:[['X',66]],calf_r:[['X',66]],upperarm_l:[['Y',34],['X',-34]],upperarm_r:[['Y',-34],['X',-34]],lowerarm_l:[['X',-44],['Z',-14]],lowerarm_r:[['X',-44],['Z',14]]},
 rest:{thigh_l:[['X',-82],['Z',5]],thigh_r:[['X',-82],['Z',-5]],calf_l:[['X',76]],calf_r:[['X',76]],upperarm_l:[['Y',31],['X',-20]],upperarm_r:[['Y',-31],['X',-20]],lowerarm_l:[['X',-52],['Z',-6]],lowerarm_r:[['X',-52],['Z',6]],spine_01:[['X',9]]},
 sitmap:{thigh_l:[['X',-82],['Z',4]],thigh_r:[['X',-82],['Z',-4]],calf_l:[['X',66]],calf_r:[['X',66]],upperarm_l:[['Y',34],['X',-16]],upperarm_r:[['Y',-34],['X',-16]],lowerarm_l:[['X',-64],['Z',-18]],lowerarm_r:[['X',-64],['Z',18]],head:[['X',12]]}};
const PB=['pelvis','spine_01','spine_02','spine_03','neck_01','head','clavicle_l','clavicle_r','upperarm_l','upperarm_r','lowerarm_l','lowerarm_r','hand_l','hand_r','thigh_l','thigh_r','calf_l','calf_r','foot_l','foot_r'];
export const all=[];
export class Actor{
 constructor(n,x=0,z=0,ry=0){this.n=n;this.g=new T.Group();this.o=actor(n);this.g.add(this.o);this.b={};this.R={};this.P={};this.o.updateMatrixWorld(true);const inv=this.o.matrixWorld.clone().invert();const mq=(o)=>q1.setFromRotationMatrix(new T.Matrix4().multiplyMatrices(inv,o.matrixWorld).extractRotation?new T.Matrix4().extractRotation(new T.Matrix4().multiplyMatrices(inv,o.matrixWorld)):inv).clone();
  this.o.traverse(o=>{if(o.isBone)this.b[o.name]=o;if(o.morphTargetInfluences)(this.m=this.m||[]).push(o)});for(const k in this.b){this.R[k]=mq(this.b[k]);this.P[k]=mq(this.b[k].parent)}
  this.hip=this.b.pelvis?this.b.pelvis.position.clone():null;this.cur={};for(const k of PB)this.cur[k]=new T.Quaternion();this.pose='idle';this.t=Math.random()*9;this.blink=2;this.talk=0;this.mood={};this.mv={};this.look=null;this.lk=[0,0];this.speed=0;this.ph=0;this.fing();
  this.pos(x,z,ry);scene.add(this.g);all.push(this);this.update(0,1)}
 fing(){for(const s of['l','r'])for(const f of['index','middle','ring','pinky'])for(const i of[1,2,3]){const k=f+'_0'+i+'_'+s;if(this.b[k])this.set(k,q2.setFromAxisAngle(AX.Y,(s=='l'?1:-1)*(f=='index'?.22:.34)))}}
 set(k,q){const b=this.b[k];if(b)b.quaternion.copy(this.P[k]).invert().multiply(q).multiply(this.R[k])}
 pos(x,z,ry){this.g.position.set(x,groundY(x,z)+.06,z);if(ry!=null)this.g.rotation.y=ry;this.yaw=this.g.rotation.y;return this}
 face(x,z){this.yaw=this.g.rotation.y=Math.atan2(x-this.g.position.x,z-this.g.position.z);return this}
 head(v=new T.Vector3()){const e=this.b.eye_l||this.b.head;this.g.updateMatrixWorld(true);e.getWorldPosition(v);if(this.b.eye_r){this.b.eye_r.getWorldPosition(v2);v.add(v2).multiplyScalar(.5)}return v}
 remove(){this.g.removeFromParent();const i=all.indexOf(this);if(i>=0)all.splice(i,1)}
 walkTo(x,z,sp=1.5){this.goal={x,z,sp};return new Promise(r=>this.done=r)}
 update(dt,snap){this.t+=dt;const t=this.t,P=POSE[this.pose]||POSE.idle,k=snap?1:1-Math.exp(-dt*7);
  if(this.goal){const g=this.goal,dx=g.x-this.g.position.x,dz=g.z-this.g.position.z,d=Math.hypot(dx,dz);if(d<.12){this.goal=null;this.speed=0;const r=this.done;this.done=null;r&&r()}else{const y=Math.atan2(dx,dz);let a=y-this.g.rotation.y;a=Math.atan2(Math.sin(a),Math.cos(a));this.g.rotation.y+=a*Math.min(1,dt*8);this.speed=g.sp;const s=Math.min(d,g.sp*dt);this.g.position.x+=dx/d*s;this.g.position.z+=dz/d*s;this.g.position.y=groundY(this.g.position.x,this.g.position.z)+.06}}
  this.ws=(this.ws||0)+((this.speed>.1?1:0)-(this.ws||0))*(snap?1:Math.min(1,dt*8));const w=this.ws;this.ph+=dt*this.speed*3.9;const s=Math.sin(this.ph),c=Math.cos(this.ph),run=Math.min(1.5,.75+this.speed*.16);
  // bakış
  let ly=0,lx=0;if(this.look){this.head(v1);const p=this.look.isVector3?this.look:this.look.head(v2.clone());v2.copy(p).sub(v1);const y=Math.atan2(v2.x,v2.z)-this.g.rotation.y-(this.g.parent?.userData?.yaw||0);ly=Math.atan2(Math.sin(y),Math.cos(y));lx=-Math.atan2(v2.y,Math.hypot(v2.x,v2.z));if(Math.abs(ly)>1.9)ly=0;ly=Math.max(-1.15,Math.min(1.15,ly));lx=Math.max(-.45,Math.min(.45,lx))}
  const lkS=snap?1:Math.min(1,dt*4);this.lk[0]+=(ly-this.lk[0])*lkS;this.lk[1]+=(lx-this.lk[1])*lkS;
  const br=Math.sin(t*1.5)*.012,sw=Math.sin(t*.55)*.014,sit=/^(sit|rest)/.test(this.pose);const tk=this.talk>0?1:0;
  for(const b of PB){const q=q1.identity(),L=P[b];let m=1;if(w>0&&/arm|hand/.test(b)&&this.pose!='map')m=1;
   if(L)for(const[a,d]of L)q.premultiply(q2.setFromAxisAngle(AX[a],d*.017453*m));
   const ad=(a,r)=>q.premultiply(q2.setFromAxisAngle(AX[a],r));
   switch(b){case'spine_02':ad('X',br*1.2+w*.05);ad('Z',-s*.07*w);break;case'spine_03':ad('X',br);if(tk)ad('Z',Math.sin(t*1.9)*.02);break;case'spine_01':ad('Y',sw*(1-w)*(sit?.3:1));break;
    case'neck_01':ad('X',this.lk[1]*.35);ad('Z',this.lk[0]*.35);break;case'head':ad('X',this.lk[1]*.5+(tk?Math.sin(t*3.7)*.025+Math.sin(t*2.1)*.02:0));ad('Z',this.lk[0]*.5+Math.sin(t*.37)*.03);ad('Y',Math.sin(t*.8)*.012+(tk?Math.sin(t*1.3)*.03:0));break;
    case'thigh_l':if(w)ad('X',-s*.48*w*run);break;case'thigh_r':if(w)ad('X',s*.48*w*run);break;case'calf_l':if(w)ad('X',Math.max(0,-c)*.85*w*run+.06*w);break;case'calf_r':if(w)ad('X',Math.max(0,c)*.85*w*run+.06*w);break;case'foot_l':if(w)ad('X',s*.15*w);break;case'foot_r':if(w)ad('X',-s*.15*w);break;
    case'upperarm_l':if(w)ad('X',s*.42*w);else ad('X',br);break;case'upperarm_r':if(w)ad('X',-s*.42*w);else ad('X',br+(this.pose=='work'?Math.sin(t*5)*.06:0));break;
    case'lowerarm_l':if(w)ad('X',-.25*w);break;case'lowerarm_r':if(w)ad('X',-.25*w);if(tk&&this.pose=='talk')ad('X',Math.sin(t*2.6)*.16);if(this.pose=='wave')ad('Y',Math.sin(t*7)*.28);break}
   this.cur[b].slerp(q,k);this.set(b,this.cur[b])}
  if(this.hip){const p=this.b.pelvis;p.position.copy(this.hip);const up=(Math.abs(c)-.6)*.03*w+(sit?0:br*.15);v1.set(0,up,0).applyQuaternion(q2.copy(this.P.pelvis).invert());p.position.add(v1)}
  for(const e of['eye_l','eye_r'])this.set(e,q1.copy(this.cur.head).premultiply(this.cur.neck_01).identity().setFromAxisAngle(AX.Z,Math.max(-.35,Math.min(.35,(ly-this.lk[0])+Math.sin(t*.9)*.02+this.lk[0]*.12))));
  // yüz
  this.blink-=dt;if(this.blink<-.16)this.blink=1.6+Math.random()*3.6;const bl=this.blink<0?Math.sin(-this.blink/.16*Math.PI):0;if(this.talk>0)this.talk-=dt;
  const o=tk?Math.max(0,Math.sin(t*15)*.5+Math.sin(t*9.3+1)*.45+.12)*.42:0,u=tk?Math.max(0,Math.sin(t*6.1+2))*.2:0,M=this.mood;const W={blink:bl,open:o,oo:u,smile:M.smile||0,sad:M.sad||0,brow:(M.brow||0)+(tk?Math.max(0,Math.sin(t*1.7))*.25:0),frown:M.frown||0};
  if(this.m)for(const x of this.m)for(const n in W){const i=x.morphTargetDictionary[n];if(i!=null){const a=x.morphTargetInfluences;a[i]+=(W[n]-a[i])*(snap?1:Math.min(1,dt*(n=='blink'||n=='open'?24:5)))}}}
}
export function updateAll(dt){for(const a of[...all])if(a.g.visible)a.update(dt)}
export function clear(){for(const a of[...all])a.remove()}
