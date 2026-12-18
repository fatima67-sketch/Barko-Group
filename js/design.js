const params = new URLSearchParams(location.search);
const product = byId(params.get('id') || 22);
if (!product) {
  $('main').innerHTML='<div class="wrap missing"><h1>هذا التصميم غير موجود</h1><a class="text-link" href="index.html#collection">العودة إلى المعرض ←</a></div>';
} else {
  display(product);
}
function display(p) {
  const size = p.photos.length;
  const requested = Number(params.get('photo')) - 1;
  const start = p.photos[requested] ? requested : p.cover;
  if(size===1) $('.gallery').classList.add('portrait');
  if([22,23,26,27,31,37,38].includes(p.id)) $('.gallery').classList.add('landscape');
  const code = 'B–'+pad(p.id);
  const types = {k:'مطبخ تركي',b:'غرفة نوم تركية',w:'غرفة ملابس تركية',f:'أثاث تركي'};
  document.title = p.title+' | باركو كروب';
  $('#product-name').textContent=p.title;
  $('#group-link').textContent=categories[p.kind];
  $('#group-link').href='index.html?group='+p.kind+'#collection';

  $('#specs').innerHTML=`
    <div class="spec-title">
      <span class="eyebrow" dir="ltr">${code}</span>${heart(p)}
    </div>
    <h1>${p.title}</h1>
    <p>${p.description}</p>
    <dl>
      <div><dt>التصميم</dt><dd>${types[p.kind]}</dd></div>
      <div><dt>الألوان</dt><dd>${p.colors}</dd></div>
      <div><dt>القياسات</dt><dd>تفصيل حسب مساحتك</dd></div>
    </dl>
    <a class="order" href="#" target="_blank" rel="noopener">${icon('whatsapp')} أريد نفس التصميم</a>
    <a class="original" href="${p.link}" target="_blank" rel="noopener">
      ${icon('instagram')} ${size>1?'المنشور على إنستغرام':'شاهد الريل على إنستغرام'}
    </a>
    <small id="hint"></small>`;

  const photos = p.photos.map((file,i)=>`<div class="swiper-slide">
    <img src="images/${file}.jpg" alt="${p.title}، الصورة ${i+1} من ${size}" ${i===p.cover?'':'loading="lazy"'}>
    </div>`).join('');
  $('#photos .swiper-wrapper').innerHTML = photos;
  $('#viewer .swiper-wrapper').innerHTML = p.photos.map((file,i)=>`
    <div class="swiper-slide"><div class="swiper-zoom-container">
      <img src="images/${file}.jpg" loading="lazy" alt="${p.title}، الصورة ${i+1}">
    </div></div>`).join('');
  if(size > 1) {
    $('#thumbs').innerHTML = p.photos.map((file,i)=>`<button aria-label="عرض الصورة ${i+1}" data-index="${i}"><img src="images/${file}.jpg" alt=""></button>`).join('');
  } else {
    document.querySelectorAll('.previous,.next,.counter,#thumbs').forEach(el=>el.hidden=true);
  }

  function selectSlide(n) {
    if(location.protocol!=='file:' && size>1){
      const current=new URL(location.href);
      current.searchParams.set('photo',n+1);
      history.replaceState(null,'',current);
    }
    const thumb = $('#thumbs [data-index="'+n+'"]');
    document.querySelectorAll('#thumbs button').forEach(b=>b.setAttribute('aria-pressed',b===thumb));
    if(thumb) {
      const row=$('#thumbs');
      row.scrollLeft+=thumb.getBoundingClientRect().left-row.getBoundingClientRect().left+thumb.offsetWidth/2-row.clientWidth/2;
    }
    document.querySelectorAll('.counter').forEach(c=>c.textContent=pad(n+1)+' / '+pad(size));
    const page = p.link + (size>1?'?img_index='+(n+1):'');
    const text = `السلام عليكم باركو، أريد نفس تصميم «${p.title}» (B-${pad(p.id)})${size>1?'، الصورة رقم '+(n+1):''}. ممكن تفاصيل التفصيل والقياسات؟\n${page}`;
    $('.order').href='https://wa.me/9647887833366?text='+encodeURIComponent(text);
    $('.original').href=page;
    $('#hint').textContent=size>1?'رسالة واتساب تتضمّن رقم التصميم والصورة '+(n+1)+' من '+size+'.':'رسالة واتساب تتضمّن رقم التصميم ورابط الريل.';
  }
  const opts = {rewind:true,speed:motion,initialSlide:start,grabCursor:size>1};
  const gallery = new Swiper('#photos',{...opts,
    navigation:{nextEl:$('.gallery .next'),prevEl:$('.gallery .previous')},
    on:{slideChange(s){selectSlide(s.activeIndex);}}
  });
  selectSlide(start);
  $('#thumbs').onclick=e=>{
    const btn=e.target.closest('[data-index]');
    if(btn) gallery.slideTo(Number(btn.dataset.index));
  };

  const zoom = $('.zoom');
  let viewer;
  function enlarge() {
    zoom.showModal();
    const selected = gallery.activeIndex;
    if(!viewer) viewer=new Swiper('#viewer',{...opts,initialSlide:selected,zoom:true,
      navigation:{nextEl:$('.zoom .next'),prevEl:$('.zoom .previous')},
      on:{slideChange(s){
        if(zoom.open) gallery.slideTo(s.activeIndex,0);
      }}
    });
    viewer.update();
    viewer.slideTo(selected,0);
  }
  $('.enlarge').onclick = enlarge;
  gallery.on('click',enlarge);
  zoom.onclose=()=>viewer.zoom.out();
  document.addEventListener('keydown', e=>{
    if(panel.open)return;
    const s=zoom.open?viewer:gallery;
    if(e.key==='ArrowLeft')s.slideNext();
    if(e.key==='ArrowRight')s.slidePrev();
  });

  const related=designs.filter(d=>d.id!==p.id&&d.kind===p.kind)
    .sort((a,b)=>b.photos.length-a.photos.length).slice(0,3);
  $('.related .grid').innerHTML=related.map(card).join('');
}

