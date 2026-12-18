const featured = [22, 26, 40, 25, 38].map(byId);
const captions = {
  22:'واجهات مخدّدة وإضاءة دافئة على طول المطبخ.',
  26:'جزيرة في الوسط، ومساحة تجمع التحضير والضيافة.',
  40:'أخضر هادئ مع سطح بلون العسل، بتفاصيل مستوحاة من الطبيعة.',
  25:'درجات لؤلؤية وخزانة لامعة تقابلها تسريحة بمرآة مضاءة.',
  38:'واجهات حجرية داكنة يمرّ بينها خط من الضوء.'
};
$('#featured .swiper-wrapper').innerHTML = featured.map((p,i) => `
  <div class="swiper-slide">
    <picture>
      ${p.id===22?'<source media="(max-width: 600px)" srcset="images/b22-02.jpg">':''}
      <img class="hero-photo" src="${image(p)}" alt="${p.title}" ${i?'loading="lazy"':'fetchpriority="high"'}>
    </picture>
    <div class="wrap intro">
      <div class="eyebrow">${p.kind==='k'?'مطابخ تركية':'غرف نوم تركية'}</div>
      <${i?'h2':'h1'}>${p.title}</${i?'h2':'h1'}>
      <p>${captions[p.id]}</p>
      <a href="${url(p)}" class="discover">اكتشف التصميم ${icon('arrow-left')}</a>
    </div>
  </div>`).join('');
$('#length').textContent = pad(featured.length);
const compact = matchMedia('(max-width:600px)');
function setPhotoLink(){
  $('#featured .discover').href = url(featured[0]) + (compact.matches ? '&photo=2' : '');
}
compact.addEventListener('change',setPhotoLink);
setPhotoLink();
const hero = new Swiper('#featured',{
  effect:'fade', fadeEffect:{crossFade:true}, rewind:true, speed:motion,
  grabCursor:true,
  navigation:{nextEl:'#forward',prevEl:'#back'},
  on:{slideChange(swiper) {
    const n=swiper.activeIndex+1;
    $('#number').textContent=pad(n);
    $('.track i').style.width=(n/featured.length*100)+'%';
  }}
});
hero.on('click',(slider,event)=>{
  if(!event.target.closest('a')) slider.slides[slider.activeIndex].querySelector('a').click();
});
document.addEventListener('keydown',e=>{
  if(panel.open || $('#featured').getBoundingClientRect().bottom < innerHeight/3) return;
  if(e.key==='ArrowLeft') hero.slideNext();
  if(e.key==='ArrowRight') hero.slidePrev();
});

const first = [26,25,40,38,17,45,21,27,22,47,44,34,39,24,15,36,48,23,33,49,41,46,51,37];
const ordered = [...first.map(byId),...designs.filter(p=>!first.includes(p.id))];
let params = new URLSearchParams(location.search);
const requestedGroup = history.state?.kind || params.get('group');
let kind = Object.keys(categories).includes(requestedGroup) ? requestedGroup : 'all';
const more = $('#more');
let count = Number(history.state?.count) || 9;
$('.filters').innerHTML = Object.keys(categories).map(key =>
  `<button data-kind="${key}">${categories[key]}</button>`).join('');
function showCatalog(){
  const items=ordered.filter(p=>kind==='all'||p.kind===kind);
  document.querySelectorAll('[data-kind]').forEach(btn=>btn.setAttribute('aria-pressed',btn.dataset.kind===kind));
  $('#results').innerHTML=items.slice(0,count).map(card).join('');
  more.hidden=count>=items.length;
  history.replaceState({count,kind},'',location.href);
}
$('.filters').onclick=e=>{
  const btn=e.target.closest('[data-kind]');
  if(!btn) return;
  kind=btn.dataset.kind;
  count=9;
  const link=new URL(location.href);
  if(kind==='all') link.searchParams.delete('group');
  else link.searchParams.set('group',kind);
  link.hash='collection';
  if(location.protocol !== 'file:') history.replaceState({count},'',link);
  showCatalog();
};
more.onclick=()=>{
  count+=9;
  showCatalog();
};
showCatalog();
window.addEventListener('load',()=>hero.update());

