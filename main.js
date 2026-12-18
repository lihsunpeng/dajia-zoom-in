(async function(){
const $=s=>document.querySelector(s);
const [D,M]=await Promise.all([fetch('data/photos.json?v=5').then(r=>r.json()),fetch('data/map.json?v=5').then(r=>r.json())]);
const P=D.photos,N=P.length;let cur=0,tab='photo';
const pin=$('#pin'),svg=$('#vmap');
const PIN={lon:120.62,lat:24.35};
const NS='http://www.w3.org/2000/svg';
function addPaths(gid,items,cls,hl){const g=$(gid);for(const it of items){const p=document.createElementNS(NS,'path');p.setAttribute('d',it.d);p.setAttribute('class',cls+(hl&&hl(it)?' hl':''));const t=document.createElementNS(NS,'title');t.textContent=it.n;p.appendChild(t);g.appendChild(p);}}
addPaths('#gworld',M.world,'land',it=>it.n==='Taiwan');
addPaths('#gcounty',M.counties,'county',it=>it.id==='66000');
addPaths('#gdistrict',M.districts,'district',it=>it.n==='大甲區');
const LABELS=[['台灣 Taiwan',120.95,23.7,'lb-tw'],['台中市 Taichung',120.95,24.25,'lb-tc'],['大甲區 Dajia District',120.62,24.39,'lb-dj']];
for(const [txt,lon,lat,cls] of LABELS){const t=document.createElementNS(NS,'text');t.textContent=txt;t.setAttribute('x',lon);t.setAttribute('y',-lat);t.setAttribute('class','maplabel '+cls);$('#glabels').appendChild(t);}
// six stages: viewBox [x,y,w,h] in lon/-lat space
const VB=[[-180,-90,360,180],[62,-56,96,72],[118.6,-25.9,4.6,5.2],[120.32,-24.60,1.15,0.86],[120.47,-24.47,0.34,0.26],[120.54,-24.415,0.17,0.13]];
const LV=[['地球','Globe'],['亞洲','Asia'],['台灣島輪廓','Taiwan Outline'],['台中市','Taichung City'],['大甲區','Dajia District'],['街屋','Street']];
let vb=VB[5].slice(),anim=null;
function applyVB(){
  svg.setAttribute('viewBox',vb.join(' '));
  const w=innerWidth,h=innerHeight,sc=Math.min(w/vb[2],h/vb[3]);
  const ox=(w-vb[2]*sc)/2,oy=(h-vb[3]*sc)/2;
  pin.style.left=(ox+(PIN.lon-vb[0])*sc)+'px';
  pin.style.top=(oy+(-PIN.lat-vb[1])*sc)+'px';
  document.querySelectorAll('.maplabel').forEach(t=>{t.style.fontSize=(15/sc)+'px';t.style.strokeWidth=(3.5/sc)+'px';});
}
function animateVB(to,dur,done){
  cancelAnimationFrame(anim);const from=vb.slice(),t0=performance.now();
  const step=t=>{let k=Math.min(1,(t-t0)/dur);k=k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2;
    // interpolate in log-width space for even zoom feel
    const lw=Math.exp(Math.log(from[2])+(Math.log(to[2])-Math.log(from[2]))*k);
    const lh=lw*to[3]/to[2];
    const cx=(from[0]+from[2]/2)+((to[0]+to[2]/2)-(from[0]+from[2]/2))*k;
    const cy=(from[1]+from[3]/2)+((to[1]+to[3]/2)-(from[1]+from[3]/2))*k;
    vb=[cx-lw/2,cy-lh/2,lw,lh];applyVB();
    if(k<1)anim=requestAnimationFrame(step);else{vb=to.slice();applyVB();if(done)done();}};
  anim=requestAnimationFrame(step);
}
let folded=false;
function syncCard(){const z=window.__z===undefined?5:window.__z;const hide=folded||z<5;document.body.classList.toggle('cardhide',hide);$('#dock').hidden=!hide;$('#docklvl').innerHTML='<span lang="zh">'+LV[z][0]+'</span> <span class="en" lang="en">'+LV[z][1]+'</span>';
  $('#stagelabel').innerHTML='<span lang="zh">'+LV[z][0]+'</span> <span class="en" lang="en">'+LV[z][1]+'</span>';}
let tourId=0,landT=null;
function setZ(z,keepTour,dur){
  if(!keepTour)tourId++;
  clearTimeout(landT);landT=null;
  const fromStreet=document.body.classList.contains('landed');
  window.__z=z;if(z===5)folded=false;
  document.body.className='z'+z+(z===5?' flying':'')+(window.__init?'':' init');
  document.body.dataset.lang=document.body.dataset.lang||'both';
  syncCard();
  document.querySelectorAll('#views button').forEach(b=>b.classList.toggle('on',+b.dataset.z===z));
  animateVB(VB[z],dur||2400,()=>{if(z===5)land();});
}
function land(){landT=null;if(window.__z!==5)return;document.body.classList.remove('flying');document.body.classList.add('landed');syncCard();applyVB();}
function flyTour(){
  const id=++tourId;folded=true;
  const seq=[0,1,2,3,4,5];let i=0;
  const next=()=>{if(id!==tourId)return;const z=seq[i];if(z===5)folded=false;
    setZ(z,true,i===0?900:3000);
    i++;if(i<seq.length)setTimeout(next,i===1?1600:4400);};
  next();
}
document.querySelectorAll('#views button').forEach(b=>b.onclick=()=>{const z=+b.dataset.z;folded=z<5;setZ(z);});
$('#fly').onclick=()=>flyTour();
$('#fold').onclick=()=>{folded=true;syncCard();};
$('#tomap').onclick=()=>{tourId++;folded=true;setZ(4);};
$('#expand').onclick=()=>{tourId++;folded=false;if(window.__z!==5)setZ(5);else land();};
pin.onclick=()=>{tourId++;folded=false;setZ(5);};
document.querySelectorAll('#langs button').forEach(b=>b.onclick=()=>{document.body.dataset.lang=b.dataset.l;document.querySelectorAll('#langs button').forEach(x=>x.classList.toggle('on',x===b));});
document.querySelectorAll('#tabs button').forEach(b=>b.onclick=()=>setTab(b.dataset.t));
function setTab(t){tab=t;document.querySelectorAll('#tabs button').forEach(x=>x.classList.toggle('on',x.dataset.t===t));render();}
addEventListener('resize',applyVB);addEventListener('orientationchange',()=>setTimeout(applyVB,250));
function go(i){cur=(i+N)%N;tourId++;folded=false;if(window.__z!==5)setZ(5);else land();setTab('photo');}
$('#prev').onclick=()=>go(cur-1);$('#next').onclick=()=>go(cur+1);
addEventListener('keydown',e=>{if(!$('#lb').hidden){if(e.key==='Escape')$('#lb').hidden=true;return;}if(e.key==='ArrowLeft')go(cur-1);if(e.key==='ArrowRight')go(cur+1);});
const block=o=>'<div lang="zh">'+o.zh+'</div><div class="en" lang="en">'+o.en+'</div>';
function render(){
  const p=P[cur];
  $('#street').style.backgroundImage='url('+p.img+')';$('#hero').src=p.img;$('#hero').alt=p.title.en;
  $('#count').textContent=p.no+' / '+N;
  $('#phead').innerHTML='<span class="no">'+p.no+' / '+N+'</span><span class="ct">'+D.place.zh+' · '+D.place.en+'</span><h2 lang="zh">'+p.title.zh+'</h2><div class="en" lang="en">'+p.title.en+'</div>';
  let h='';
  if(tab==='photo'){
    h+='<img class="ph" id="ph" src="'+p.img+'" alt="'+p.title.en+'">';
    h+='<div class="chips">'+p.chips.map(c=>'<span>'+c.zh+' '+c.en+'</span>').join('')+'</div>';
    for(const k of ['style','feat','era']){const s=p[k];h+='<h3>'+s.h.zh+' · '+s.h.en+'</h3>'+block(s);}
    h+='<div class="note">'+block(p.note)+'</div>';
  }else if(tab==='intro'){
    h+='<h3>'+D.intro.h.zh+' · '+D.intro.h.en+'</h3><div class="note">'+block(D.intro.lead)+'</div>';
    for(const it of D.intro.items){h+='<div style="margin:10px 0">'+block(it)+'</div>';}
  }else{
    h+='<div class="grid">'+P.map((q,i)=>'<button class="th'+(i===cur?' cur':'')+'" data-i="'+i+'" aria-label="'+q.no+' '+q.title.zh+'" style="background-image:url('+q.img+')"><b>'+q.no+'</b></button>').join('')+'</div>';
  }
  $('#body').innerHTML=h;$('#body').scrollTop=0;
  const ph=$('#ph');if(ph)ph.onclick=()=>{$('#lbimg').src=p.img;$('#lb').hidden=false;};
  document.querySelectorAll('.th').forEach(b=>b.onclick=()=>go(+b.dataset.i));
}
$('#hero').onclick=()=>{$('#lbimg').src=P[cur].img;$('#lb').hidden=false;};
$('#lbclose').onclick=()=>$('#lb').hidden=true;$('#lb').onclick=e=>{if(e.target.id==='lb')$('#lb').hidden=true;};
const ex=new URLSearchParams(location.search);
if(ex.has('p'))cur=Math.max(0,Math.min(N-1,+ex.get('p')-1));
window.__init=false;const zq=ex.has('z')?+ex.get('z'):null;
if(zq===null&&!ex.has('p')&&!ex.has('t')){folded=true;setZ(0,true);}else setZ(zq===null?5:zq,true,10);if(ex.has('t'))tab=ex.get('t');setTab(tab);
setTimeout(()=>{window.__init=true;document.body.classList.remove('init');if(zq===null&&!ex.has('p')&&!ex.has('t'))flyTour();},350);
window.__app=true;
if(window.__zq&&window.__zq.length){const z=window.__zq[window.__zq.length-1];window.__zq.length=0;tourId++;folded=z<5;setZ(z);}
else if(window.__flyq){window.__flyq=false;flyTour();}
})();
