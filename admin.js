(() => {
  const SUPABASE_URL = "https://gtqtgoggjkrvfdwmqnhq.supabase.co";
  const SUPABASE_KEY = "sb_publishable_HWKmi1__RY87vnhbQ4IFOA_2ACVK92D";
  const client = window.supabase?.createClient(SUPABASE_URL, SUPABASE_KEY);
  const $ = id => document.getElementById(id);
  const loginPanel=$('loginPanel'),editorPanel=$('editorPanel'),loginForm=$('loginForm'),contentForm=$('contentForm');
  if(!client){$('loginStatus').textContent='No se ha podido cargar el acceso. Recarga la página.';return;}
  const username='Angela/Ibai';
  const email='rodriguezamorosibai@gmail.com';
  let entries=[];
  const pageNames={inicio:'Inicio',historia:'Historia',galeria:'Galería',cartas:'Cartas',lugares:'Lugares',fechas:'Fechas',suenos:'Sueños',casa:'Casa',lista:'Lista',bote:'Bote'};
  function status(message){$('editorStatus').textContent=message;}
  function resetForm(){contentForm.reset();$('entryId').value='';$('formHeading').textContent='Añadir contenido';$('saveButton').textContent='GUARDAR EN LA WEB';$('cancelEdit').classList.add('admin-hidden');}
  async function checkAdmin(){
    const {data:{session}}=await client.auth.getSession();
    if(!session){loginPanel.classList.remove('admin-hidden');editorPanel.classList.add('admin-hidden');return;}
    const {data,error}=await client.from('admin_users').select('username').eq('user_id',session.user.id).maybeSingle();
    if(error||!data){await client.auth.signOut();loginPanel.classList.remove('admin-hidden');editorPanel.classList.add('admin-hidden');$('loginStatus').textContent='Esta cuenta no tiene permisos de administración.';return;}
    loginPanel.classList.add('admin-hidden');editorPanel.classList.remove('admin-hidden');
    await loadEntries();
  }
  loginForm.addEventListener('submit',async e=>{
    e.preventDefault();$('loginStatus').textContent='Comprobando acceso…';
    const typed=$('loginUser').value.trim().toLowerCase();
    if(typed!==username.toLowerCase()&&typed!==email.toLowerCase()){$('loginStatus').textContent='El usuario no es correcto.';return;}
    const {error}=await client.auth.signInWithPassword({email,password:$('loginPassword').value});
    if(error){$('loginStatus').textContent='No se ha podido entrar. Comprueba el usuario y la contraseña.';return;}
    $('loginPassword').value='';$('loginStatus').textContent='';await checkAdmin();
  });
  $('logoutButton').addEventListener('click',async()=>{await client.auth.signOut();resetForm();await checkAdmin();});
  async function loadEntries(){
    status('Cargando contenido…');
    const {data,error}=await client.from('site_content').select('*').order('page').order('position').order('created_at');
    if(error){status('No se pudo cargar el contenido: '+error.message);return;}
    entries=data||[];renderEntries();status(entries.length?'Cambios compartidos guardados en la nube.':'Todavía no habéis añadido contenido.'); 
  }
  function renderEntries(){
    const filter=$('filterPage').value;
    const list=$('entriesList');list.replaceChildren();
    const visible=entries.filter(item=>!filter||item.page===filter);
    if(!visible.length){const p=document.createElement('p');p.textContent='No hay contenido guardado en esta página todavía.';list.appendChild(p);return;}
    visible.forEach(item=>{
      const card=document.createElement('article');card.className='admin-item';
      const small=document.createElement('small');small.textContent=pageNames[item.page]||item.page;card.appendChild(small);
      if(item.title){const h=document.createElement('h3');h.textContent=item.title;card.appendChild(h);}
      if(item.content){const p=document.createElement('p');p.textContent=item.content;card.appendChild(p);}
      const actions=document.createElement('div');actions.className='admin-item-actions';
      const edit=document.createElement('button');edit.type='button';edit.textContent='Editar';edit.addEventListener('click',()=>editEntry(item));
      const del=document.createElement('button');del.type='button';del.textContent='Borrar';del.className='delete';del.addEventListener('click',()=>deleteEntry(item));
      actions.append(edit,del);card.appendChild(actions);list.appendChild(card);
    });
  }
  function editEntry(item){
    $('entryId').value=item.id;$('entryPage').value=item.page;$('entryTitle').value=item.title||'';$('entryContent').value=item.content||'';
    $('entryImage').value=item.image_url||'';$('entryImageFile').value='';$('entryLink').value=item.extra?.link_url||'';$('entryLinkLabel').value=item.extra?.link_label||'';
    $('formHeading').textContent='Editar contenido';$('saveButton').textContent='GUARDAR CAMBIOS';$('cancelEdit').classList.remove('admin-hidden');
    contentForm.scrollIntoView({behavior:'smooth',block:'start'});
  }
  $('cancelEdit').addEventListener('click',resetForm);
  contentForm.addEventListener('submit',async e=>{
    e.preventDefault();const id=$('entryId').value;
    const payload={page:$('entryPage').value,title:$('entryTitle').value.trim()||null,content:$('entryContent').value.trim()||null,image_url:$('entryImage').value.trim()||null,extra:{link_url:$('entryLink').value.trim()||null,link_label:$('entryLinkLabel').value.trim()||'Ver más'}};
    if(!payload.title&&!payload.content&&!payload.image_url){status('Añade al menos un título, un texto o una imagen.');return;}
    const imageFile=$('entryImageFile').files?.[0];
    if(imageFile){
      if(!imageFile.type.startsWith('image/')){status('El archivo elegido no es una imagen.');return;}
      if(imageFile.size>10*1024*1024){status('La imagen debe ocupar menos de 10 MB.');return;}
      status('Subiendo foto…');
      const ext=(imageFile.name.split('.').pop()||'jpg').toLowerCase().replace(/[^a-z0-9]/g,'')||'jpg';
      const path='web/'+Date.now()+'-'+Math.random().toString(36).slice(2,9)+'.'+ext;
      const {error:uploadError}=await client.storage.from('site-media').upload(path,imageFile,{cacheControl:'3600',upsert:false,contentType:imageFile.type});
      if(uploadError){status('No se pudo subir la foto: '+uploadError.message);return;}
      payload.image_url=client.storage.from('site-media').getPublicUrl(path).data.publicUrl;
    }
    status('Guardando…');
    const result=id?await client.from('site_content').update(payload).eq('id',id):await client.from('site_content').insert(payload);
    if(result.error){status('No se pudo guardar: '+result.error.message);return;}
    resetForm();await loadEntries();status('¡Guardado! Ya aparece para los dos en la página elegida. ♡');
  });
  async function deleteEntry(item){
    if(!window.confirm('¿Quieres borrar este contenido de la web?'))return;
    const {error}=await client.from('site_content').delete().eq('id',item.id);
    if(error){status('No se pudo borrar: '+error.message);return;}
    await loadEntries();status('Contenido borrado de la web.');
  }
  $('filterPage').addEventListener('change',renderEntries);
  checkAdmin();
})();