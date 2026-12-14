(() => {
  const SUPABASE_URL = "https://gtqtgoggjkrvfdwmqnhq.supabase.co";
  const SUPABASE_KEY = "sb_publishable_HWKmi1__RY87vnhbQ4IFOA_2ACVK92D";
  const page = document.body.dataset.page;
  const main = document.querySelector("main");
  if (!page || !main || page === "editor") return;
  const client = window.supabase && window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY, {auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}});
  if (!client) return;

  const style=document.createElement("style");
  style.textContent = [
    "#pageEditButton{position:fixed;right:20px;bottom:20px;z-index:10020;border:1px solid #e8b3c8;border-radius:999px;padding:13px 19px;background:linear-gradient(145deg,#8e3d5b,#4b2038);color:#fff7fa;font:600 13px 'DM Sans',sans-serif;box-shadow:0 8px 26px #0008;cursor:pointer}",
    "#pageEditDock{position:fixed;z-index:10030;left:50%;bottom:12px;transform:translateX(-50%);width:min(980px,calc(100% - 20px));display:none;padding:12px;border:1px solid #e8b3c8;border-radius:18px;background:#170c16f7;box-shadow:0 12px 35px #000b;color:#fff;font:13px 'DM Sans',sans-serif}",
    "#pageEditDock.active{display:block}.ped-head{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:10px}.ped-tools{display:flex;gap:7px;flex-wrap:wrap}.ped-tools button,.ped-head button{border:1px solid #dca9bd;border-radius:999px;padding:9px 13px;background:#74344f;color:#fff;cursor:pointer;font:600 12px 'DM Sans',sans-serif}.ped-head button{background:transparent}.ped-status{font-size:11px;color:#f2d5a5;min-height:15px}",
    "body.page-editing main [data-ped-text]{outline:1px dashed #ff9fc4!important;outline-offset:3px;cursor:text}body.page-editing main [data-ped-text]:focus{outline:2px solid #ff9fc4!important;background:#3a1830aa}",
    ".ped-delete,.ped-edit{position:absolute;z-index:10;top:7px;border:1px solid #ff9fc4!important;border-radius:50%!important;width:30px;height:30px;padding:0!important;background:#63233d!important;color:#fff!important;font-size:17px!important;cursor:pointer}.ped-delete{right:7px}.ped-edit{right:43px}",
    ".ped-block{position:relative}.ped-block-tools{position:absolute;right:7px;top:7px;z-index:8;display:flex;gap:5px}.ped-block-tools button{border:1px solid #ff9fc4;border-radius:50%;width:30px;height:30px;background:#63233d;color:#fff;cursor:pointer}",
    "#pedModal{position:fixed;inset:0;z-index:10050;background:#050306dd;display:none;align-items:center;justify-content:center;padding:16px}#pedModal.open{display:flex}.ped-panel{width:min(560px,100%);max-height:90vh;overflow:auto;padding:22px;border:1px solid #dca9bd;border-radius:18px;background:#1a101a;color:#fff;box-shadow:0 18px 60px #000b}.ped-panel h2{margin:0 0 15px;color:#f2d5a5;font:500 30px 'Cormorant Garamond',serif}.ped-field{display:grid;gap:6px;margin:12px 0;color:#f2d5a5;font:600 11px 'DM Sans',sans-serif;letter-spacing:1px;text-transform:uppercase}.ped-field input,.ped-field textarea,.ped-field select{box-sizing:border-box;width:100%;padding:11px;border:1px solid #bd879e;border-radius:9px;background:#100b13;color:#fff;font:14px 'DM Sans',sans-serif}.ped-field textarea{min-height:120px;resize:vertical}.ped-modal-actions{display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap;margin-top:18px}.ped-modal-actions button{border:1px solid #e5b7c8;border-radius:999px;padding:10px 16px;background:#8e3d5b;color:#fff;cursor:pointer}.ped-modal-actions .secondary{background:transparent}.ped-hint{color:#d7c0c9;font-size:12px;line-height:1.5}",
    "@media(max-width:620px){#pageEditButton{right:12px;bottom:12px;padding:11px 15px}#pageEditDock{bottom:7px}.ped-tools button{flex:1;min-width:calc(33% - 8px);padding:10px 5px}.ped-head{align-items:flex-start}.ped-panel{padding:17px}}"
  ].join("");
  document.head.appendChild(style);

  const launch=document.createElement("button");launch.id="pageEditButton";launch.type="button";launch.textContent="✎ Editar esta página";document.body.appendChild(launch);
  const dock=document.createElement("section");dock.id="pageEditDock";dock.innerHTML=
    '<div class="ped-head"><div><strong>Editor de esta página</strong><div class="ped-status" id="pedStatus">Toca cualquier texto para editarlo.</div></div><button type="button" id="pedClose" aria-label="Salir del editor">✕ Cerrar</button></div>'+
    '<div class="ped-tools"><button data-add="heading">＋ Título</button><button data-add="text">＋ Texto</button><button data-add="image">＋ Foto</button><button data-add="audio">＋ Audio</button><button data-add="video">＋ Vídeo</button><button data-add="link">＋ Enlace</button><button data-add="file">＋ Archivo</button><button data-add="divider">＋ Separador</button><button data-add="embed">＋ Insertar URL</button><button id="pedSavePage">Guardar textos</button></div>';
  document.body.appendChild(dock);
  const modal=document.createElement("div");modal.id="pedModal";modal.innerHTML=
    '<form class="ped-panel" id="pedForm"><h2 id="pedModalTitle">Añadir contenido</h2><label class="ped-field">Título (opcional)<input id="pedTitle" maxlength="180"></label><label class="ped-field" id="pedContentWrap">Texto o descripción<textarea id="pedContent" maxlength="20000"></textarea></label><label class="ped-field" id="pedUrlWrap">Enlace / URL<input id="pedUrl" type="url" placeholder="https://..."></label><label class="ped-field" id="pedFileWrap">Subir archivo<input id="pedFile" type="file" accept="image/*,audio/*,video/*,.pdf,.doc,.docx,.txt"></label><p class="ped-hint" id="pedHint">Puedes añadir el contenido y modificarlo después.</p><div class="ped-modal-actions"><button type="button" class="secondary" id="pedCancel">Cancelar</button><button type="submit" id="pedSubmit">Guardar elemento</button></div></form>';
  document.body.appendChild(modal);
  const $=id=>document.getElementById(id);
  const status=m=>{if($("pedStatus"))$("pedStatus").textContent=m;};
  let active=false,dirty=false,stateRowId=null,state={texts:{},hidden:[],images:{}},blocks=[],legacyRows=[],editingBlock=null,currentType="text",uploadedNativeImageUrl="";

  function elementPath(el){
    const parts=[];let node=el;
    while(node&&node!==main){const parent=node.parentElement;if(!parent)break;parts.unshift(Array.prototype.indexOf.call(parent.children,node));node=parent;}
    return parts.join(".");
  }
  function byPath(path){let node=main;for(const part of String(path).split(".")){node=node?.children[Number(part)];if(!node)return null;}return node;}
  const textSelector="h1,h2,h3,h4,h5,p,li,small,strong,em,span,label,figcaption,blockquote";
  function editableTexts(){
    return Array.from(main.querySelectorAll(textSelector)).filter(el=>{
      if(!el.textContent.trim()||el.closest("script,style,button,nav,.ped-block,.shared-content-card audio,.shared-content-card video"))return false;
      const parent=el.parentElement;
      return !parent?.closest(textSelector);
    });
  }
  function safeMarkup(html){
    const parsed=new DOMParser().parseFromString("<div>"+html+"</div>","text/html");
    const root=parsed.body.firstElementChild;
    root.querySelectorAll("script,style,iframe,object,embed,form,input,button").forEach(n=>n.remove());
    root.querySelectorAll("*").forEach(el=>{
      Array.from(el.attributes).forEach(a=>{if(/^on/i.test(a.name)||((a.name==="href"||a.name==="src")&&!/^(https?:|mailto:|tel:|data:image\/)/i.test(a.value)))el.removeAttribute(a.name);});
      if(!["SPAN","B","STRONG","I","EM","U","BR","SMALL","SUB","SUP","A"].includes(el.tagName)){const t=parsed.createTextNode(el.textContent);el.replaceWith(t);}
    });
    return root.innerHTML;
  }
  function applyTextState(){
    editableTexts().forEach(el=>{const key=elementPath(el);if(Object.prototype.hasOwnProperty.call(state.texts,key))el.innerHTML=safeMarkup(state.texts[key]);});
    main.querySelectorAll("[data-ped-key]").forEach(el=>{if(state.hidden.includes(el.dataset.pedKey))el.hidden=true;});
  }
  function assignKeys(){main.querySelectorAll("article,li,figure,.shared-content-card").forEach(el=>{if(!el.dataset.pedKey)el.dataset.pedKey=elementPath(el);});}
  function uploadFile(file){
    return new Promise(async(resolve,reject)=>{
      if(!file){resolve("");return;}
      if(file.size>10*1024*1024){reject(new Error("El archivo supera el límite de 10 MB."));return;}
      const ext=(file.name.split(".").pop()||"bin").toLowerCase().replace(/[^a-z0-9]/g,"")||"bin";
      const path="web/"+page+"/"+Date.now()+"-"+Math.random().toString(36).slice(2,9)+"."+ext;
      const {error}=await client.storage.from("site-media").upload(path,file,{cacheControl:"3600",upsert:false,contentType:file.type||"application/octet-stream"});
      if(error){reject(error);return;}
      resolve(client.storage.from("site-media").getPublicUrl(path).data.publicUrl);
    });
  }
  async function load(){
    const {data,error}=await client.from("site_content").select("id,section,title,content,image_url,extra,position,created_at").eq("page",page).order("position",{ascending:true}).order("created_at",{ascending:true});
    if(error){status("No se pudo cargar el contenido: "+error.message);return;}
    const rows=data||[];
    const stateRow=rows.find(r=>r.title==="__page_editor_state_v1__");
    stateRowId=stateRow?.id||null;
    if(stateRow?.content){try{state=JSON.parse(stateRow.content)||state;}catch{}}
    blocks=rows.filter(r=>r.extra?.kind==="editor-block"||r.section==="editor-block");
    legacyRows=rows.filter(r=>r.title!=="__page_editor_state_v1__"&&r.extra?.kind!=="editor-block"&&r.section!=="editor-block");
    applyTextState();
  }
  function setEditableMode(on){
    editableTexts().forEach(el=>{
      if(on){el.dataset.pedText="1";el.contentEditable="true";el.spellcheck=true;el.addEventListener("input",onTextInput);}
      else{el.contentEditable="false";delete el.dataset.pedText;el.removeEventListener("input",onTextInput);}
    });
  }
  function onTextInput(e){const el=e.currentTarget;state.texts[elementPath(el)]=safeMarkup(el.innerHTML);dirty=true;status("Texto modificado. Pulsa «Guardar textos».");}
  function blockMarkup(item){
    const extra=item.extra||{},type=extra.block_type||"text";
    const card=document.createElement("article");card.className="shared-content-card ped-block";card.dataset.blockId=item.id;
    if(type==="divider"){const hr=document.createElement("hr");hr.style.cssText="border:0;border-top:1px solid #d6a5bb88;margin:22px 8px";card.appendChild(hr);}
    if(type==="image"&&item.image_url){const img=document.createElement("img");img.src=item.image_url;img.alt=item.title||"Imagen";img.loading="lazy";card.appendChild(img);}
    if(type==="audio"&&extra.media_url){const a=document.createElement("audio");a.controls=true;a.preload="metadata";a.src=extra.media_url;card.appendChild(a);}
    if(type==="video"&&extra.media_url){const v=document.createElement("video");v.controls=true;v.preload="metadata";v.playsInline=true;v.src=extra.media_url;card.appendChild(v);}
    if(type==="file"&&extra.media_url){const a=document.createElement("a");a.href=extra.media_url;a.target="_blank";a.rel="noopener noreferrer";a.textContent=extra.file_name||"Abrir archivo";a.className="ped-file-link";card.appendChild(a);}
    if(type==="embed"&&extra.embed_url){const a=document.createElement("a");a.href=extra.embed_url;a.target="_blank";a.rel="noopener noreferrer";a.textContent="Abrir contenido insertado ↗";card.appendChild(a);}
    if(item.title||item.content||extra.link_url){
      const copy=document.createElement("div");copy.className="shared-content-copy";
      if(item.title){const h=document.createElement(type==="heading"?"h2":"h3");h.textContent=item.title;copy.appendChild(h);}
      if(item.content){const p=document.createElement("p");p.textContent=item.content;copy.appendChild(p);}
      if(type==="link"&&extra.link_url){const a=document.createElement("a");a.href=extra.link_url;a.target="_blank";a.rel="noopener noreferrer";a.textContent=extra.link_label||item.title||"Abrir enlace";copy.appendChild(a);}
      card.appendChild(copy);
    }
    return card;
  }
  function renderBlocks(){
    const mount=document.getElementById("sharedContent");if(!mount)return;
    mount.querySelectorAll(".ped-block").forEach(n=>n.remove());
    blocks.forEach(item=>mount.appendChild(blockMarkup(item)));
    if(active)decorateBlocks();
  }
  function decorateBlocks(){
    if(!active)return;
    main.querySelectorAll(".ped-block,.shared-content-card[data-shared-id]").forEach(card=>{
      if(card.querySelector(".ped-block-tools"))return;
      const tools=document.createElement("div");tools.className="ped-block-tools";
      const id=card.dataset.blockId||card.dataset.sharedId;
      const edit=document.createElement("button");edit.type="button";edit.textContent="✎";edit.title="Editar este elemento";edit.addEventListener("click",()=>openModal(id));
      const del=document.createElement("button");del.type="button";del.textContent="×";del.title="Borrar este elemento";del.addEventListener("click",()=>deleteBlock(id));
      tools.append(edit,del);card.appendChild(tools);
    });
    main.querySelectorAll("article,li,figure").forEach(el=>{
      if(el.classList.contains("ped-block")||el.closest(".ped-block")||el.querySelector(".ped-delete"))return;
      el.style.position=getComputedStyle(el).position==="static"?"relative":el.style.position;
      const del=document.createElement("button");del.type="button";del.className="ped-delete";del.textContent="×";del.title="Borrar este bloque";del.addEventListener("click",()=>{const key=elementPath(el);if(!state.hidden.includes(key))state.hidden.push(key);el.hidden=true;dirty=true;status("Elemento marcado para borrar. Guarda los textos.");});
      el.appendChild(del);
    });
  }
  function enter(){
    active=true;dirty=false;document.body.classList.add("page-editing");launch.hidden=true;dock.classList.add("active");
    setEditableMode(true);assignKeys();decorateBlocks();status("Toca títulos y textos para cambiarlos. Usa la barra para añadir cualquier bloque.");
  }
  function exit(){
    if(dirty&&!confirm("Hay cambios sin guardar. ¿Salir sin guardarlos?"))return;
    active=false;document.body.classList.remove("page-editing");launch.hidden=false;dock.classList.remove("active");setEditableMode(false);
    main.querySelectorAll(".ped-delete,.ped-block-tools,.ped-text-delete,.ped-image-tools").forEach(n=>n.remove());
  }
  async function saveTexts(){
    editableTexts().forEach(el=>{state.texts[elementPath(el)]=safeMarkup(el.innerHTML);});
    const payload={page:page,title:"__page_editor_state_v1__",content:JSON.stringify(state),extra:{kind:"page-editor-state"},position:-9999};
    status("Guardando cambios…");
    const result=stateRowId?await client.from("site_content").update(payload).eq("id",stateRowId):await client.from("site_content").insert(payload).select("id").single();
    if(result.error){status("No se pudo guardar: "+result.error.message);return;}
    if(!stateRowId)stateRowId=result.data?.id||null;
    dirty=false;status("¡Textos y cambios guardados para los dos! ♡");
  }
  let nativeImageEl=null;
  function openNativeImage(img){nativeImageEl=img;openModal("image");$("pedModalTitle").textContent="Cambiar foto";$("pedTitle").value=img.alt||"";$("pedUrl").value=state.images[elementPath(img)]||img.src;}
  function openModal(typeOrId){
    nativeImageEl=null;
    editingBlock=null;
    const existing=blocks.find(b=>b.id===typeOrId)||legacyRows.find(b=>b.id===typeOrId);
    if(existing){editingBlock=existing;currentType=existing.extra?.block_type||(existing.image_url?"image":existing.extra?.link_url?"link":"text");}
    else currentType=typeOrId;
    $("pedModalTitle").textContent=existing?"Editar elemento":"Añadir "+({heading:"título",text:"texto",image:"foto",audio:"audio",video:"vídeo",link:"enlace",file:"archivo",divider:"separador",embed:"contenido"}[currentType]||"contenido");
    $("pedTitle").value=existing?.title||"";$("pedContent").value=existing?.content||"";
    $("pedUrl").value=existing?.extra?.link_url||existing?.extra?.embed_url||existing?.image_url||existing?.extra?.media_url||"";
    $("pedFile").value="";
    $("pedContentWrap").hidden=["divider","image","audio","video","file","embed"].includes(currentType);
    $("pedUrlWrap").hidden=!["link","embed","image","audio","video"].includes(currentType);
    $("pedUrl").placeholder=currentType==="image"?"URL de la imagen":(["audio","video"].includes(currentType)?"URL del archivo multimedia":"https://...");
    $("pedFileWrap").hidden=!["image","audio","video","file"].includes(currentType);
    $("pedHint").textContent=currentType==="audio"?"Sube un MP3, M4A, WAV u otro audio compatible.":currentType==="video"?"Sube un vídeo; el navegador reproducirá los formatos compatibles.":currentType==="image"?"Sube una imagen desde el móvil u ordenador.":currentType==="file"?"Puedes adjuntar documentos u otros archivos de hasta 50 MB.":"Puedes volver a editar este elemento cuando quieras.";
    modal.classList.add("open");$("pedTitle").focus();
  }
  function closeModal(){modal.classList.remove("open");$("pedForm").reset();editingBlock=null;}
  $("pedCancel").addEventListener("click",closeModal);
  modal.addEventListener("click",e=>{if(e.target===modal)closeModal();});
  $("pedForm").addEventListener("submit",async e=>{
    e.preventDefault();
    const title=$("pedTitle").value.trim()||null,content=$("pedContent").value.trim()||null,url=$("pedUrl").value.trim(),file=$("pedFile").files[0];
    const payload={page,section:"editor-block",title,content,image_url:editingBlock?.image_url||null,extra:{...(editingBlock?.extra||{}),kind:"editor-block",block_type:currentType}};
    if(["link","embed"].includes(currentType)){
      try{const u=new URL(url);if(!["http:","https:"].includes(u.protocol))throw 0;if(currentType==="link"){payload.extra.link_url=u.href;payload.extra.link_label=title||"Abrir enlace";}else payload.extra.embed_url=u.href;}
      catch{status("Introduce una dirección web válida que empiece por https://");return;}
    }
    if(file){
      try{status("Subiendo archivo…");const uploaded=await uploadFile(file);
        if(currentType==="image")payload.image_url=uploaded;
        else{payload.extra.media_url=uploaded;payload.extra.file_name=file.name;payload.extra.mime_type=file.type;}
      }catch(err){status("No se pudo subir el archivo: "+err.message);return;}
    }
    if(["image","audio","video","file"].includes(currentType)&&!file&&!url&&!editingBlock?.image_url&&!editingBlock?.extra?.media_url&&!nativeImageEl){status("Selecciona un archivo o pega una URL antes de guardar.");return;}
    if(nativeImageEl){const imageUrl=payload.image_url||uploadedNativeImageUrl||url;if(!imageUrl){status("Selecciona una foto o pega su URL.");return;}state.images[elementPath(nativeImageEl)]=imageUrl;nativeImageEl.src=imageUrl;nativeImageEl.alt=title||nativeImageEl.alt;dirty=true;closeModal();status("Foto cambiada. Pulsa «Guardar textos» para conservarla.");return;}
    payload.position=editingBlock?.position??(blocks.length+legacyRows.length);
    status("Guardando elemento…");
    const result=editingBlock?await client.from("site_content").update(payload).eq("id",editingBlock.id).select().single():await client.from("site_content").insert(payload).select().single();
    if(result.error){status("No se pudo guardar: "+result.error.message);return;}
    if(editingBlock){blocks=blocks.filter(b=>b.id!==editingBlock.id);legacyRows=legacyRows.filter(b=>b.id!==editingBlock.id);blocks.push(result.data);}else blocks.push(result.data);
    closeModal();renderBlocks();status("Elemento guardado. ♡");
  });
  async function deleteBlock(id){
    if(!confirm("¿Quieres borrar este elemento de la página?"))return;
    const {error}=await client.from("site_content").delete().eq("id",id);
    if(error){status("No se pudo borrar: "+error.message);return;}
    blocks=blocks.filter(b=>b.id!==id);legacyRows=legacyRows.filter(b=>b.id!==id);const card=main.querySelector('[data-block-id="'+id+'"],[data-shared-id="'+id+'"]');card?.remove();renderBlocks();status("Elemento borrado.");
  }
  dock.querySelectorAll("[data-add]").forEach(btn=>btn.addEventListener("click",()=>openModal(btn.dataset.add)));
  $("pedSavePage").addEventListener("click",saveTexts);
  $("pedClose").addEventListener("click",exit);
  launch.addEventListener("click",async()=>{if(!stateRowId||!blocks.length)await load();renderBlocks();enter();});
  const observer=new MutationObserver(()=>{if(active)decorateBlocks();});observer.observe(main,{childList:true,subtree:true});\n  load().then(renderBlocks);
})();