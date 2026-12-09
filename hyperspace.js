(() => {
  'use strict';
  const stage=document.querySelector('.hx-lab-stage'), ignite=document.querySelector('.hx-ignite');
  if(stage && ignite){
    const buttons=[...document.querySelectorAll('[data-crystal]')], status=document.querySelector('.hx-lab-status');
    let active=false, crystal='cyan';
    const labels={cyan:'Blau',red:'Rot',green:'Grün',purple:'Violett'};
    function update(){
      stage.dataset.crystalStage=crystal;
      stage.classList.toggle('is-ignited',active);
      ignite.setAttribute('aria-pressed',String(active));
      ignite.lastElementChild.textContent=active?'Laserschwert deaktivieren':'Laserschwert aktivieren';
      stage.querySelector('.hx-stage-status').textContent=active?'ONLINE':'STANDBY';
      status.textContent=active?`Klinge aktiv · ${labels[crystal]}`:`System bereit · ${labels[crystal]} gewählt`;
      buttons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.crystal===crystal)));
    }
    buttons.forEach(b=>b.addEventListener('click',()=>{crystal=b.dataset.crystal;update();}));
    ignite.addEventListener('click',()=>{active=!active;update();});update();
  }
  const hero=document.querySelector('.fs-hero');
  if(hero && matchMedia('(pointer:fine)').matches && !matchMedia('(prefers-reduced-motion:reduce)').matches){
    hero.addEventListener('pointermove',e=>{const r=hero.getBoundingClientRect();hero.style.setProperty('--hx-x',`${((e.clientX-r.left)/r.width-.5)*16}px`);hero.style.setProperty('--hx-y',`${((e.clientY-r.top)/r.height-.5)*16}px`);},{passive:true});
    hero.addEventListener('pointerleave',()=>{hero.style.setProperty('--hx-x','0px');hero.style.setProperty('--hx-y','0px');});
  }
  const dialog=document.querySelector('#fsVideo');
  document.querySelectorAll('[data-video-open]').forEach((button,i)=>{if(i===0)return;button.addEventListener('click',()=>{const video=dialog?.querySelector('video');if(!video)return;if(!video.getAttribute('src'))video.src=video.dataset.src;dialog.showModal();video.play().catch(()=>{});});});
})();

;(()=>{const v=document.querySelector('.fs-energy-video');if(!v)return;const motion=matchMedia('(prefers-reduced-motion: reduce)');let visible=false;function update(){if(motion.matches||!visible){v.pause();return;}if(!v.getAttribute('src'))v.src=v.dataset.src;v.muted=true;v.play().catch(()=>v.classList.remove('is-playing'));}v.addEventListener('playing',()=>v.classList.add('is-playing'));v.addEventListener('error',()=>v.classList.remove('is-playing'));if(motion.addEventListener)motion.addEventListener('change',update);else if(motion.addListener)motion.addListener(update);if('IntersectionObserver' in window){new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;update();},{threshold:.1}).observe(v.parentElement);}else{visible=true;update();}})();

;(()=>{
 const v=document.querySelector('.fs-hero-video');if(!v)return;
 const motion=matchMedia('(prefers-reduced-motion: reduce)');let visible=true;
 function update(){
   if(motion.matches||!visible||document.hidden){v.pause();return;}
   if(!v.getAttribute('src'))v.src=v.dataset.src;
   v.muted=true;v.defaultMuted=true;
   v.defaultPlaybackRate=1;v.playbackRate=1;
   v.play().catch(()=>v.classList.remove('is-playing'));
 }
 v.addEventListener('loadedmetadata',()=>{v.defaultPlaybackRate=1;v.playbackRate=1;});
 v.addEventListener('playing',()=>v.classList.add('is-playing'));
 v.addEventListener('error',()=>v.classList.remove('is-playing'));
 document.addEventListener('visibilitychange',update);
 if(motion.addEventListener)motion.addEventListener('change',update);else if(motion.addListener)motion.addListener(update);
 if('IntersectionObserver' in window)new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;update();},{threshold:.05}).observe(v.closest('.fs-hero'));
 update();
})();
