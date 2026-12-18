const $ = selector => document.querySelector(selector);
const categories = {all:'الكل', k:'المطابخ', b:'غرف النوم', w:'غرف الملابس', f:'الأثاث'};
const byId = id => designs.find(item => item.id === Number(id));
const pad = n => String(n).padStart(2,'0');
const image = (p, n = p.cover) => 'images/' + p.photos[n] + '.jpg';
const url = p => 'design.html?id=' + p.id;
const icon = name => `<svg viewBox="0 0 24 24" class="icon" aria-hidden="true">${icons[name]}</svg>`;
const motion = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 550;

document.querySelectorAll('[data-icon]').forEach(el => el.innerHTML = icon(el.dataset.icon));

function menu(open) {
  $('#nav').classList.toggle('open',open);
  $('#toggle').setAttribute('aria-expanded',open);
  $('#toggle').innerHTML = icon(open ? 'x':'menu');
}
$('#toggle').onclick = () => menu(!$('#nav').classList.contains('open'));
document.addEventListener('click',e => {
  if ($('#nav').classList.contains('open') && !e.target.closest('#toggle')) menu(false);
});
document.addEventListener('keydown',e => { if(e.key === 'Escape') menu(false); });

let favorites = [];
function readSaved() {
  try { favorites = JSON.parse(localStorage.getItem('barko-favorites') || '[]'); } catch {}
}
readSaved();
function heart(p) {
  return `<button class="heart" data-save="${p.id}" aria-label="حفظ ${p.title}" aria-pressed="${favorites.includes(p.id)}">${icon('heart')}</button>`;
}
function refreshSaved() {
  document.querySelectorAll('[data-save]').forEach(btn => {
    btn.setAttribute('aria-pressed', favorites.includes(Number(btn.dataset.save)));
  });
  $('#saved').classList.toggle('marked', favorites.length > 0);
}
window.addEventListener('pageshow',()=>{ readSaved(); refreshSaved(); });
document.addEventListener('click',e => {
  const btn = e.target.closest('[data-save]');
  if(!btn) return;
  const id = Number(btn.dataset.save);
  if (favorites.includes(id)) favorites = favorites.filter(n => n !== id);
  else favorites.unshift(id);
  try { localStorage.setItem('barko-favorites',JSON.stringify(favorites)); } catch {}
  refreshSaved();
  if ($('#explore').open) showList();
});

function card(p) {
  const album = p.photos.length > 1;
  return `<article class="card">
    <a href="${url(p)}">
      <div class="cover">
        <img loading="lazy" src="${image(p)}" alt="${p.title}، ${p.colors}">
        <span class="media-type">${album ? icon('layers')+' '+p.photos.length : icon('play')+' ريل'}</span>
      </div>
      <div class="card-title"><h3>${p.title}</h3>${icon('arrow-up-left')}</div>
      <small>${categories[p.kind]} <i></i> <bdi>B–${pad(p.id)}</bdi></small>
    </a>
    ${heart(p)}
  </article>`;
}

const panel = $('#explore');
const query = $('#query');
function normalize(text) {
  return text.toLowerCase().replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').replace(/[ـً-ْ\s\-–]/g,'')
    .replace(/[٠-٩]/g,n=>'٠١٢٣٤٥٦٧٨٩'.indexOf(n));
}
function showList() {
  const saved = query.hidden;
  const value = normalize(query.value);
  const items = saved ? favorites.map(byId).filter(Boolean) : designs.filter(p =>
    normalize([p.title,p.colors,categories[p.kind],p.description,'B'+pad(p.id)].join(' ')).includes(value));
  $('.panel-list').innerHTML = items.map(p => `
    <div class="result">
      <a href="${url(p)}"><img src="${image(p)}" alt="" loading="lazy">
        <span>${p.title}<small>${categories[p.kind]} · <bdi>B–${pad(p.id)}</bdi></small></span></a>${heart(p)}
    </div>`).join('') || `<p>${saved?'اضغط على القلب لحفظ التصاميم هنا.':'ما لقينا تصميم بهذا الاسم. جرّب لون أو رقم التصميم.'}</p>`;
}
function openPanel(saved) {
  query.hidden = saved;
  query.value = '';
  $('#panel-title').textContent = saved ? 'المفضلة' : 'ابحث عن تصميم';
  showList();
  panel.showModal();
  panel.scrollTop = 0;
  if(!saved) query.focus();
}
query.oninput = showList;
$('#find').onclick = () => openPanel(false);
$('#saved').onclick = () => openPanel(true);
panel.onclick = e => {if(e.target === panel && (e.clientX < panel.getBoundingClientRect().left || e.clientX > panel.getBoundingClientRect().right)) panel.close()};
document.querySelectorAll('dialog .close').forEach(btn => btn.onclick = () => btn.closest('dialog').close());

