// Girdi: klavye, oyun kolu, dokunmatik
export const keys={};export const tap={};const PD={lx:0,ly:0,rx:0,ry:0,a:0,b:0,x:0,y:0,lb:0,rb:0,lt:0,rt:0,st:0,up:0,dn:0,lf:0,ri:0,on:false};let pv={};export const press={};
addEventListener('keydown',e=>{if(!keys[e.code])press[e.code]=1;keys[e.code]=1;if(/^(Arrow|Space|Tab)/.test(e.code)&&!/INPUT|SELECT/.test(e.target.tagName))e.preventDefault()});addEventListener('keyup',e=>{keys[e.code]=0});addEventListener('blur',()=>{for(const k in keys)keys[k]=0});
const dz=v=>Math.abs(v)<.14?0:(v-Math.sign(v)*.14)/.86;
export function poll(){let g=null;try{const l=navigator.getGamepads?navigator.getGamepads():[];for(const p of l||[])if(p&&p.connected){g=p;break}}catch(e){g=null} // iframe izin hatası oyunu durdurmasın
  const o={...PD};if(!g){if(PD.on)for(const k in PD)PD[k]=typeof PD[k]=='boolean'?false:0;return}const b=i=>g.buttons[i]?g.buttons[i].value:0,a=i=>dz(g.axes[i]||0);Object.assign(PD,{on:true,lx:a(0),ly:a(1),rx:a(2),ry:a(3),a:b(0),b:b(1),x:b(2),y:b(3),lb:b(4),rb:b(5),lt:b(6),rt:b(7),st:b(9),up:b(12),dn:b(13),lf:b(14),ri:b(15)});
  for(const k of['a','b','x','y','lb','rb','st','up','dn','lf','ri'])if(PD[k]>.5&&!(o[k]>.5))press['P'+k]=1}
export const pad=()=>PD;export function take(...n){let r=false;for(const k of n)if(press[k]){press[k]=0;r=true}return r}export function flush(){for(const k in press)press[k]=0}
export const stick={x:0,y:0};
