const page=document.body.dataset.page;
document.querySelectorAll('nav a').forEach(a=>{if(a.dataset.page===page)a.classList.add('active')});

/* Decoración ambiental; la web funciona en modo de solo lectura. */
(()=>{if(window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 const layer=document.createElement('div');layer.className='ambient-layer';layer.setAttribute('aria-hidden','true');document.body.prepend(layer);
 const rand=(a,b)=>Math.random()*(b-a)+a;
 function spawn(kind){const el=document.createElement('span');el.className=kind==='heart'?'float-heart':'float-dot';
  el.style.setProperty('--x',rand(3,97)+'vw');el.style.setProperty('--size',kind==='heart'?rand(18,25)+'px':rand(2,3.5)+'px');
  el.style.setProperty('--duration',rand(kind==='heart'?14:12,kind==='heart'?22:19)+'s');el.style.setProperty('--drift',rand(-38,38)+'px');
  el.style.setProperty('--tilt',rand(-8,8)+'deg');el.style.setProperty('--alpha',rand(.48,.78));
  if(kind==='heart'){const ns='http://www.w3.org/2000/svg';const svg=document.createElementNS(ns,'svg');svg.setAttribute('viewBox','0 0 32 30');svg.setAttribute('aria-hidden','true');const path=document.createElementNS(ns,'path');path.setAttribute('d','M16 27 C13.8 24.9 3 16.8 3 9.8 C3 5.7 5.9 3 9.5 3 C12.5 3 14.7 4.8 16 7 C17.3 4.8 19.5 3 22.5 3 C26.1 3 29 5.7 29 9.8 C29 16.8 18.2 24.9 16 27 Z');path.setAttribute('fill','none');path.setAttribute('stroke','currentColor');path.setAttribute('stroke-width','2.1');path.setAttribute('stroke-linecap','round');path.setAttribute('stroke-linejoin','round');svg.appendChild(path);el.appendChild(svg)}
  layer.appendChild(el);el.addEventListener('animationend',()=>el.remove(),{once:true});
 }
 for(let i=0;i<3;i++)setTimeout(()=>spawn(i===1?'dot':'heart'),i*1900);
 setInterval(()=>spawn(Math.random()<.42?'heart':'dot'),1900);
})();
/* Índice desplegable: inicialización segura en todas las páginas */
(()=>{
 const init=()=>{
  const header=document.querySelector('.topbar');
  const toggle=header?.querySelector('.heart');
  const nav=document.getElementById('siteNavigation');
  if(!header||!toggle||!nav||toggle.dataset.menuReady==='true')return;
  toggle.dataset.menuReady='true';
  const close=()=>{
   header.classList.remove('menu-open');
   toggle.setAttribute('aria-expanded','false');
   toggle.setAttribute('aria-label','Abrir índice');
  };
  toggle.addEventListener('click',event=>{
   event.preventDefault();
   event.stopPropagation();
   const open=!header.classList.contains('menu-open');
   header.classList.toggle('menu-open',open);
   toggle.setAttribute('aria-expanded',String(open));
   toggle.setAttribute('aria-label',open?'Cerrar índice':'Abrir índice');
  });
  nav.querySelectorAll('a').forEach(link=>link.addEventListener('click',close));
  document.addEventListener('keydown',event=>{if(event.key==='Escape')close()});
  document.addEventListener('pointerdown',event=>{if(!header.contains(event.target))close()});
 };
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});
 else init();
})();


/* Acceso flotante al editor privado desde cualquier apartado */
(()=> {
  if (document.body.dataset.page === 'admin' || document.getElementById('siteEditorShortcut')) return;
  const style = document.createElement('style');
  style.textContent = `
    #siteEditorShortcut{position:fixed;right:22px;bottom:22px;z-index:10000;display:inline-flex;align-items:center;gap:9px;padding:13px 19px;border:1px solid #e8b3c8;border-radius:999px;background:linear-gradient(145deg,#8e3d5b,#4b2038);color:#fff7fa;text-decoration:none;font:600 13px 'DM Sans',sans-serif;letter-spacing:.5px;box-shadow:0 8px 26px #0008,0 0 18px #e9579540;transition:transform .2s,box-shadow .2s}
    #siteEditorShortcut:hover,#siteEditorShortcut:focus-visible{transform:translateY(-3px);box-shadow:0 12px 30px #0009,0 0 22px #ed80aa88;outline:2px solid #f3c1d3;outline-offset:3px}
    #siteEditorShortcut span{font-size:17px;line-height:1}
    @media(max-width:600px){#siteEditorShortcut{right:13px;bottom:14px;padding:11px 15px;font-size:12px}}
  `;
  document.head.appendChild(style);
  const link=document.createElement('a');
  link.id='siteEditorShortcut';
  link.href='admin.html';
  link.setAttribute('aria-label','Abrir el editor privado de nuestra web');
  link.innerHTML='<span aria-hidden="true">✎</span> Editar nuestra web';
  document.body.appendChild(link);
})();
