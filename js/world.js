// Dünya: varlıklar, duraklar, arazi, yapılar
import * as T from 'three';
import {GLTFLoader} from '../lib/GLTFLoader.js';
import {clone as skClone} from '../lib/SkeletonUtils.js';
import * as E from './engine.js';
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
    case'Alu':m=S({color:0xf2eee8,metalness:1,roughness:1.45,map:null,normalMap:A.skinN,normalScale:new T.Vector2(.8,.8),roughnessMap:A.skinO,envMapIntensity:1.15});m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <roughnessmap_fragment>','vec4 orm=texture2D(roughnessMap,vRoughnessMapUv);float roughnessFactor=clamp(roughness*orm.g,.1,1.);diffuseColor.rgb*=.30+.75*orm.r;').replace('#include <opaque_fragment>','outgoingLight=mix(vec3(dot(outgoingLight,vec3(.32,.5,.18))),outgoingLight,.42);\n#include <opaque_fragment>')};break;
    case'Trim':m=phys({clearcoat:.7,clearcoatRoughness:.15,roughness:.4,normalMap:A.skinN,normalScale:new T.Vector2(.3,.3)});break;
    case'Glass':case'glass':m=phys({color:0x0a0f12,roughness:.04,metalness:0,clearcoat:1,envMapIntensity:1.4});break;
    case'LL':m=S({color:0xffffff,roughness:.05,emissive:0xffd9a0,emissiveIntensity:0});break;
    case'Nav':m=S({color:0x550808,roughness:.1,emissive:0xff2211,emissiveIntensity:.6});break;
    case'lamp':m=S({emissive:0xffc070,emissiveIntensity:1.2});break;case'lm':m=S({color:0x222222,emissive:0x30ff60,emissiveIntensity:1.1});break;
    case'Iron':m=S({metalness:.8,roughness:.45},{s:3,b:.12,a:.3});break;case'Exh':m=S({metalness:.9,roughness:.55},{s:3,b:.1,a:.5,tint:0x1a1210});break;
    case'paint':m=S({color:new T.Color(.075,.10,.08),roughness:.55,metalness:.1},{s:7,b:.06,a:.16,s2:60});break;
    case'blk':m=S({color:new T.Color(.016,.016,.018),roughness:.6},{s:55,b:.22,a:.15});break;
    case'lea':m=S({color:new T.Color(.13,.05,.025),roughness:.5},{s:9,b:.2,a:.35,s2:70});break;
    case'corr':m=S({metalness:.55,roughness:.5,side:2},{s:.25,b:.05,a:.35,tint:0x5a3c28});break;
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
function eyeTex(iris){const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');const s=g.createRadialGradient(128,128,40,128,128,128);s.addColorStop(0,'#d8d0ca');s.addColorStop(.7,'#c9bdb6');s.addColorStop(1,'#a5867c');g.fillStyle=s;g.fillRect(0,0,256,256);
  g.beginPath();g.arc(128,128,61,0,7);g.fillStyle='#14100e';g.fill();g.beginPath();g.arc(128,128,57,0,7);g.fillStyle=iris;g.fill();g.globalAlpha=.32;for(let i=0;i<110;i++){const a=i*.0571,r=24+(i*37%11);g.strokeStyle=i%4==1?'#b9a983':'#10100c';g.lineWidth=1;g.beginPath();g.moveTo(128+r*Math.cos(a),128+r*Math.sin(a));g.lineTo(128+54*Math.cos(a),128+54*Math.sin(a));g.stroke()}g.globalAlpha=1;
  g.beginPath();g.arc(128,128,25,0,7);g.fillStyle='#050505';g.fill();g.fillStyle='#fff';g.beginPath();g.arc(112,110,6,0,7);g.fill();const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.flipY=false;t.anisotropy=4;return t}
const IR={clara:'#3a5f5c',tom:'#4a2f18',walt:'#48606c',mateo:'#2a170c',june:'#22120a'};
function prep(g,who){g.traverse(o=>{if(!o.isMesh)return;o.castShadow=o.receiveShadow=true;const s=o.material;if(who)s.userData.iris=IR[who];
  const own=who&&/skin|eye|hair|fur|leather|cloth/.test(s.name);const nm=s.name;if(own){const key=who+'|'+nm;if(!mats[key]){who_=who;const k2=nm+'s'+(s.vertexColors?'v':'');delete mats[k2];mats[key]=material(nm,s,true);delete mats[k2]}o.material=mats[key]}else o.material=material(nm,s,o.isSkinnedMesh);
  if(/glass|Glass|hair|Nav|LL/.test(nm))o.castShadow=false;if(o.isSkinnedMesh)o.frustumCulled=false});return g}
export async function load(list,cb){let d=0;const all=list.length+2;A.skinN=await tex('assets/skin_n.jpg');cb&&cb(++d/all);A.skinO=await tex('assets/skin_orm.jpg');cb&&cb(++d/all);
  for(const n of list){if(!A[n]){if(n=='gauges')A[n]=await(await fetch('assets/gauges.json')).json();else if(n=='land')A[n]=await(await fetch('assets/land.json')).json();else{const g=await gl('assets/'+n+'.glb');A[n]=prep(g.scene,IR[n]?n:null)}}cb&&cb(++d/all)}}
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
const CITY={oak:[1100,4330,-2170,2170,95,82,1128,41],tuc:[1650,3650,-1250,1150,120,120,1650,0],mia:[960,2850,-1800,1800,88,80,980,40]};
function terrain(loc){const ct=CITY[loc.id];const n=E.mobile?300:380,ax=axis(n,2600,26000),N=n+1,P=new Float32Array(N*N*3),C=new Float32Array(N*N*3),H=new Float32Array(N*N);
  for(let j=0,k=0;j<N;j++)for(let i=0;i<N;i++,k++){H[k]=loc.h(ax[i],ax[j])}
  for(let j=0,k=0;j<N;j++)for(let i=0;i<N;i++,k++){const x=ax[i],z=ax[j],i1=Math.min(i+1,n),j1=Math.min(j+1,n),sx=(H[j*N+i1]-H[k])/((ax[i1]-x)||1),sz=(H[j1*N+i]-H[k])/((ax[j1]-z)||1);P[k*3]=x;P[k*3+1]=H[k]-(Math.abs(x)<470&&Math.abs(z)<25?.12:0);P[k*3+2]=z;const c=loc.c(x,z,H[k],Math.hypot(sx,sz));C[k*3]=c[0];C[k*3+1]=c[1];C[k*3+2]=c[2]}
  const I=new Uint32Array(n*n*6);let q=0;for(let j=0;j<n;j++)for(let i=0;i<n;i++){const a=j*N+i;I[q++]=a;I[q++]=a+N;I[q++]=a+1;I[q++]=a+1;I[q++]=a+N;I[q++]=a+N+1}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('color',new T.BufferAttribute(C,3));g.setIndex(new T.BufferAttribute(I,1));g.computeVertexNormals();
  const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.97,metalness:0});
  E.detail(m,{w:1,s:.19,b:0,a:0,glsl:`float cd=length(vViewPosition);vec4 k1=texture(texN,vDP*.021),k2=texture(texN,vDP*.0031),k3=texture(texN,vDP*1.3);float nr=exp(-cd*.012),md=exp(-cd*.0011);diffuseColor.rgb*=1.+(dn.a-.5)*.75*md+(k1.a-.5)*.7*exp(-cd*.00022)+(k2.a-.5)*.6+(k3.a-.5)*.8*nr;
${loc.id=='tuc'?'':`vec2 fp=mat2(.94,.34,-.34,.94)*vDP.xz/vec2(310.,190.);vec2 fi=floor(fp);vec2 ff=abs(fract(fp)-.5);float fh=fract(sin(dot(fi,vec2(12.98,78.23)))*43758.5);float fm=smoothstep(.50,.58,k2.a+.12*(fh-.5))*smoothstep(1.2,2.2,vDP.y)*(1.-smoothstep(25.,60.,vDP.y))*smoothstep(620.,900.,length(vDP.xz*vec2(.8,1.6)));vec3 fc=fh<.3?vec3(.24,.19,.08):fh<.55?vec3(.09,.15,.04):fh<.8?vec3(.17,.12,.07):vec3(.20,.22,.07);fc*=1.+.16*sin(fp.y*120.)*md;diffuseColor.rgb=mix(diffuseColor.rgb,fc,fm*.75*(1.-smoothstep(.485,.495,max(ff.x,ff.y))*.5));`}
vec2 cq=step(vec2(${ct[0]}.,${ct[2]}.),vDP.xz)*step(vDP.xz,vec2(${ct[1]}.,${ct[3]}.));float cin=cq.x*cq.y*step(1.3,vDP.y)*(1.-smoothstep(55.,70.,vDP.y));vec2 rg=abs(fract((vDP.xz-vec2(${ct[6]}.,${ct[7]}.))/vec2(${ct[4]}.,${ct[5]}.)+.5)-.5)*vec2(${ct[4]}.,${ct[5]}.);float aa=.6+cd*.0016;float rd=1.-smoothstep(4.,4.+aa,min(rg.x,rg.y)),wk=1.-smoothstep(6.2,6.2+aa,min(rg.x,rg.y));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.33,.31,.27),wk*cin*.8);diffuseColor.rgb=mix(diffuseColor.rgb,${loc.id=='tuc'?'vec3(.36,.26,.17)':'vec3(.105,.10,.098)'},rd*cin);`});
  const ob=m.onBeforeCompile;m.onBeforeCompile=s=>{ob(s);s.fragmentShader=s.fragmentShader.replace('normal=normalize(normal-normalMatrix*dg*dB*faceDirection);','normal=normalize(normal-normalMatrix*((k1.rgb*2.-1.)*.30*exp(-cd*.0004)+(dn.rgb*2.-1.)*.35*md+(k3.rgb*2.-1.)*.5*nr)*vec3(1.,.2,1.));')};m.customProgramCacheKey=()=>'terr'+loc.id;
  const me=new T.Mesh(g,m);me.receiveShadow=true;me.frustumCulled=false;return me}
export function groundY(x,z){if(!cur)return 0;const h=cur.h(x,z);return cur.sea!=null?Math.max(h,cur.sea):h}
export function overWater(x,z){return cur.sea!=null&&cur.h(x,z)<cur.sea-.2}
function strip(w,d,x,z,y,mat){const g=new T.PlaneGeometry(w,d,Math.ceil(w/40),2);g.rotateX(-Math.PI/2);const m=new T.Mesh(g,mat);m.position.set(x,y,z);m.receiveShadow=true;return m}
function grass(list,col){const g=new T.BufferGeometry(),V=[],r=E.rng(3);for(let i=0;i<9;i++){const a=r()*6.28,x=(r()-.5)*.32,z=(r()-.5)*.32,h=.10+r()*.22,w=.012,b=(r()-.5)*.14,c=(r()-.5)*.14;V.push(x-w*Math.cos(a),0,z-w*Math.sin(a),x+w*Math.cos(a),0,z+w*Math.sin(a),x+b,h,z+c)}
  g.setAttribute('position',new T.Float32BufferAttribute(V,3));const nn=new Float32Array(V.length);for(let i=1;i<nn.length;i+=3)nn[i]=1;g.setAttribute('normal',new T.BufferAttribute(nn,3));const im=new T.InstancedMesh(g,new T.MeshStandardMaterial({color:0xffffff,side:2,roughness:.9}),list.length),m=new T.Matrix4(),e=new T.Euler(),q=new T.Quaternion(),c=new T.Color();
  list.forEach((p,i)=>{m.compose(new T.Vector3(p[0],p[1],p[2]),q.setFromEuler(e.set(0,p[3],0)),new T.Vector3(p[4],p[4]*p[5],p[4]));im.setMatrixAt(i,m);c.setRGB(...col(p[3]/6.28));im.setColorAt(i,c)});im.receiveShadow=true;im.frustumCulled=false;return im}
export function build(id){ // durağı kur
  if(root){E.scene.remove(root);root.traverse(o=>{if(o.isInstancedMesh)o.dispose();if(o.userData.own)o.geometry.dispose()})}
  cur=LOC[id];cur.id=id;root=new T.Group();E.scene.add(root);colliders.length=0;const Y=cur.ground,r=E.rng(id.charCodeAt(0)*31);
  group('bush').traverse(o=>{if(o.isMesh){const q=id=='tuc'?[.17,.165,.10]:[.07,.13,.03];o.material.color.setRGB(...q);o.material.emissive.setRGB(...q)}});const t=terrain(cur);t.userData.own=1;root.add(t);
  sea=null;if(cur.sea!=null){sea=E.makeSea(cur.sea,id=='mia'?{deep:[.008,.075,.085],shal:[.05,.24,.22],wave:.8}:{deep:[.012,.035,.045],shal:[.03,.075,.075],wave:.75});root.add(sea)}
  const rm=E.detail(new T.MeshStandardMaterial({color:id=='tuc'?0x8c6e50:id=='mia'?0x8d8a80:0x55534f,roughness:.93,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4}),{w:1,s:.05,b:.05,a:.4,r:.1,s2:1.1,glsl:'float cd2=length(vViewPosition);float sk=smoothstep(5.,2.2,abs(abs(vDP.z)-2.5))*(.5+texture(texN,vec3(vDP.x*.01,.2,vDP.z*.4)).a)*step(abs(vDP.z),24.);diffuseColor.rgb*=1.-sk*.32;diffuseColor.rgb*=1.+(texture(texN,vDP*1.7).a-.5)*.5*exp(-cd2*.05);'});
  root.add(strip(940,46,0,0,Y+.05,rm));const ap=rm.clone();ap.color.set(id=='tuc'?0x9a7d5c:0x8b887e);E.detail(ap,{w:1,s:.05,b:.04,a:.3,r:.1,s2:1.2,glsl:'vec2 jg=abs(fract(vDP.xz/6.)-.5);float jl=smoothstep(.497,.4995,max(jg.x,jg.y));diffuseColor.rgb*=1.-jl*.35*exp(-length(vViewPosition)*.01);diffuseColor.rgb*=1.+(texture(texN,vDP*1.9).a-.5)*.4*exp(-length(vViewPosition)*.05);'});
  root.add(strip(190,62,0,-82,Y+.06,ap));root.add(strip(22,42,80,-40,Y+.055,ap));
  const wm=new T.MeshStandardMaterial({color:0xcfcabb,roughness:.9,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-8});const mk=[];for(const s of[-1,1])for(let i=-3;i<=3;i++)if(i)mk.push([s*448,i*5.2,24,1.8]);if(id!='tuc')for(let x=-400;x<=400;x+=50)mk.push([x,0,22,.7]);
  const mg=new T.PlaneGeometry(1,1);mg.rotateX(-Math.PI/2);const mi=new T.InstancedMesh(mg,wm,mk.length);mk.forEach((m,i)=>mi.setMatrixAt(i,new T.Matrix4().makeScale(m[2],1,m[3]).setPosition(m[0],Y+.09,m[1])));mi.frustumCulled=false;mi.receiveShadow=true;root.add(mi);
  const add=(n,x,z,ry=0,s=1,col)=>{const o=prop(n,x,Y+.06,z,ry,s);root.add(o);if(col)colliders.push({x,z,r:col});return o},bx=(x,z,w,d)=>colliders.push({x,z,w,d});
  const free=(x,z)=>!(Math.abs(x)<520&&z>-165&&z<60);
  // binalar (ön yüz güneye, +Z)
  if(id=='oak'){add('hangar',-46,-118);bx(-46,-135,31,35);add('hangar',-84,-118);bx(-84,-135,31,35);add('term_oak',16,-116);bx(16,-121,27,11)}
  if(id=='tuc'){add('hangar',-46,-118);bx(-46,-135,31,35);add('term_tuc',12,-116);bx(12,-121,21,11)}
  if(id=='mia'){add('hangar',-52,-118);bx(-52,-135,31,35);add('hangar',-90,-118);bx(-90,-135,31,35);add('term_mia',14,-117);bx(14,-123,31,12)}
  add('sedan',38,-108,.5);bx(38,-108,4.6,3);add('sedan',45,-107,.5);bx(45,-107,4.6,3);
  const so=add('sock',60,-58);const sc=prop('sockcone',60,Y+6.2,-58,-.5);root.add(sc);cur.sock=sc;
  // bitki ve evler
  const near=[],far=[],hs=[[],[],[]],gr=[];
  const scat=(cnt,rx,rz,f)=>{for(let i=0;i<cnt;i++){const x=(r()-.5)*2*rx,z=(r()-.5)*2*rz;f(x,z)}};
  if(id=='oak'){scat(500,2600,2200,(x,z)=>{if(free(x,z)&&cur.h(x,z)>1.5&&fbm(x*.003,z*.003,3)>.5)near.push([x,cur.h(x,z)-.1,z,r()*6.28,.8+r()*.8])});scat(1500,7000,7000,(x,z)=>{const h=cur.h(x,z);if(free(x,z)&&h>1.5&&fbm(x*.0016+5,z*.0016,4)>.5)near.push([x,h-.2,z,r()*6.28,1+r()*1.1])});
    for(let bx_=0;bx_<34;bx_++)for(let bz=-26;bz<26;bz++)for(let k=0;k<2;k++){const x=1150+bx_*95+k*34+r()*8,z=bz*82+r()*8;if(r()<.72&&cur.h(x,z)<60)hs[r()*3|0].push([x,cur.h(x,z)-.1,z,(r()<.5?0:Math.PI)+(r()-.5)*.06,.9+r()*.4])}
    instanced('tree',near,root,false);scat(E.mobile?12000:22000,150,70,(x,z)=>{z-=35;if(Math.abs(z)>24&&!(Math.abs(x)<97&&z<-50&&z>-115)&&!(Math.abs(x-80)<12&&z<-18&&z>-62))gr.push([x,Y,z,r()*6.28,.8+r()*.7,.6+r()*.7])});root.add(grass(gr,k=>k<.5?[.26,.25,.09]:[.14,.18,.055]))}
  if(id=='tuc'){scat(900,2200,1800,(x,z)=>{if(free(x,z))near.push([x,cur.h(x,z)-.1,z,r()*6.28,.6+r()*.9])});instanced('saguaro',near.slice(0,420),root,false);instanced('bush',near.slice(420),root,false);const b=[];scat(1500,420,260,(x,z)=>{if(Math.abs(z)>26&&!(Math.abs(x)<100&&z<-48&&z>-160))b.push([x,cur.h(x,z)-.05,z,r()*6.28,.5+r()*.8])});instanced('bush',b,root,false);
    for(let i=0;i<260;i++){const x=1700+r()*1900,z=-1200+r()*2300;hs[r()<.7?0:2].push([x,cur.h(x,z)-.1,z,(r()*4|0)*1.57,.9+r()*.3])}
    scat(6000,170,75,(x,z)=>{z-=35;if(Math.abs(z)>24&&!(Math.abs(x)<97&&z<-50&&z>-115)&&!(Math.abs(x-80)<12&&z<-18&&z>-62))gr.push([x,Y,z,r()*6.28,.8+r(),.7+r()*.8])});root.add(grass(gr,k=>k<.6?[.42,.33,.16]:[.25,.22,.11]))}
  if(id=='mia'){const p2=[];scat(900,3000,2500,(x,z)=>{const h=cur.h(x,z);if(free(x,z)&&h>1.2)(r()<.5?near:p2).push([x,h-.1,z,r()*6.28,.9+r()*.6])});for(let i=-4;i<=4;i++){if(Math.abs(i)>.5)near.push([14+i*6.5,Y,-111,r()*6,1])}instanced('palm1',near,root,true);instanced('palm2',p2,root,false);const tr=[];scat(2200,6500,6000,(x,z)=>{const h=cur.h(x,z);if(free(x,z)&&h>1.4&&x<3000&&fbm(x*.003+2,z*.003,4)>.5)tr.push([x,h-.3,z,r()*6.28,.8+r()*.9])});instanced('tree',tr,root,false);
    for(let a=0;a<21;a++)for(let b=-22;b<22;b++){const x=1000+a*88+r()*10,z=b*80+r()*10;if(r()<.7&&cur.h(x,z)>1.6)hs[r()<.5?2:r()*2|0].push([x,cur.h(x,z)-.1,z,(r()<.5?0:Math.PI),.9+r()*.5])}
    scat(9000,170,75,(x,z)=>{z-=35;if(Math.abs(z)>24&&!(Math.abs(x)<97&&z<-50&&z>-115)&&!(Math.abs(x-80)<12&&z<-18&&z>-62))gr.push([x,Y,z,r()*6.28,1+r()*1.1,.8+r()*.7])});root.add(grass(gr,k=>k<.5?[.15,.23,.06]:[.10,.17,.04]))}
  hs.forEach((l,i)=>l.length&&instanced('house'+i,l,root,false));root.updateMatrixWorld(true);return cur}
// ışık ön ayarları
export const LOOK={
 dawn:{zen:[.09,.20,.40],hor:[.92,.66,.43],glow:[1.5,.72,.28],sunc:[1,.72,.42],gnd:[.16,.13,.10],el:11,az:103,light:[1,.72,.46],int:5.0,hemi:.36,fogc:[.74,.57,.43],fog:.000055,haze:1.1,exp:1.12,warm:.35,env:.95,cloud:{base:1150,top:1900,cov:.47,den:.011,lit:[2.3,1.5,.95],amb:[.46,.50,.58]}},
 desert:{zen:[.11,.27,.58],hor:[.80,.70,.58],glow:[1.0,.72,.42],sunc:[1,.88,.66],gnd:[.34,.23,.14],el:24,az:262,light:[1,.84,.62],int:4.2,hemi:.32,fogc:[.74,.63,.52],fog:.000042,haze:.9,exp:.95,warm:.5,env:.9,cloud:{base:2600,top:3500,cov:.40,den:.009,size:7000,lit:[1.5,1.25,1.0],amb:[.45,.52,.68]}},
 desertdawn:{zen:[.12,.19,.40],hor:[.92,.56,.44],glow:[1.5,.62,.30],sunc:[1,.66,.40],gnd:[.25,.15,.11],el:7,az:112,light:[1,.66,.42],int:3.4,hemi:.34,fogc:[.76,.50,.42],fog:.00005,exp:1.05,warm:.4,env:1,cloud:{base:2600,top:3500,cov:.40,den:.009,size:7000,lit:[1.6,.9,.62],amb:[.38,.36,.52]}},
 miami:{zen:[.07,.20,.46],hor:[.88,.56,.42],glow:[1.6,.66,.26],sunc:[1,.66,.36],gnd:[.10,.11,.07],el:8,az:283,light:[1,.68,.42],int:3.6,hemi:.34,fogc:[.72,.50,.44],fog:.00006,exp:1.02,warm:.35,env:1,cloud:{base:750,top:2100,cov:.52,den:.013,size:4600,lit:[1.7,1.0,.66],amb:[.34,.38,.54]}}};
LOOK.night={zen:[.008,.014,.038],hor:[.030,.040,.075],glow:[.05,.06,.10],sunc:[.0,.0,.0],gnd:[.02,.018,.02],stars:1.5,el:38,az:150,light:[.45,.58,1],int:.5,hemi:1.0,fogc:[.022,.03,.055],fog:.00006,exp:1.35,warm:0,env:.8,cloud:null};
LOOK.noon={...LOOK.desert,el:38,az:215,int:4.4,glow:[.7,.55,.35],warm:.45};
