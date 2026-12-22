const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)];
const nav=$('nav'),menu=$('#menu'),scene=$('.scene'),thumbs=all('.thumbs button'),shots=all('#shots button');
const viewer=$('#viewer'),video=$('#viewer video'),photo=$('#photo'),caption=$('#caption');
let slide=0,current=0;
const wrap=(i,size)=>(i+size)%size;
const feature=$('video.feature');
if(feature){
  const moments=all('.moments a');
  const language=$('a.lang'), alternate=language.href;
  const start=a=>Number(a.dataset.time);
  let selected;
  function highlight(){
    const active=moments.filter(a=>start(a)<=feature.currentTime).pop();
    if(active===selected)return;
    selected?.removeAttribute('aria-current');
    active?.setAttribute('aria-current','time');
    selected=active;
  }
  function jump(autoplay){
    const param=new URL(location.href).searchParams.get('t');
    const link=moments.find(a=>a.dataset.time===param);
    language.href=alternate+(link?link.search:'');
    const seconds=link?start(link):0;
    if(seconds || feature.readyState || autoplay){
      if(!feature.readyState)feature.preload='auto';
      feature.currentTime=seconds;
    }
    highlight();
    if(autoplay){
      if(feature.getBoundingClientRect().top<$('header').offsetHeight)
        feature.scrollIntoView({block:'start'});
      feature.play().catch(()=>{ /* Native controls remain available. */ });
    }
  }
  for(const a of moments)a.addEventListener('click',e=>{
    if(e.button!==0||e.ctrlKey||e.shiftKey||e.altKey||e.metaKey)return;
    e.preventDefault();
    if(location.href!==a.href)history.pushState(null,'',a.href);
    jump(true);
  });
  feature.addEventListener('timeupdate',highlight);
  feature.addEventListener('seeked',highlight);
  window.addEventListener('popstate',()=>jump(false));
  jump(false);
}
function menuOpen(open){
  nav.classList.toggle('open',open);
  menu.setAttribute('aria-expanded',open);
}
menu.onclick=()=>menuOpen(!nav.classList.contains('open'));
document.addEventListener('click',e=>{if(!menu.contains(e.target))menuOpen(false)});
const links=all('nav a[href^="#"]');
function position(){
  const active=links.filter(a=>$(a.hash).getBoundingClientRect().top<=window.innerHeight*.36).pop();
  for(const a of links)a.classList.toggle('active',a===active);
}
if(links.length){position();addEventListener('scroll',position,{passive:true})}
function changeSlide(index){
  slide=wrap(index,thumbs.length);
  const src=shots[slide].querySelector('img');
  scene.dataset.slide=slide;
  const hero=$('.scene-img');
  hero.srcset=src.srcset;hero.src=src.src;hero.alt=src.alt;
  thumbs.forEach((b,i)=>b.setAttribute('aria-pressed',i===slide));
}
thumbs.forEach((b,i)=>b.onclick=()=>changeSlide(i));
if(scene){
  $('.hero .prev').onclick=()=>changeSlide(slide-1);
  $('.hero .next').onclick=()=>changeSlide(slide+1);
}
function toggleGallery(film){
  $('#shots').hidden=film;$('#films').hidden=!film;
  $('#photos').setAttribute('aria-pressed',!film);
  $('#videos').setAttribute('aria-pressed',film);
}
if($('#films')){
  $('#videos').onclick=()=>toggleGallery(true);
  $('#photos').onclick=()=>toggleGallery(false);
}
function showImage(index){
  current=wrap(index,shots.length);
  const button=shots[current],img=button.querySelector('img');
  photo.src=img.src;photo.alt=img.alt;
  photo.hidden=false;video.hidden=true;$('#viewer .arrows').hidden=false;
  caption.textContent=button.querySelector('span').textContent+'  ·  '+(current+1)+' / '+shots.length;
  if(!viewer.open)viewer.showModal();
}
all('[data-open]').forEach(b=>b.onclick=()=>showImage(Number(b.dataset.open)));
$('#viewer .prev').onclick=()=>showImage(current-1);
$('#viewer .next').onclick=()=>showImage(current+1);
all('[data-film]').forEach(b=>b.onclick=e=>{
  if(e.button!==0||e.ctrlKey||e.shiftKey||e.altKey||e.metaKey||!viewer.showModal)return;
  const film=$('#films [data-film="'+b.dataset.film+'"]');
  if(!film)return;
  e.preventDefault();
  photo.hidden=true;video.hidden=false;$('#viewer .arrows').hidden=true;
  caption.textContent=film.querySelector('span').textContent;
  video.poster=film.querySelector('img').src;
  video.src=film.dataset.src;
  viewer.showModal();
  video.play().catch(()=>{});
});
$('.close').onclick=()=>viewer.close();
viewer.onclick=e=>{if(e.target===viewer)viewer.close()};
viewer.onclose=()=>{if(video.hasAttribute('src')){video.pause();video.removeAttribute('src');video.load()}};
document.addEventListener('keydown',e=>{
  if(e.key==='Escape')menuOpen(false);
  if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
  const d=e.key==='ArrowLeft'?-1:1;
  if(viewer.open){if(!photo.hidden)showImage(current+d)}
  else if($('.slider')?.contains(document.activeElement))changeSlide(slide+d);
});
if($('.copy'))$('.copy').onclick=async()=>{
  const text=$('.copy span'),ru=document.documentElement.lang==='ru';
  try{
    await navigator.clipboard.writeText(text.textContent);
    $('.status').textContent=ru?'Адрес скопирован':'Email address copied';
  }catch{
    const r=document.createRange();r.selectNodeContents(text);
    const s=getSelection();s.removeAllRanges();s.addRange(r);
    $('.status').textContent=ru?'Скопируйте выделенный адрес':'Copy the selected email address';
  }
};
