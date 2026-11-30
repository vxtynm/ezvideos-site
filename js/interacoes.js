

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

/* Cursor pequeno e solto: revelação automática por hover, sem cliques. */
(function(){
  const orb=document.getElementById('ez-orb-cursor');
  const areas=[...document.querySelectorAll('[data-lens]')];
  const menu=document.getElementById('ez-sections-menu');
  if(menu){
    menu.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>menu.open=false));
    document.addEventListener('pointerdown',e=>{if(menu.open&&!menu.contains(e.target))menu.open=false});
    document.addEventListener('keydown',e=>{if(e.key==='Escape')menu.open=false});
  }
  if(!orb||!areas.length)return;
  const layer=document.createElement('div');layer.className='orb__text';orb.appendChild(layer);
  const hover=matchMedia('(hover:hover) and (pointer:fine) and (min-width: 901px)').matches;
  let active=null, px=-50,py=-50,timer=null;
  function hit(x,y){
    return areas.find(el=>{
      const r=el.getBoundingClientRect();
      return x>=r.left&&x<=r.right&&y>=r.top&&y<=r.bottom;
    })||null;
  }
  function move(x,y,area,touch=false){
    const size=area?Math.min(touch?230:420,Math.max(250,innerWidth*.34),innerWidth-24,innerHeight-24):14;
    const radius=size/2;
    const cx=area?Math.max(radius+4,Math.min(innerWidth-radius-4,x)):x;
    const cy=area?Math.max(radius+4,Math.min(innerHeight-radius-4,y)):y;
    orb.style.left=cx+'px';orb.style.top=cy+'px';
    orb.style.setProperty('--orb-size',size+'px');
    orb.classList.toggle('is-expanded',!!area);
    orb.classList.toggle('is-touch-reveal',touch);
    if(area){
      const rect=area.getBoundingClientRect();
      if(active!==area){
        layer.className='orb__text '+(area.classList.contains('duo--closing')?'duo--closing':'duo--hero');
        layer.innerHTML=area.querySelector('.duo__alt-copy').outerHTML;
      }
      orb.style.setProperty('--text-left',(rect.left-cx)+'px');
      orb.style.setProperty('--text-top',(rect.top-cy)+'px');
      orb.style.setProperty('--text-width',rect.width+'px');
      orb.style.setProperty('--text-height',rect.height+'px');
    }
    active=area;
  }
  if(hover){
    document.documentElement.classList.add('orb-cursor-active');
    document.addEventListener('pointermove',e=>{
      if(e.pointerType!=='mouse'&&e.pointerType!=='pen')return;
      px=e.clientX;py=e.clientY;
      orb.classList.remove('is-outside');
      move(px,py,hit(px,py));
    },{passive:true});
    addEventListener('scroll',()=>move(px,py,hit(px,py)),{passive:true});
    document.addEventListener('pointerleave',()=>orb.classList.add('is-outside'));
    addEventListener('blur',()=>orb.classList.add('is-outside'));
  }
  // A interação alternativa só existe em dispositivos com mouse/trackpad.
  if (hover) {
    areas.forEach(el => {
      el.addEventListener('keydown', e => {
        if(e.key !== 'Enter' && e.key !== ' ') return;
        e.preventDefault();
        const r = el.getBoundingClientRect();
        move(r.left + r.width / 2, r.top + r.height / 2, el, true);
        clearTimeout(timer);
        timer = setTimeout(() => move(-50,-50,null), 2800);
      });
    });
  } else {
    // No celular, as frases alternativas nem permanecem no DOM.
    // Não há listeners de clique, toque, foco ou teclado para a lente.
    areas.forEach(el => {
      el.querySelectorAll('.duo__overlay, .duo__alt-copy').forEach(node => node.remove());
      el.removeAttribute('data-lens');
      el.removeAttribute('role');
      el.removeAttribute('tabindex');
      el.removeAttribute('aria-pressed');
      el.removeAttribute('aria-label');
    });
    orb.remove();
  }
})();
