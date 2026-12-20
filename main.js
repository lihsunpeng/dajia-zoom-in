(async function(){
const $=s=>document.querySelector(s);
const V='10';
const D=await fetch('data/photos.json?v='+V).then(r=>r.json());
const P=D.photos,N=P.length;let cur=0,tab='photo';
const PIN=[120.6232,24.3486]; // 大甲 順天路・鎮瀾宮周邊
const LV=[
 ['地球','Globe','從太空看地球','Earth from space'],
 ['亞洲','Asia','東亞海岸線','East Asia coastline'],
 ['台灣島','Taiwan','台灣島輪廓線','Taiwan island outline'],
 ['台中市','Taichung City','台中市範圍','Taichung City boundary'],
 ['大甲區','Dajia District','大甲區・順天路／鎮瀾宮周邊','Dajia District · Shuntian Rd / Zhenlan Temple'],
 ['街屋','Street','順天路・文武路百年街屋','Century-old shophouses on Shuntian & Wenwu Rd']];
let map=null,marker=null,mapReady=false,pending=null;
const style=await fetch('data/style.json?v='+V).then(r=>r.json()).catch(()=>null);
if(style){const base=new URL('.',location.href).href;const nm={world:'world',twisland:'taiwan_island',twcounty:'tw_counties',tctown:'taichung_towns',route:'route'};
  for(const k in nm){if(style.sources[k])style.sources[k].data=base+'data/'+nm[k]+'.json?v='+V;}}
const isPhone=()=>innerWidth<=760;
const ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
function pad(z){
  const top=Math.ceil($('#top').getBoundingClientRect().bottom)+8;
  if(isPhone())return {top:top+30,bottom:34,left:6,right:6};
  const cardOpen=z===5&&!folded;
  return {top:Math.min(top,170)+36,bottom:36,left:24,right:cardOpen?394:24};
}
function view(z){
  const ph=isPhone(), short=ph&&innerHeight<720;
  // MapLibre 512px tiles: zoom ~1 lower than 256px raster
  const Vw=[
    {center:ph?[114,18]:[112,16],zoom:ph?(short?1.15:1.4):2.05,pitch:0},
    {center:ph?[118,24]:[118,22],zoom:ph?(short?2.05:2.35):3.05,pitch:0},
    {center:[120.95,ph?(short?23.55:23.62):23.55],zoom:ph?(short?6.25:6.8):7.2},
    {center:[120.80,ph?(short?24.02:24.08):24.16],zoom:ph?(short?8.1:8.55):9.0},
    {center:[120.636,ph?(short?24.335:24.345):24.37],zoom:ph?(short?10.7:11.15):11.5},
    {center:[120.6232,24.3486],zoom:ph?15.2:15.8,pitch:ph?0:40}
  ];
  return Vw[Math.max(0,Math.min(5,z))];
}
function initMap(){
  if(!style||!window.maplibregl)return;
  try{
    map=new maplibregl.Map({container:'map',style,center:view(0).center,zoom:view(0).zoom,attributionControl:{compact:true},dragRotate:false,pitchWithRotate:false,touchPitch:false,maxZoom:18,minZoom:0,fadeDuration:300,canvasContextAttributes:{antialias:true}});
  }catch(e){console.warn('map init failed',e);map=null;return;}
  window.__map=map;
  map.touchZoomRotate&&map.touchZoomRotate.disableRotation();
  map.on('error',e=>{const m=e&&e.error&&e.error.message||'';if(/style|glyph/i.test(m))console.warn('map:',m);});
  map.on('load',()=>{const a=document.querySelector('.maplibregl-ctrl-attrib');if(a){a.classList.remove('maplibregl-compact-show');a.removeAttribute('open');}});
  map.on('style.load',()=>{
    try{map.setProjection({type:'globe'});}catch(e){}
    mapReady=true;
    const el=document.createElement('div');el.className='djpin';el.innerHTML='<span class="pulse"></span><i></i><b><span lang="zh">大甲</span> <span class="en" lang="en">Dajia</span></b>';
    el.onclick=ev=>{ev.stopPropagation();openStreet();};
    marker=new maplibregl.Marker({element:el,anchor:'bottom'}).setLngLat(PIN).addTo(map);
    const lab=(ll,cls,zh,en)=>{const d=document.createElement('div');d.className='lbl '+cls;d.innerHTML='<span lang="zh">'+zh+'</span><small lang="en">'+en+'</small>';new maplibregl.Marker({element:d,anchor:'center'}).setLngLat(ll).addTo(map);return d;};
    const lt=lab([120.98,24.17],'tc','台中市','Taichung City');
    const ld=lab([120.672,24.414],'dj','大甲區','Dajia District');
    const upd=()=>{const z=map.getZoom();
      lt.style.display=(z>=7.2&&z<=11.2)?'':'none';
      ld.style.display=(z>=11.3&&z<14.6)?'':'none';
      el.style.display=z>=2.6?'':'none';el.classList.toggle('far',z<6.2);
      // route only meaningful on globe / asia
      for(const id of ['route-glow','route-line']){if(map.getLayer(id))map.setPaintProperty(id,'line-opacity',z<3.4?(id==='route-glow'?.55:.95):Math.max(0,.95-(z-3.4)*1.2));}
    };
    map.on('zoom',upd);upd();
    applyLang();
    if(pending){const p=pending;pending=null;p();}
    window.__mapReady=true;
  });
}
initMap();
function moveTo(z,dur){
  if(!map)return;
  const go=()=>{const v=view(z);const pd=pad(z);
    if(v.bounds){const cam=map.cameraForBounds(v.bounds,{padding:pd});
      map.flyTo({center:cam.center,zoom:cam.zoom,pitch:0,bearing:0,padding:pd,duration:dur,easing:ease,curve:1.32,essential:true});return;}
    map.flyTo({center:v.center,zoom:v.zoom,pitch:v.pitch||0,bearing:0,padding:pd,duration:dur,easing:ease,curve:1.32,essential:true});};
  if(mapReady)go();else pending=go;
}
let folded=false;
function syncCard(){const z=window.__z===undefined?5:window.__z;const hide=folded||z<5;document.body.classList.toggle('cardhide',hide);
  $('#dock').hidden=true;
  const L=LV[z];
  $('#stagelabel').innerHTML='<b><span lang="zh">'+L[0]+'</span> <span class="en" lang="en">'+L[1]+'</span></b><small><span lang="zh">'+L[2]+'</span><span class="sep"> · </span><span class="en" lang="en">'+L[3]+'</span></small><span class="steps">'+[0,1,2,3,4,5].map(i=>'<i class="'+(i<=z?'on':'')+'"></i>').join('')+'</span>';
  $('#stagelabel').style.opacity=(z===5&&document.body.classList.contains('landed'))?'0':'';
}
let tourId=0,timers=[],landT=null;
function clearTour(){timers.forEach(clearTimeout);timers=[];}
function setZ(z,keepTour,dur){
  if(!keepTour){tourId++;clearTour();}
  clearTimeout(landT);
  window.__z=z;
  const lang=document.body.dataset.lang||'both';
  document.body.className='z'+z+(z===5?' flying':'')+(window.__init?'':' init');
  document.body.dataset.lang=lang;
  document.documentElement.style.setProperty('--hdrb',Math.ceil($('#top').getBoundingClientRect().bottom)+'px');
  syncCard();
  document.querySelectorAll('#views button').forEach(b=>b.classList.toggle('on',+b.dataset.z===z));
  const d=dur===undefined?(window.__init?2800:0):dur;
  if(z===5)folded=(d>0); // keep the card hidden while flying into the street; land() reveals it
  syncCard();
  moveTo(z,d);
  if(z===5)landT=setTimeout(land,d+250);
}
function land(){landT=null;if(window.__z!==5)return;folded=false;document.body.classList.remove('flying');document.body.classList.add('landed');syncCard();}
const FLY=3000,HOLD=1100;
function flyTour(){
  const id=++tourId;clearTour();folded=true;
  const atGlobe=window.__z===0&&!document.body.classList.contains('landed');
  if(!atGlobe){
    // pull back to globe first, then descend
    window.__z=0;setZ(0,true,2600);
  }else setZ(0,true,600);
  const first=atGlobe?2600:4200;
  [1,2,3,4,5].forEach((z,i)=>{
    timers.push(setTimeout(()=>{if(id!==tourId)return;setZ(z,true,z===5?2600:FLY);},first+i*(FLY+HOLD)));
  });
}
function openStreet(){tourId++;clearTour();folded=false;setZ(5);}
document.querySelectorAll('#views button').forEach(b=>b.onclick=()=>{const z=+b.dataset.z;if(z===0){flyTour();return;}if(z===5){openStreet();return;}tourId++;clearTour();folded=true;setZ(z);});
$('#fly').onclick=()=>flyTour();
$('#fold').onclick=()=>{folded=true;syncCard();};
$('#tomap').onclick=()=>{tourId++;clearTour();folded=true;setZ(4);};
$('#expand').onclick=()=>openStreet();
function setLang(l){document.body.dataset.lang=l;document.querySelectorAll('#langs button').forEach(x=>x.classList.toggle('on',x.dataset.l===l));syncCard();applyLang();}
document.querySelectorAll('#langs button').forEach(b=>b.onclick=()=>setLang(b.dataset.l));
function applyLang(){
  if(!map||!mapReady)return;
  const l=document.body.dataset.lang;
  const zh=['coalesce',['get','name:zh-Hant'],['get','name:zh'],['get','name']];
  const en=['coalesce',['get','name:en'],['get','name:latin'],['get','name']];
  const both=['concat',zh,['case',['all',['has','name:en'],['!=',['get','name:en'],zh]],['concat',' ',['get','name:en']],''],' '];
  const f=l==='zh'?zh:l==='en'?en:['concat',zh,['case',['all',['has','name:en'],['!=',['get','name:en'],zh]],['concat',' ',['get','name:en']],''],' '];
  map.getStyle().layers.forEach(ly=>{if(ly.type==='symbol'&&ly.layout&&ly.layout['text-field']&&/^(label_|highway-name|water_name|waterway_line)/.test(ly.id)){try{map.setLayoutProperty(ly.id,'text-field',l==='both'?['concat',zh,['case',['all',['has','name:en'],['!=',['get','name:en'],zh]],['concat','\n',['get','name:en']],'']]:f);}catch(e){}}});
}
document.querySelectorAll('#tabs button').forEach(b=>b.onclick=()=>setTab(b.dataset.t));
function setTab(t){tab=t;document.querySelectorAll('#tabs button').forEach(x=>x.classList.toggle('on',x.dataset.t===t));render();}
let rz=null;addEventListener('resize',()=>{clearTimeout(rz);rz=setTimeout(()=>{if(map){map.resize();const z=window.__z;if(z!==undefined&&!timers.length)moveTo(z,0);}},200);});
if(window.visualViewport)visualViewport.addEventListener('resize',()=>{if(map)map.resize();});
function go(i){cur=(i+N)%N;tourId++;clearTour();folded=false;if(window.__z!==5)setZ(5);else land();setTab('photo');}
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
const autoTour=zq===null&&!ex.has('p')&&!ex.has('t');
if(autoTour){folded=true;setZ(0,true,0);}else setZ(zq===null?5:zq,true,0);
if(ex.has('t'))tab=ex.get('t');setTab(tab);
// wait for the globe style before starting the cinematic descent
(function start(){
  const t0=performance.now();
  (function wait(){
    if((mapReady&&map&&map.loaded())||performance.now()-t0>6000||!map){
      window.__init=true;document.body.classList.remove('init');
      if(autoTour)flyTour();else moveTo(window.__z,0);
      applyLang();
      window.__app=true;
      if(window.__zq&&window.__zq.length){const z=window.__zq[window.__zq.length-1];window.__zq.length=0;if(z===0)flyTour();else if(z===5)openStreet();else{tourId++;clearTour();folded=true;setZ(z);}}
      else if(window.__flyq){window.__flyq=false;flyTour();}
    } else setTimeout(wait,120);
  })();
})();
})();
