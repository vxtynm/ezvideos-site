

const hoverAvailable = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine) and (min-width: 901px)').matches;
if(hoverAvailable){
 document.querySelectorAll('.service').forEach((card)=>{
   card.addEventListener('mouseenter',()=>{card.open=true;});
   card.addEventListener('mouseleave',()=>{if(!card.matches(':focus-within')) card.open=false;});
   card.addEventListener('focusout',()=>{if(!card.matches(':hover')) card.open=false;});
 });
}

const itens = document.querySelectorAll('.in-view');
if ('IntersectionObserver' in window) {
  const observador = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {entry.target.classList.add('is-visible'); observador.unobserve(entry.target);}
    });
  }, {threshold:0.12});
  itens.forEach((item) => observador.observe(item));
} else {itens.forEach((item) => item.classList.add('is-visible'));}

/* EZ Vídeos | Cursor editorial interativo.
   Desktop: bolinha que se expande e revela uma segunda frase CENTRALIZADA dentro
   da esfera. A cópia alternativa não é mais cortada ou desalinhada ao passar o mouse.
   Mobile: mantém somente a mensagem original, sem cursor virtual. */
(() => {
  const orb = document.getElementById('ez-orb-cursor');
  const areas = [...document.querySelectorAll('[data-lens]')];
  const menu = document.getElementById('ez-sections-menu');

  if (menu) {
    menu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => { menu.open = false; }));
    document.addEventListener('pointerdown', e => { if (menu.open && !menu.contains(e.target)) menu.open = false; });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') menu.open = false; });
  }

  if (!orb || !areas.length) return;
  const useOrb = window.matchMedia('(hover: hover) and (pointer: fine) and (min-width: 901px)').matches;
  if (!useOrb) {
    areas.forEach(area => {
      area.querySelectorAll('.duo__overlay').forEach(node => node.remove());
      area.removeAttribute('data-lens');
      area.removeAttribute('role');
      area.removeAttribute('tabindex');
      area.removeAttribute('aria-pressed');
      area.removeAttribute('aria-label');
    });
    orb.remove();
    return;
  }

  const text = document.createElement('div');
  text.className = 'orb__text';
  orb.appendChild(text);
  document.documentElement.classList.add('orb-cursor-active');

  let active = null;
  let lastX = -100, lastY = -100;
  let keyboardTimer;
  const findArea = (x, y) => areas.find(area => {
    const r = area.getBoundingClientRect();
    return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
  }) || null;

  function position(x, y, area) {
    // Do not overlap the cookie consent panel or its action buttons.
    if (document.body.classList.contains('ez-consent-pending')) area = null;

    const width = window.innerWidth, height = window.innerHeight;
    const size = area ? Math.min(440, Math.max(320, width * .315), width - 40, height - 40) : 14;
    const radius = size / 2;
    const cx = area ? Math.max(radius + 4, Math.min(width - radius - 4, x)) : x;
    const cy = area ? Math.max(radius + 4, Math.min(height - radius - 4, y)) : y;

    orb.style.left = cx + 'px';
    orb.style.top = cy + 'px';
    orb.style.setProperty('--orb-size', size + 'px');
    orb.classList.toggle('is-expanded', !!area);

    if (area !== active) {
      if (area) {
        const source = area.querySelector('.duo__alt-copy');
        text.className = 'orb__text ' + (area.classList.contains('duo--closing') ? 'duo--closing' : 'duo--hero');
        text.replaceChildren(source.cloneNode(true));
        area.setAttribute('aria-pressed', 'true');
      }
      if (active) active.setAttribute('aria-pressed', 'false');
    }
    active = area;
  }

  document.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
    lastX = e.clientX; lastY = e.clientY;
    orb.classList.remove('is-outside');
    position(lastX, lastY, findArea(lastX, lastY));
  }, { passive: true });

  window.addEventListener('scroll', () => position(lastX, lastY, findArea(lastX, lastY)), { passive: true });
  window.addEventListener('resize', () => position(lastX, lastY, findArea(lastX, lastY)), { passive: true });
  document.addEventListener('pointerleave', () => orb.classList.add('is-outside'));
  window.addEventListener('blur', () => orb.classList.add('is-outside'));
  window.addEventListener('focus', () => orb.classList.remove('is-outside'));

  areas.forEach(area => area.addEventListener('keydown', e => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    e.preventDefault();
    const r = area.getBoundingClientRect();
    position(r.left + r.width/2, r.top + r.height/2, area);
    clearTimeout(keyboardTimer);
    keyboardTimer = setTimeout(() => position(-100, -100, null), 3000);
  }));
})();
