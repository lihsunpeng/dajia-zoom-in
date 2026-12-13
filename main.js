(async function(){
const $=s=>document.querySelector(s);
const D=await fetch('data/photos.json?v=0.1').then(r=>r.json());
const P=D.photos;let cur=0,tab='photo';
const stage=$('#stage'),map=$('#map'),pin=$('#pin');
const PIN={lon:120.62,lat:24.35};
const ZS=[{s:1.0,txt:'globe'},{s:3.2},{s:14}];
function layout(){
  const vw=innerWidth,vh=innerHeight;const mw=Math.max(vw,vh*2)*1.0,mh=mw/2;
  map.style.width=mw+'px';map.style.height=mh+'px';
  const px=(PIN.lon+180)/360*mw,py=(90-PIN.lat)/180*mh;
  const cx=innerWidth>760?(vw-394)/2:vw/2,cy=vh*.48;
  const z=window.__z===undefined?3:window.__z;
  const sc=z>=3?14:ZS[z].s;
  const tx=cx-px*sc,ty=cy-py*sc;
  map.style.transform='translate('+tx+'px,'+ty+'px) scale('+sc+')';
  pin.style.left=cx+'px';pin.style.top=cy+'px';
}
function setZ(z){window.__z=z;document.body.className='z'+z+(window.__init?'':' init');document.querySelectorAll('#views button').forEach(b=>b.classList.toggle('on',+b.dataset.z===z));layout();}
document.querySelectorAll('#views button').forEach(b=>b.onclick=()=>setZ(+b.dataset.z));
document.querySelectorAll('#langs button').forEach(b=>b.onclick=()=>{document.body.dataset.lang=b.dataset.l;document.querySelectorAll('#langs button').forEach(x=>x.classList.toggle('on',x===b));});
document.querySelectorAll('#tabs button').forEach(b=>b.onclick=()=>{tab=b.dataset.t;document.querySelectorAll('#tabs button').forEach(x=>x.classList.toggle('on',x===b));render();});
addEventListener('resize',layout);
const T=(o)=>'<span lang="zh">'+o.zh+'</span><span class="en" lang="en">'+o.en+'</span>';
const block=(o,tag)=>'<div lang="zh">'+o.zh+'</div><div class="en" lang="en">'+o.en+'</div>';
function render(){
  const p=P[cur];
  $('#street').style.backgroundImage='url('+p.img+')';$('#hero').src=p.img;
  $('#phead').innerHTML='<span class="no">'+p.no+'/20</span><span class="ct">'+D.place.zh+' · '+D.place.en+'</span><h2 lang="zh">'+p.title.zh+'</h2><div class="en" lang="en">'+p.title.en+'</div>';
  let h='';
  if(tab==='photo'){
    h+='<img class="ph" id="ph" src="'+p.img+'" alt="'+p.title.zh+'">';
    h+='<div class="chips">'+p.chips.map(c=>'<span>'+c.zh+' '+c.en+'</span>').join('')+'</div>';
    for(const k of ['style','feat','era']){const s=p[k];h+='<h3>'+s.h.zh+' · '+s.h.en+'</h3>'+block(s,'p');}
    h+='<div class="note">'+block(p.note)+'</div>';
  }else if(tab==='intro'){
    h+='<h3>'+D.intro.h.zh+' · '+D.intro.h.en+'</h3>';
    for(const it of D.intro.items){h+='<div style="margin:8px 0">'+block(it)+'</div>';}
    h+='<div class="note">'+block(D.intro.note)+'</div>';
  }else{
    h+='<div class="grid">';
    for(let i=0;i<20;i++){const q=P.find(x=>x.no===i+1);h+=q?'<div class="on" style="background-image:url('+q.img+')"></div>':'<div>'+(i+1)+'</div>';}
    h+='</div><div class="note">'+block(D.restNote)+'</div>';
  }
  $('#body').innerHTML=h;$('#body').scrollTop=0;
  const ph=$('#ph');if(ph)ph.onclick=()=>{$('#lbimg').src=p.img;$('#lb').hidden=false;};
}
$('#lbclose').onclick=()=>$('#lb').hidden=true;$('#lb').onclick=e=>{if(e.target.id==='lb')$('#lb').hidden=true;};
const ex=new URLSearchParams(location.search);
window.__init=false;setZ(ex.has('z')?+ex.get('z'):3);render();setTimeout(()=>{window.__init=true;document.body.classList.remove('init');},300);
})();
