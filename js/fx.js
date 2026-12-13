(()=>{
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ss=t=>t*t*(3-2*t),seg=(p,a,b)=>ss(cl((p-a)/(b-a))),lerp=(a,b,t)=>a+(b-a)*t;
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const fr=n=>Math.round(n).toLocaleString('fr-FR').replace(/ | /g,' ');

/* ---------- I. Dieuppeul-Derklé en 3D ---------- */
const D3S=document.getElementById('dieup3d');
if(D3S){
  const map=D3S.querySelector('.d3-map'),pls=[...D3S.querySelectorAll('.d3-pl')];
  pls.forEach(i=>i.loading='eager');
  const yr=D3S.querySelector('.d3-year'),pop=D3S.querySelector('.d3-n');
  const P=[[2000,33000],[2014,41400],[2024,46000]];
  const popAt=y=>y<=2014?lerp(P[0][1],P[1][1],(y-2000)/14):lerp(P[1][1],P[2][1],(y-2014)/10);
  let pT=0,pC=0,vis=false;
  function draw(p){
    const narrow=innerWidth<700,dz=narrow?2:3.4;
    const tilt=reduce?1:seg(p,.02,.3),rise=reduce?1:seg(p,.12,.42),sw=reduce?1:seg(p,.5,.74),grow=reduce?1:seg(p,.6,.82),turn=seg(p,.78,1);
    map.style.transform=`rotateX(${lerp(0,57,tilt)}deg) rotateZ(${lerp(0,-24,tilt)-12*turn}deg) scale(${lerp(1,narrow?1.02:.88,tilt)})`;
    for(const im of pls){const z=+im.dataset.z,is24=im.dataset.y==='2024';
      let ze=z*rise,o;
      if(is24){ze=z<=9?z:9+(z-9)*grow;o=z>9?(grow>.01?sw:0):sw}else o=1-sw;
      im.style.transform=`translateZ(${(ze*dz).toFixed(2)}px)`;im.style.opacity=o.toFixed(3)}
    const y=sw>.5?2024:2000;if(yr.textContent!=y){yr.textContent=y;pop.textContent=fr(y===2024?46000:33000)}
    D3S.classList.toggle('late',sw>.5);
  }
  function target(){const r=D3S.getBoundingClientRect();pT=cl(-r.top/(r.height-innerHeight))}
  function loop(){if(!vis)return;pC+=(pT-pC)*.12;draw(pC);requestAnimationFrame(loop)}
  new IntersectionObserver(es=>{vis=es[0].isIntersecting;if(vis){target();pC=pT;requestAnimationFrame(loop)}}).observe(D3S);
  addEventListener('scroll',()=>{if(vis)target()},{passive:true});
  draw(0);
}

/* ---------- II. plans qui se dessinent ---------- */
const hosts=[...document.querySelectorAll('.drw-host')];
if(hosts.length&&!reduce){
  document.documentElement.classList.add('js-drw');
  hosts.forEach(h=>{
    const ps=[...h.querySelectorAll('svg.drw path')];
    const L=ps.map(p=>{const l=p.getTotalLength();p.style.strokeDasharray=l;p.style.strokeDashoffset=l;return l});
    let raf=0;
    const reset=()=>{cancelAnimationFrame(raf);h.classList.remove('done');ps.forEach((p,i)=>p.style.strokeDashoffset=L[i])};
    const go=()=>{reset();const T=2800,t0=performance.now(),n=ps.length,ord=L.map((l,i)=>[l,i]).sort((a,b)=>b[0]-a[0]),rk=new Array(n);ord.forEach(([,i],r)=>rk[i]=r);
      const f=now=>{const e=(now-t0)/T;
        for(let i=0;i<n;i++){const a=rk[i]/n*.55,k=ss(cl((e-a)/.45));ps[i].style.strokeDashoffset=(L[i]*(1-k)).toFixed(1)}
        if(e<1)raf=requestAnimationFrame(f);else setTimeout(()=>h.classList.add('done'),150)};
      raf=requestAnimationFrame(f)};
    let inV=false;
    new IntersectionObserver(es=>{const e=es[0];
      if(e.isIntersecting&&e.intersectionRatio>.35&&!inV){inV=true;go()}
      else if(!e.isIntersecting&&inV){inV=false;reset()}},{threshold:[0,.35,.6]}).observe(h);
  });
}

/* ---------- III. mini-carte ---------- */
const MM=document.querySelector('.mini');
if(MM&&window.d3&&window.JDATA){
  const LOC={'Louga':[-16.22,15.62,'Louga, Sénégal'],'Golf Sud':[-17.40,14.77,'Guédiawaye, Dakar'],'Dieuppeul':[-17.459,14.713,'Dieuppeul-Derklé, Dakar'],
    'Dakar':[-17.44,14.69,'Dakar'],'Keur Mousseu':[-17.10,14.78,'Région de Thiès'],'Diass':[-17.07,14.65,'Diass, Sénégal'],
    'Saint-Denis':[2.36,48.93,'Saint-Denis'],'Vernon':[1.48,49.09,'Vernon, Eure'],'ValYerres':[2.49,48.70,"Val d'Yerres"],
    'Jaures':[2.37,48.88,'Paris, Jaurès'],'PaP':[-72.33,18.53,'Port-au-Prince, Haïti']};
  const ID={informel:'PaP'};
  const cv=MM.querySelector('canvas'),cx=cv.getContext('2d'),lab=MM.querySelector('.mini-l');
  const world=topojson.feature(JDATA.c110,JDATA.c110.objects.countries);
  const S=Math.min(2,devicePixelRatio||1);let D=0;
  const proj=d3.geoOrthographic().clipAngle(90),path=d3.geoPath(proj,cx),grat=d3.geoGraticule10();
  function size(){D=cv.clientWidth;cv.width=cv.height=D*S;cx.setTransform(S,0,0,S,0,0)}
  let cur=[-17.44,14.69],tgt=cur.slice(),anim=false;
  function draw(){if(D<4)return;proj.rotate([-cur[0],-cur[1]]).scale(D*1.9).translate([D/2,D/2]);
    cx.clearRect(0,0,D,D);cx.save();cx.beginPath();cx.arc(D/2,D/2,D/2-1,0,7);cx.clip();
    cx.fillStyle='#0E1F27';cx.fillRect(0,0,D,D);
    cx.strokeStyle='rgba(152,167,173,.14)';cx.lineWidth=.6;cx.beginPath();path(grat);cx.stroke();
    cx.fillStyle='#35596A';cx.beginPath();path(world);cx.fill();
    cx.strokeStyle='rgba(8,19,26,.7)';cx.lineWidth=.5;cx.beginPath();path(world);cx.stroke();
    const q=proj(tgt);if(q){cx.fillStyle='#E0A068';cx.beginPath();cx.arc(q[0],q[1],3.6,0,7);cx.fill();
      cx.strokeStyle='rgba(224,160,104,.6)';cx.lineWidth=1.2;cx.beginPath();cx.arc(q[0],q[1],7+2*Math.sin(performance.now()/260),0,7);cx.stroke()}
    cx.restore();cx.strokeStyle='rgba(231,234,229,.25)';cx.lineWidth=1;cx.beginPath();cx.arc(D/2,D/2,D/2-.5,0,7);cx.stroke()}
  function loop(){const i=d3.geoInterpolate(cur,tgt);cur=i(.09);draw();if(MM.classList.contains('on'))requestAnimationFrame(loop);else anim=false}
  function kick(){if(!anim){anim=true;requestAnimationFrame(loop)}}
  let sayT;function setLoc(k){const L=LOC[k];if(!L||lab.textContent===L[2])return;tgt=[L[0],L[1]];lab.textContent=L[2];MM.classList.add('say');clearTimeout(sayT);sayT=setTimeout(()=>MM.classList.remove('say'),2800);kick()}
  size();draw();addEventListener('resize',()=>{size();draw()});
  const heads=[...document.querySelectorAll('.proj')];
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){const h=e.target.querySelector('.p-head');if(h)setLoc(ID[h.id]||h.dataset.loc)}}),{rootMargin:'-45% 0px -50% 0px'});
  heads.forEach(h=>io.observe(h));
  const hops=[...document.querySelectorAll('.hop,.d3')],first=document.querySelector('.chap'),last=document.getElementById('outils');
  const vis=()=>{const inHop=hops.some(h=>{const r=h.getBoundingClientRect();return r.top<innerHeight*.5&&r.bottom>innerHeight*.5});
    const a=first&&first.getBoundingClientRect().top<innerHeight*.5,b=last?last.getBoundingClientRect().top>innerHeight*.6:true;
    const on=a&&b&&!inHop;if(on!==MM.classList.contains('on')){MM.classList.toggle('on',on);if(on)kick()}};
  addEventListener('scroll',vis,{passive:true});vis();
}

/* ---------- IV. titres révélés ligne par ligne ---------- */
if(!reduce){
  const hs=[...document.querySelectorAll('.p-head h3 > span[lang]')];
  hs.forEach(sp=>{const words=sp.textContent.split(/(\s+)/);sp.textContent='';
    words.forEach(w=>{if(/^\s+$/.test(w)){sp.appendChild(document.createTextNode(w));return}
      const o=document.createElement('span');o.className='rw';const i=document.createElement('span');i.textContent=w;o.appendChild(i);sp.appendChild(o)})});
  document.documentElement.classList.add('js-rw');
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;io.unobserve(e.target);
    const ws=[...e.target.querySelectorAll('.rw')].filter(w=>w.offsetParent);let top=null,line=-1;
    ws.forEach(w=>{if(w.offsetTop!==top){top=w.offsetTop;line++}w.style.setProperty('--d',(line*.11)+'s')});
    e.target.classList.add('in')}),{rootMargin:'0px 0px -12% 0px'});
  document.querySelectorAll('.p-head h3').forEach(h=>io.observe(h));
}

/* ---------- V. mode présentation ---------- */
const projs=[...document.querySelectorAll('.proj')].map(p=>p.querySelector('.p-head')).filter(Boolean);
const bar=document.querySelector('.pres'),pbtn=document.querySelector('[data-pres]');
if(projs.length&&bar){
  const num=bar.querySelector('.pres-n'),ttl=bar.querySelector('.pres-t');
  let on=false;
  let tops=[];
  const measure=()=>{const R=document.documentElement;R.classList.add('measure');tops=projs.map(h=>h.getBoundingClientRect().top+scrollY);R.classList.remove('measure')};
  addEventListener('resize',()=>{if(on)measure()});
  const idx=()=>{let k=0;tops.forEach((y,i)=>{if(y<scrollY+innerHeight*.4)k=i});return k};
  const lang=()=>document.documentElement.dataset.lang==='en'?'en':'fr';
  const label=i=>{const h=projs[i];num.textContent=(h.querySelector('.p-num')||{}).textContent+'  ·  '+(i+1)+' / '+projs.length;
    const s=h.querySelector('h3 [lang="'+lang()+'"]')||h.querySelector('h3');ttl.textContent=s.textContent};
  const go=i=>{i=cl(i,0,projs.length-1);if(!tops.length)measure();const y=tops[i]-90;
    window.__lenis?window.__lenis.scrollTo(y,{duration:1.2}):scrollTo({top:y,behavior:'smooth'});label(i);cur=i};
  let cur=0;
  const set=v=>{on=v;bar.classList.toggle('on',on);document.documentElement.classList.toggle('presenting',on);if(on){measure();cur=idx();go(cur)}};
  pbtn&&pbtn.addEventListener('click',()=>set(!on));
  bar.querySelector('.pres-p').addEventListener('click',()=>go(cur-1));
  bar.querySelector('.pres-s').addEventListener('click',()=>go(cur+1));
  bar.querySelector('.pres-x').addEventListener('click',()=>set(false));
  addEventListener('keydown',e=>{const a=document.activeElement;if(a&&/INPUT|TEXTAREA|SELECT/.test(a.tagName))return;
    if(document.querySelector('dialog[open]'))return;
    if(e.key==='ArrowRight'||(on&&e.key===' ')){e.preventDefault();if(!on)set(true);else go(cur+1)}
    else if(e.key==='ArrowLeft'){e.preventDefault();if(!on)set(true);else go(cur-1)}
    else if(e.key==='Escape'&&on)set(false)});
  addEventListener('scroll',()=>{if(on){const k=idx();if(k!==cur&&!window.__lenis?.isScrolling){cur=k;label(k)}}},{passive:true});
}

/* ---------- VI. feuilles empilées ---------- */
const all=[...document.querySelectorAll('.proj')];
const sheets=all.filter(p=>p.nextElementSibling&&p.nextElementSibling.classList.contains('proj'));
if(sheets.length&&!reduce){
  sheets.forEach(s=>s.classList.add('sheet'));
  const fit=()=>sheets.forEach(s=>s.style.top=Math.min(0,innerHeight-s.offsetHeight)+'px');
  const ro=new ResizeObserver(fit);sheets.forEach(s=>ro.observe(s));addEventListener('resize',fit);fit();
  let q=false;
  const upd=()=>{q=false;const H=innerHeight;
    for(const s of sheets){const n=s.nextElementSibling,r=n.getBoundingClientRect().top;
      const k=r>=H?0:cl(1-r/H);s.style.setProperty('--k',k.toFixed(3));s.style.visibility=r<=1?'hidden':''}};
  addEventListener('scroll',()=>{if(!q){q=true;requestAnimationFrame(upd)}},{passive:true});upd();
}

/* ---------- VII. grandes parties empilées ---------- */
if(!reduce){
  const main=document.querySelector('main');
  const secs=[...main.children].filter(e=>e.matches('section,footer'));
  const stk=secs.slice(0,-1);
  secs.slice(1).forEach(s=>s.classList.add('stk-n'));
  stk.forEach(s=>s.classList.add('stk'));
  const fit=()=>stk.forEach(s=>s.style.top=Math.min(0,innerHeight-s.offsetHeight)+'px');
  const ro=new ResizeObserver(fit);stk.forEach(s=>ro.observe(s));addEventListener('resize',fit);fit();
  let q=false;
  const upd=()=>{q=false;const H=innerHeight;
    for(const s of stk){const r=s.nextElementSibling.getBoundingClientRect().top;
      s.style.setProperty('--sk',(r>=H?0:cl(1-r/H)).toFixed(3));s.style.visibility=r<=1?'hidden':''}};
  addEventListener('scroll',()=>{if(!q){q=true;requestAnimationFrame(upd)}},{passive:true});upd();
}
})();
