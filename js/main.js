import {boot,menu,G} from './game.js';import './extra.js';import './board.js';import {t} from './i18n.js';
addEventListener('unhandledrejection',e=>{if(e.reason&&e.reason.abort)e.preventDefault()});
const $=i=>document.getElementById(i);const intro=new Promise(r=>window.QulvarisIntro?QulvarisIntro.bitince(r):r());
const fail=e=>{console.error(e);window.__err=e;$('loading').classList.add('on');$('loading').querySelector('span').textContent='WebGL 2: '+(e&&e.message||e)};
(async()=>{await new Promise(r=>setTimeout(r,60));let done=false;const b=boot().then(()=>done=true);b.catch(fail);await intro;$('disc').firstElementChild.textContent=t('disc');$('disc').classList.add('on');const t0=performance.now();let skip=0;$('disc').onclick=()=>skip=1;await new Promise(r=>{const f=()=>{const p=performance.now()-t0;if(!done&&p>2500)$('loading').classList.add('on');if(done&&(p>6500||(skip&&p>1500)))r();else setTimeout(f,100)};f()});
 await b;$('loading').classList.remove('on');document.body.dataset.ready=1;await menu();$('disc').classList.add('out');setTimeout(()=>$('disc').remove(),1300)})().catch(fail);
