(async function(){
const $=s=>document.querySelector(s);
const D=await fetch('data/photos.json?v=1.0').then(r=>r.json());
const P=D.photos,N=P.length;let cur=0,tab='photo';
const map=$('#map'),pin=$('#pin');
const PIN={lon:120.62,lat:24.35};
const ZS=[{s:1.0},{s:3.2},{s:14}];
function layout(){
  const vw=innerWidth,vh=innerHeight;const mw=Math.max(vw,vh*2),mh=mw/2;
  map.style.width=mw+'px';map.style.height=mh+'px';
  const px=(PIN.lon+180)/360*mw,py=(90-PIN.lat)/180*mh;
  const cx=vw>760?(vw-394)/2:vw/2,cy=vh*.48;
  const z=window.__z===undefined?3:window.__z;const sc=z>=3?14:ZS[z].s;
  map.style.transform='translate('+(cx-px*sc)+'px,'+(cy-py*sc)+'px) scale('+sc+')';
  pin.style.left=cx+'px';pin.style.top=cy+'px';
}
function setZ(z){window.__z=z;document.body.className='z'+z+(window.__init?'':' init');document.querySelectorAll('#views button').forEach(b=>b.classList.toggle('on',+b.dataset.z===z));layout();}
document.querySelectorAll('#views button').forEach(b=>b.onclick=()=>setZ(+b.dataset.z));
document.querySelectorAll('#langs button').forEach(b=>b.onclick=()=>{document.body.dataset.lang=b.dataset.l;document.querySelectorAll('#langs button').forEach(x=>x.classList.toggle('on',x===b));});
document.querySelectorAll('#tabs button').forEach(b=>b.onclick=()=>setTab(b.dataset.t));
function setTab(t){tab=t;document.querySelectorAll('#tabs button').forEach(x=>x.classList.toggle('on',x.dataset.t===t));render();}
addEventListener('resize',layout);
function go(i){cur=(i+N)%N;if(window.__z!==3)setZ(3);setTab('photo');}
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
window.__init=false;setZ(ex.has('z')?+ex.get('z'):3);if(ex.has('t'))tab=ex.get('t');setTab(tab);
setTimeout(()=>{window.__init=true;document.body.classList.remove('init');},300);
})();
