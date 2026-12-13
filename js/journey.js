(()=>{
const J=window.JDATA,sec=document.getElementById('journey');if(!sec||!J||!window.d3)return;
const cv=document.getElementById('jcan'),cx=cv.getContext('2d');
const tj=window.topojson;
const world=tj.feature(J.c110,J.c110.objects.countries).features;
for(const f of world)if(f.id==='250'&&f.geometry.type==='MultiPolygon')f.geometry.coordinates=f.geometry.coordinates.filter(pl=>pl[0][0][0]>-10);
const mesh=tj.mesh(J.c110,J.c110.objects.countries,(a,b)=>a!==b);
const SEN=J.sen10.features;
const HI={'686':1,'250':1};
const PARIS=[2.3522,48.8566],DAKAR=[-17.4467,14.6928];
const TAN=[-17.4590,14.7130];// Dieuppeul-Derklé
const SPAN=0.035;
const PINS=[[PARIS,'Paris',0],[DAKAR,'Dakar',0],[[-17.4390,14.6700],'Plateau, DRU',1],[[-17.4000,14.7700],'Golf Sud',1],[[-17.0700,14.6600],'Diass',1],[[-17.3800,14.7480],'Thiaroye',1],[TAN,'Dieuppeul-Derklé',1]];
const imgs={a:new Image(),b:new Image()};let ready=0;
imgs.a.onload=imgs.b.onload=()=>{ready++;};imgs.a.src='img/dieup_hauteurs_2000.jpg';imgs.b.src='img/dieup_hauteurs_2024.jpg';
const proj=d3.geoOrthographic().clipAngle(90).precision(.4);
const path=d3.geoPath(proj,cx);
const grat=d3.geoGraticule10();
const arcI=d3.geoInterpolate(PARIS,DAKAR);
let W=0,H=0,DPR=1,M=0;
function size(){DPR=Math.min(2,devicePixelRatio||1);W=cv.clientWidth;H=cv.clientHeight;M=Math.min(W,H);cv.width=W*DPR;cv.height=H*DPR;cx.setTransform(DPR,0,0,DPR,0,0)}
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const ss=t=>t*t*(3-2*t);
const seg=(p,a,b)=>ss(cl((p-a)/(b-a)));
const lerp=(a,b,t)=>a+(b-a)*t;
const lerpLog=(a,b,t)=>Math.exp(lerp(Math.log(a),Math.log(b),t));
const mob=()=>W<760;
function cam(p){
  const Rend=M/(SPAN*Math.PI/180);
  const R0=M*.44,R1=M*.62;
  let c,R,ox=0;
  if(p<.12){c=d3.geoInterpolate([-8,30],PARIS)(ss(cl(p/.10)));c=[c[0]+(1-cl(p/.06))*14*Math.sin(performance.now()/5200),c[1]];R=R0}
  else if(p<.34){const t=seg(p,.12,.34);c=d3.geoInterpolate(PARIS,DAKAR)(t);R=lerp(R0,R1,t)}
  else{const t=seg(p,.34,.64);c=d3.geoInterpolate(DAKAR,TAN)(ss(t));R=lerpLog(R1,Rend,t)}
  if(!mob())ox=W*.17*seg(p,.5,.66);
  return{c,R,ox,Rend};
}
const txt=(fr,en)=>document.documentElement.dataset.lang==='en'?en:fr;
function draw(p){
  const {c,R,ox,Rend}=cam(p);
  proj.rotate([-c[0],-c[1]]).scale(R).translate([W/2+ox,H/2]).clipExtent([[-20,-20],[W+20,H+20]]);
  cx.clearRect(0,0,W,H);
  const deep=R/Rend;// 0..1 approach
  // atmosphere
  const g0=cx.createRadialGradient(W/2+ox,H/2,R*.9,W/2+ox,H/2,R*1.18);
  g0.addColorStop(0,'rgba(134,191,204,.22)');g0.addColorStop(1,'rgba(134,191,204,0)');
  if(R<M*3){cx.fillStyle=g0;cx.beginPath();cx.arc(W/2+ox,H/2,R*1.18,0,7);cx.fill()}
  // ocean
  const g1=cx.createRadialGradient(W/2+ox-R*.3,H/2-R*.35,R*.1,W/2+ox,H/2,R);
  g1.addColorStop(0,'#13303B');g1.addColorStop(1,'#09161C');
  cx.fillStyle=g1;cx.beginPath();path({type:'Sphere'});cx.fill();
  // graticule
  cx.strokeStyle='rgba(152,167,173,.10)';cx.lineWidth=.7;cx.beginPath();path(grat);cx.stroke();
  // land
  const detail=R>M*2.2;
  cx.fillStyle='#2E505C';cx.beginPath();for(const f of world){if(detail&&['686','270','478','466','324','624'].includes(f.id))continue;path(f)}cx.fill();
  if(detail){cx.beginPath();for(const f of SEN)path(f);cx.fill()}
  cx.strokeStyle='rgba(120,160,172,.35)';cx.lineWidth=.6;cx.beginPath();if(detail){for(const f of SEN)path(f)}else path(mesh);cx.stroke();
  // highlight Senegal / France
  const hiA=.55*(1-seg(deep,.004,.03));
  if(hiA>0){cx.fillStyle=`rgba(201,135,79,${hiA*.55})`;cx.strokeStyle=`rgba(224,160,104,${hiA+.2})`;cx.lineWidth=1.2;
    cx.beginPath();if(detail)path(SEN.find(f=>f.id==='686'));else for(const f of world)if(HI[f.id])path(f);cx.fill();cx.stroke()}
  // arc Paris -> Dakar
  const at=seg(p,.13,.33),arcA=1-seg(p,.42,.5);
  if(at>0&&arcA>0){const pts=[];const n=80;for(let i=0;i<=n*at;i++)pts.push(arcI(i/n));pts.push(arcI(at));
    cx.save();cx.globalAlpha=arcA;cx.setLineDash([6,6]);cx.lineDashOffset=-performance.now()/40;cx.strokeStyle='#E0A068';cx.lineWidth=2;cx.beginPath();path({type:'LineString',coordinates:pts});cx.stroke();cx.setLineDash([]);
    const hd=proj(arcI(at));if(hd){cx.fillStyle='#fff';cx.shadowColor='#E0A068';cx.shadowBlur=18;cx.beginPath();cx.arc(hd[0],hd[1],4,0,7);cx.fill()}cx.restore()}
  // feuille de carte qui se pose sur le quartier
  const ia=seg(p,.56,.645)*(1-.55*seg(p,.86,.93));
  if(ia>0&&ready===2){const q=proj(TAN);if(q){const mix=seg(p,.70,.82);
      const h=Math.min(H*.74,(W*(mob()?.92:.56))*608/812),w=h*812/608;
      const x=q[0]-w/2,y=q[1]-h/2+(1-ss(ia))*60,rot=(1-ss(ia))*-.10;
      cx.save();cx.translate(x+w/2,y+h/2);cx.rotate(rot);cx.translate(-w/2,-h/2);
      cx.globalAlpha=ia;cx.shadowColor='rgba(0,0,0,.55)';cx.shadowBlur=50;cx.shadowOffsetY=24;
      cx.fillStyle='#fff';cx.fillRect(-10,-10,w+20,h+20);cx.shadowColor='transparent';
      cx.drawImage(imgs.a,0,0,w,h);if(mix>0){cx.globalAlpha=ia*mix;cx.drawImage(imgs.b,0,0,w,h)}
      cx.restore()}}
  // pins
  for(const [ll,lab,lvl] of PINS){
    let a=lvl===0?(1-seg(p,.5,.6))*seg(p,.02,.08):seg(p,.42,.48)*(1-seg(p,.55,.6));
    if(lab==='Dieuppeul-Derklé')a=seg(p,.42,.48)*(1-seg(p,.58,.62));
    if(a<=0.01)continue;const q=proj(ll);if(!q)continue;
    cx.save();cx.globalAlpha=a;cx.fillStyle='#E0A068';cx.beginPath();cx.arc(q[0],q[1],lab==='Dieuppeul-Derklé'?6:4,0,7);cx.fill();
    cx.strokeStyle='rgba(224,160,104,.5)';cx.beginPath();cx.arc(q[0],q[1],10+4*Math.sin(performance.now()/300),0,7);cx.stroke();
    cx.font='600 13px Schibsted, system-ui, sans-serif';cx.fillStyle='#E7EAE5';cx.lineWidth=3;cx.strokeStyle='#08131A';
    cx.strokeText(lab,q[0]+12,q[1]+4);cx.fillText(lab,q[0]+12,q[1]+4);cx.restore()}
}
const caps=[...sec.querySelectorAll('.j-cap')],num=sec.querySelector('.j-num'),end=sec.querySelector('.j-end'),hint=sec.querySelector('.j-hint'),who=sec.querySelector('.j-who');
const nb=num.querySelector('b'),ny=num.querySelector('.y'),nr=num.querySelector('.r');
function ui(p){
  caps.forEach(c=>{const a=+c.dataset.a,b=+c.dataset.b;c.classList.toggle('on',p>=a&&p<b)});
  const on=p>=.62&&p<.875;num.classList.toggle('on',on);
  const m=seg(p,.70,.82),yr=Math.round(lerp(2000,2024,m));
  const pop=yr<=2014?lerp(33000,41400,(yr-2000)/14):lerp(41400,46000,(yr-2014)/10);
  const en=document.documentElement.dataset.lang==='en';
  nb.textContent=(Math.round(pop/100)*100).toLocaleString(en?'en-GB':'fr-FR');
  ny.textContent=String(yr);
  nr.textContent=txt("habitants à Dieuppeul-Derklé","residents in Dieuppeul-Derklé");
  end.classList.toggle('on',p>=.875);
  hint.style.opacity=p<.03?1:0;who.style.opacity=p<.1?1:0;
}
let pT=0,pC=0,run=false;
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
function target(){const r=sec.getBoundingClientRect();pT=reduce?1:cl(-r.top/(r.height-innerHeight))}
function loop(){pC+= (pT-pC)*.09;if(Math.abs(pT-pC)<.0004)pC=pT;draw(pC);ui(pC);
  const r=sec.getBoundingClientRect();run=r.bottom>0;if(run)requestAnimationFrame(loop)}
function kick(){target();if(!run){run=true;requestAnimationFrame(loop)}}
addEventListener('scroll',kick,{passive:true});addEventListener('resize',()=>{size();kick()});
document.querySelectorAll('.lang button').forEach(b=>b.addEventListener('click',()=>setTimeout(()=>ui(pC),0)));
size();target();pC=pT;kick();
window.__journey=p=>{pT=pC=p;draw(p);ui(p)};
})();
