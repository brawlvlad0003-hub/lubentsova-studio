const nav = document.querySelector('#nav');
const toggle = document.querySelector('.toggle');
function menu(open) {
  nav.classList.toggle('open', open);
  toggle.setAttribute('aria-expanded', String(open));
  toggle.textContent = open ? 'Закрыть' : 'Меню';
}
toggle.addEventListener('click', () => menu(!nav.classList.contains('open')));
nav.addEventListener('click', () => menu(false));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    menu(false);
    toggle.focus();
  }
});
document.addEventListener('click', event => {
  if (!event.target.closest('header')) menu(false);
});

const search = document.querySelector('#query');
const groups = Array.from(document.querySelectorAll('.prices details'));
const normalize = text => text.toLocaleLowerCase('ru').replaceAll('ё', 'е').replaceAll('эйртач','airtouch').trim();
let previousOpen = null;
search.addEventListener('input', () => {
  const term = normalize(search.value);
  if (term && !previousOpen) previousOpen = groups.map(group => group.open);
  let matches = 0;
  groups.forEach((group, index) => {
    const category = normalize(group.querySelector('summary').textContent);
    let visible = 0;
    for (const row of group.querySelectorAll('li')) {
      row.hidden = !(category + ' ' + normalize(row.textContent)).includes(term);
      if (!row.hidden) visible++;
    }
    group.hidden = visible === 0;
    if (term) group.open = visible > 0;
    else if (previousOpen) group.open = previousOpen[index];
    matches += visible;
  });
  if (!term) previousOpen = null;
  document.querySelector('#result').textContent = term ? (matches ? 'Найдено услуг — ' + matches : 'Совпадений нет. Попробуйте другое название.') : '';
});

const gallery = document.querySelector('#gallery');
const photos = Array.from(gallery.querySelectorAll('.photo'));
const shiftButtons = Array.from(document.querySelectorAll('[data-shift]'));
function currentCard() {
  const left = gallery.getBoundingClientRect().left;
  return photos.reduce((best, photo, index) =>
    Math.abs(photo.getBoundingClientRect().left - left) < Math.abs(photos[best].getBoundingClientRect().left - left) ? index : best, 0);
}
function galleryStatus() {
  document.querySelector('#position').textContent = (currentCard() + 1) + ' / ' + photos.length;
  shiftButtons[0].disabled = gallery.scrollLeft < 2;
  shiftButtons[1].disabled = gallery.scrollLeft + gallery.clientWidth >= gallery.scrollWidth - 2;
}
shiftButtons.forEach(button => button.addEventListener('click', () => {
  const next = photos[Math.max(0,Math.min(photos.length-1,currentCard()+Number(button.dataset.shift)))];
  gallery.scrollBy({left:next.getBoundingClientRect().left-gallery.getBoundingClientRect().left,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
}));
gallery.addEventListener('scroll',galleryStatus,{passive:true});
new ResizeObserver(galleryStatus).observe(gallery);
const viewer = document.querySelector('dialog');
const preview = viewer.querySelector('img');
let active = 0;
function show(index) {
  active = (index + photos.length) % photos.length;
  const img = photos[active].querySelector('img');
  preview.src = img.src;
  preview.alt = img.alt;
  viewer.querySelector('p').textContent = img.alt + ' · ' + (active + 1) + '/' + photos.length;
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) preview.animate([{opacity:.45,transform:'scale(.985)'},{opacity:1,transform:'scale(1)'}],{duration:220});
}
photos.forEach((photo,index) => photo.addEventListener('click', () => {
  show(index);
  viewer.showModal();
}));
viewer.querySelector('.close').addEventListener('click', () => viewer.close());
viewer.addEventListener('click', event => {
  if (event.target === viewer) viewer.close();
  const step = event.target.closest('[data-step]');
  if (step) show(active+Number(step.dataset.step));
});
viewer.addEventListener('keydown',event => {
  if(event.key==='ArrowRight') show(active+1);
  if(event.key==='ArrowLeft') show(active-1);
});
let start;
preview.addEventListener('touchstart',event => {start=event.touches[0].clientX},{passive:true});
preview.addEventListener('touchend',event => {
  const delta=event.changedTouches[0].clientX-start;
  if(Math.abs(delta)>45) show(active+(delta<0?1:-1));
},{passive:true});
const reveal = new IntersectionObserver(entries => {
  for(const entry of entries) if(entry.isIntersecting) {
    entry.target.classList.add('reveal');
    reveal.unobserve(entry.target);
  }
},{threshold:.18});
document.querySelectorAll('.heading,.tips article,.about h2,.contact h2').forEach(el=>reveal.observe(el));
