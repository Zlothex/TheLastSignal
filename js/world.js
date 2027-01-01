// Dünya: varlıklar, duraklar, arazi, yapılar
import * as T from 'three';
import {GLTFLoader} from '../lib/GLTFLoader.js';
import {clone as skClone} from '../lib/SkeletonUtils.js';
import * as E from './engine.js';
import * as RL from './real.js';
const L=new GLTFLoader(),tl=new T.TextureLoader();
export const A={};
const gl=u=>new Promise((ok,no)=>L.load(u,ok,undefined,no));
const tex=(u,srgb)=>new Promise(ok=>tl.load(u,t=>{t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;if(srgb)t.colorSpace=T.SRGBColorSpace;ok(t)},undefined,()=>ok(null)));
const mats={};
// malzeme adı -> gerçek malzeme
let who_=null;
function material(name,src,skinned){const k=name+(skinned?'s':'')+(src.vertexColors?'v':'');if(mats[k])return mats[k];const n=name.slice(2);
  const S=(o,d)=>{const m=new T.MeshStandardMaterial({vertexColors:src.vertexColors,color:src.color.clone(),roughness:src.roughness,metalness:src.metalness,...o});m.name=name;if(name[0]=='P')m.side=2;if(d)E.detail(m,d);return m};let m;
  const phys=o=>{const q=new T.MeshPhysicalMaterial({vertexColors:src.vertexColors,color:src.color.clone(),roughness:src.roughness,metalness:src.metalness,...o});q.name=name;if(name[0]=='P')q.side=2;return q};
  if(name[0]=='P')switch(n){
    case'Alu':m=S({color:0xd9d6d1,metalness:1,roughness:1.25,map:null,normalMap:A.skinN,normalScale:new T.Vector2(.8,.8),roughnessMap:A.skinO,envMapIntensity:1.0});m.onBeforeCompile=s=>{s.uniforms.texN={value:E.texN};s.uniforms.wM=E.WIN;s.vertexShader="varying vec3 vO;\n"+s.vertexShader.replace("#include <begin_vertex>","#include <begin_vertex>\n vO=position;");s.fragmentShader="varying vec3 vO;uniform highp sampler3D texN;"+E.winGLSL+"\n"+s.fragmentShader.replace("void main() {","void main() {\n winCut(vO);");s.fragmentShader=s.fragmentShader.replace('#include <roughnessmap_fragment>','vec4 orm=texture2D(roughnessMap,vRoughnessMapUv);float roughnessFactor=clamp(roughness*orm.g,.1,1.);diffuseColor.rgb*=.30+.75*orm.r;float n1=texture(texN,vO*.35).a,n2=texture(texN,vO*vec3(.5,2.2,2.2)).a;vec3 pc=floor(vO*vec3(1.25,1.9,1.1)+.5);float ph=fract(sin(dot(pc,vec3(12.9,78.2,37.7)))*43758.5);diffuseColor.rgb*=.86+.20*ph;roughnessFactor=clamp(roughnessFactor+(ph-.5)*.10+(n1-.5)*.22,.12,1.);float zz=abs(abs(vO.z)-2.5),st=smoothstep(.62,.05,zz+(n2-.5)*.5)*smoothstep(2.3,1.4,vO.x)*smoothstep(-2.2,.9,vO.x);float dr=smoothstep(.62,.85,n2)*.35+st*.72;diffuseColor.rgb*=mix(vec3(1.),vec3(.23,.20,.17),dr);roughnessFactor=mix(roughnessFactor,.75,dr*.6);').replace('#include <opaque_fragment>','outgoingLight=mix(vec3(dot(outgoingLight,vec3(.32,.5,.18))),outgoingLight,.42);float ll=dot(outgoingLight,vec3(.3,.6,.1));if(ll>.55)outgoingLight*=(.55+(ll-.55)/(1.+(ll-.55)*1.15))/ll;\n#include <opaque_fragment>')};break;
    case'Trim':m=phys({clearcoat:.7,clearcoatRoughness:.15,roughness:.4,normalMap:A.skinN,normalScale:new T.Vector2(.3,.3)});break;
    case'Glass':m=phys({color:0x11181a,roughness:.03,metalness:0,clearcoat:1,envMapIntensity:1.15,transparent:true,depthWrite:false});m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>','float fz=1.-abs(dot(normalize(normal),normalize(vViewPosition)));diffuseColor.a=clamp(.10+.75*fz*fz*fz*fz+dot(outgoingLight,vec3(.12,.2,.06)),0.,.9);outgoingLight*=1.5;\n#include <opaque_fragment>')};break;
    case'glass':m=phys({color:0x0a0f12,roughness:.04,metalness:0,clearcoat:1,envMapIntensity:1.4});break;
    case'LL':m=S({color:0xffffff,roughness:.05,emissive:0xffd9a0,emissiveIntensity:0});break;
    case'Nav':m=S({color:0x550808,roughness:.1,emissive:0xff2211,emissiveIntensity:.6});break;
    case'lamp':m=S({emissive:0xffc070,emissiveIntensity:1.2});break;case'lm':m=S({color:0x222222,emissive:0x30ff60,emissiveIntensity:1.1});break;
    case'Iron':m=S({metalness:.8,roughness:.45},{s:3,b:.12,a:.3});break;case'Exh':m=S({metalness:.9,roughness:.55},{s:3,b:.1,a:.5,tint:0x1a1210});break;
    case'paint':m=S({color:new T.Color(.075,.10,.08),roughness:.55,metalness:.1},{s:7,b:.06,a:.16,s2:60});break;
    case'blk':m=S({color:new T.Color(.016,.016,.018),roughness:.6},{s:55,b:.22,a:.15});break;
    case'lea':m=S({color:new T.Color(.13,.05,.025),roughness:.5},{s:9,b:.2,a:.35,s2:70});break;
    case'corr':m=S({color:src.color.clone().multiplyScalar(.55),metalness:.55,roughness:.5,side:2},{s:.25,b:.05,a:.35,tint:0x5a3c28});break;
    case'stucco':case'stuccow':case'pink':case'aqua':case'adobe':m=S({roughness:.95},{s:.55,b:n=='adobe'?.28:.12,a:.22,s2:4});break;
    case'tile':m=S({roughness:.85,side:2},{s:.9,b:.3,a:.5,glsl:'float ty=fract(vDP.y*3.2);diffuseColor.rgb*=.62+.5*smoothstep(0.,.5,ty);'});break;
    case'wood':m=S({},{s:1.6,b:.2,a:.5,k:'vec3(1.,1.,.2)'});break;case'bark':m=S({},{s:1.2,b:.5,a:.5});break;
    case'leaf':case'leafd':m=S({side:2,roughness:.75,emissive:src.color.clone(),emissiveIntensity:.12},{s:.35,b:0,a:.5});break;case'cactus':m=S({},{s:1.5,b:.12,a:.3});break;
    case'redp':case'navy':m=phys({clearcoat:.8,clearcoatRoughness:.1});break;case'chrome':case'steel':case'Steel':case'st':m=S({metalness:1,roughness:.22});break;
    case'conc':m=S({roughness:.95,side:2},{s:.4,b:.08,a:.25});break;
    default:m=S({side:n=='orange'?2:0},{s:5,b:.05,a:.15})}
  else{const s=n.split('_');
    if(n=='skin'){m=phys({color:0xffffff,vertexColors:true,roughness:.52,metalness:0,sheen:.16,sheenRoughness:.5,sheenColor:new T.Color(.8,.5,.38),specularIntensity:.6});E.detail(m,{s:9,b:.07,a:.16,r:.25,s2:52,glsl:who_=='clara'?'vec3 fq=vDP*170.;float fr=texture(texN,fq*.06).a*texture(texN,fq*.021+.4).a;diffuseColor.rgb*=1.-vec3(.18,.34,.42)*smoothstep(.40,.47,fr)*smoothstep(.02,.0,abs(vDP.y-1.555)-.045);':'float mt=texture(texN,vDP*3.1).a;diffuseColor.rgb*=mix(vec3(1.),vec3(1.04,.93,.90),smoothstep(.4,.7,mt));'})}
    else if(n=='eye'){m=phys({map:eyeTex(src.userData.iris||'#5b7d84'),color:0xffffff,roughness:.25,clearcoat:1,clearcoatRoughness:.02,metalness:0})}
    else if(s[0]=='leather')m=phys({roughness:.48,metalness:0,clearcoat:.25,clearcoatRoughness:.35}),E.detail(m,{s:3.2,b:.22,a:.4,r:.15,s2:34});
    else if(n=='fur')m=S({roughness:1,side:2},{s:12,b:0,a:.5});else if(n=='hair')m=S({roughness:.6,side:2},{s:20,b:0,a:.6});else if(n=='hairsh')m=S({roughness:.55,side:2},{s:1,b:0,a:0,glsl:'float hs=texture(texN,vDP*vec3(16.,1.6,5.)).a;float h2=texture(texN,vDP*vec3(41.,4.,13.)).a;diffuseColor.rgb*=.45+1.1*hs*h2*2.;'});
    else if(n=='brass')m=S({metalness:1,roughness:.3});else if(n=='lens')m=phys({color:0x0a1110,roughness:.03,metalness:.2,clearcoat:1,envMapIntensity:1.6});
    else if(n=='teeth')m=S({roughness:.4,color:new T.Color(.42,.36,.28)});else m=S({roughness:.95,side:0},{s:7,b:.10,a:.25,s2:45})}
  return mats[k]=m}
function eyeTex(iris){const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');const s=g.createRadialGradient(128,128,40,128,128,128);s.addColorStop(0,'#b9aea6');s.addColorStop(.7,'#a59890');s.addColorStop(1,'#6d4f46');g.fillStyle=s;g.fillRect(0,0,256,256);
  g.beginPath();g.arc(128,128,61,0,7);g.fillStyle='#14100e';g.fill();g.beginPath();g.arc(128,128,57,0,7);g.fillStyle=iris;g.fill();g.globalAlpha=.32;for(let i=0;i<110;i++){const a=i*.0571,r=24+(i*37%11);g.strokeStyle=i%4==1?'#b9a983':'#10100c';g.lineWidth=1;g.beginPath();g.moveTo(128+r*Math.cos(a),128+r*Math.sin(a));g.lineTo(128+54*Math.cos(a),128+54*Math.sin(a));g.stroke()}g.globalAlpha=1;
  g.beginPath();g.arc(128,128,25,0,7);g.fillStyle='#050505';g.fill();g.fillStyle='#fff';g.beginPath();g.arc(112,110,6,0,7);g.fill();const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.flipY=false;t.anisotropy=4;return t}
const IR={clara:'#3a5f5c',tom:'#4a2f18',walt:'#48606c',mateo:'#2a170c',june:'#22120a'};
function prep(g,who){g.traverse(o=>{if(!o.isMesh)return;o.castShadow=o.receiveShadow=true;const s=o.material;if(who)s.userData.iris=IR[who];
  const own=who&&/skin|eye|hair|fur|leather|cloth/.test(s.name);const nm=s.name;if(own){const key=who+'|'+nm;if(!mats[key]){who_=who;const k2=nm+'s'+(s.vertexColors?'v':'');delete mats[k2];mats[key]=material(nm,s,true);delete mats[k2]}o.material=mats[key]}else o.material=material(nm,s,o.isSkinnedMesh);
  if(/glass|Glass|hair|Nav|LL/.test(nm))o.castShadow=false;if(o.isSkinnedMesh)o.frustumCulled=false});return g}
export async function load(list,cb){let d=0;const all=list.length+2;A.skinN=await tex('assets/skin_n.jpg');cb&&cb(++d/all);A.skinO=await tex('assets/skin_orm.jpg');cb&&cb(++d/all);
  for(const n of list){if(!A[n]){if(n=='gauges')A[n]=await(await fetch('assets/gauges.json')).json();else if(n=='land')A[n]=await(await fetch('assets/land.json')).json();else{const g=await gl('assets/'+n+'.glb');A[n]=prep(g.scene,IR[n]?n:null)}}cb&&cb(++d/all)}}
// aynı modelden başka insan: kumaş, ten, saç, boy ve eşya değişir
export function vary(base,name,o){const g=skClone(A[base]),drop=[];g.traverse(m=>{if(!m.isMesh)return;const n=m.material.name.slice(2);if(o.hide&&o.hide.some(h=>n.startsWith(h))){drop.push(m);return}const c=o.col[n];if(c){const q=m.material.clone();q.onBeforeCompile=m.material.onBeforeCompile;q.customProgramCacheKey=m.material.customProgramCacheKey;if(Array.isArray(c))q.color.setRGB(...c);else q.color.set(c);if(o.rough&&o.rough[n]!=null){q.roughness=o.rough[n];if(q.clearcoat)q.clearcoat=0}m.material=q}});drop.forEach(m=>m.removeFromParent());if(o.s)g.scale.setScalar(o.s);if(o.extra)o.extra(g,T);A[name]=g}
export function actor(n){return skClone(A[n])}
// prop kopyası: props.glb içinden grup
const pcache={};export function group(n){if(!pcache[n])A.props.traverse(o=>{if(o.name=='G_'+n)pcache[n]=o});return pcache[n]}
export function prop(n,x=0,y=0,z=0,ry=0,s=1){const o=group(n).clone();o.position.set(x,y,z);o.rotation.set(0,ry,0);o.scale.setScalar(s);return o}
function instanced(n,list,parent,shadow=true){const g=group(n);g.updateMatrixWorld(true);const inv=g.matrixWorld.clone().invert();g.traverse(o=>{if(!o.isMesh)return;const im=new T.InstancedMesh(o.geometry,o.material,list.length),loc=inv.clone().multiply(o.matrixWorld),m=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler();
  list.forEach((p,i)=>{m.compose(new T.Vector3(p[0],p[1],p[2]),q.setFromEuler(e.set(0,p[3]||0,0)),new T.Vector3(p[4]||1,p[5]||p[4]||1,p[4]||1)).multiply(loc);im.setMatrixAt(i,m)});im.castShadow=shadow;im.receiveShadow=true;im.frustumCulled=false;parent.add(im)})}
// ---- arazi ----
const perm=new Uint8Array(512);{const r=E.rng(77),p=[...Array(256).keys()];for(let i=255;i>0;i--){const j=r()*(i+1)|0;[p[i],p[j]]=[p[j],p[i]]}for(let i=0;i<512;i++)perm[i]=p[i&255]}
export function n2(x,y){const X=Math.floor(x),Y=Math.floor(y),f=x-X,g=y-Y,u=f*f*(3-2*f),v=g*g*(3-2*g),h=(a,b)=>perm[(perm[(X+a)&255]+Y+b)&255]/255;const a=h(0,0)+(h(1,0)-h(0,0))*u,b=h(0,1)+(h(1,1)-h(0,1))*u;return a+(b-a)*v}
export function fbm(x,y,o=5){let s=0,a=.5,t=0;for(let i=0;i<o;i++){s+=a*n2(x,y);t+=a;x=x*2.03+17;y=y*2.03+5;a*=.5}return s/t}
const ridge=(x,y)=>{let s=0,a=.5,t=0;for(let i=0;i<5;i++){const n=1-Math.abs(n2(x,y)*2-1);s+=a*n*n;t+=a;x=x*2.1+9;y=y*2.1+31;a*=.5}return s/t};
const ss=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t,mc=(a,b,t)=>[mix(a[0],b[0],t),mix(a[1],b[1],t),mix(a[2],b[2],t)];
const flat=(x,z)=>1-Math.max(ss(640,1500,Math.abs(x)),ss(190,700,Math.abs(z+40)));
export const LOC={
 oak:{name:'Oakland',sea:0,ground:3,h(x,z){const shore=-1500+500*(fbm(z*.0006+3,1.2,3)-.5)*2+z*.25;let h=mix(-9,3,ss(shore-160,shore+60,x));const hl=ss(3600,9000,x+z*.12+1500*(fbm(z*.0003,7,3)-.5));h+=hl*(90+430*ridge(x*.00022+4,z*.00022)*(.5+fbm(x*.0008,z*.0008)));const far=ss(-11000,-15500,x);h+=far*(20+560*ridge(x*.0002,z*.0002+9));h+=(1-flat(x,z))*4*(fbm(x*.004,z*.004)-.5)*ss(-10,2,h);return mix(h,3,flat(x,z))},
  c(x,z,h,s){let g=mc([.20,.19,.065],[.30,.245,.105],fbm(x*.01,z*.01,4));const green=mc([.05,.085,.03],[.09,.12,.04],fbm(x*.02,z*.02,3));g=mc(g,green,ss(.45,.62,fbm(x*.0016+5,z*.0016,4))*.85);if(h>40)g=mc(g,[.27,.20,.085],.55);if(h<1.2)g=mc([.12,.10,.07],[.26,.22,.15],ss(-1,1.2,h));const cty=ss(900,1700,x)*(1-ss(4200,6000,x));if(cty>0)g=mc(g,[.17,.155,.135],cty*.55);return g}},
 tuc:{name:'Tucson',sea:null,ground:2,h(x,z){let d=Math.hypot(x*.8,z+2500);let h=2+14*fbm(x*.0012,z*.0012,4)-5;const m=ss(7500,13500,d+2500*(fbm(x*.0002,z*.0002+2,3)-.5));h+=m*(160+1500*ridge(x*.00013+1,z*.00013+6));return mix(h,2,flat(x,z))},
  c(x,z,h,s){let g=mc([.43,.285,.165],[.33,.20,.115],fbm(x*.006,z*.006,4));g=mc(g,[.24,.215,.12],ss(.5,.68,fbm(x*.013+4,z*.013,4))*.65);g=mc(g,[.21,.125,.085],ss(.35,.8,s)*.8);const w=Math.abs(fbm(x*.0009,z*.0009,3)-.5);g=mc(g,[.52,.40,.27],(1-ss(.006,.016,w))*.7*(h<60?1:0));return g}},
 mia:{name:'Miami',sea:0,ground:2.2,h(x,z){const s1=3200+420*(fbm(z*.0007,3,3)-.5)*2;let h=mix(2.2+2*(fbm(x*.002,z*.002,3)-.5),-6,ss(s1-90,s1+120,x));const isl=ss(5300,5420,x+300*(fbm(z*.001,8,3)-.5))*(1-ss(6100,6250,x));h=mix(h,2,isl);const lake=ss(.60,.66,fbm(x*.0011+9,z*.0011+2,4))*(x<2400?1:0);h=mix(h,-4,lake*(1-flat(x,z)));return mix(h,2.2,flat(x,z))},
  c(x,z,h,s){let g=mc([.065,.115,.03],[.14,.165,.05],fbm(x*.008,z*.008,4));g=mc(g,[.035,.07,.022],ss(.5,.62,fbm(x*.003+2,z*.003,4))*.8);if(h<1.3)g=mc([.14,.17,.13],[.55,.50,.38],ss(-1.5,1.,h));const cty=ss(900,1500,x)*(1-ss(2900,3200,x));g=mc(g,[.30,.28,.24],cty*.5);if(x>4500&&h>1.4)g=mc(g,[.5,.46,.34],.35);return g}}};
export let cur=null,root=null,sea=null;
export const colliders=[];
const axis=(n,near,far)=>{const a=[];for(let i=0;i<=n;i++){const u=i/n*2-1;a.push(Math.sign(u)*(Math.abs(u)*near+Math.pow(Math.abs(u),4.2)*(far-near)))}return a};
export const CITY={oak:[1100,4330,-2170,2170,95,82,1128,41],tuc:[1650,3650,-1250,1150,120,120,1650,0],mia:[960,2850,-1800,1800,88,80,980,40]};
function terrain(loc){const ct=CITY[loc.id];const n=E.mobile?300:380,ax=axis(n,2600,26000),N=n+1,P=new Float32Array(N*N*3),C=new Float32Array(N*N*3),H=new Float32Array(N*N);
  for(let j=0,k=0;j<N;j++)for(let i=0;i<N;i++,k++){H[k]=loc.h(ax[i],ax[j])}
  for(let j=0,k=0;j<N;j++)for(let i=0;i<N;i++,k++){const x=ax[i],z=ax[j],i1=Math.min(i+1,n),j1=Math.min(j+1,n),sx=(H[j*N+i1]-H[k])/((ax[i1]-x)||1),sz=(H[j1*N+i]-H[k])/((ax[j1]-z)||1);P[k*3]=x;P[k*3+1]=H[k]-(Math.abs(x)<470&&Math.abs(z)<25?.12:0);P[k*3+2]=z;const c=loc.c(x,z,H[k],Math.hypot(sx,sz));C[k*3]=c[0];C[k*3+1]=c[1];C[k*3+2]=c[2]}
  const I=new Uint32Array(n*n*6);let q=0;for(let j=0;j<n;j++)for(let i=0;i<n;i++){const a=j*N+i;I[q++]=a;I[q++]=a+N;I[q++]=a+1;I[q++]=a+1;I[q++]=a+N;I[q++]=a+N+1}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('color',new T.BufferAttribute(C,3));g.setIndex(new T.BufferAttribute(I,1));g.computeVertexNormals();
  const m=RL.terrainMat(loc.id,ct,loc);
  const me=new T.Mesh(g,m);me.receiveShadow=true;me.frustumCulled=false;return me}
export function groundY(x,z){if(!cur)return 0;const h=cur.h(x,z);return cur.sea!=null?Math.max(h,cur.sea):h}
export function overWater(x,z){return cur.sea!=null&&cur.h(x,z)<cur.sea-.2}
function strip(w,d,x,z,y,mat){const g=new T.PlaneGeometry(w,d,Math.ceil(w/40),2);g.rotateX(-Math.PI/2);const m=new T.Mesh(g,mat);m.position.set(x,y,z);m.receiveShadow=true;return m}
function grass(list,col){const g=new T.BufferGeometry(),V=[],r=E.rng(3);for(let i=0;i<9;i++){const a=r()*6.28,x=(r()-.5)*.32,z=(r()-.5)*.32,h=.10+r()*.22,w=.012,b=(r()-.5)*.14,c=(r()-.5)*.14;V.push(x-w*Math.cos(a),0,z-w*Math.sin(a),x+w*Math.cos(a),0,z+w*Math.sin(a),x+b,h,z+c)}
  g.setAttribute('position',new T.Float32BufferAttribute(V,3));const nn=new Float32Array(V.length);for(let i=1;i<nn.length;i+=3)nn[i]=1;g.setAttribute('normal',new T.BufferAttribute(nn,3));const im=new T.InstancedMesh(g,new T.MeshStandardMaterial({color:0xffffff,side:2,roughness:.9}),list.length),m=new T.Matrix4(),e=new T.Euler(),q=new T.Quaternion(),c=new T.Color();
  list.forEach((p,i)=>{m.compose(new T.Vector3(p[0],p[1],p[2]),q.setFromEuler(e.set(0,p[3],0)),new T.Vector3(p[4],p[4]*p[5],p[4]));im.setMatrixAt(i,m);c.setRGB(...col(p[3]/6.28));im.setColorAt(i,c)});im.receiveShadow=true;im.frustumCulled=false;return im}
const SKG='(abs(p.y)-22.2)*((abs(p.x)<95.&&p.y<-50.8&&p.y>-113.)||(abs(p.x-80.)<11.&&p.y<-14.&&p.y>-61.)?-1.:1.)';
export function build(id){ // durağı kur
  if(root){E.scene.remove(root);root.traverse(o=>{if(o.isInstancedMesh)o.dispose();if(o.userData.own)o.geometry.dispose()})}
  cur=LOC[id];cur.id=id;root=new T.Group();E.scene.add(root);colliders.length=0;const Y=cur.ground,r=E.rng(id.charCodeAt(0)*31);
  group('bush').traverse(o=>{if(o.isMesh){const q=cur.bush||(id=='tuc'?[.17,.165,.10]:[.07,.13,.03]);o.material.color.setRGB(...q);o.material.emissive.setRGB(...q)}});const t=terrain(cur);t.userData.own=1;root.add(t);
  sea=null;if(cur.sea!=null){sea=E.makeSea(cur.sea,cur.seaC?cur.seaC:id=='mia'?{deep:[.008,.075,.085],shal:[.05,.24,.22],wave:.8}:{deep:[.012,.035,.045],shal:[.03,.075,.075],wave:.75});root.add(sea)}
  const pv=cur.pave?cur.pave[1]:id=='tuc'?'top':'bet',wt=cur.wet??(id=='tuc'?0:id=='mia'?.5:.8),RW=cur.rw||470;
  root.add(strip(RW*2,46,0,0,Y+.05,RL.paveMat(cur.pave?cur.pave[0]:id=='tuc'?'top':'asf',[0,0,RW,23],wt*.6)));root.add(strip(190,62,0,-82,Y+.06,RL.paveMat(pv,[0,-82,95,31],wt)));root.add(strip(22,46,80,-38,Y+.055,RL.paveMat(pv,[80,-38,11,23],wt)));
  const wm=RL.paintMat();const mk=[];for(const s of[-1,1])for(let i=-3;i<=3;i++)if(i)mk.push([s*(RW-22),i*5.2,24,1.8]);if(id!='tuc'&&!cur.noline)for(let x=-RW+70;x<=RW-70;x+=50)mk.push([x,0,22,.7]);
  const mg=new T.PlaneGeometry(1,1);mg.rotateX(-Math.PI/2);const mi=new T.InstancedMesh(mg,wm,mk.length);mk.forEach((m,i)=>mi.setMatrixAt(i,new T.Matrix4().makeScale(m[2],1,m[3]).setPosition(m[0],Y+.09,m[1])));mi.frustumCulled=false;mi.receiveShadow=true;root.add(mi);
  const add=(n,x,z,ry=0,s=1,col)=>{const o=prop(n,x,Y+.06,z,ry,s);root.add(o);if(col)colliders.push({x,z,r:col});return o},bx=(x,z,w,d)=>colliders.push({x,z,w,d});
  const free=(x,z)=>!(Math.abs(x)<520&&z>-165&&z<60);
  // binalar (ön yüz güneye, +Z)
  if(id=='oak'){add('hangar',-46,-118);bx(-46,-135,31,35);add('hangar',-84,-118);bx(-84,-135,31,35);add('term_oak',16,-116);bx(16,-121,27,11)}
  if(id=='tuc'){add('hangar',-46,-118);bx(-46,-135,31,35);add('term_tuc',12,-116);bx(12,-121,21,11)}
  if(id=='mia'){add('hangar',-52,-118);bx(-52,-135,31,35);add('hangar',-90,-118);bx(-90,-135,31,35);add('term_mia',14,-117);bx(14,-123,31,12)}
  if(!cur.make){add('sedan',38,-108,.5);bx(38,-108,4.6,3);add('sedan',45,-107,.5);bx(45,-107,4.6,3)}
  const so=add('sock',60,-58);const sc=prop('sockcone',60,Y+6.2,-58,-.5);root.add(sc);cur.sock=sc;
  // bitki ve evler
  const near=[],far=[],hs=[[],[],[]],gr=[];
  const scat=(cnt,rx,rz,f)=>{for(let i=0;i<cnt;i++){const x=(r()-.5)*2*rx,z=(r()-.5)*2*rz;f(x,z)}};
  const C_=CITY[id],sh=[],tn=[],tf=[],far_=E.mobile?.6:1;
  // kasaba: bloklara parsel parsel ev, bahçe ağacı
  for(let bx_=0;;bx_++){const x0=C_[6]+bx_*C_[4];if(x0+C_[4]/2>C_[1])break;if(x0+C_[4]/2<C_[0])continue;for(let bz=Math.ceil((C_[2]-C_[7])/C_[5]-.5);;bz++){const z0=C_[7]+bz*C_[5];if(z0+C_[5]/2>C_[3])break;const dens=(id=='tuc'?.42:.80)*(E.mobile?.8:1);
    for(const s of[-1,1])for(let k=0;k*16+16<C_[4]-4;k++){const x=x0+k*16+8+(r()-.5)*2,z=z0+C_[5]/2+s*(C_[5]/2-15-r()*3),h=cur.h(x,z);if(h<1.6||h>58||r()>dens)continue;const kk=r()*3|0,sc=.82+r()*.22;hs[kk].push([x,h-.05,z,(s>0?0:Math.PI)+(r()-.5)*.03,sc,.95+r()*.15]);sh.push([x,h,z,5.2*sc,(kk==1?7.2:4.4)*sc,1]);
     if(id!='tuc'&&r()<.62){const tx=x+(r()-.5)*12,tz=z-s*(11+r()*7),q=.7+r()*.9;tf.push([tx,cur.h(tx,tz)-.2,tz,r()*6.28,q])}if(r()<(id=='tuc'?.10:.20)){const tx=x+(r()-.5)*6,tz=z0+C_[5]/2+s*(C_[5]/2-5.1),q=.6+r()*.5;tf.push([tx,cur.h(tx,tz)-.1,tz,r()*6.28,q])}}}}
  const ringed=(x,z)=>!(x>C_[0]-40&&x<C_[1]+40&&z>C_[2]-40&&z<C_[3]+40);
  const TC=cur.tc?cur.tc:id=='oak'?[[.075,.095,.035],[.06,.085,.04],[.105,.11,.045],[.05,.07,.032]]:id=='mia'?[[.055,.10,.03],[.075,.125,.035],[.045,.08,.03]]:[[.14,.15,.075],[.12,.125,.06]];
  const gok=(x,z)=>Math.abs(z)>24&&!(Math.abs(x)<97&&z<-50&&z>-115)&&!(Math.abs(x-80)<12&&z<-14&&z>-62);
  if(id=='oak'){scat(1500*far_,2600,2200,(x,z)=>{if(free(x,z)&&ringed(x,z)&&cur.h(x,z)>1.5&&fbm(x*.004,z*.004,4)>.54)tf.push([x,cur.h(x,z)-.15,z,r()*6.28,.7+r()*.9])});scat(15000*far_,8500,8500,(x,z)=>{const h=cur.h(x,z);if(free(x,z)&&ringed(x,z)&&h>1.5&&fbm(x*.0021+5,z*.0021,5)>.535)tf.push([x,h-.3,z,r()*6.28,.9+r()*1.2])});
    for(const[x,z]of[[-118,-122],[-126,-131],[-112,-140],[40,-131],[47,-136],[56,-129],[70,-139],[88,-132],[99,-124],[112,-137],[-22,-150],[-8,-146],[6,-149],[131,-128],[-140,-120],[-155,-136]])tn.push([x,Y-.1,z,r()*6.28,1+r()*.55]);
    scat(E.mobile?9000:16000,150,70,(x,z)=>{z-=35;if(gok(x,z))gr.push([x,Y,z,r()*6.28,.8+r()*.7,.6+r()*.7])});root.add(grass(gr,k=>k<.5?[.24,.22,.09]:[.12,.15,.05]));RL.nearGrass(Y,[[.115,.135,.045],[.27,.235,.11]],root,SKG,E.mobile?7000:16000);RL.birds(16,[-60,Y,-30],root,{r:30,h:15,c:[.62,.62,.6]});RL.birds(10,[-900,2,500],root,{r:60,h:22,c:[.6,.6,.6],s:1.3})}
  if(id=='tuc'){scat(900,2200,1800,(x,z)=>{if(free(x,z))near.push([x,cur.h(x,z)-.1,z,r()*6.28,.6+r()*.9])});instanced('saguaro',near.slice(0,230),root,false);near.slice(0,230).forEach(p=>sh.push([p[0],p[1]+.1,p[2],.5*p[4],5*p[4]]));for(const p of near.slice(420))tf.push([p[0],p[1]-.5,p[2],p[3],.36*p[4]]);const b=[];scat(1500,420,260,(x,z)=>{if(Math.abs(z)>26&&!(Math.abs(x)<100&&z<-48&&z>-160))b.push([x,cur.h(x,z)-.05,z,r()*6.28,.5+r()*.8])});const nb=b.filter(p=>Math.hypot(p[0],p[2]+70)<150);instanced('bush',nb,root,false);nb.forEach(p=>sh.push([p[0],p[1]+.05,p[2],.9*p[4],.9*p[4]]));for(const p of b)if(!nb.includes(p))tf.push([p[0],p[1]-.5,p[2],p[3],.40*p[4]]);
    scat(14000*far_,5200,5200,(x,z)=>{const h=cur.h(x,z);if(free(x,z)&&ringed(x,z)&&h<220&&fbm(x*.0024+1,z*.0024,4)>.47)tf.push([x,h-.9-r()*.5,z,r()*6.28,.34+r()*.38])});
    scat(6000,170,75,(x,z)=>{z-=35;if(gok(x,z))gr.push([x,Y,z,r()*6.28,.8+r(),.7+r()*.8])});root.add(grass(gr,k=>k<.6?[.38,.29,.15]:[.22,.19,.10]));RL.nearGrass(Y,[[.34,.27,.145],[.24,.205,.11]],root,SKG,E.mobile?1500:3000);RL.birds(5,[120,Y,-260],root,{r:70,h:60,c:[.05,.045,.04],s:2.3,f:2.2,sp:.14})}
  if(id=='mia'){const p2=[];scat(430,3000,2500,(x,z)=>{const h=cur.h(x,z);if(free(x,z)&&h>1.2)(r()<.5?near:p2).push([x,h-.1,z,r()*6.28,.9+r()*.6])});for(let i=-4;i<=4;i++){if(Math.abs(i)>.5)near.push([14+i*6.5,Y,-111,r()*6,1])}instanced('palm1',near,root,true);instanced('palm2',p2,root,false);near.concat(p2).forEach(p=>sh.push([p[0],p[1]+.1,p[2],2.1*p[4],8*p[4]]));
    scat(15000*far_,7000,6500,(x,z)=>{const h=cur.h(x,z);if(free(x,z)&&ringed(x,z)&&h>1.4&&x<3000&&fbm(x*.003+2,z*.003,5)>.52)tf.push([x,h-.35,z,r()*6.28,.7+r()*1.0])});for(const[x,z]of[[-120,-126],[-131,-135],[44,-134],[60,-128],[72,-137],[92,-130],[-24,-148],[112,-126]])tn.push([x,Y-.1,z,r()*6.28,.9+r()*.5]);
    scat(E.mobile?6000:9000,170,75,(x,z)=>{z-=35;if(gok(x,z))gr.push([x,Y,z,r()*6.28,1+r()*1.1,.8+r()*.7])});root.add(grass(gr,k=>k<.5?[.13,.19,.055]:[.09,.145,.04]));RL.nearGrass(Y,[[.085,.145,.035],[.17,.19,.07]],root,SKG,E.mobile?7000:16000);RL.birds(14,[40,Y,-40],root,{r:34,h:17,c:[.62,.62,.62]})}
  if(cur.make)cur.make({add,bx,scat,free,ringed,tf,tn,near,sh,hs,gr,gok,instanced,grass,RL,E,T,Y,r,root,colliders,cur,far_,SKG,prop});
  RL.trees(tn,90,TC,root,true);RL.trees(tf,18,TC,root,false);for(const p of tf)sh.push([p[0],p[1]+.2,p[2],2.3*p[4],5.2*p[4]]);for(const p of tn)sh.push([p[0],p[1]+.1,p[2],2.4*p[4],5.6*p[4]]);
  for(const c of colliders)if(c.ns)continue;else if(c.w&&c.w>8)sh.push([c.x,Y+.02,c.z,c.w>28&&c.d>20?16:c.d*.62,c.d>20?8.5:5.5,1]);else if(c.w)sh.push([c.x,Y+.02,c.z,1.7,1.3,1]);
  RL.shades(sh,(x,z)=>cur.h(x,z),root);
  hs.forEach((l,i)=>RL.houses(l,i,id,root));root.updateMatrixWorld(true);return cur}
// ışık ön ayarları
export const LOOK={
 dawn:{zen:[.09,.20,.40],hor:[.92,.66,.43],glow:[1.5,.72,.28],sunc:[1,.72,.42],gnd:[.16,.13,.10],el:11,az:103,light:[1,.72,.46],int:5.0,hemi:.36,fogc:[.74,.57,.43],fog:.000055,haze:1.1,exp:1.12,warm:.35,env:.95,cloud:{base:1150,top:1900,cov:.47,den:.011,lit:[2.3,1.5,.95],amb:[.46,.50,.58]}},
 desert:{zen:[.11,.27,.58],hor:[.80,.70,.58],glow:[1.0,.72,.42],sunc:[1,.88,.66],gnd:[.34,.23,.14],el:24,az:262,light:[1,.84,.62],int:4.2,hemi:.32,fogc:[.74,.63,.52],fog:.000042,haze:.9,exp:.95,warm:.5,env:.9,cloud:{base:2600,top:3500,cov:.40,den:.009,size:7000,lit:[1.5,1.25,1.0],amb:[.45,.52,.68]}},
 desertdawn:{zen:[.12,.19,.40],hor:[.92,.56,.44],glow:[1.5,.62,.30],sunc:[1,.66,.40],gnd:[.25,.15,.11],el:7,az:112,light:[1,.66,.42],int:3.4,hemi:.34,fogc:[.76,.50,.42],fog:.00005,exp:1.05,warm:.4,env:1,cloud:{base:2600,top:3500,cov:.40,den:.009,size:7000,lit:[1.6,.9,.62],amb:[.38,.36,.52]}},
 miami:{zen:[.07,.20,.46],hor:[.88,.56,.42],glow:[1.6,.66,.26],sunc:[1,.66,.36],gnd:[.10,.11,.07],el:8,az:283,light:[1,.68,.42],int:3.6,hemi:.34,fogc:[.72,.50,.44],fog:.00006,exp:1.02,warm:.35,env:1,cloud:{base:750,top:2100,cov:.52,den:.013,size:4600,lit:[1.7,1.0,.66],amb:[.34,.38,.54]}}};
LOOK.night={zen:[.008,.014,.038],hor:[.030,.040,.075],glow:[.05,.06,.10],sunc:[.0,.0,.0],gnd:[.02,.018,.02],stars:1.5,el:38,az:150,light:[.45,.58,1],int:.5,hemi:1.0,fogc:[.022,.03,.055],fog:.00006,exp:1.35,warm:0,env:.8,cloud:null};
LOOK.noon={...LOOK.desert,el:38,az:215,int:4.4,glow:[.7,.55,.35],warm:.45};
