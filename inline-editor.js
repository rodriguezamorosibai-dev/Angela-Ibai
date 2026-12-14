(() => {
  const URL = "https://gtqtgoggjkrvfdwmqnhq.supabase.co";
  const KEY = "sb_publishable_HWKmi1__RY87vnhbQ4IFOA_2ACVK92D";
  const page = document.body.dataset.page;
  const main = document.querySelector("main");
  if (!page || !main || page === "editor") return;

  const style = document.createElement("style");
  style.textContent = `
    #pageEditButton{position:fixed;right:22px;bottom:22px;z-index:10020;border:1px solid #e8b3c8;border-radius:999px;padding:13px 19px;background:linear-gradient(145deg,#8e3d5b,#4b2038);color:#fff7fa;font:600 13px 'DM Sans',sans-serif;box-shadow:0 8px 26px #0008;cursor:pointer}
    #pageEditBar{position:fixed;z-index:10030;left:50%;bottom:18px;transform:translateX(-50%);width:min(720px,calc(100% - 24px));display:none;align-items:center;justify-content:space-between;gap:10px;padding:12px 14px;border:1px solid #e8b3c8;border-radius:16px;background:#170c16f5;box-shadow:0 12px 35px #000b;color:#fff;font:13px 'DM Sans',sans-serif}
    #pageEditBar.active{display:flex}#pageEditBar .page-edit-actions{display:flex;gap:8px;flex-wrap:wrap}
    #pageEditBar button{border:1px solid #dca9bd;border-radius:999px;padding:9px 13px;background:#74344f;color:#fff;cursor:pointer;font:600 12px 'DM Sans',sans-serif}
    #pageEditBar button.close{background:transparent}#pageEditStatus{color:#f2d5a5;font-size:11px}
    body.page-editing [data-page-editable="true"]{outline:1px dashed #ff9fc4!important;outline-offset:3px;cursor:text}
    .page-edit-delete{position:absolute;z-index:8;right:7px;top:7px;border:1px solid #ff9fc4!important;border-radius:50%!important;width:30px;height:30px;padding:0!important;background:#63233d!important;color:#fff!important;font-size:18px!important;cursor:pointer}
    .page-edit-add{display:block;margin:18px auto;border:1px solid #e8b3c8;border-radius:999px;padding:10px 17px;background:#6c3049;color:#fff;font:600 12px 'DM Sans',sans-serif;cursor:pointer}
    [data-page-editable="true"][contenteditable="true"]{white-space:pre-wrap}
    @media(max-width:600px){#pageEditButton{right:13px;bottom:14px;padding:11px 15px}#pageEditBar{bottom:10px;align-items:flex-start;flex-direction:column}#pageEditBar .page-edit-actions{width:100%}#pageEditBar button{flex:1}}
  `;
  document.head.appendChild(style);

  const button = document.createElement("button");
  button.id = "pageEditButton"; button.type = "button"; button.textContent = "✎ Editar esta página";
  document.body.appendChild(button);
  const bar = document.createElement("div");
  bar.id = "pageEditBar";
  bar.innerHTML = '<span id="pageEditStatus">Modo edición</span><div class="page-edit-actions"><button type="button" id="pageAddItem">＋ Añadir</button><button type="button" id="pageSave">Guardar</button><button type="button" class="close" id="pageEditClose" aria-label="Salir del modo edición">✕</button></div>';
  document.body.appendChild(bar);
  const status = message => { const el=document.getElementById("pageEditStatus"); if(el)el.textContent=message; };
  const client = window.supabase?.createClient(URL,KEY,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}});
  let active=false, state={texts:{},hidden:[],added:[]}, rowId=null, dirty=false;
  const editableSelector = "h1,h2,h3,h4,p,li,small,strong,em,.subtitle,.caption,.kicker,.eyebrow,.milestone-date,.milestone-copy,.birthday-card,.distance-note,.counter-note,.bote-instruction,.bote-intro p";
  function keyFor(el){ if(!el.dataset.pageEditKey) el.dataset.pageEditKey="e-"+Array.from(main.querySelectorAll("*")).indexOf(el); return el.dataset.pageEditKey; }
  function allEditable(){
    return [...main.querySelectorAll(editableSelector)].filter(el=>
      !el.closest("nav,button,a,script,style,svg,canvas,[contenteditable='true']") &&
      el.children.length===0 && (el.textContent||"").trim().length>0
    );
  }
  function applyState(){
    main.querySelectorAll("article,li,figure,.shared-content-card,img").forEach(el=>keyFor(el));
    allEditable().forEach(el=>{const key=keyFor(el);if(Object.hasOwn(state.texts,key))el.textContent=state.texts[key];});
    main.querySelectorAll("[data-page-edit-key]").forEach(el=>{if(state.hidden.includes(el.dataset.pageEditKey))el.hidden=true;const imageValue=state.texts["image:"+el.dataset.pageEditKey];if(el.tagName==="IMG"&&imageValue)el.src=imageValue;});
    const addTarget=document.getElementById("sharedContent")||main;
    state.added.forEach((item,index)=>{if(addTarget.querySelector('[data-page-added="'+index+'"]'))return;const card=document.createElement("article");card.className="shared-content-card page-added-card";card.dataset.pageAdded=String(index);const copy=document.createElement("div");copy.className="shared-content-copy";if(item.title){const h=document.createElement("h2");h.textContent=item.title;copy.appendChild(h);}if(item.text){const p=document.createElement("p");p.textContent=item.text;copy.appendChild(p);}card.appendChild(copy);addTarget.appendChild(card);});
  }
  async function load(){
    if(!client){status("No se pudo conectar con el guardado.");return;}
    const {data,error}=await client.from("site_content").select("id,content").eq("page",page).eq("title","__page_editor_state_v1__").maybeSingle();
    if(error){status("No se pudo cargar: "+error.message);return;}
    rowId=data?.id||null;
    if(data?.content){try{state={...state,...JSON.parse(data.content)};}catch{}}
    applyState();
  }
  function addControls(){
    if(!active)return;
    main.querySelectorAll("article,li,figure,.shared-content-card").forEach(el=>{
      if(el.dataset.pageDeleteAdded)return;
      el.dataset.pageDeleteAdded="1";
      if(getComputedStyle(el).position==="static")el.style.position="relative";
      const del=document.createElement("button");del.type="button";del.className="page-edit-delete";del.textContent="×";del.title="Borrar este elemento";
      del.addEventListener("click",()=>{const key=keyFor(el);if(!state.hidden.includes(key))state.hidden.push(key);el.hidden=true;dirty=true;status("Elemento marcado para borrar. Pulsa Guardar.");});
      el.appendChild(del);
    });
  }
  function enter(){
    active=true;dirty=false;document.body.classList.add("page-editing");button.hidden=true;bar.classList.add("active");
    allEditable().forEach(el=>{keyFor(el);el.dataset.pageEditable="true";el.contentEditable="true";el.addEventListener("input",()=>{state.texts[keyFor(el)]=el.textContent;dirty=true;status("Cambios pendientes de guardar.");});});
    main.querySelectorAll("img").forEach(img=>{if(img.closest("a,button"))return;img.style.cursor="pointer";img.title="Pulsa para cambiar la imagen";img.addEventListener("click",editImage,{once:true});});
    addControls();status("Edita los textos, borra con × o añade un elemento.");
  }
  function editImage(event){if(!active)return;const img=event.currentTarget;const value=prompt("Pega la URL de la nueva imagen:",img.src);if(value===null)return;try{const u=new URL(value);if(!["https:","http:"].includes(u.protocol))throw 0;img.src=u.href;state.texts["image:"+keyFor(img)]=u.href;dirty=true;status("Imagen cambiada. Pulsa Guardar.");}catch{alert("Introduce una dirección http o https válida.");}img.addEventListener("click",editImage,{once:true});}
  async function save(){
    if(!client){status("No se pudo conectar con el guardado.");return;}
    allEditable().forEach(el=>{const key=keyFor(el);state.texts[key]=el.textContent;});
    main.querySelectorAll("img").forEach(img=>{const key="image:"+keyFor(img);if(state.texts[key])img.src=state.texts[key];});
    status("Guardando cambios…");
    const payload={page,title:"__page_editor_state_v1__",content:JSON.stringify(state),image_url:null,extra:{kind:"page-editor-state"}};
    const result=rowId?await client.from("site_content").update(payload).eq("id",rowId):await client.from("site_content").insert(payload).select("id").single();
    if(result.error){status("No se pudo guardar: "+result.error.message);return;}
    if(!rowId)rowId=result.data?.id||null;
    dirty=false;status("¡Guardado! Los cambios ya están compartidos. ♡");
  }
  function exit(){if(dirty&&!confirm("Hay cambios sin guardar. ¿Salir sin guardarlos?"))return;active=false;document.body.classList.remove("page-editing");bar.classList.remove("active");button.hidden=false;main.querySelectorAll("[contenteditable='true']").forEach(el=>{el.contentEditable="false";delete el.dataset.pageEditable;});main.querySelectorAll(".page-edit-delete").forEach(el=>el.remove());main.querySelectorAll("[data-page-delete-added]").forEach(el=>delete el.dataset.pageDeleteAdded);main.querySelectorAll("img").forEach(img=>{img.style.cursor="";img.title="";});}
  button.addEventListener("click",()=>{if(!rowId&&client)load().then(enter);else enter();});
  document.getElementById("pageEditClose").addEventListener("click",exit);
  document.getElementById("pageSave").addEventListener("click",save);
  document.getElementById("pageAddItem").addEventListener("click",()=>{const title=prompt("Título del nuevo elemento:");if(title===null)return;const text=prompt("Texto o descripción (puedes dejarlo vacío):")||"";state.added.push({title:title.trim(),text});applyState();dirty=true;addControls();status("Elemento añadido. Pulsa Guardar.");});
  load();
  const observer=new MutationObserver(()=>{if(active)addControls();});observer.observe(main,{childList:true,subtree:true});
})();