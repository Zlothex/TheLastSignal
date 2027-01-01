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
 wave:{upperarm_r:[['Y',60]],lowerarm_r:[['Z',-60],['Y',70]],upperarm_l:[['Y',33]],lowerarm_l:[['X',-12]]},
 talk:{upperarm_r:[['Y',-32],['X',-16]],lowerarm_r:[['X',-62],['Z',-10]],upperarm_l:[['Y',33],['X',2]],lowerarm_l:[['X',-16],['Z',-8]]},
 work:{upperarm_r:[['Y',-24],['X',-72]],lowerarm_r:[['X',-32],['Z',12]],upperarm_l:[['Y',24],['X',-66]],lowerarm_l:[['X',-36],['Z',-12]],head:[['X',-12]]},
 sit:{thigh_l:[['X',-82],['Z',4]],thigh_r:[['X',-82],['Z',-4]],calf_l:[['X',66]],calf_r:[['X',66]],upperarm_l:[['Y',34],['X',-34]],upperarm_r:[['Y',-34],['X',-34]],lowerarm_l:[['X',-44],['Z',-14]],lowerarm_r:[['X',-44],['Z',14]]},
 rest:{thigh_l:[['X',-82],['Z',5]],thigh_r:[['X',-82],['Z',-5]],calf_l:[['X',76]],calf_r:[['X',76]],upperarm_l:[['Y',31],['X',-20]],upperarm_r:[['Y',-31],['X',-20]],lowerarm_l:[['X',-52],['Z',-6]],lowerarm_r:[['X',-52],['Z',6]],spine_01:[['X',9]]},
 sitmap:{thigh_l:[['X',-82],['Z',4]],thigh_r:[['X',-82],['Z',-4]],calf_l:[['X',66]],calf_r:[['X',66]],upperarm_l:[['Y',34],['X',-16]],upperarm_r:[['Y',-34],['X',-16]],lowerarm_l:[['X',-64],['Z',-18]],lowerarm_r:[['X',-64],['Z',18]],head:[['X',12]]}};
// insan yürüyüşü: topuk basışından başlayan bir çevrimde eklem açıları (derece)
const GW={h:[24,22,18,12,6,-1,-8,-14,-17,-14,-4,9,19,25,27,26],k:[2,8,12,10,6,3,2,4,12,29,50,58,50,31,11,2],a:[0,-6,-3,2,5,8,10,10,4,-12,-18,-9,0,3,3,1]},
 GR={h:[30,28,21,11,0,-10,-19,-23,-18,-4,14,29,39,42,39,34],k:[18,34,42,38,28,20,18,30,56,80,94,92,74,48,26,16],a:[4,10,18,20,14,0,-18,-22,-14,-6,0,4,6,6,5,4]};
const cyc=(A,u)=>{u=(u-Math.floor(u))*16;const i=u|0,f=u-i,a=A[(i+15)&15],b=A[i&15],c=A[(i+1)&15],d=A[(i+2)&15];return(b+.5*f*(c-a+f*(2*a-5*b+4*c-d+f*(3*(b-c)+d-a))))*.017453};
const PB=['pelvis','spine_01','spine_02','spine_03','neck_01','head','clavicle_l','clavicle_r','upperarm_l','upperarm_r','lowerarm_l','lowerarm_r','hand_l','hand_r','thigh_l','thigh_r','calf_l','calf_r','foot_l','foot_r'];
export const all=[];export const GAIT={k:.97,r:.9};
export class Actor{
 constructor(n,x=0,z=0,ry=0){this.n=n;this.g=new T.Group();this.o=actor(n);this.g.add(this.o);this.b={};this.R={};this.P={};this.o.updateMatrixWorld(true);const inv=this.o.matrixWorld.clone().invert();const mq=(o)=>q1.setFromRotationMatrix(new T.Matrix4().multiplyMatrices(inv,o.matrixWorld).extractRotation?new T.Matrix4().extractRotation(new T.Matrix4().multiplyMatrices(inv,o.matrixWorld)):inv).clone();
  this.o.traverse(o=>{if(o.isBone)this.b[o.name]=o;if(o.morphTargetInfluences)(this.m=this.m||[]).push(o)});for(const k in this.b){this.R[k]=mq(this.b[k]);this.P[k]=mq(this.b[k].parent)}
  this.hip=this.b.pelvis?this.b.pelvis.position.clone():null;{const y=n=>this.b[n]?this.b[n].getWorldPosition(v1).y:0;this.an=y('foot_l');this.bn=y('ball_l');this.fa={};for(const k of['l','r'])if(this.b['hand_'+k])this.fa[k]=this.b['hand_'+k].getWorldPosition(new T.Vector3()).sub(this.b['lowerarm_'+k].getWorldPosition(v1)).normalize()}this.cur={};for(const k of PB)this.cur[k]=new T.Quaternion();this.pose='idle';this.t=Math.random()*9;this.t0=Math.random()*6;this.blink=2;this.talk=0;this.mood={};this.mv={};this.look=null;this.lk=[0,0];this.speed=0;this.ph=0;this.fing();
  this.pos(x,z,ry);scene.add(this.g);all.push(this);this.update(0,1)}
 fing(){for(const s of['l','r'])for(const f of['index','middle','ring','pinky'])for(const i of[1,2,3]){const k=f+'_0'+i+'_'+s;if(this.b[k])this.set(k,q2.setFromAxisAngle(AX.Y,(s=='l'?1:-1)*(f=='index'?.22:.34)))}}
 set(k,q){const b=this.b[k];if(b)b.quaternion.copy(this.P[k]).invert().multiply(q).multiply(this.R[k])}
 pos(x,z,ry){this.g.position.set(x,groundY(x,z)+.06,z);if(ry!=null)this.g.rotation.y=ry;this.yaw=this.g.rotation.y;return this}
 face(x,z){this.yaw=this.g.rotation.y=Math.atan2(x-this.g.position.x,z-this.g.position.z);return this}
 head(v=new T.Vector3()){const e=this.b.eye_l||this.b.head;this.g.updateMatrixWorld(true);e.getWorldPosition(v);if(this.b.eye_r){this.b.eye_r.getWorldPosition(v2);v.add(v2).multiplyScalar(.5)}return v}
 remove(){this.g.removeFromParent();const i=all.indexOf(this);if(i>=0)all.splice(i,1)}
 walkTo(x,z,sp=1.5){this.goal={x,z,sp};return new Promise(r=>this.done=r)}
 update(dt,snap){this.t+=dt;if(this.hitT>0)this.hitT-=dt;const t=this.t,P=POSE[this.pose]||POSE.idle,k=snap?1:1-Math.exp(-dt*7);
  if(this.goal){const g=this.goal,dx=g.x-this.g.position.x,dz=g.z-this.g.position.z,d=Math.hypot(dx,dz);if(d<.12){this.goal=null;this.speed=0;const r=this.done;this.done=null;r&&r()}else{const y=Math.atan2(dx,dz);let a=y-this.g.rotation.y;a=Math.atan2(Math.sin(a),Math.cos(a));this.g.rotation.y+=a*Math.min(1,dt*5.5);const vs=Math.min(g.sp,.35+d*1.9);this.speed+=(vs-this.speed)*Math.min(1,dt*4);const s=Math.min(d,this.speed*dt);this.g.position.x+=dx/d*s;this.g.position.z+=dz/d*s;this.g.position.y=groundY(this.g.position.x,this.g.position.z)+.06}}
  this.ws=(this.ws||0)+((this.speed>.1?1:0)-(this.ws||0))*(snap?1:Math.min(1,dt*5.5));const w=this.ws*this.ws*(3-2*this.ws);
  // adım boyu hıza bağlı: ayak yerde kaymaz
  const rn=Math.max(0,Math.min(1,(this.speed-2.1)/.9)),stp=(.72+.44*Math.min(this.speed,2.1))*(1-rn)+(1.05+.38*this.speed)*rn;this.ph+=dt*this.speed/(stp*(GAIT.k*(1-rn)+GAIT.r*rn))*6.28319;
  const U_=this.ph/6.28319,amp=(stp/1.50)*(1-rn)+rn*.92,J=(n,u)=>cyc(GW[n],u)*(1-rn)+cyc(GR[n],u)*rn,s=Math.sin(this.ph),c=Math.cos(this.ph);
  {const y=this.g.rotation.y,dy=Math.atan2(Math.sin(y-(this.py??y)),Math.cos(y-(this.py??y)));this.py=y;const tg=dt>0?Math.max(-.16,Math.min(.16,dy/Math.max(dt,.004)*this.speed*.05)):0;this.ln=(this.ln||0)+(tg-(this.ln||0))*Math.min(1,dt*5)}
  const shf=(1-w)*Math.tanh(Math.sin(t*.31+this.t0)*2.2);
  // bakış
  let ly=0,lx=0;if(this.look){this.head(v1);const p=this.look.isVector3?this.look:this.look.head(v2.clone());v2.copy(p).sub(v1);const y=Math.atan2(v2.x,v2.z)-this.g.rotation.y-(this.g.parent?.userData?.yaw||0);ly=Math.atan2(Math.sin(y),Math.cos(y));lx=-Math.atan2(v2.y,Math.hypot(v2.x,v2.z));if(Math.abs(ly)>1.9)ly=0;ly=Math.max(-1.15,Math.min(1.15,ly));lx=Math.max(-.45,Math.min(.45,lx))}
  const lkS=snap?1:Math.min(1,dt*4);this.lk[0]+=(ly-this.lk[0])*lkS;this.lk[1]+=(lx-this.lk[1])*lkS;
  const br=Math.sin(t*1.5)*.012,sw=Math.sin(t*.55)*.014,sit=/^(sit|rest)/.test(this.pose);const tk=this.talk>0?1:0;
  for(const b of PB){const q=q1.identity(),L=P[b];let m=1;if(w>0&&/arm|hand/.test(b)&&this.pose!='map')m=1;
   if(L)for(const[a,d]of L)q.premultiply(q2.setFromAxisAngle(AX[a],d*.017453*m));
   if(/^(lowerarm|hand)/.test(b)&&this.fa){const L=b.endsWith('_l'),tw=(this.pose=='idle'?1:/^(hips|cross|map|point|wave|talk|work)/.test(this.pose)?0:0)*(L?1:-1);if(tw)q.multiply(q2.setFromAxisAngle(this.fa[L?'l':'r'],tw*(b[0]=='h'?.55:.62)))}
   const ad=(a,r)=>q.premultiply(q2.setFromAxisAngle(AX[a],r));
   switch(b){case'pelvis':if(!sit){ad('Z',(-c*.095*w*(1+rn*.3))+shf*.05);ad('Y',s*.055*w+shf*.045-this.ln*.5*w);ad('X',w*rn*.04)}break;
    case'spine_01':if(this.duck)ad('X',.34*this.duck);ad('Y',sw*(1-w)*(sit?.3:1)-(sit?0:s*.045*w+shf*.05));ad('Z',c*.07*w-(sit?0:shf*.03));break;case'spine_02':if(this.duck)ad('X',.30*this.duck);ad('X',br*1.2+w*(.015+rn*.07)-(this.hitT>0?Math.sin(this.hitT/.28*3.14)*.16:0));ad('Z',c*.085*w);ad('Y',-this.ln*.4*w);break;case'spine_03':ad('X',br);ad('Z',c*.055*w);if(tk)ad('Z',Math.sin(t*1.9)*.02);break;
    case'neck_01':ad('X',this.lk[1]*.35-w*(.02+rn*.06));ad('Z',this.lk[0]*.35-c*.06*w);break;case'head':ad('X',this.lk[1]*.5+(tk?Math.sin(t*3.7)*.025+Math.sin(t*2.1)*.02:0));ad('Z',this.lk[0]*.5+Math.sin(t*.37)*.03);ad('Y',Math.sin(t*.8)*.012+(tk?Math.sin(t*1.3)*.03:0));break;
    case'thigh_l':case'thigh_r':{const L=b=='thigh_l',u=U_+(L?0:.5);if(this.duck)ad('X',-.45*this.duck);if(!sit){ad('Y',(L?1:-1)*.012*w-s*.055*w-shf*.045+(1-w)*shf*-.02);ad('X',-J('h',u)*amp*w-(1-w)*Math.max(0,L?-shf:shf)*.10);ad('Z',(L?1:-1)*(1-w)*.07)}break}
    case'calf_l':case'calf_r':{const L=b=='calf_l';if(this.duck)ad('X',.80*this.duck);if(!sit)ad('X',J('k',U_+(L?0:.5))*(.9+.1*amp)*w+(1-w)*(.02+Math.max(0,L?-shf:shf)*.20));break}
    case'foot_l':case'foot_r':{const L=b=='foot_l';if(this.duck)ad('X',-.35*this.duck);if(!sit)ad('X',-J('a',U_+(L?0:.5))*w-(1-w)*(.02+Math.max(0,L?-shf:shf)*.10));break}
    case'upperarm_l':case'upperarm_r':{const L=b=='upperarm_l',q0=Math.sin(this.ph-(L?0:3.14159)-1.25);if(w){ad('X',(-.02+(.30+rn*.34)*-Math.cos(this.ph+(L?0:3.14159)-.25)*-1)*w);ad('Y',(L?1:-1)*.05*w)}ad('X',br*(1-w)+(b=='upperarm_r'&&this.pose=='work'?Math.sin(t*5)*.06:0));break}
    case'lowerarm_l':case'lowerarm_r':{const L=b=='lowerarm_l',fw=.5-.5*Math.cos(this.ph+(L?0:3.14159)-.55);if(w)ad('X',(.16-.30*fw-rn*(.95+.25*fw))*w);if(!L){if(tk&&this.pose=='talk')ad('X',Math.sin(t*2.6)*.16);if(this.pose=='wave')ad('Y',Math.sin(t*7)*.28)}break}
    case'hand_l':case'hand_r':if(w)ad('X',-.10*Math.sin(this.ph+(b=='hand_l'?0:3.14159)-1.)*w);break}
   this.cur[b].slerp(q,w>.02&&!sit?Math.max(k,1-Math.exp(-dt*(7+70*w))):k);this.set(b,this.cur[b])}
  if(this.hip){const p=this.b.pelvis;p.position.copy(this.hip);const iq=q2.copy(this.P.pelvis).invert();let up=sit?0:br*.15*(1-w);
   if(!sit){ // kalça, basan ayağa göre yükselip alçalır
    if(snap)this.g.updateMatrixWorld(true);
    const lat=-s*.022*w*(1-rn*.5)+shf*.028;v1.set(lat,0,0).applyQuaternion(iq);p.position.add(v1);p.updateMatrixWorld(true);const gy=this.g.matrixWorld.elements[13],ft=n=>this.b[n]?this.b[n].getWorldPosition(v2).y-gy:9;
    const low=Math.min(ft('foot_l')-this.an,ft('ball_l')-this.bn,ft('foot_r')-this.an,ft('ball_r')-this.bn);const fl=rn*w*.045*Math.max(0,Math.sin(this.ph*2-2.2));const want=-low+fl;this.up=snap||this.up==null?want:this.up+(want-this.up)*Math.min(1,dt*30);up+=Math.max(-.16-(this.duck||0)*.2,Math.min(.07,this.up))}
   v1.set(0,up,0).applyQuaternion(q2.copy(this.P.pelvis).invert());p.position.add(v1)}
  for(const e of['eye_l','eye_r'])this.set(e,q1.copy(this.cur.head).premultiply(this.cur.neck_01).identity().setFromAxisAngle(AX.Z,Math.max(-.35,Math.min(.35,(ly-this.lk[0])+Math.sin(t*.9)*.02+this.lk[0]*.12))));
  // yüz
  this.blink-=dt;if(this.blink<-.16)this.blink=1.6+Math.random()*3.6;const bl=this.blink<0?Math.sin(-this.blink/.16*Math.PI):0;if(this.talk>0)this.talk-=dt;
  const o=tk?Math.max(0,Math.sin(t*15)*.5+Math.sin(t*9.3+1)*.45+.12)*.42:0,u=tk?Math.max(0,Math.sin(t*6.1+2))*.2:0,M=this.mood;const W={blink:bl,open:o,oo:u,smile:M.smile||0,sad:M.sad||0,brow:(M.brow||0)+(tk?Math.max(0,Math.sin(t*1.7))*.25:0),frown:M.frown||0};
  if(this.m)for(const x of this.m)for(const n in W){const i=x.morphTargetDictionary[n];if(i!=null){const a=x.morphTargetInfluences;a[i]+=(W[n]-a[i])*(snap?1:Math.min(1,dt*(n=='blink'||n=='open'?24:5)))}}}
}
export function updateAll(dt){for(const a of[...all])if(a.g.visible)a.update(dt)}
export function clear(){for(const a of[...all])a.remove()}
