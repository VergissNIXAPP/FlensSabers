/* FlensSabers: aktueller Media-Ordner, keine verwaisten Kacheln. */
(function archiveApp(H){
 'use strict';
 const grid=document.getElementById('mediaGrid'),box=document.getElementById('lightbox'),stage=document.getElementById('lightboxStage'),meta=document.getElementById('lightboxMeta'),count=document.getElementById('mediaCount');
 if(!grid||!box||!stage)return;
 const root=new URL('media/',document.baseURI),api='https://api.github.com/repos/VergissNIXAPP/FlensSabers/git/trees/main?recursive=1',raw='https://raw.githubusercontent.com/VergissNIXAPP/FlensSabers/main/media/';
 const buttons=[...document.querySelectorAll('[data-filter]')];
 let all=[],items=[],filter='all',currentKey='',busy=false,initialized=false,lastCheck=0,renderId=0,focusBefore=null;
 const open=()=>box.classList.contains('is-open');
 const say=s=>{if(count)count.textContent=s;};
 function notice(s){const n=document.createElement('div');n.className='media-wall__loading';n.textContent=s;grid.replaceChildren(n);}
 function updateCount(){say(`${items.length} ${items.length===1?'Eintrag':'Einträge'}`);}
 const visibleItems=()=>filter==='all'?all:all.filter(x=>x.type===filter);
 function versioned(path,base,sha){const u=new URL(path,base);if(sha)u.searchParams.set('v',sha);return u.href;}
 function materialize(x,remote){const primary=versioned(x.src,root,x.sha);let poster='';if(x.poster){try{const p=new URL(x.poster,root);if(p.origin===root.origin)poster=p.href;}catch(_){}}return {...x,url:primary,backup:remote?versioned(x.src,raw,x.sha):'',posterUrl:poster};}
 async function request(url,options={}){const c=new AbortController(),t=setTimeout(()=>c.abort(),9000);try{const r=await fetch(url,{cache:'no-store',...options,signal:c.signal});if(!r.ok)throw Error(`HTTP ${r.status}`);return r;}finally{clearTimeout(t);}}
 async function readManifest(){try{return H.metadata(await (await request(new URL('manifest.json',root))).json());}catch(_){return new Map();}}
 async function fromGitHub(metadata){const data=await (await request(api,{headers:{Accept:'application/vnd.github+json'}})).json();if(!Array.isArray(data.tree)||data.truncated)throw Error('GitHub-Dateiliste unvollständig');return H.reconcile(data.tree,metadata).map(x=>materialize(x,true));}
 async function fromManifest(metadata){const files=[...metadata.entries()].map(([key,m])=>({type:'blob',path:'media/'+key,sha:typeof m.sha==='string'?m.sha:''}));const candidates=H.reconcile(files,metadata).map(x=>materialize(x,false));const valid=[];let cursor=0;await Promise.all(Array.from({length:Math.min(6,candidates.length)},async()=>{while(cursor<candidates.length){const x=candidates[cursor++];try{const r=await request(x.url,{method:'HEAD'});const ct=r.headers.get('content-type')||'';if(!/text\/html|application\/json/i.test(ct))valid.push(x);}catch(_){}}}));return valid.sort((a,b)=>a.key.localeCompare(b.key,'de',{numeric:true,sensitivity:'base'}));}
 function removeBad(key){all=all.filter(x=>x.key!==key);items=visibleItems();const tile=[...grid.querySelectorAll('[data-media-key]')].find(t=>t.dataset.mediaKey===key);tile?.remove();updateCount();if(!items.length)notice('Für diese Auswahl sind aktuell keine Medien vorhanden.');}
 function assignSource(el,x,onFail){let retry=false;el.addEventListener('error',()=>{if(!retry&&x.backup&&x.backup!==x.url){retry=true;el.src=x.backup;if(el.tagName==='VIDEO')el.load();}else onFail();});el.src=x.url;}
 function makeTile(x,token){
   const tile=document.createElement('button');tile.type='button';tile.className='media-tile';tile.dataset.mediaKey=x.key;tile.dataset.type=x.type;tile.setAttribute('aria-label',x.title+' öffnen');tile.style.display='none';
   const badge=document.createElement('span');badge.className='media-tile__badge';badge.textContent=x.type==='video'?'Video':'Foto';tile.append(badge);
   const name=document.createElement('span');name.className='media-tile__name';name.textContent=x.title;tile.append(name);
   const alive=()=>token===renderId&&tile.isConnected;
   const reveal=()=>{if(alive())tile.style.display='';};
   const fail=()=>{if(alive())removeBad(x.key);};
   function videoPreview(){
     const v=document.createElement('video');v.className='media-tile__media';v.muted=true;v.defaultMuted=true;v.playsInline=true;v.preload='metadata';v.style.visibility='hidden';
     const placeholder=document.createElement('span');placeholder.textContent=x.title;placeholder.style.cssText='position:absolute;inset:0;display:flex;align-items:flex-end;justify-content:center;text-align:center;padding:18px;color:#f8e9eb;font-size:12px;background:linear-gradient(145deg,#2c131c,#100a0e);pointer-events:none;';
     tile.append(v,placeholder);
     v.addEventListener('loadedmetadata',()=>{reveal();try{if(v.duration>0.15&&Number.isFinite(v.duration))v.currentTime=Math.min(.25,v.duration/2);}catch(_){}});
     v.addEventListener('loadeddata',()=>{v.style.visibility='';placeholder.remove();reveal();});
     assignSource(v,x,fail);
   }
   if(x.type==='video'&&x.posterUrl){const p=document.createElement('img');p.className='media-tile__media';p.alt='';p.decoding='async';p.addEventListener('load',reveal,{once:true});p.addEventListener('error',()=>{p.remove();videoPreview();},{once:true});tile.append(p);p.src=x.posterUrl;}
   else if(x.type==='video')videoPreview();
   else{const im=document.createElement('img');im.className='media-tile__media';im.alt=x.title;im.decoding='async';im.addEventListener('load',reveal);tile.append(im);assignSource(im,x,fail);}
   return tile;
 }
 function render(){
   const token=++renderId;items=visibleItems();buttons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.filter===filter)));updateCount();
   if(!items.length){notice('Für diese Auswahl sind aktuell keine Medien vorhanden.');return;}
   const frag=document.createDocumentFragment();for(const x of items)frag.append(makeTile(x,token));grid.replaceChildren(frag);
 }
 function close(){box.classList.remove('is-open');box.setAttribute('aria-hidden','true');document.body.style.overflow='';stage.replaceChildren();currentKey='';if(focusBefore?.isConnected)focusBefore.focus({preventScroll:true});refresh(false);}
 function show(key){
   const x=items.find(a=>a.key===key);if(!x)return;if(!open())focusBefore=document.activeElement;currentKey=key;
   const el=document.createElement(x.type==='video'?'video':'img');el.className=x.type==='video'?'lightbox__video':'lightbox__img';
   if(x.type==='video'){el.controls=true;el.autoplay=true;el.playsInline=true;if(x.posterUrl)el.poster=x.posterUrl;}else el.alt=x.title;
   stage.replaceChildren(el);if(meta)meta.textContent=x.title;box.classList.add('is-open');box.setAttribute('aria-hidden','false');document.body.style.overflow='hidden';box.querySelector('[data-lightbox-close]')?.focus({preventScroll:true});
   assignSource(el,x,()=>{if(currentKey===key&&el.isConnected){removeBad(key);close();}});
 }
 function step(delta){if(!items.length)return;const i=items.findIndex(x=>x.key===currentKey);show(items[(Math.max(0,i)+delta+items.length)%items.length].key);}
 grid.addEventListener('click',e=>{const tile=e.target.closest('[data-media-key]');if(tile)show(tile.dataset.mediaKey);});
 buttons.forEach(b=>b.addEventListener('click',()=>{filter=b.dataset.filter;render();}));
 box.querySelectorAll('[data-lightbox-close]').forEach(b=>b.addEventListener('click',close));box.querySelector('[data-lightbox-prev]')?.addEventListener('click',()=>step(-1));box.querySelector('[data-lightbox-next]')?.addEventListener('click',()=>step(1));
 window.addEventListener('keydown',e=>{if(!open())return;if(e.key==='Escape')close();if(e.key==='ArrowLeft')step(-1);if(e.key==='ArrowRight')step(1);});
 const signature=list=>JSON.stringify(list.map(x=>[x.key,x.sha,x.title,x.posterUrl,x.backup]));
 async function refresh(force){
   if(busy||open()||document.hidden||(!force&&Date.now()-lastCheck<25000))return;busy=true;lastCheck=Date.now();
   try{
     const metadata=await readManifest();let next;
     try{next=await fromGitHub(metadata);}catch(_){next=await fromManifest(metadata);}
     if(!initialized||signature(next)!==signature(all)){all=next;initialized=true;render();}
   }catch(_){if(!initialized){notice('Das Archiv konnte gerade nicht geladen werden. Es wird automatisch erneut versucht.');say('Archiv vorübergehend nicht verfügbar');}}
   finally{busy=false;}
 }
 notice('Aktualisiere das Media-Archiv …');refresh(true);
 setInterval(()=>refresh(true),120000);
 window.addEventListener('focus',()=>refresh(false));window.addEventListener('online',()=>refresh(true));document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh(false);});
})((function archiveHelpers(){
 const types={image:new Set(['jpg','jpeg','png','webp','gif','avif','bmp','svg']),video:new Set(['mp4','webm','ogg','ogv','m4v','mov'])};
 const typeOf=p=>{const e=p.split('.').pop().toLowerCase();return types.image.has(e)?'image':types.video.has(e)?'video':null};
 const enc=p=>p.split('/').map(encodeURIComponent).join('/');
 function flatten(x){if(Array.isArray(x))return x.flatMap(flatten);if(typeof x==='string')return [{src:x}];if(!x||typeof x!=='object')return [];if(typeof x.src==='string')return [x];return ['value','items','media','files'].flatMap(k=>flatten(x[k]));}
 function metadata(x){const m=new Map();for(const e of flatten(x)){try{const k=decodeURIComponent(e.src.split('?')[0].split('#')[0]).replace(/^\.\//,'');if(k&&!k.startsWith('/')&&!k.split('/').includes('..')&&!k.includes('://')&&typeOf(k)&&!m.has(k))m.set(k,e);}catch(_){}}return m;}
 function reconcile(entries,meta){return entries.filter(e=>e.type==='blob'&&e.path.startsWith('media/')&&typeOf(e.path)).map(e=>{const k=e.path.slice(6),m=meta.get(k)||{};const name=k.split('/').pop();return {key:k,src:enc(k),name,type:typeOf(k),title:typeof m.title==='string'&&m.title?m.title:name.replace(/\.[^.]+$/,'').replace(/[_-]+/g,' '),...(typeof m.poster==='string'&&typeOf(m.poster)==='image'?{poster:m.poster}:{}),sha:e.sha||''};}).sort((a,b)=>a.key.localeCompare(b.key,'de',{numeric:true,sensitivity:'base'}));}
 return {typeOf,enc,flatten,metadata,reconcile};
})());
