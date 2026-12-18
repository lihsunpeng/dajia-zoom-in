(async function(){
const $=s=>document.querySelector(s);
const D=await fetch('data/photos.json?v=3').then(r=>r.json());
const P=D.photos,N=P.length;let cur=0,tab='photo';
const map=$('#map'),pin=$('#pin');
const PIN={lon:120.62,lat:24.35};
const ZS=[{s:1.0},{s:3.2},{s:14}];
function layout(){
  map.dataset.js='1';
  const vw=Math.max(innerWidth||0,document.documentElement.clientWidth||0),vh=Math.max(innerHeight||0,document.documentElement.clientHeight||0,(window.visualViewport&&visualViewport.height)||0);const mw=Math.max(vw,vh*2),mh=mw/2;
  map.style.width=mw+'px';map.style.height=mh+'px';
  const px=(PIN.lon+180)/360*mw,py=(90-PIN.lat)/180*mh;
  const cx=vw>760&&!document.body.classList.contains('cardhide')?(vw-394)/2:vw/2,cy=vh*.48;
  const z=window.__z===undefined?3:window.__z;const sc=z>=3?34:ZS[z].s;
  map.style.transform='translate('+(cx-px*sc)+'px,'+(cy-py*sc)+'px) scale('+sc+')';
  pin.style.left=cx+'px';pin.style.top=cy+'px';
}
let folded=false;const LV=[['地球','Globe'],['亞洲','Asia'],['台灣','Taiwan'],['街屋','Street']];
function syncCard(){const z=window.__z===undefined?3:window.__z;const hide=folded||z<3;document.body.classList.toggle('cardhide',hide);$('#dock').hidden=!hide;$('#docklvl').innerHTML='<span lang="zh">'+LV[z][0]+'</span> <span class="en" lang="en">'+LV[z][1]+'</span>';}
let tourId=0,landT=null,cur3=false;
function setZ(z,keepTour){
  if(!keepTour)tourId++;
  if(z===3&&window.__z===3&&document.body.classList.contains('landed')){folded=false;syncCard();layout();return;}
  clearTimeout(landT);landT=null;
  window.__z=z;
  const fromStreet=document.body.classList.contains('landed');
  if(z===3)folded=false;
  const apply=()=>{
    // during zoom keep the map visible; street photo lands after the zoom finishes
    document.body.className='z'+z+(z===3?' flying':'')+(window.__init?'':' init');
    syncCard();
    if(z===3&&!document.body.classList.contains('cardhide')){document.body.classList.add('cardhide');$('#dock').hidden=false;}
    document.querySelectorAll('#views button').forEach(b=>b.classList.toggle('on',+b.dataset.z===z));
    layout();
    if(z===3){landT=setTimeout(land,window.__init?1900:0);}
  };
  if(fromStreet&&z<3){
    // reveal map at the close street scale first, then zoom out
    document.body.classList.remove('landed');document.body.classList.add('flying');
    const keep=window.__z;window.__z=3;layout();window.__z=keep;
    void map.offsetWidth;requestAnimationFrame(()=>requestAnimationFrame(apply));
  }else apply();
}
function land(){
  landT=null;if(window.__z!==3)return;
  document.body.classList.remove('flying');document.body.classList.add('landed');
  syncCard();layout();
}
function flyTour(){
  const id=++tourId;folded=true;
  const steps=[[0,0],[1,1500],[2,3300],[3,5100]];
  if(window.__z===0&&!document.body.classList.contains('landed')){steps.shift();steps.forEach(s=>s[1]-=300);}
  else setZ(0,true);
  steps.forEach(([z,t])=>{if(t===0&&z===0)return;setTimeout(()=>{if(id!==tourId)return;if(z===3)folded=false;setZ(z,true);},t);});
}
document.querySelectorAll('#views button').forEach(b=>b.onclick=()=>{const z=+b.dataset.z;if(z===0){flyTour();return;}folded=z<3;setZ(z);});
$('#fly').onclick=()=>flyTour();
$('#fold').onclick=()=>{folded=true;syncCard();layout();};
$('#expand').onclick=()=>{tourId++;folded=false;if(window.__z!==3)setZ(3);else{clearTimeout(landT);land();}};
pin.onclick=()=>{tourId++;folded=false;setZ(3);};
document.querySelectorAll('#langs button').forEach(b=>b.onclick=()=>{document.body.dataset.lang=b.dataset.l;document.querySelectorAll('#langs button').forEach(x=>x.classList.toggle('on',x===b));});
document.querySelectorAll('#tabs button').forEach(b=>b.onclick=()=>setTab(b.dataset.t));
function setTab(t){tab=t;document.querySelectorAll('#tabs button').forEach(x=>x.classList.toggle('on',x.dataset.t===t));render();}
addEventListener('resize',layout);addEventListener('orientationchange',()=>setTimeout(layout,250));if(window.visualViewport)visualViewport.addEventListener('resize',layout);addEventListener('load',layout);addEventListener('pageshow',layout);
function go(i){cur=(i+N)%N;tourId++;folded=false;if(window.__z!==3)setZ(3);else{if(!landT)land();}setTab('photo');}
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
if(zq===null&&!ex.has('p')&&!ex.has('t')){folded=true;setZ(0,true);}else setZ(zq===null?3:zq,true);if(ex.has('t'))tab=ex.get('t');setTab(tab);
setTimeout(()=>{window.__init=true;document.body.classList.remove('init');if(zq===null&&!ex.has('p')&&!ex.has('t'))flyTour();},350);
window.__app=true;
if(window.__zq&&window.__zq.length){const z=window.__zq[window.__zq.length-1];window.__zq.length=0;if(z===0)flyTour();else{tourId++;folded=z<3;setZ(z);}}
else if(window.__flyq){window.__flyq=false;flyTour();}
})();
