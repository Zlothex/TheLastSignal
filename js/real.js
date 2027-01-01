// Gerçekçilik katmanı: zemin dokuları, hafif evler, yapraklı ağaçlar, uzak gölgeler, çim, kuşlar
import * as T from 'three';
import * as E from './engine.js';
// ---- döşenebilir 2B zemin dokuları (mipmap'li, uzakta desen yapmaz) ----
export let gA,gK;
export function groundTex(){if(gA)return;const N=512,r=E.rng(5);
  const field=(per,w)=>{const o=new Float32Array(N*N);per.forEach((P,q)=>{const L=new Float32Array(P*P).map(()=>r()),I=new Int32Array(N),F=new Float32Array(N);for(let i=0;i<N;i++){const f=i*P/N;I[i]=f|0;const u=f-I[i];F[i]=u*u*(3-2*u)}
    for(let y=0,k=0;y<N;y++){const a=I[y]*P,b=(I[y]+1)%P*P,v=F[y];for(let x=0;x<N;x++,k++){const i=I[x],j=(i+1)%P,u=F[x],p=L[a+i]+(L[a+j]-L[a+i])*u,s=L[b+i]+(L[b+j]-L[b+i])*u;o[k]+=w[q]*(p+(s-p)*v)}}});
    let m=0,d=0;for(const v of o)m+=v;m/=o.length;for(const v of o)d+=(v-m)**2;d=Math.sqrt(d/o.length);for(let i=0;i<o.length;i++)o[i]=Math.max(0,Math.min(1,.5+(o[i]-m)/d*.17));return o};
  const h=field([17,37,71,139,256],[.5,.6,.65,.7,.6]),a=field([5,11,23,47,97],[1,.7,.45,.3,.2]),b=field([7,13,29,61],[1,.6,.4,.25]),D=new Uint8Array(N*N*4),K=new Uint8Array(N*N*4),W=N-1;
  const P=7,pt=new Float32Array(P*P*2).map(()=>r()),P2=46,pt2=new Float32Array(P2*P2*3).map(()=>r());
  const vor=(x,y,P,pt,st)=>{const X=Math.floor(x),Y=Math.floor(y);let d1=9,d2=9,id=0;for(let i=-1;i<2;i++)for(let j=-1;j<2;j++){const q=(((Y+j)%P+P)%P*P+((X+i)%P+P)%P)*st,dx=X+i+pt[q]-x,dy=Y+j+pt[q+1]-y,d=dx*dx+dy*dy;if(d<d1){d2=d1;d1=d;id=q}else if(d<d2)d2=d}return[Math.sqrt(d1),Math.sqrt(d2),id]};
  for(let y=0,k=0;y<N;y++)for(let x=0;x<N;x++,k++){const g=(u,v)=>Math.max(0,Math.min(255,127.5+(u-v)*240));D[k*4]=g(h[y*N+((x+1)&W)],h[y*N+((x-1)&W)]);D[k*4+1]=g(h[((y+1)&W)*N+x],h[((y-1)&W)*N+x]);D[k*4+2]=h[k]*255;D[k*4+3]=a[k]*255;
    const q=vor(x/N*P+(b[k]-.5)*1.1+(h[k]-.5)*.16,y/N*P+(a[k]-.5)*1.1,P,pt,2),c=(q[1]-q[0])*N/P,s=vor(x/N*P2,y/N*P2,P2,pt2,3);
    K[k*4]=255*Math.max(0,1-c/2.6)*Math.min(1,Math.max(0,(a[k]-.38)*5));K[k*4+1]=b[k]*255;K[k*4+2]=255*Math.max(0,Math.min(1,(.20+.28*pt2[s[2]+2]-s[0])*7))*(pt2[s[2]+2]>.45?1:0);K[k*4+3]=pt2[s[2]+2]*255}
  const mk=d=>{const t=new T.DataTexture(d,N,N);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=8;t.needsUpdate=true;return t};gA=mk(D);gK=mk(K)}
export const GLSL=`uniform sampler2D gA,gK;
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
vec2 rt(vec2 p){return mat2(.8,-.6,.6,.8)*p+3.7;}
vec4 gs(vec2 p){vec4 a=texture2D(gA,p),b=texture2D(gA,rt(p)*.61);return mix(a,b,smoothstep(.38,.62,texture2D(gA,p*.083).a));}`;
export const CS=`uniform highp sampler3D tC;uniform float cB,cTp,cCv,cSc,cOn;uniform vec3 cOf,uSun;
float cloudSh(vec3 w){if(cOn<.5)return 0.;vec3 q=(w+uSun*(cB+(cTp-cB)*.25-w.y)/max(uSun.y,.08)+cOf)*cSc;float m=texture(tC,vec3(q.x*.37,.37,q.z*.37)).b;float c=clamp(cCv+(m-.5)*.9,0.,1.);return smoothstep(-.06,.20,texture(tC,q*vec3(1.,1.15,1.)).r-(1.-c)*.86)*smoothstep(450.,1300.,length(w.xz));}`;
export const csU=()=>({tC:{value:E.texC},cB:E.CL.base,cTp:E.CL.top,cCv:E.CL.cov,cSc:E.CL.sc,cOf:E.CL.off,cOn:E.CL.onU,uSun:E.SKY.uSun});
const U=()=>({gA:{value:gA},gK:{value:gK}});
// standart malzemeye dünya uzayında kod ekle
function hook(m,key,o){m.onBeforeCompile=s=>{Object.assign(s.uniforms,U(),o.u||{});s.vertexShader='varying vec3 vW,vWN;\n'+(o.vp||'')+s.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
 {vec4 q_=vec4(transformed,1.);vec3 n_=objectNormal;
 #ifdef USE_INSTANCING
 q_=instanceMatrix*q_;n_=mat3(instanceMatrix)*n_;
 #endif
 vW=(modelMatrix*q_).xyz;vWN=normalize(mat3(modelMatrix)*n_);}`+(o.v||''));
  s.fragmentShader='varying vec3 vW,vWN;\n'+GLSL+(o.fp||'')+'\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n float cd=length(vViewPosition);float rgh=0.;vec3 bn=vec3(0.);'+o.c)
   .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n roughnessFactor=clamp(roughnessFactor+rgh,.05,1.);')
   .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n normal=normalize(normal+(viewMatrix*vec4(bn,0.)).xyz);')
   .replace('#include <lights_fragment_end>','#include <lights_fragment_end>\n'+(o.l||''))};m.customProgramCacheKey=()=>'real'+key;return m}
// ---- arazi ----
export function terrainMat(id,ct,lo={}){const des=id=='tuc'||lo.dry,V=x=>Number(x).toFixed(1);
  return hook(new T.MeshStandardMaterial({vertexColors:true,roughness:.97,metalness:0}),'ter'+id,{u:csU(),fp:CS,c:`
  vec2 p=vW.xz;float nr=exp(-cd*.014),md=exp(-cd*.0014),slp=1.-vWN.y;
  vec4 t0=gs(p*.43),t1=gs(p*.047),t2=texture2D(gA,rt(p)*.0083),t3=texture2D(gA,p*.00121),t4=texture2D(gA,rt(p)*.00047);
  vec3 c=diffuseColor.rgb;float mac=(t3.a-.5)+(t2.a-.5)*.9;
  c*=1.+mac*.75+(t1.b-.5)*.65*md+(t0.b-.5)*1.1*nr;
  c=mix(c,c*${des?'vec3(1.05,.97,.90)':'vec3(1.28,1.05,.72)'},smoothstep(.46,.66,t3.a*.6+t2.a*.4));
  float scr=smoothstep(.56,.64,t1.a*.55+t2.a*.45)*(1.-smoothstep(.25,.5,slp));c=mix(c,c*${des?'vec3(.66,.69,.62)':'vec3(.42,.55,.36)'},scr*${des?'.6':'.7'});
  float rk=smoothstep(.10,.30,slp+(t2.b-.5)*.22+(t1.b-.5)*.10);float bd=texture2D(gA,vec2(vW.y*.0065+t2.a*.05,.37)).b;
  c=mix(c,${des?'mix(vec3(.24,.135,.085),vec3(.40,.25,.16),bd)':'mix(vec3(.13,.115,.08),vec3(.25,.215,.15),bd)'}*(.75+.55*t1.b),rk*.85);
  float peb=texture2D(gK,p*.37).b;c=mix(c,c*${des?'1.35':'.8'}+.02,peb*nr*${des?'.7':'.25'});
  ${lo.cut||''}${lo.canopy?`{float cn=${lo.canopy};if(cn>.01){vec2 q=p/13.,qi=floor(q),qf=q-qi;float b1=9.,id=0.;vec2 dv=vec2(0.);for(int j=-1;j<2;j++)for(int i=-1;i<2;i++){vec2 o=vec2(float(i),float(j)),k=qi+o,h2=fract(sin(vec2(dot(k,vec2(127.1,311.7)),dot(k,vec2(269.5,183.3))))*43758.5);vec2 d=o+h2*.8+.1-qf;float e=dot(d,d)/(.55+.75*h2.x);if(e<b1){b1=e;id=h2.y;dv=d;}}
  float far=smoothstep(900.,4200.,cd),dm=clamp(1.-b1*1.25,0.,1.),lf=(t0.b-.5)*1.6*md+(t1.b-.5)*.8;vec3 j=mix(vec3(.030,.070,.016),vec3(.085,.130,.030),id);j=mix(j,vec3(.13,.145,.045),step(.90,id)*.7);
  float sd=mix(.10+1.25*pow(dm,.55)*(1.-.55*dot(normalize(dv+1e-4),uSun.xz)*sqrt(min(b1,1.))),.78,far);c=mix(c,j*sd*(1.+lf)*(1.+mac*.5),cn);}}`:''}
  ${des||lo.nofield?'':`vec2 fp=mat2(.94,.34,-.34,.94)*p/vec2(310.,190.);vec2 fi=floor(fp),ff=abs(fract(fp)-.5);float fh=fract(sin(dot(fi,vec2(12.98,78.23)))*43758.5);
  float fm=smoothstep(.48,.53,t4.a+.12*(fh-.5))*smoothstep(1.2,2.2,vW.y)*(1.-smoothstep(25.,60.,vW.y))*smoothstep(620.,900.,length(p*vec2(.8,1.6)));
  vec3 fc=fh<.3?vec3(.23,.185,.085):fh<.55?vec3(.085,.125,.04):fh<.8?vec3(.15,.11,.07):vec3(.17,.175,.07);fc*=.8+.4*t1.b+(t2.a-.5)*.5;fc*=1.+.20*sin(fp.y*150.)*exp(-cd*.0016);
  float hg=smoothstep(.484,.492,max(ff.x,ff.y)+(t1.b-.5)*.010);c=mix(c,mix(fc,vec3(.035,.055,.02),hg),fm*.88);`}
  vec2 cs_=vec2(${V(ct[4])},${V(ct[5])}),co=(p-vec2(${V(ct[6])},${V(ct[7])}))/cs_,ci=floor(co),cf=fract(co);
  vec2 bc=(ci+.5)*cs_+vec2(${V(ct[6])},${V(ct[7])});float cin=step(${V(ct[0])},bc.x)*step(bc.x,${V(ct[1])})*step(${V(ct[2])},bc.y)*step(bc.y,${V(ct[3])})*smoothstep(1.2,1.6,vW.y)*(1.-smoothstep(55.,62.,vW.y));
  if(cin>0.){vec2 rg=min(cf,1.-cf)*cs_;float e=min(rg.x,rg.y),aa=.35+cd*.0013;vec2 lo=vec2(floor(cf.x*cs_.x/16.),step(.5,cf.y));float lh=h21(ci*7.+lo+.5),lx=abs(fract(cf.x*cs_.x/16.)-.5)*16.;
   vec3 lw=lh<.5?${des?'vec3(.34,.25,.16)':id=='mia'?'vec3(.085,.135,.04)':'vec3(.11,.13,.05)'}:lh<.8?${des?'vec3(.27,.21,.13)':'vec3(.17,.155,.075)'}:vec3(.20,.165,.12);lw*=.7+.6*t1.b+(t0.b-.5)*.5*nr;
   lw=mix(lw,vec3(.05,.065,.025),smoothstep(7.1,7.7,lx)*.6*md);lw=mix(lw,vec3(.27,.255,.23)*(.8+.4*t1.b),(1.-smoothstep(1.2,1.2+aa,abs(fract(cf.x*cs_.x/16.)-.82)*16.))*step(.35,lh)*step(rg.y,24.)*step(6.,rg.y)*.85);
   c=mix(c,lw,cin*.9);float wk=1.-smoothstep(6.1,6.1+aa,e),rd=1.-smoothstep(4.0,4.0+aa,e);c=mix(c,${des?'vec3(.33,.25,.17)':'vec3(.27,.26,.235)'}*(.8+.4*t1.b),wk*cin*.85);
   vec3 ro=${des?'vec3(.31,.225,.15)':'vec3(.088,.086,.085)'}*(.72+.56*t1.b+(t2.a-.5)*.7);ro*=1.-.22*(1.-smoothstep(.0,1.1,abs(e-2.1)));c=mix(c,ro,rd*cin);}
  diffuseColor.rgb=max(c,0.);
  vec3 g0=t0.rgb*2.-1.,g1=t1.rgb*2.-1.,g2=t2.rgb*2.-1.,g3=texture2D(gA,p*.0023).rgb*2.-1.;
  bn=-vec3(g0.x,0.,g0.y)*.55*nr-vec3(g1.x,0.,g1.y)*.40*md-vec3(g2.x,0.,g2.y)*(.16+rk*.75)-vec3(g3.x,0.,g3.y)*(.08+rk*.9);`,
  l:'float cS=cloudSh(vW);reflectedLight.directDiffuse*=1.-.82*cS;reflectedLight.indirectDiffuse*=1.-.18*cS;'})}
// ---- pist, apron ---- kind: asf / bet / top(rak)
export function paveMat(kind,rect,wet=0){const R=rect.map(v=>v.toFixed(2));
  return hook(new T.MeshStandardMaterial({color:0xffffff,roughness:.92,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4}),'pav'+kind+R.join()+wet,{fp:'',c:`
  vec2 p=vW.xz;float nr=exp(-cd*.035),md=exp(-cd*.006);vec4 t0=gs(p*.62),t1=gs(p*.071),t2=texture2D(gA,rt(p)*.0117),k0=texture2D(gK,p*.061),k1=texture2D(gK,rt(p)*.9);
  vec2 ed=vec2(${R[2]},${R[3]})-abs(p-vec2(${R[0]},${R[1]}));float e=min(ed.x,ed.y);if(e<(t1.b*.75+t0.b*.5)*1.25-.15)discard;
  float mac=(t2.a-.5)+(t1.a-.5)*.7,low=t2.a*.55+t1.a*.45,wt=0.;vec3 c;bn=-vec3(t0.x*2.-1.,0.,t0.y*2.-1.)*.38*nr-vec3(t1.x*2.-1.,0.,t1.y*2.-1.)*.05*md;
  ${kind=='bet'?`vec2 sp=p/vec2(6.,5.),si=floor(sp),sf=abs(fract(sp)-.5);float sh=h21(si+.37),jd=min((.5-sf.x)*6.,(.5-sf.y)*5.);vec2 fw=fwidth(p)+.0001;
   c=vec3(.325,.312,.285)*(.84+.30*sh)*(1.+mac*.75+(t1.b-.5)*.28+(t0.b-.5)*.42*nr);if(sh>.93)c*=vec3(.74,.75,.78);
   c*=1.-.16*(1.-smoothstep(.0,.55,jd+(t1.b-.5)*.5));vec2 jq=vec2((.5-sf.x)*6.,(.5-sf.y)*5.),ja=(1.-smoothstep(vec2(.020),.030+fw*1.2,jq))*min(vec2(1.),.05/(fw+.03)+.05);float jn=max(ja.x,ja.y);c=mix(c,vec3(.035,.033,.03),jn*.9);
   float ck=k0.r*step(.50,sh)*exp(-cd*.02);c*=1.-ck*.72;c=mix(c,vec3(.10,.12,.045),jn*smoothstep(.55,.68,t1.a)*.6);
   c=mix(c,vec3(.050,.046,.042),smoothstep(.665,.77,k0.g*.62+t1.a*.38)*.62);`
   :kind=='asf'?`c=vec3(.088,.086,.084)*(1.+mac*.85+(t1.b-.5)*.35+(t0.b-.5)*1.0*nr);c=mix(c,vec3(.17,.165,.155),k1.b*nr*.55);
   float ln=abs(fract(p.y/5.75+.5)-.5)*5.75;c*=1.-.55*(1.-smoothstep(.03,.07+cd*.0012,ln+(t1.b-.5)*.12))*md;
   vec2 pi_=floor(p/vec2(13.,5.75)+vec2(h21(vec2(floor(p.y/5.75),3.))*3.,0.));float ph=h21(pi_+.7);c*=ph>.86?.66:ph<.09?1.32:1.;c*=1.-k0.r*.62*exp(-cd*.018);
   float whl=smoothstep(3.2,.4,abs(abs(p.y)-1.9))*(.45+.55*t2.a);c*=1.-whl*.34*step(abs(p.y),24.);float tz=smoothstep(140.,20.,abs(abs(p.x)-330.));c*=1.-.45*tz*smoothstep(2.2,.5,abs(abs(p.y)-1.9))*smoothstep(.35,.7,texture2D(gA,vec2(p.x*.004,p.y*.35)).b);
   c=mix(c,vec3(.17,.155,.10),smoothstep(2.6,.0,e+(t1.b-.5)*2.)*.7);`
   :`c=vec3(.43,.325,.225)*(1.+mac*.65+(t1.b-.5)*.40+(t0.b-.5)*.60*nr);c=mix(c,vec3(.47,.36,.25),smoothstep(.5,.68,t1.a)*.45);c=mix(c,c*.55,k1.b*nr*.8);c*=1.-k0.r*.30*exp(-cd*.03);
   float tr=texture2D(gA,vec2(p.x*.0035,p.y*.21)).b;c*=1.-.15*smoothstep(.52,.76,tr)*md;c=mix(c,vec3(.10,.075,.05),smoothstep(.69,.78,k0.g*.62+t1.a*.38)*.55);c=mix(c,vec3(.43,.30,.185),smoothstep(3.,.0,e+(t1.b-.5)*3.)*.7);`}
  wt=${wet.toFixed(2)}*smoothstep(.52,.62,low+(.5-t0.b)*.05);c*=1.-wt*.45;rgh=-(t0.b-.5)*.12-wt*.62;bn*=1.-wt*.8;diffuseColor.rgb=max(c,0.);`})}
// ---- yazı/çizgi boyası aşınması ----
export function paintMat(){return hook(new T.MeshStandardMaterial({color:0xb9b5a6,roughness:.85,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-8}),'paint',{c:`vec4 t0=gs(vW.xz*.7),t1=gs(vW.xz*.11);if(t0.b*.55+t1.a*.45<.44)discard;diffuseColor.rgb*=.7+.6*t1.b;diffuseColor.rgb*=1.-.35*texture2D(gK,vW.xz*.2).r;`})}
// ---- evler ----
function houseGeo(kind){const V=[],N=[],P=[];const tri=(a,b,c,p)=>{const u=new T.Vector3().subVectors(b,a),w=new T.Vector3().subVectors(c,a),n=u.cross(w).normalize();for(const q of[a,b,c]){V.push(q.x,q.y,q.z);N.push(n.x,n.y,n.z);P.push(p)}},v=(x,y,z)=>new T.Vector3(x,y,z),quad=(a,b,c,d,p)=>{tri(a,b,c,p);tri(a,c,d,p)};
  const box=(x0,y0,z0,x1,y1,z1,p,top=p)=>{quad(v(x0,y0,z1),v(x1,y0,z1),v(x1,y1,z1),v(x0,y1,z1),p);quad(v(x1,y0,z0),v(x0,y0,z0),v(x0,y1,z0),v(x1,y1,z0),p);quad(v(x1,y0,z1),v(x1,y0,z0),v(x1,y1,z0),v(x1,y1,z1),p);quad(v(x0,y0,z0),v(x0,y0,z1),v(x0,y1,z1),v(x0,y1,z0),p);quad(v(x0,y1,z1),v(x1,y1,z1),v(x1,y1,z0),v(x0,y1,z0),top)};
  const roof=(x0,z0,x1,z1,y,h,hip,o=.55)=>{x0-=o;x1+=o;z0-=o;z1+=o;const yb=y-.12,zm=(z0+z1)/2,i=hip?(z1-z0)/2*.9:0,A=v(x0+i,y+h,zm),B=v(x1-i,y+h,zm);quad(v(x0,y,z1),v(x1,y,z1),B,A,1);quad(v(x1,y,z0),v(x0,y,z0),A,B,1);tri(v(x1,y,z1),v(x1,y,z0),B,hip?1:0);tri(v(x0,y,z0),v(x0,y,z1),A,hip?1:0);box(x0,yb,z0,x1,y,z1,2)};
  if(kind==0){box(-5,-1.5,-4,5,3,4,0);roof(-5,-4,5,4,3,2.1,0);box(-4,-.5,4,1,.3,6,2);box(-4,2.5,4,1,2.7,6.2,2,1);box(2.6,3,-1.6,3.3,5.9,-.9,2);box(5,-1,-4.5,8,2.3,.5,0,1)}
  else if(kind==1){box(-4.2,-1.5,-4.5,4.2,5.8,4.5,0);roof(-4.2,-4.5,4.2,4.5,5.8,2.2,1);box(-2,-.5,4.5,2,.3,6.3,2);box(-2.2,2.6,4.5,2.2,2.8,6.5,2,1);box(-3.6,5,-2,-2.9,8.8,-1.3,2)}
  else{box(-5.5,-1.5,-3.5,2.5,3,3.5,0);roof(-5.5,-3.5,2.5,3.5,3,1.9,1);box(1.5,-1.5,-4.5,5.5,3.2,5,0);{const s=V.length;roof(-4.75,-2,4.75,2,3.2,1.5,0);for(let i=s;i<V.length;i+=3){const x=V[i],z=V[i+2],a=N[i],b=N[i+2];V[i]=3.5+z;V[i+2]=.25-x;N[i]=b;N[i+2]=-a}}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(V,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('part',new T.Float32BufferAttribute(P,1));return g}
const hg=[];let hm={};
export function houses(list,k,id,root){if(!list.length)return;const g=(hg[k]??=houseGeo(k)).clone(),r=E.rng(91+k),h=new Float32Array(list.length*2).map(()=>r());g.setAttribute('hh',new T.InstancedBufferAttribute(h,2));
  const des=id=='tuc',mia=id=='mia';
  hm[id]??=hook(new T.MeshStandardMaterial({roughness:.88}),'house'+id,{u:csU(),vp:'attribute float part;attribute vec2 hh;varying float vPt;varying vec2 vH;varying vec3 vL,vLN;\n',v:'vPt=part;vH=hh;vL=position;vLN=normal;',fp:'varying float vPt;varying vec2 vH;varying vec3 vL,vLN;'+CS,
   c:`vec4 t1=gs(vW.xz*.31+vW.y*.21);vec3 c;float a=vH.x*6.;
   vec3 wc=${des?'a<2.5?vec3(.44,.31,.20):a<4.?vec3(.52,.42,.31):vec3(.36,.25,.165)':mia?'a<2.?vec3(.60,.56,.48):a<3.?vec3(.56,.40,.34):a<4.?vec3(.60,.50,.31):a<5.?vec3(.38,.50,.46):vec3(.50,.47,.42)':'a<2.?vec3(.56,.53,.46):a<3.?vec3(.45,.39,.29):a<4.?vec3(.36,.38,.34):a<5.?vec3(.50,.43,.30):vec3(.34,.27,.21)'};
   float b=vH.y*6.;vec3 rc=${des?'b<3.?vec3(.27,.13,.08):vec3(.35,.28,.21)':mia?'b<3.?vec3(.33,.13,.075):b<4.5?vec3(.25,.23,.21):vec3(.20,.24,.20)':'b<2.?vec3(.25,.11,.07):b<3.5?vec3(.13,.115,.105):b<5.?vec3(.17,.13,.095):vec3(.12,.145,.12)'};
   if(vPt>.5&&vPt<1.5){c=rc*(.68+.62*t1.b);float rw=abs(vLN.z)>abs(vLN.x)?vL.z:vL.x;c*=1.-.30*smoothstep(.55,1.,fract(rw*2.6))*exp(-cd*.008);c*=1.+(t1.a-.5)*.7;}
   else if(vPt>1.5)c=vec3(.42,.39,.34)*(.75+.5*t1.b);
   else{c=wc*(.80+.38*t1.b);c*=mix(.58,1.,smoothstep(-.3,1.1,vL.y));if(abs(vLN.y)<.5){float u=abs(vLN.z)>.5?vL.x:vL.z;vec2 q=vec2(fract(u/2.35+.5)-.5,(mod(vL.y-.2,2.8)-1.45));float fl=step(0.,vL.y)*step(vL.y,5.7);
     float w1=step(abs(q.x)*2.35,.62)*step(abs(q.y),.78)*fl,w2=step(abs(q.x)*2.35,.49)*step(abs(q.y),.65)*fl,wid=floor(u/2.35+.5);float ex=step(.24,h21(vec2(wid,floor(vL.y/2.8))+vH*31.));c=mix(c,vec3(.50,.48,.43),w1*ex);
     vec3 gl=mix(vec3(.018,.022,.026),vec3(.21,.19,.155),step(.55,fract(vH.y*9.+wid*.37))*step(q.y,.65)*step(.05,q.y));gl=mix(gl,vec3(.4),step(abs(q.y),.03));c=mix(c,gl,w2*ex);rgh=-w2*ex*.75;}}
   diffuseColor.rgb=c;`,l:'float cS=cloudSh(vW);reflectedLight.directDiffuse*=1.-.82*cS;'});
  const im=new T.InstancedMesh(g,hm[id],list.length),m=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler();list.forEach((p,i)=>im.setMatrixAt(i,m.compose(new T.Vector3(p[0],p[1],p[2]),q.setFromEuler(e.set(0,p[3],0)),new T.Vector3(p[4],p[4]*(p[5]||1),p[4]))));im.frustumCulled=false;im.receiveShadow=false;im.userData.own=1;root.add(im)}
// ---- ağaçlar ----
let leafT;function leafTex(){if(leafT)return leafT;const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d'),r=E.rng(8);g.clearRect(0,0,256,256);
  g.strokeStyle='#3a2f22';for(let i=0;i<9;i++){g.lineWidth=2.5;g.beginPath();g.moveTo(128,140);g.quadraticCurveTo(128+(r()-.5)*90,128+(r()-.5)*90,128+(r()-.5)*200,128+(r()-.5)*200);g.stroke()}
  for(let i=0;i<560;i++){const a=r()*6.28,d=Math.sqrt(r())*112*(1-.16*Math.sin(a*5+1)),x=128+d*Math.cos(a),y=128+d*Math.sin(a),l=90+r()*120+(128-y)*.25;g.save();g.translate(x,y);g.rotate(r()*6.28);g.fillStyle=`rgb(${l*.94|0},${l|0},${l*.78|0})`;g.beginPath();g.ellipse(0,0,5+r()*6,2.4+r()*2.6,0,0,7);g.fill();g.restore()}
  const im=g.getImageData(0,0,256,256),d=im.data;for(let i=0;i<d.length;i+=4)if(d[i+3]<8){d[i]=118;d[i+1]=126;d[i+2]=98}const t=new T.DataTexture(new Uint8Array(d.buffer.slice(0)),256,256);t.colorSpace=T.SRGBColorSpace;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.anisotropy=4;t.needsUpdate=true;return leafT=t}
const tg={};function treeGeo(n){if(tg[n])return tg[n];const r=E.rng(20+n),V=[],N=[],UV=[],K=[];const C=[[0,4.6,0,1.9],[1.3,3.9,.5,1.5],[-1.2,4.0,-.6,1.5],[.2,3.7,-1.3,1.4],[-.4,3.8,1.3,1.4],[.3,5.6,.2,1.2]];
  const push=(p,nn,u,v,k)=>{V.push(p.x,p.y,p.z);N.push(nn.x,nn.y,nn.z);UV.push(u,v);K.push(k)};
  for(let i=0;i<n;i++){const c=C[i%C.length],th=r()*6.28,ph=Math.acos(1-1.75*r()),d=new T.Vector3(Math.sin(ph)*Math.cos(th),Math.cos(ph),Math.sin(ph)*Math.sin(th)),s=(n>30?1.0:1.35)*(.8+r()*.5),p=new T.Vector3(c[0],c[1],c[2]).addScaledVector(d,c[3]*(.55+.35*r()));
    const nn=p.clone().sub(new T.Vector3(0,3.5,0)).normalize(),f=d.clone().multiplyScalar(.6).add(new T.Vector3(r()-.5,r()-.2,r()-.5)).normalize(),x=new T.Vector3(r()-.5,r()-.5,r()-.5).cross(f).normalize().multiplyScalar(s),y=f.clone().cross(x).normalize().multiplyScalar(s),q=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>p.clone().addScaledVector(x,a).addScaledVector(y,b)),k=Math.min(1,.62+.38*(p.y-2.2)/3.6);
    for(const j of[0,1,2,0,2,3])push(q[j],nn,[0,1,1,0][j],[0,0,1,1][j],k)}
  const core=new T.IcosahedronGeometry(1,0);for(const c of C.slice(0,5)){const a=core.attributes.position;for(let i=0;i<a.count;i++){const q=new T.Vector3().fromBufferAttribute(a,i),nn=q.clone();push(q.multiplyScalar(c[3]*.72).add(new T.Vector3(c[0],c[1],c[2])),nn,.5,.5,.34)}}
  const t=new T.CylinderGeometry(.10,.24,3.6,n>30?8:5,1,true).toNonIndexed(),a=t.attributes.position,b=t.attributes.normal;for(let i=0;i<a.count;i++)push(new T.Vector3(a.getX(i)+.08*Math.sin(a.getY(i)*1.4),a.getY(i)+1.4,a.getZ(i)),new T.Vector3().fromBufferAttribute(b,i),-9,0,2);
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(V,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('uv',new T.Float32BufferAttribute(UV,2));g.setAttribute('kk',new T.Float32BufferAttribute(K,1));return tg[n]=g}
let tm;export function trees(list,n,cols,root,shadow){if(!list.length)return;const r=E.rng(7+n);
  tm??=hook(new T.MeshStandardMaterial({roughness:.85,side:2}),'tree',{u:{...csU(),lt:{value:leafTex()},uTime:E.SKY.uTime},vp:'attribute float kk;varying float vK;varying vec2 vU;uniform float uTime;\n',v:'vK=kk;vU=uv;',fp:'varying float vK;varying vec2 vU;uniform sampler2D lt;'+CS,
   c:`vec3 c=diffuseColor.rgb;if(vK>1.5)c=vec3(.10,.075,.05)*(.6+.8*gs(vec2(vW.x+vW.z,vW.y*.2)).b);else{vec4 l=texture2D(lt,vU);if(l.a<.42)discard;c*=l.rgb*3.7*vK;}diffuseColor.rgb=c;`,
   l:`float cS=cloudSh(vW);reflectedLight.directDiffuse*=1.-.82*cS;if(vK<1.5)reflectedLight.directDiffuse+=diffuseColor.rgb*vec3(1.1,1.25,.45)*pow(max(dot(normalize(vW-cameraPosition),uSun),0.),5.)*.9*vK*(1.-cS);`});
  {const ob=tm.onBeforeCompile;if(!tm.userData.d){tm.userData.d=1;tm.onBeforeCompile=s=>{ob(s);s.fragmentShader=s.fragmentShader.replace('float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;','float faceDirection = 1.0;').replace('#include <normal_fragment_begin>','vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;float faceDirection=1.;')}}}
  const im=new T.InstancedMesh(treeGeo(n),tm,list.length),m=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler(),c=new T.Color();list.forEach((p,i)=>{im.setMatrixAt(i,m.compose(new T.Vector3(p[0],p[1],p[2]),q.setFromEuler(e.set((r()-.5)*.1,p[3],(r()-.5)*.1)),new T.Vector3(p[4]*(.85+r()*.3),p[4]*(.85+r()*.35),p[4]*(.85+r()*.3))));const a=cols[r()*cols.length|0],k=.75+r()*.5;im.setColorAt(i,c.setRGB(a[0]*k,a[1]*k,a[2]*k))});im.frustumCulled=false;im.castShadow=!!shadow;im.userData.own=0;
  if(shadow)im.customDepthMaterial=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,map:leafTex(),alphaTest:.42,side:2});root.add(im)}
// ---- güneşe göre uzayan uzak gölgeler ---- [x,y,z, yarı genişlik, yükseklik, kutu mu, dönüş]
export function shades(list,h,root){const n=list.length;if(!n)return;const g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([-1,0,0,1,0,0,1,0,1,-1,0,1],3));g.setIndex([0,1,2,0,2,3]);const A=new Float32Array(n*4),B=new Float32Array(n*4);
  list.forEach((p,i)=>{A.set([p[0],p[1],p[2],p[3]],i*4);const e=6;B.set([p[4],p[5]||0,(h(p[0]+e,p[2])-h(p[0]-e,p[2]))/(2*e),(h(p[0],p[2]+e)-h(p[0],p[2]-e))/(2*e)],i*4)});g.setAttribute('a',new T.InstancedBufferAttribute(A,4));g.setAttribute('b',new T.InstancedBufferAttribute(B,4));g.instanceCount=n;
  const m=new T.ShaderMaterial({transparent:true,depthWrite:false,side:2,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-6,uniforms:{...csU(),uI:E.CL.sunI},vertexShader:`attribute vec4 a,b;uniform vec3 uSun;varying vec2 u;varying float bx,ln,wd;varying vec3 w;void main(){vec2 d=-normalize(uSun.xz+1e-4);float L=min(b.x*length(uSun.xz)/max(uSun.y,.05),b.x*5.);vec2 s=vec2(-d.y,d.x);wd=a.w;ln=L+a.w*2.;float k=position.z*ln-a.w;vec2 o=s*position.x*a.w*1.12+d*k;w=vec3(a.x+o.x,a.y+dot(b.zw,o)+.14,a.z+o.y);u=vec2(position.x*1.12,position.z);bx=b.y;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
   fragmentShader:CS+`uniform float uI;varying vec2 u;varying float bx,ln,wd;varying vec3 w;void main(){float y=u.y*ln,k=mix(smoothstep(1.,.45,length(vec2(u.x,y<wd?1.-y/wd:max(0.,(y-ln+wd*1.3)/(wd*1.3))))),smoothstep(1.,.9,abs(u.x))*smoothstep(ln,ln-wd*.45,y)*smoothstep(0.,wd*.2,y),bx);float D=length(w-cameraPosition);gl_FragColor=vec4(vec3(.012,.016,.028),k*.60*uI*(1.-cloudSh(w))*exp(-D*.00012));}`});
  const me=new T.Mesh(g,m);me.frustumCulled=false;me.renderOrder=1;me.userData.own=1;root.add(me)}
// ---- kameranın çevresinde dolaşan sık çim ----
export function nearGrass(Y,cols,root,skip,n){const V=[],r=E.rng(3),B=7;for(let i=0;i<B;i++){const a=r()*6.28,x=(r()-.5)*.34,z=(r()-.5)*.34,h=.13+r()*.24,w=.008,b=(r()-.5)*.20,c=(r()-.5)*.20,ca=Math.cos(a)*w,sa=Math.sin(a)*w,mx=x+b*.35,mz=z+c*.35,q=[[x-ca,0,z-sa],[x+ca,0,z+sa],[mx+ca*.8,h*.6,mz+sa*.8],[mx-ca*.8,h*.6,mz-sa*.8],[x+b,h,z+c]];for(const j of[0,1,2,0,2,3,3,2,4])V.push(...q[j])}
  const g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(V,3));const I=new Float32Array(n*4);for(let i=0;i<n;i++)I.set([r()*56,r()*56,r()*6.28,r()],i*4);g.setAttribute('i',new T.InstancedBufferAttribute(I,4));g.instanceCount=n;
  const m=new T.ShaderMaterial({side:2,uniforms:{...E.SKY,c0:{value:new T.Color(...cols[0])},c1:{value:new T.Color(...cols[1])},sI:E.CL.sunL},vertexShader:`attribute vec4 i;uniform float uTime;varying float h;varying float s;varying vec3 w;void main(){vec2 c=cameraPosition.xz,p=i.xy+floor((c-i.xy)/56.+.5)*56.;float d=length(p-c),k=(1.-smoothstep(20.,28.,d))*(1.-smoothstep(5.,14.,cameraPosition.y-${Y.toFixed(2)}))*step(0.,${skip});float a=i.z,cs=cos(a),sn=sin(a);vec3 q=position*(.7+.9*i.w)*k;q.xz=mat2(cs,sn,-sn,cs)*q.xz;h=position.y/.37;s=i.w;q.xz+=(vec2(.07,.03)*sin(uTime*1.7+p.x*.5+p.y*.3)+vec2(.02)*sin(uTime*5.3+p.x*3.))*h*h*k;w=vec3(p.x,${Y.toFixed(2)},p.y)+q;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);if(k<=0.)gl_Position=vec4(9.);}`,
   fragmentShader:`uniform vec3 c0,c1,uHor,uZen,sI,uSun;varying float h,s;varying vec3 w;void main(){vec3 c=mix(c0,c1,s)*mix(.30,1.15,h);float b=pow(max(dot(normalize(w-cameraPosition),uSun),0.),3.);gl_FragColor=vec4(c*(sI*(.16+.30*b*h)+(uHor*.45+uZen*.55)*.75),1.);}`});
  const me=new T.Mesh(g,m);me.frustumCulled=false;me.userData.own=1;root.add(me)}
// ---- kuşlar ----
export function birds(n,c,root,o={}){const g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([0,0,.28, .0,0,-.30, .34,.03,.06, .34,.03,.06, 0,0,-.12, .30,.02,-.10, .34,.03,.06, .30,.02,-.10, .78,0,-.10, 0,0,.28, 0,0,-.30, -.34,.03,.06, -.34,.03,.06, 0,0,-.12, -.30,.02,-.10, -.34,.03,.06, -.30,.02,-.10, -.78,0,-.10, 0,.05,.30, .05,0,-.05, -.05,0,-.05, .05,0,-.05, -.05,0,-.05, 0,0,-.42],3));
  const r=E.rng(31),A=new Float32Array(n*4);for(let i=0;i<n;i++)A.set([r()*6.28,(o.r||22)*(.5+r()),(o.h||16)*(.6+r()*.8),r()],i*4);g.setAttribute('a',new T.InstancedBufferAttribute(A,4));g.instanceCount=n;
  const m=new T.ShaderMaterial({side:2,uniforms:{...E.SKY,c:{value:new T.Vector3(...c)},k:{value:new T.Color(...(o.c||[.5,.5,.5]))}},vertexShader:`attribute vec4 a;uniform float uTime;uniform vec3 c;varying float l;void main(){float sp=${(o.sp||.32).toFixed(2)}*(.8+.4*a.w),t=uTime*sp+a.x,fl=uTime*${(o.f||9).toFixed(1)}*(.9+.2*a.w)+a.x*9.;float gl=smoothstep(-.2,.3,sin(uTime*.5+a.x*5.));vec3 p=position*${(o.s||1).toFixed(2)};p.y+=abs(position.x)*(sin(fl)*.9*gl+.16)*${(o.s||1).toFixed(2)};float an=-t;vec3 q=vec3(p.x*cos(an)+p.z*sin(an),p.y,-p.x*sin(an)+p.z*cos(an));
   vec3 w=c+vec3(cos(t)*a.y*(1.+.3*sin(t*.37)),a.z+sin(t*1.7+a.w*6.)*1.6,sin(t)*a.y)+q;l=.5+.5*clamp(p.y*3.,-1.,1.);gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,fragmentShader:'uniform vec3 k,uHor;varying float l;void main(){gl_FragColor=vec4(k*uHor*(.35+.75*l),1.);}'});const me=new T.Mesh(g,m);me.frustumCulled=false;me.userData.own=1;root.add(me)}
