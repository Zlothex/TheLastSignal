// Görüntü motoru: gökyüzü, hacimli bulut, deniz, son işlem, malzeme ayrıntısı
import * as T from 'three';
import {groundTex} from './real.js';
export const Q={level:2,auto:true,scale:1,cloudDiv:2,steps:40,shadow:2048,dof:true,samples:4};
export const mobile=/iPhone|iPad|Android|Mobile/i.test(navigator.userAgent)||(navigator.maxTouchPoints>1&&/Mac/.test(navigator.platform));
// ---- 3B gürültü dokuları ----
function mulberry(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
export const rng=mulberry;
function tex3(data,N,mip){const t=new T.Data3DTexture(data,N,N,N);t.format=T.RGBAFormat;t.type=T.UnsignedByteType;t.magFilter=T.LinearFilter;t.minFilter=mip?T.LinearMipmapLinearFilter:T.LinearFilter;t.generateMipmaps=!!mip;t.wrapS=t.wrapT=t.wrapR=T.RepeatWrapping;t.unpackAlignment=1;t.needsUpdate=true;return t}
function makeNoise(){
  const N=64,n3=N*N*N,h=new Float32Array(n3),r=mulberry(11);let amp=.5;
  for(const P of[4,8,16,32]){
    const L=new Float32Array(P*P*P).map(()=>r()),s=P/N,F=new Float32Array(N),I=new Int32Array(N);
    for(let i=0;i<N;i++){const f=i*s;I[i]=f|0;const u=f-I[i];F[i]=u*u*(3-2*u)}
    for(let z=0,k=0;z<N;z++)for(let y=0;y<N;y++){const z0=I[z]*P*P,z1=(I[z]+1)%P*P*P,y0=I[y]*P,y1=(I[y]+1)%P*P,fz=F[z],fy=F[y];
      for(let x=0;x<N;x++,k++){const a=I[x],b=(a+1)%P,f=F[x],l=(p,q)=>p+(q-p)*f;
        const c0=l(L[z0+y0+a],L[z0+y0+b]),c1=l(L[z0+y1+a],L[z0+y1+b]),c2=l(L[z1+y0+a],L[z1+y0+b]),c3=l(L[z1+y1+a],L[z1+y1+b]);
        const d0=c0+(c1-c0)*fy,d1=c2+(c3-c2)*fy;h[k]+=amp*(d0+(d1-d0)*fz)}}
    amp*=.55}
  let mn=9,mx=-9;for(const v of h){if(v<mn)mn=v;if(v>mx)mx=v}for(let i=0;i<n3;i++)h[i]=(h[i]-mn)/(mx-mn);
  const d=new Uint8Array(n3*4),id=(x,y,z)=>((z+N)%N)*N*N+((y+N)%N)*N+(x+N)%N,G=4.5;
  for(let z=0,k=0;z<N;z++)for(let y=0;y<N;y++)for(let x=0;x<N;x++,k++){
    const g=(a,b)=>Math.max(0,Math.min(255,127.5+(a-b)*G*127));
    d[k*4]=g(h[id(x+1,y,z)],h[id(x-1,y,z)]);d[k*4+1]=g(h[id(x,y+1,z)],h[id(x,y-1,z)]);d[k*4+2]=g(h[id(x,y,z+1)],h[id(x,y,z-1)]);d[k*4+3]=h[k]*255}
  // Worley (bulut)
  const c=new Uint8Array(n3*4),W=[];
  for(const P of[5,10,20]){const pt=new Float32Array(P*P*P*3).map(()=>r()),o=new Float32Array(n3),s=P/N;
    for(let z=0,k=0;z<N;z++)for(let y=0;y<N;y++)for(let x=0;x<N;x++,k++){const fx=x*s,fy=y*s,fz=z*s,ix=fx|0,iy=fy|0,iz=fz|0;let m=9;
      for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)for(let e=-1;e<2;e++){const X=ix+e,Y=iy+b,Z=iz+a,q=(((Z+P)%P)*P*P+((Y+P)%P)*P+(X+P)%P)*3,dx=X+pt[q]-fx,dy=Y+pt[q+1]-fy,dz=Z+pt[q+2]-fz,D=dx*dx+dy*dy+dz*dz;if(D<m)m=D}
      o[k]=1-Math.min(1,Math.sqrt(m))}W.push(o)}
  for(let k=0;k<n3;k++){const w=W[0][k]*.6+W[1][k]*.28+W[2][k]*.12,w2=W[1][k]*.6+W[2][k]*.4;c[k*4]=Math.min(255,(h[k]*.55+w*.45)*255);c[k*4+1]=w2*255;c[k*4+2]=h[k]*255;c[k*4+3]=W[2][k]*255}
  return[tex3(d,N,1),tex3(c,N)]}
export let texN,texC;
// ---- ortak gökyüzü ----
export const SKY={uZen:{value:new T.Color()},uHor:{value:new T.Color()},uGlow:{value:new T.Color()},uSun:{value:new T.Vector3(0,1,0)},uSunC:{value:new T.Color()},uGnd:{value:new T.Color()},uStars:{value:0},uTime:{value:0},uHaze:{value:1}};
export const skyGLSL=`uniform vec3 uZen,uHor,uGlow,uSun,uSunC,uGnd;uniform float uStars,uHaze;
vec3 skyCol(vec3 d){float h=max(d.y,0.);float s=max(dot(d,uSun),0.);float a=exp(-h*3.2);vec3 c=mix(uZen,uHor,a*a*.35+a*.65);
 float low=exp(-h*7.);c+=uGlow*(pow(s,5.)*.35*low+pow(s,22.)*.5*(.35+.65*low)+pow(s,160.)*.55);return d.y<0.?mix(c,uGnd,smoothstep(0.,-.25,d.y)):c;}`;
let skyMesh,envScene,envSky,pmrem,envRT;
function skyMat(disc){return new T.ShaderMaterial({side:T.BackSide,depthWrite:false,depthTest:false,uniforms:{...SKY},defines:disc?{DISC:1}:{},vertexShader:`varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*vec4(mat3(modelViewMatrix)*position,1.);gl_Position.z=gl_Position.w*.99999;}`,
 fragmentShader:skyGLSL+`varying vec3 d;float hs(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
 void main(){vec3 v=normalize(d);vec3 c=skyCol(v);
 #ifdef DISC
 float s=dot(v,uSun);c+=uSunC*(smoothstep(.99990,.99996,s)*26.+exp((s-1.)*9000.)*3.);
 if(uStars>0.&&v.y>0.){vec3 p=v*170.;vec3 i=floor(p);float h=hs(i);float q=length(fract(p)-.5);c+=vec3(.9,.95,1.)*step(.985,h)*smoothstep(.35,.0,q)*uStars*(.3+fract(h*77.))*smoothstep(0.,.2,v.y);}
 #else
 c+=uSunC*pow(max(dot(v,uSun),0.),900.)*9.;if(v.y<.02){vec3 g=uGnd*(.30+.75*clamp(uSun.y*2.+.25,0.,1.))*mix(vec3(1.),uHor*1.3,.5);c=mix(c,mix(g,uHor*.55,exp(v.y*22.)*.55),smoothstep(.02,-.015,v.y));}
 #endif
 gl_FragColor=vec4(c,1.);}`})}
// ---- malzeme ayrıntısı: nesne/dünya uzayında gürültü ----
export function detail(m,o){ // s: ölçek, b: kabartma, a: renk oynaması, r: pürüz oynaması, w: dünya uzayı
  const u={dS:{value:o.s||8},dB:{value:o.b??.3},dA:{value:o.a??.15},dR:{value:o.r??.1},dS2:{value:o.s2||0},texN:{value:texN},dT:{value:new T.Color(o.tint||0xffffff)},dK:{value:o.tint?1:0}};
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,u);
    s.vertexShader='varying vec3 vDP;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vDP='+(o.w?'(modelMatrix*vec4(position,1.)).xyz;':'position*'+(o.k||'1.')+';'));
    s.fragmentShader='varying vec3 vDP;uniform float dS,dB,dA,dR,dS2,dK;uniform vec3 dT;uniform highp sampler3D texN;uniform mat3 normalMatrix;\n'+s.fragmentShader
    .replace('#include <color_fragment>','#include <color_fragment>\n vec4 dn=texture(texN,vDP*dS);vec4 dl=texture(texN,vDP*dS*.13+.3);float dv=(dn.a-.5)*.6+(dl.a-.5);diffuseColor.rgb*=1.+dv*dA*2.;if(dK>0.)diffuseColor.rgb=mix(diffuseColor.rgb,dT,smoothstep(.52,.72,dl.a+dn.a*.15)*.8);'+(o.glsl||''))
    .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n roughnessFactor=clamp(roughnessFactor+dv*dR*2.,.04,1.);')
    .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n vec3 dg=dn.rgb*2.-1.;if(dS2>0.)dg+=(texture(texN,vDP*dS2).rgb*2.-1.)*.7;normal=normalize(normal-normalMatrix*dg*dB*faceDirection);')};
  m.customProgramCacheKey=()=>'d'+(o.w?1:0)+(o.glsl||'')+(o.k||'');return m}
// pencere boşlukları: cam üçgenleri (x, açı) düzlemine açılır, sac ve kaplama orada kesilir
export const WIN={value:null};export const winGLSL=`uniform sampler2D wM;void winCut(vec3 p){if(p.z<-.2&&p.z>-.95&&p.x<-1.5){vec2 q=abs(p.xy-vec2(-2.07,0.))-vec2(.36,.61)+.09;if(length(max(q,0.))+min(max(q.x,q.y),0.)<.09)discard;}if(abs(p.z)<.95&&p.y>.08&&p.x>-1.7&&p.x<4.1){if(texture2D(wM,vec2((p.x+1.7)/5.8,atan(p.y-.1,p.z)/3.14159265)).r>.5)discard;}}`;
export function winMask(glass){const W=2048,H=1024,c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');g.fillStyle='#000';g.fillRect(0,0,W,H);g.fillStyle=g.strokeStyle='#fff';g.lineWidth=2;const p=glass.geometry.attributes.position,I=glass.geometry.index?glass.geometry.index.array:[...Array(p.count).keys()];const q=i=>[(p.getX(i)+1.7)/5.8*W,Math.atan2(p.getY(i)-.1,p.getZ(i))/Math.PI*H];for(let i=0;i<I.length;i+=3){const a=q(I[i]),b=q(I[i+1]),d=q(I[i+2]);g.beginPath();g.moveTo(...a);g.lineTo(...b);g.lineTo(...d);g.closePath();g.fill();g.stroke()}
  const t=new T.DataTexture(new Uint8Array(g.getImageData(0,0,W,H).data.buffer),W,H);t.minFilter=t.magFilter=T.LinearFilter;t.needsUpdate=true;WIN.value=t}
export function winDepth(){const m=new T.MeshDepthMaterial({side:2});m.onBeforeCompile=s=>{s.uniforms.wM=WIN;s.vertexShader='varying vec3 vWp;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vWp=position;');s.fragmentShader='varying vec3 vWp;'+winGLSL+'\n'+s.fragmentShader.replace('void main() {','void main() {\n winCut(vWp);')};return m}
// ---- işleyici ----
export let R,camera,scene,sun,hemi,fill;
const fsGeo=new T.BufferGeometry();fsGeo.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3));
const fsCam=new T.Camera(),fsV=`varying vec2 v;void main(){v=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}`;
function pass(fs,uniforms,defines={}){const m=new T.ShaderMaterial({vertexShader:fsV,fragmentShader:fs,uniforms,defines,depthTest:false,depthWrite:false}),me=new T.Mesh(fsGeo,m);me.frustumCulled=false;const s=new T.Scene();s.add(me);return{m,u:uniforms,run(rt){R.setRenderTarget(rt);R.render(s,fsCam)}}}
let rtW,rtC,rtM,rtI,rtX,pIn,rtA,rtB=[],pAO,pRay,pCloud,pMix,pDown,pBlur,pOut;
export const CL={base:{value:900},top:{value:1700},cov:{value:.5},den:{value:.012},sc:{value:1/5200},off:{value:new T.Vector3()},amb:{value:new T.Color(.5,.55,.65)},lit:{value:new T.Color(1,.9,.75)},onU:{value:0},sunI:{value:1},sunL:{value:new T.Color()},on:true,flash:{value:0}};
export const POST={fade:{value:1},vig:{value:1},rain:{value:0},grain:{value:1},dof:{value:0},foc:{value:5},exp:{value:1},warm:{value:0},sat:{value:1.14},smoke:{value:0},bars:{value:0},red:{value:0}};
const CAMU={uInv:{value:new T.Matrix4()},uCam:{value:new T.Vector3()},uNF:{value:new T.Vector2()}};
export function init(canvas){
  [texN,texC]=makeNoise();groundTex();
  R=new T.WebGLRenderer({canvas,antialias:false,powerPreference:'high-performance',stencil:false});R.autoClear=false;R.toneMapping=T.NoToneMapping;R.outputColorSpace=T.LinearSRGBColorSpace;R.shadowMap.enabled=true;R.shadowMap.type=T.PCFShadowMap;R.info.autoReset=false;
  scene=new T.Scene();camera=new T.PerspectiveCamera(50,2,.25,60000);scene.add(camera);
  sun=new T.DirectionalLight(0xffffff,3);sun.castShadow=true;sun.shadow.mapSize.set(Q.shadow,Q.shadow);sun.shadow.bias=-.0004;sun.shadow.normalBias=.045;sun.shadow.camera.near=1;sun.shadow.camera.far=400;sun.layers.enableAll();scene.add(sun,sun.target);
  hemi=new T.HemisphereLight(0xffffff,0x665544,.25);hemi.layers.enableAll();scene.add(hemi);
  skyMesh=new T.Mesh(new T.SphereGeometry(1,48,32),skyMat(true));skyMesh.frustumCulled=false;skyMesh.renderOrder=-10;scene.add(skyMesh);
  envScene=new T.Scene();envSky=new T.Mesh(new T.SphereGeometry(5,48,32),skyMat(false));envSky.material.vertexShader='varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';envScene.add(envSky);pmrem=new T.PMREMGenerator(R);
  fill=new T.DirectionalLight(0xdfe8ff,0);fill.layers.enableAll();scene.add(fill,fill.target);scene.fog=new T.FogExp2(0xffffff,.00005);
  const mk=(w,h,o={})=>new T.WebGLRenderTarget(w,h,{type:T.HalfFloatType,depthBuffer:false,minFilter:T.LinearFilter,magFilter:T.LinearFilter,...o});
  rtW=mk(4,4,{depthBuffer:true,samples:Q.samples});rtW.depthTexture=new T.DepthTexture(4,4,T.UnsignedIntType);rtC=mk(4,4);rtA=mk(4,4,{type:T.UnsignedByteType,minFilter:T.NearestFilter,magFilter:T.NearestFilter});rtM=mk(4,4);rtX=mk(4,4);rtI=mk(4,4,{depthBuffer:true,samples:Q.samples});rtI.depthTexture=new T.DepthTexture(4,4,T.UnsignedIntType);for(let i=0;i<4;i++)rtB.push(mk(4,4));
  pAO=pass(`varying vec2 v;uniform sampler2D tD;uniform vec2 px,uNF,tn;uniform float rad,far_;
  float lin(float z){return uNF.x*uNF.y/(uNF.y-z*(uNF.y-uNF.x));}
  vec3 P(vec2 u){u=(floor(u/px)+.5)*px;float z=lin(texture2D(tD,u).r);return vec3((u*2.-1.)*tn*z,-z);}
  void main(){vec2 U=v-.5*px;vec3 p=P(U);if(-p.z>far_){gl_FragColor=vec4(1.);return;}vec3 a=P(U+vec2(px.x,0.))-p,b=p-P(U-vec2(px.x,0.)),c=P(U+vec2(0.,px.y))-p,e=p-P(U-vec2(0.,px.y)),n=normalize(cross(abs(a.z)<abs(b.z)?a:b,abs(c.z)<abs(e.z)?c:e));
   ivec2 q=ivec2(gl_FragCoord.xy)&3;int x=q.x^q.y;float an=(float((x&1)*8+(q.y&1)*4+(x>>1)*2+(q.y>>1))+.5)/16.,o=0.;float R_=rad*(1.+max(-p.z-8.,0.)*.045);float sr=min(R_/tn.y*.5/max(-p.z,.3),.22);
   for(int i=0;i<12;i++){float f=(float(i)+an)/12.,t=float(i)*2.39996+an*6.2832;vec3 w=P(U+vec2(cos(t)*tn.y/tn.x,sin(t))*f*f*sr+vec2(cos(t),sin(t))*px)-p;float l=length(w)+1e-4;o+=max(0.,dot(n,w)/l-.10)*smoothstep(R_*1.6,R_*.4,l);}
   o=clamp(1.-o*2.7/12.,0.,1.);gl_FragColor=vec4(vec3(mix(o,1.,smoothstep(far_*.5,far_,-p.z))),1.);}`,{tD:{value:null},px:{value:new T.Vector2()},tn:{value:new T.Vector2()},uNF:CAMU.uNF,rad:{value:.7},far_:{value:160}});
  pRay=pass(`varying vec2 v;uniform sampler2D t,tD;uniform vec2 s;uniform float k,asp;void main(){vec2 d=(s-v)/26.;vec3 c=vec3(0.);vec2 u=v+d*fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));float w=1.;for(int i=0;i<24;i++){vec2 q=clamp(u,vec2(.002),vec2(.998));vec3 x=min(texture2D(t,q).rgb,vec3(5.));float l=dot(x,vec3(.3,.6,.1));vec2 g=(q-s)*vec2(asp,1.);c+=x*step(.99999,texture2D(tD,q).r)*smoothstep(.55,2.2,l)*exp(-dot(g,g)*5.)*w;w*=.955;u+=d;}gl_FragColor=vec4(c/24.*k,1.);}`,{t:{value:null},tD:{value:null},s:{value:new T.Vector2()},k:{value:0},asp:{value:1}});
  pCloud=pass(skyGLSL+`
  varying vec2 v;uniform sampler2D tD;uniform highp sampler3D tC;uniform mat4 uInv;uniform vec3 uCam;uniform vec2 uNF;uniform float base,top,cov,den,sc,uTime,flash;uniform vec3 off,amb,lit;
  float lin(float z){return uNF.x*uNF.y/(uNF.y-z*(uNF.y-uNF.x));}
  float dens(vec3 p,bool hi){float h=(p.y-base)/(top-base);if(h<0.||h>1.)return 0.;vec3 q=(p+off)*sc;
   float w=texture(tC,vec3(q.x*.37,.37,q.z*.37)).b;float c=clamp(cov+(w-.5)*.9,0.,1.);
   float n=texture(tC,q*vec3(1.,1.15,1.)).r;float pr=smoothstep(0.,.10,h)*(1.-smoothstep(.25+.5*c,1.,h)*.9);
   float d=n*pr-(1.-c)*.86+.06;if(d<=0.)return 0.;if(hi){vec3 k=q*5.3+vec3(0.,uTime*.004,0.);d-=(1.-texture(tC,k).g)*.16*(1.-d)+ (1.-texture(tC,k*3.1).a)*.05;}return clamp(d*5.,0.,1.)*den;}
  void main(){float z=texture2D(tD,v).r;vec4 w=uInv*vec4(v*2.-1.,1.,1.);vec3 rd=normalize(w.xyz/w.w-uCam);vec4 wf=uInv*vec4(v*2.-1.,0.,1.);
   vec3 vc=normalize((uInv*vec4(0.,0.,1.,1.)).xyz/(uInv*vec4(0.,0.,1.,1.)).w-uCam);float mxd=z>=1.?1e6:lin(z)/max(dot(rd,vc),.05);
   float t0=(base-uCam.y)/rd.y,t1=(top-uCam.y)/rd.y;if(abs(rd.y)<1e-4){t0=uCam.y>base&&uCam.y<top?0.:1e7;t1=3e4;}float a=max(min(t0,t1),0.),b=min(max(t0,t1),mxd);b=min(b,a+9000.);
   vec3 col=vec3(0.);float T_=1.;float far=0.;
   if(b>a&&a<46000.){float dt=(b-a)/float(STEPS);float jit=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));float mu=dot(rd,uSun);
    float ph=mix(.55+.45*mu*mu,1.,.3)*.55+ .9*pow(max(mu,0.),9.)+.25;float t=a+dt*jit;float dsum=0.;
    for(int i=0;i<STEPS;i++){vec3 p=uCam+rd*t;float d=dens(p,true);
     if(d>0.){float l=0.,st=(top-base)*.09;vec3 lp=p;for(int j=0;j<LS;j++){lp+=uSun*st;l+=dens(lp,false)*st;st*=1.7;}
      float be=exp(-l*.9)+.28*exp(-l*.22);float h=(p.y-base)/(top-base);float pow_=1.-exp(-d*260.);
      vec3 L=lit*be*ph*mix(.55,1.,pow_)*2.1+amb*(.45+.75*h)+vec3(.75,.85,1.)*flash*(.4+h);float s=exp(-d*dt);col+=T_*(1.-s)*L;dsum+=T_*(1.-s);far+=T_*(1.-s)*t;T_*=s;if(T_<.015)break;}
     t+=dt;}
    if(dsum>0.){far/=dsum;float f=1.-exp(-max(far-1500.,0.)*.000055*uHaze);vec3 hc=skyCol(normalize(vec3(rd.x,max(rd.y,.01),rd.z)));col=mix(col,hc*(1.-T_),f);}}
   gl_FragColor=vec4(col,T_);}`,{...SKY,...CAMU,tD:{value:rtW.depthTexture},tC:{value:texC},base:CL.base,top:CL.top,cov:CL.cov,den:CL.den,sc:CL.sc,off:CL.off,amb:CL.amb,lit:CL.lit,flash:CL.flash},{STEPS:Q.steps,LS:4});
  pMix=pass(`varying vec2 v;uniform sampler2D tW,tC,tA,tD;uniform vec2 px,uNF;uniform float on,ao;float lin(float z){return uNF.x*uNF.y/(uNF.y-z*(uNF.y-uNF.x));}void main(){vec4 c=texture2D(tW,v);if(ao>0.){float z=lin(texture2D(tD,v).r),w=0.,o=0.;vec2 p=1./vec2(textureSize(tA,0));for(int y=-1;y<=2;y++)for(int x=-1;x<=2;x++){vec2 q=v+(vec2(x,y)-.5)*p;float k=1./(.02+abs(lin(texture2D(tD,q).r)-z)/z*14.);o+=texture2D(tA,q).r*k;w+=k;}o=mix(1.,o/w,ao);float l=dot(c.rgb,vec3(.3,.6,.1));c.rgb*=mix(mix(vec3(o*o),vec3(o),vec3(.55,.35,.30)),vec3(1.),smoothstep(.9,3.,l)*.8);}if(on>0.){vec4 k=texture2D(tC,v)*.36;k+=(texture2D(tC,v+px*vec2(.9,.4))+texture2D(tC,v+px*vec2(-.4,.9))+texture2D(tC,v+px*vec2(-.9,-.4))+texture2D(tC,v+px*vec2(.4,-.9)))*.16;float tr=mix(k.a,k.a*k.a*k.a*k.a,smoothstep(1.5,8.,dot(c.rgb,vec3(.33))));c.rgb=c.rgb*tr+k.rgb;}gl_FragColor=vec4(min(c.rgb,vec3(60.)),1.);}`,{uNF:CAMU.uNF,tA:{value:null},tD:{value:null},ao:{value:1},tW:{value:null},tC:{value:null},px:{value:new T.Vector2()},on:{value:1}});
  pIn=pass(`varying vec2 v;uniform sampler2D tO,tI,tA;uniform float ao;void main(){vec4 i=texture2D(tI,v);float o=1.;if(ao>0.){vec2 p=1./vec2(textureSize(tA,0));o=0.;for(int y=-1;y<=2;y++)for(int x=-1;x<=2;x++)o+=texture2D(tA,v+(vec2(x,y)-.5)*p).r;o/=16.;}vec3 c=texture2D(tO,v).rgb;gl_FragColor=vec4(c*(1.-i.a)+min(i.rgb,vec3(40.))*mix(1.,o*o,.85*i.a),1.);}`,{tO:{value:null},tI:{value:null},tA:{value:null},ao:{value:1}});
  pDown=pass(`varying vec2 v;uniform sampler2D t;uniform vec2 px;uniform float th;void main(){vec3 c=(texture2D(t,v+px).rgb+texture2D(t,v-px).rgb+texture2D(t,v+px*vec2(1.,-1.)).rgb+texture2D(t,v+px*vec2(-1.,1.)).rgb)*.25;c=min(c,vec3(12.));float l=dot(c,vec3(.3,.6,.1));gl_FragColor=vec4(c*smoothstep(th,th+1.4,l),1.);}`,{t:{value:null},px:{value:new T.Vector2()},th:{value:.95}});
  pBlur=pass(`varying vec2 v;uniform sampler2D t;uniform vec2 d;void main(){vec3 c=texture2D(t,v).rgb*.196;c+=(texture2D(t,v+d*1.41).rgb+texture2D(t,v-d*1.41).rgb)*.297;c+=(texture2D(t,v+d*3.3).rgb+texture2D(t,v-d*3.3).rgb)*.094;c+=(texture2D(t,v+d*5.2).rgb+texture2D(t,v-d*5.2).rgb)*.0115;gl_FragColor=vec4(c,1.);}`,{t:{value:null},d:{value:new T.Vector2()}});
  pOut=pass(`varying vec2 v;uniform sampler2D t,b1,b2,b3,tD;uniform vec3 sunS;uniform vec2 px,uNF;uniform float uTime,fade,vig,rain,grain,dof,foc,expo,warm,sat,smoke,bars,red,asp;
  float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
  float lin(float z){return uNF.x*uNF.y/(uNF.y-z*(uNF.y-uNF.x));}
  vec3 aces(vec3 x){x*=.72;return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
  vec2 drops(vec2 uv,float n,float sp){uv.y+=uTime*sp;vec2 g=uv*vec2(n*asp,n*.45);vec2 i=floor(g);float h=h2(i);vec2 f=fract(g)-.5;f.x+=(h-.5)*.6;float y=(fract(h*7.+uTime*(.1+h*.25))-.5)*.7;vec2 q=(f-vec2(0.,y))*vec2(1.,2.2/.45*.45);float m=smoothstep(.16*h,.0,length(q))*step(.5,h);return q*m*2.;}
  void main(){vec2 u=v;if(rain>1.){vec2 d=drops(u,16.,.12)+drops(u+.37,31.,.05)*.6;u+=d*.10*(rain-1.);}
   float D=lin(texture2D(tD,u).r);vec3 c;
   #ifdef DOF
   float coc=clamp(abs(D-foc)/max(D,.01)*dof,0.,1.)*7.;if(dof>0.&&coc>.6){c=texture2D(t,u).rgb;float w=1.;float a0=h2(gl_FragCoord.xy)*6.28;for(int i=0;i<18;i++){float r=sqrt((float(i)+.5)/18.)*coc,a=float(i)*2.4+a0;vec2 o=vec2(cos(a),sin(a))*r*px*1.5;float dd=lin(texture2D(tD,u+o).r);float k=dd>foc*.85||coc<2.?1.:.08;vec3 s=min(texture2D(t,u+o).rgb,vec3(1.8));c+=s*k;w+=k;}c/=w;}else
   #endif
   c=texture2D(t,u).rgb;
   c+=texture2D(b1,u).rgb*.13+texture2D(b2,u).rgb*.15;c+=texture2D(b3,u).rgb*.55;
   if(sunS.z>0.){vec2 A=vec2(asp,1.),ax=vec2(.5)-sunS.xy;for(int i=0;i<3;i++){float k=i==0?.72:i==1?1.35:1.9,s=i==0?.02:i==1?.045:.10,g=length((v-sunS.xy-ax*k)*A);c+=(i==1?vec3(.35,.8,.7):vec3(1.,.62,.36))*sunS.z*.010*smoothstep(s,s*.8,g)*(.4+.6*smoothstep(s*.3,s,g));}}
   if(rain>0.){vec2 r=vec2((v.x-.5)*asp,v.y);float a=0.;for(int i=0;i<3;i++){float s=14.+float(i)*16.;vec2 q=vec2(r.x*s+r.y*1.2+float(i)*3.1,r.y*(1.1+float(i)*.5)+uTime*(3.2-float(i)*.6));float h=h2(vec2(floor(q.x*3.),float(i)));float y=fract(q.y+h*9.);a+=smoothstep(.0,.06,y)*smoothstep(.30,.05,y)*step(.62,h)*smoothstep(.5,.2,abs(fract(q.x*3.)-.5))*(.16-.03*float(i));}c+=vec3(.6,.68,.75)*a*min(rain,1.);}
   c=mix(c,vec3(.05,.045,.04)+c*.25,smoke);
   c*=expo*.94;c=aces(c);c=max(c-.016,0.)/.984;{vec3 k=c*c*(3.-2.*c);c=mix(c,mix(c*c*1.25,k,smoothstep(0.,.5,c)),.42);}float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,sat);c=mix(c,c*vec3(1.06,1.,.90),warm);c=mix(c,c*vec3(.94,1.,1.07)+vec3(0.,.002,.006)*smoothstep(0.,.1,l),(1.-l)*.55);
   vec2 q=v-.5;c*=1.-vig*dot(q,q)*.62;c=mix(c,vec3(.55,.06,.02),red*dot(q,q)*1.6);
   c=pow(max(c,0.),vec3(1./2.2));c+=(h2(gl_FragCoord.xy+fract(uTime)*91.)-.5)*.022*grain;
   c*=1.-fade;if(abs(q.y)>.5-bars*.085)c=vec3(0.);gl_FragColor=vec4(c,1.);}`,
   {t:{value:null},b1:{value:null},b2:{value:null},b3:{value:null},sunS:{value:new T.Vector3()},tD:{value:null},px:{value:new T.Vector2()},uNF:CAMU.uNF,asp:{value:1},uTime:SKY.uTime,fade:POST.fade,vig:POST.vig,rain:POST.rain,grain:POST.grain,dof:POST.dof,foc:POST.foc,expo:POST.exp,warm:POST.warm,sat:POST.sat,smoke:POST.smoke,bars:POST.bars,red:POST.red},Q.dof?{DOF:1}:{});
  resize()}
let W=4,H=4;
export function quality(l){Q.level=l;const P=[[.62,3,20,1024,false,2],[.85,3,30,1024,true,2],[1,2,44,2048,true,4],[1.35,2,64,4096,true,4]][l];[Q.scale,Q.cloudDiv,Q.steps,Q.shadow,Q.dof,Q.samples]=P;
  if(R){pCloud.m.defines.STEPS=Q.steps;pCloud.m.needsUpdate=true;if(Q.dof)pOut.m.defines.DOF=1;else delete pOut.m.defines.DOF;pOut.m.needsUpdate=true;sun.shadow.mapSize.set(Q.shadow,Q.shadow);if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null}for(const r of[rtW,rtI]){r.samples=Q.samples;r.dispose()}resize()}}
export function resize(){const w=innerWidth,h=innerHeight,dpr=Math.min(devicePixelRatio||1,mobile?2:1.5),k=Q.scale*(mobile?dpr*.78:dpr);W=Math.max(2,w*k|0);H=Math.max(2,h*k|0);R.setPixelRatio(1);R.setSize(W,H,false);camera.aspect=w/h;camera.updateProjectionMatrix();rtW.setSize(W,H);rtM.setSize(W,H);rtI.setSize(W,H);rtX.setSize(W,H);rtA.setSize(W>>1,H>>1);rtC.setSize(Math.ceil(W/Q.cloudDiv),Math.ceil(H/Q.cloudDiv));rtB[0].setSize(W>>2,H>>2);rtB[1].setSize(W>>2,H>>2);rtB[2].setSize(W>>4,H>>4);rtB[3].setSize(W>>4,H>>4);pOut.u.asp.value=w/h;pOut.u.px.value.set(1/W,1/H);pMix.u.px.value.set(Q.cloudDiv/W,Q.cloudDiv/H)}
export function look(p){ // sahne ışığı
  const c=(k,v)=>k.value.setRGB(...v);c(SKY.uZen,p.zen);c(SKY.uHor,p.hor);c(SKY.uGlow,p.glow);c(SKY.uSunC,p.sunc);c(SKY.uGnd,p.gnd||[.2,.17,.14]);SKY.uStars.value=p.stars||0;
  const e=p.el*Math.PI/180,a=p.az*Math.PI/180;SKY.uSun.value.set(Math.cos(e)*Math.sin(a),Math.sin(e),-Math.cos(e)*Math.cos(a));
  sun.color.setRGB(...p.light);sun.intensity=p.int;hemi.color.setRGB(...p.hor);hemi.groundColor.setRGB(...(p.gnd||[.2,.17,.14]));hemi.intensity=p.hemi??.35;
  scene.fog.color.setRGB(...(p.fogc||p.hor));scene.fog.density=p.fog??.00006;SKY.uHaze.value=p.haze??1;
  Object.assign(CL,{on:!!p.cloud});CL.onU.value=p.cloud?1:0;CL.sunI.value=p.stars?.45:1;CL.sunL.value.setRGB(...p.light).multiplyScalar(p.int);if(p.cloud){CL.base.value=p.cloud.base;CL.top.value=p.cloud.top;CL.cov.value=p.cloud.cov;CL.den.value=p.cloud.den??.012;CL.sc.value=1/(p.cloud.size||5200);CL.lit.value.setRGB(...(p.cloud.lit||p.light)).multiplyScalar(p.cloud.k??1);CL.amb.value.setRGB(...(p.cloud.amb||p.zen))}
  POST.exp.value=p.exp??1;POST.warm.value=p.warm??.3;refreshEnv(p.env??1)}
export function refreshEnv(k=1){const o=envRT;const rt=R.getRenderTarget();envRT=pmrem.fromScene(envScene,0,.1,20);scene.environment=envRT.texture;scene.environmentIntensity=k;if(o)o.dispose();R.setRenderTarget(rt)}
const _v=new T.Vector3();
export function shadowFocus(p,r=26){const s=sun.shadow.camera;if(s.right!==r){s.left=s.bottom=-r;s.right=s.top=r;s.updateProjectionMatrix()}const q=2*r/Q.shadow*4;_v.set(Math.round(p.x/q)*q,p.y,Math.round(p.z/q)*q);sun.target.position.copy(_v);sun.position.copy(_v).addScaledVector(SKY.uSun.value,180)}
export let inner=false;export function setInner(v){inner=v}
const near0={v:.25};export function setNear(n){near0.v=n}
export function render(t){
  SKY.uTime.value=t;R.info.reset();camera.near=near0.v;camera.far=60000;camera.updateProjectionMatrix();camera.updateMatrixWorld();
  camera.layers.set(0);R.setRenderTarget(rtW);R.clear();R.render(scene,camera);
  CAMU.uInv.value.multiplyMatrices(camera.matrixWorld,camera.projectionMatrixInverse);CAMU.uCam.value.setFromMatrixPosition(camera.matrixWorld);CAMU.uNF.value.set(camera.near,camera.far);
  if(CL.on)pCloud.run(rtC);
  const aoOn=Q.level>0&&!inner;if(aoOn){const u=pAO.u,ty=Math.tan(camera.fov*Math.PI/360);u.tD.value=rtW.depthTexture;u.px.value.set(1/W,1/H);u.tn.value.set(ty*camera.aspect,ty);pAO.run(rtA);pMix.u.tA.value=rtA.texture;pMix.u.tD.value=rtW.depthTexture}pMix.u.ao.value=aoOn?1:0;
  pMix.u.tW.value=rtW.texture;pMix.u.tC.value=rtC.texture;pMix.u.on.value=CL.on?1:0;R.setRenderTarget(rtM);R.clear();pMix.run(rtM);
  let out=rtM;if(inner){camera.near=.03;camera.far=30;camera.updateProjectionMatrix();camera.layers.set(1);const sh=R.shadowMap.autoUpdate,ca=R.getClearAlpha();R.shadowMap.autoUpdate=false;R.setClearAlpha(0);R.setRenderTarget(rtI);R.clear();const f=scene.fog;scene.fog=null;R.render(scene,camera);scene.fog=f;R.setClearAlpha(ca);R.shadowMap.autoUpdate=sh;
    const on=Q.level>0;if(on){const u=pAO.u,ty=Math.tan(camera.fov*Math.PI/360);u.tD.value=rtI.depthTexture;u.px.value.set(1/W,1/H);u.tn.value.set(ty*camera.aspect,ty);u.rad.value=.16;CAMU.uNF.value.set(.03,30);pAO.run(rtA);u.rad.value=.7;CAMU.uNF.value.set(near0.v,60000)}
    pIn.u.tO.value=rtM.texture;pIn.u.tI.value=rtI.texture;pIn.u.tA.value=rtA.texture;pIn.u.ao.value=on?1:0;pIn.run(rtX);out=rtX;camera.near=near0.v;camera.far=60000;camera.updateProjectionMatrix();camera.layers.set(0)}
  pDown.u.t.value=out.texture;pDown.u.th.value=.95;pDown.u.px.value.set(1/W,1/H);pDown.run(rtB[0]);
  const bl=(a,b)=>{pBlur.u.t.value=a.texture;pBlur.u.d.value.set(1/a.width,0);pBlur.run(b);pBlur.u.t.value=b.texture;pBlur.u.d.value.set(0,1/a.height);pBlur.run(a)};
  bl(rtB[0],rtB[1]);pDown.u.t.value=rtB[0].texture;pDown.u.th.value=-2;pDown.u.px.value.set(4/W,4/H);pDown.run(rtB[2]);bl(rtB[2],rtB[3]);bl(rtB[2],rtB[3]);
  {_v.copy(SKY.uSun.value).multiplyScalar(1e4).add(camera.position).project(camera);const x=_v.x*.5+.5,y=_v.y*.5+.5,f=new T.Vector3(0,0,-1).applyQuaternion(camera.quaternion).dot(SKY.uSun.value),e=f>0?Math.max(0,1-Math.max(0,Math.max(Math.abs(_v.x),Math.abs(_v.y))-.9)/.5):0,lit=SKY.uStars.value>0?0:1,k=e*lit;pRay.u.t.value=out.texture;pRay.u.tD.value=rtW.depthTexture;pRay.u.s.value.set(x,y);pRay.u.k.value=k;pRay.u.asp.value=camera.aspect;pRay.run(rtB[1]);pOut.u.b3.value=rtB[1].texture;pOut.u.sunS.value.set(x,y,k*(inner?.5:1))}
  pOut.u.t.value=out.texture;pOut.u.b1.value=rtB[0].texture;pOut.u.b2.value=rtB[2].texture;pOut.u.tD.value=rtW.depthTexture;pOut.run(null)}
// otomatik kalite
let acc=0,cnt=0,cool=0;export function autoQ(dt){if(!Q.auto||dt>.25)return;acc+=dt;cnt++;if(cnt<70)return;const f=acc/cnt;acc=cnt=0;if(cool-->0)return;if(f>.036&&Q.level>0){quality(Q.level-1);cool=3}}
// deniz
export function makeSea(y=0,o={}){const g=new T.PlaneGeometry(90000,90000,1,1);g.rotateX(-Math.PI/2);
  const m=new T.ShaderMaterial({uniforms:{...SKY,texN:{value:texN},deep:{value:new T.Color(...(o.deep||[.006,.03,.045]))},shal:{value:new T.Color(...(o.shal||[.03,.12,.12]))},fogD:{value:scene.fog.density},fogC:{value:scene.fog.color},wv:{value:o.wave??1}},
  vertexShader:`varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`,
  fragmentShader:skyGLSL+`varying vec3 w;uniform float uTime,fogD,wv;uniform vec3 deep,shal,fogC;uniform highp sampler3D texN;
  void main(){vec3 V=w-cameraPosition;float D=length(V);V/=D;vec2 p=w.xz;float t=uTime;
   vec3 a=texture(texN,vec3(p*.0021+t*.0012,t*.012)).rgb*2.-1.,b=texture(texN,vec3(p*.011+vec2(t*.004,-t*.003),t*.03+.3)).rgb*2.-1.,c=texture(texN,vec3(p*.061-vec2(t*.010,t*.006),t*.07)).rgb*2.-1.,d=texture(texN,vec3(p*.31+t*.02,t*.12)).rgb*2.-1.;
   float f1=exp(-D*.00018),f2=exp(-D*.0008),f3=exp(-D*.006);vec2 s=(a.xy*.16+b.xy*.24*f1+c.xy*.26*f2+d.xy*.2*f3)*wv;vec3 n=normalize(vec3(-s.x,1.,-s.y));
   float fr=.02+.98*pow(1.-max(dot(-V,n),0.),5.);vec3 r=reflect(V,n);r.y=abs(r.y)+.01;r=normalize(r);vec3 R_=skyCol(r);
   float rg=mix(420.,60.,clamp(D/9000.,0.,1.));R_+=uSunC*pow(max(dot(r,uSun),0.),rg)*(2.2+5.*f2);
   vec3 base=mix(deep,shal,.25+.5*c.x*f2+.2*a.y);base*=.35+.9*clamp(uSun.y*2.+.25,0.,1.);
   float wc=texture(texN,vec3(p*.004,t*.01)).a*texture(texN,vec3(p*.07,t*.05)).a;base+=smoothstep(.46,.56,wc)*f1*.35*wv*smoothstep(.3,.6,wv)*(uHor+.1);
   vec3 col=mix(base,R_,clamp(fr*.92,0.,1.));float fg=1.-exp(-D*D*fogD*fogD);vec3 sk=skyCol(normalize(vec3(V.x,.012,V.z)));gl_FragColor=vec4(mix(col,mix(fogC,sk,.8),fg),1.);}`});
  const me=new T.Mesh(g,m);me.position.y=y;me.frustumCulled=false;me.onBeforeRender=()=>{m.uniforms.fogD.value=scene.fog.density;me.position.x=camera.position.x;me.position.z=camera.position.z;me.updateMatrixWorld()};return me}
