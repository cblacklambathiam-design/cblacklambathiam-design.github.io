(()=>{
const J=window.JDATA;if(!J||!window.d3)return;
const tj=window.topojson;
const world=tj.feature(J.c110,J.c110.objects.countries).features;
for(const f of world)if(f.id==='250'&&f.geometry.type==='MultiPolygon')f.geometry.coordinates=f.geometry.coordinates.filter(pl=>pl[0][0][0]>-10);
const mesh=tj.mesh(J.c110,J.c110.objects.countries,(a,b)=>a!==b);
const SEN=J.sen10.features,FR=J.fr10,DET=new Set(['686','270','478','466','324','624','250']);
const grat=d3.geoGraticule10();
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ss=t=>t*t*(3-2*t),seg=(p,a,b)=>ss(cl((p-a)/(b-a))),lerp=(a,b,t)=>a+(b-a)*t;
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
function make(sec){
  const cv=sec.querySelector('canvas'),cx=cv.getContext('2d'),title=sec.querySelector('.hop-t');
  const A=sec.dataset.from.split(',').map(Number),B=sec.dataset.to.split(',').map(Number);
  const pins=JSON.parse(sec.dataset.pins||'[]');
  const colOf=el=>!el?null:el.classList.contains('day')?'#ECEEE9':el.classList.contains('night')?'#0F1D25':null;
  const cPrev=colOf(sec.previousElementSibling),cNext=colOf(sec.nextElementSibling);
  const wash=document.createElement('div');wash.className='hop-wash';sec.querySelector('.hop-stick').appendChild(wash);
  const pa=[A[0],A[1]],pb=[B[0],B[1]],gi=d3.geoInterpolate(pa,pb),dist=d3.geoDistance(pa,pb)*180/Math.PI;
  const proj=d3.geoOrthographic().clipAngle(90).precision(.4),path=d3.geoPath(proj,cx);
  let W=0,H=0,M=0;
  function size(){const r=Math.min(2,devicePixelRatio||1);W=cv.clientWidth;H=cv.clientHeight;M=Math.min(W,H);cv.width=W*r;cv.height=H*r;cx.setTransform(r,0,0,r,0,0)}
  const Rof=span=>M/(span*Math.PI/180);
  function draw(p){
    const t=reduce?1:ss(seg(p,.04,.62));
    const c=gi(t);
    const l0=Math.log(Rof(A[2])),l1=Math.log(Rof(B[2])),lm=Math.log(Rof(Math.max(dist*1.25,A[2],B[2])));
    const h=Math.max(0,(l0+l1)/2-lm);
    const R=Math.exp(lerp(l0,l1,t)-h*Math.sin(Math.PI*t));
    const ox=0,cy=W<600?H*.32:H*.42;
    proj.rotate([-c[0],-c[1]]).scale(R).translate([W/2+ox,cy]).clipExtent([[-20,-20],[W+20,H+20]]);
    cx.clearRect(0,0,W,H);
    const g1=cx.createRadialGradient(W/2-R*.3,cy-R*.35,R*.1,W/2,cy,R);g1.addColorStop(0,'#13303B');g1.addColorStop(1,'#09161C');
    if(R<M*2.5){const g0=cx.createRadialGradient(W/2,cy,R*.9,W/2,cy,R*1.18);g0.addColorStop(0,'rgba(134,191,204,.2)');g0.addColorStop(1,'rgba(134,191,204,0)');cx.fillStyle=g0;cx.beginPath();cx.arc(W/2,cy,R*1.18,0,7);cx.fill()}
    cx.fillStyle=g1;cx.beginPath();path({type:'Sphere'});cx.fill();
    cx.strokeStyle='rgba(152,167,173,.10)';cx.lineWidth=.7;cx.beginPath();path(grat);cx.stroke();
    const detail=R>M*2;
    cx.fillStyle='#2E505C';cx.beginPath();for(const f of world){if(detail&&DET.has(f.id))continue;path(f)}
    if(detail){for(const f of SEN)path(f);path(FR)}cx.fill();
    cx.strokeStyle='rgba(120,160,172,.4)';cx.lineWidth=.7;cx.beginPath();if(detail){for(const f of SEN)path(f);path(FR)}else path(mesh);cx.stroke();
    if(dist>3){const n=60,pts=[];for(let i=0;i<=n*t;i++)pts.push(gi(i/n));pts.push(gi(t));
      cx.save();cx.setLineDash([6,6]);cx.lineDashOffset=-performance.now()/40;cx.strokeStyle='#E0A068';cx.lineWidth=2;cx.beginPath();path({type:'LineString',coordinates:pts});cx.stroke();cx.restore()}
    const q0=proj(c);if(q0&&dist>3){cx.save();cx.fillStyle='#fff';cx.shadowColor='#E0A068';cx.shadowBlur=18;cx.beginPath();cx.arc(q0[0],q0[1],4,0,7);cx.fill();cx.restore()}
    const pa_=seg(p,.5,.66);
    if(pa_>0)for(const [lo,la,lab] of pins){const q=proj([lo,la]);if(!q)continue;
      cx.save();cx.globalAlpha=pa_;cx.fillStyle='#E0A068';cx.beginPath();cx.arc(q[0],q[1],5,0,7);cx.fill();
      cx.strokeStyle='rgba(224,160,104,.55)';cx.lineWidth=1.2;cx.beginPath();cx.arc(q[0],q[1],11+4*Math.sin(performance.now()/300),0,7);cx.stroke();
      cx.font='600 14px Schibsted, system-ui, sans-serif';cx.lineWidth=3;cx.strokeStyle='#08131A';cx.fillStyle='#E7EAE5';
      cx.strokeText(lab,q[0]+14,q[1]+5);cx.fillText(lab,q[0]+14,q[1]+5);cx.restore()}
    title.classList.toggle('on',(p>(W<600?.3:.42)&&p<.86)||reduce);
    let wo=0,wc=null;
    if(cPrev&&p<.2){wo=1-seg(p,0,.16);wc=cPrev}
    if(cNext&&p>.8){wo=seg(p,.84,.99);wc=cNext}
    if(!reduce&&wc){wash.style.background=wc;wash.style.opacity=wo.toFixed(3)}else wash.style.opacity=0;
  }
  let pT=0,pC=0,vis=false;
  function target(){const r=sec.getBoundingClientRect();pT=cl(-r.top/(r.height-innerHeight))}
  function loop(){if(!vis)return;pC+=(pT-pC)*.1;draw(pC);requestAnimationFrame(loop)}
  new IntersectionObserver(es=>{vis=es[0].isIntersecting;if(vis){size();target();pC=pT;requestAnimationFrame(loop)}}).observe(sec);
  addEventListener('scroll',()=>{if(vis)target()},{passive:true});
  addEventListener('resize',()=>{if(vis){size();draw(pC)}});
}
document.querySelectorAll('.hop').forEach(make);

/* jauges de compétences */
const SKL=[['diag','Diagnostic','Diagnosis'],['prob','Problématisation','Framing questions'],['soc','Habitat et social','Housing and social'],
           ['proj','Projet','Design'],['regle','Règles','Regulation'],['carto','Cartographie','Mapping']];
const projs=[...document.querySelectorAll('.proj[data-sk]')];
const tot={},seen={};SKL.forEach(([k])=>{tot[k]=0;seen[k]=0});
projs.forEach(p=>p.dataset.sk.split(' ').forEach(k=>{if(k in tot)tot[k]++}));
const box=document.querySelector('.gauges');
if(box){
  box.querySelector('.g-rows').innerHTML=SKL.map(([k,fr,en])=>`<div class="g-row" data-k="${k}"><span><span lang="fr">${fr}</span><span lang="en">${en}</span></span><i><b></b></i></div>`).join('');
  const upd=()=>{let a=0,b=0;SKL.forEach(([k])=>{a+=seen[k];b+=tot[k];const r=box.querySelector(`[data-k="${k}"] b`);r.style.width=(tot[k]?100*seen[k]/tot[k]:0)+'%'});box.querySelector('.g-tot').textContent=Math.round(100*a/b)+' %'};let tm;
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting&&!e.target.dataset.seen){e.target.dataset.seen=1;e.target.dataset.sk.split(' ').forEach(k=>{if(k in seen)seen[k]++});upd();box.classList.add('pulse','open');clearTimeout(tm);tm=setTimeout(()=>box.classList.remove('pulse','open'),2600)}}),{threshold:.35});
  projs.forEach(p=>io.observe(p));upd();
  const show=new IntersectionObserver(es=>{const any=document.querySelector('.chap');},{});
  const first=document.querySelector('.hop');const last=document.getElementById('outils');
  const vis=()=>{const a=first.getBoundingClientRect().top<innerHeight*.5,b=last?last.getBoundingClientRect().top>innerHeight*.6:true;box.classList.toggle('on',a&&b)};
  addEventListener('scroll',vis,{passive:true});vis();
}
/* l'essentiel */
const dlg=document.getElementById('ess');
document.querySelectorAll('[data-ess]').forEach(b=>b.addEventListener('click',()=>dlg.showModal()));
if(dlg){dlg.querySelector('.ess-x').addEventListener('click',()=>dlg.close());
  dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()});
  dlg.querySelectorAll('a[href^="#"]').forEach(a=>a.addEventListener('click',()=>dlg.close()));}
})();
