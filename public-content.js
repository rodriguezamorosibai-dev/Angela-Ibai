(() => {
  const SUPABASE_URL = "https://gtqtgoggjkrvfdwmqnhq.supabase.co";
  const SUPABASE_KEY = "sb_publishable_HWKmi1__RY87vnhbQ4IFOA_2ACVK92D";
  const client = window.supabase?.createClient(SUPABASE_URL, SUPABASE_KEY);
  if (!client) return;
  const page = document.body.dataset.page;
  if (!page) return;
  const main = document.querySelector('main');
  if (!main) return;
  const mount = document.createElement('section');
  mount.className = 'shared-content';
  mount.id = 'sharedContent';
  mount.setAttribute('aria-live', 'polite');
  main.appendChild(mount);
  const style = document.createElement('style');
  style.textContent = `
    .shared-content{width:min(920px,calc(100% - 32px));margin:12px auto 64px;display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,260px),1fr));gap:18px}
    .shared-content:empty{display:none}
    .shared-content-card{overflow:hidden;border:1px solid #d6a5bb55;border-radius:16px;background:linear-gradient(145deg,#241521ee,#100b13ee);box-shadow:0 12px 30px #0005;color:#f8e9ed;text-align:left}
    .shared-content-card img{display:block;width:100%;max-height:300px;object-fit:cover}
    .shared-content-copy{padding:18px 20px}
    .shared-content-copy h2{margin:0 0 9px;color:#f2d5a5;font:500 27px 'Cormorant Garamond',serif}
    .shared-content-copy p{margin:0;color:#ead6dc;font:16px/1.65 'Cormorant Garamond',serif;white-space:pre-wrap}
    .shared-content-copy a{display:inline-block;margin-top:12px;color:#f2b5cb;text-decoration:underline}
  `;
  document.head.appendChild(style);
  const safeUrl = value => { try { const u = new URL(value); return ['https:','http:'].includes(u.protocol) ? u.href : ''; } catch { return ''; } };
  client.from('site_content').select('id,page,title,content,image_url,extra,position,created_at').eq('page',page).neq('title','__page_editor_state_v1__').order('position',{ascending:true}).order('created_at',{ascending:true})
    .then(({data,error}) => {
      if (error || !data?.length) return;
      data.filter(item => item.title !== '__page_editor_state_v1__' && item.extra?.kind !== 'editor-block' && item.section !== 'editor-block' && item.extra?.kind !== 'page-special' && item.section !== 'page-special').forEach(item => {
        const card = document.createElement('article');
        card.className = 'shared-content-card';
        card.dataset.sharedId = item.id;
        const imgUrl = safeUrl(item.image_url || '');
        if (imgUrl) { const img = document.createElement('img'); img.src = imgUrl; img.alt = item.title || 'Recuerdo'; img.loading = 'lazy'; card.appendChild(img); }
        const copy = document.createElement('div'); copy.className = 'shared-content-copy';
        if (item.title) { const h = document.createElement('h2'); h.textContent = item.title; copy.appendChild(h); }
        if (item.content) { const p = document.createElement('p'); p.textContent = item.content; copy.appendChild(p); }
        if (item.extra?.media_url && item.extra?.mime_type?.startsWith('audio/')) { const audio=document.createElement('audio'); audio.controls=true; audio.src=item.extra.media_url; copy.appendChild(audio); }
        if (item.extra?.media_url && item.extra?.mime_type?.startsWith('video/')) { const video=document.createElement('video'); video.controls=true; video.playsInline=true; video.src=item.extra.media_url; copy.appendChild(video); }
        const link = safeUrl(item.extra?.link_url || '');
        if (link) { const a = document.createElement('a'); a.href = link; a.target = '_blank'; a.rel = 'noopener noreferrer'; a.textContent = item.extra?.link_label || 'Ver más'; copy.appendChild(a); }
        card.appendChild(copy); mount.appendChild(card);
      });
    });
})();