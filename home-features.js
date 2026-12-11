(() => {
  'use strict';
  if (window.__fsHomeReady) return; window.__fsHomeReady = true;
  const gate = document.getElementById('memberGate');
  const form = document.getElementById('memberGateForm');
  const pass = document.getElementById('memberPass');
  const error = document.getElementById('gateError');
  const read = (store, key) => { try { return window[store].getItem(key); } catch { return null; } };
  const write = (store,key,value) => { try { window[store].setItem(key,value); } catch {} };
  const hasAccess = () => read('sessionStorage','fs_member') === '1' || read('localStorage','fs_member_pwa') === '1' || document.cookie.split(';').some(c=>c.trim()==='fs_member=1');
  function enter() { write('sessionStorage','fs_member','1'); write('localStorage','fs_member_pwa','1'); try { document.cookie = 'fs_member=1; max-age=31536000; path=/; SameSite=Lax' + (location.protocol==='https:'?'; Secure':''); } catch {} location.assign('members.html'); }
  let opener = null;
  function openGate(el) { if (!gate || gate.open) return; if (hasAccess()) { enter(); return; } opener=el; pass.value=''; error.textContent=''; gate.showModal(); pass.focus(); }
  document.querySelectorAll('[data-secret-logo]').forEach(el => {
    let taps=0,last=0;
    // One native click per mouse/touch activation; no duplicate pointer/touch counting.
    el.addEventListener('click', () => { const now=Date.now(); if(now-last>1100)taps=0; last=now; if(++taps===6){taps=0;openGate(el);} });
  });
  form?.addEventListener('submit',e=>{ e.preventDefault(); if(pass.value.trim()==="DarkSide"){enter();return;} error.textContent='Falsches Passwort. Versuch’s nochmal.';pass.focus();pass.select(); });
  gate?.querySelectorAll('[data-gate-close]').forEach(el=>el.addEventListener('click',()=>gate.close()));
  gate?.addEventListener('click',e=>{if(e.target===gate)gate.close();});
  gate?.addEventListener('close',()=>{pass.value='';error.textContent='';opener?.focus();});
  const side=document.querySelector('[data-side-toggle]');
  function setSide(dark){document.body.classList.toggle('fs-dark-mode',dark);side?.setAttribute('aria-pressed',String(dark));if(side)side.textContent=dark?'DARK SIDE':'LIGHT SIDE';}
  setSide(read('localStorage','fs_cinema_side')==='dark');
  side?.addEventListener('click',()=>{const dark=!document.body.classList.contains('fs-dark-mode');setSide(dark);write('localStorage','fs_cinema_side',dark?'dark':'light');});
  // Play the event video once it enters the viewport. Keep native controls and user pauses.
  const eventVideo = document.querySelector('[data-event-autoplay]');
  if (eventVideo) {
    eventVideo.defaultMuted = true;
    eventVideo.muted = true;
    let attempted = false;
    function startEventVideo() {
      if (attempted) return;
      attempted = true;
      if (!eventVideo.paused || eventVideo.currentTime > 0) return;
      eventVideo.play().catch(() => { /* Browser policy: native play control remains available. */ });
    }
    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(entries => {
        if (entries.some(entry => entry.isIntersecting)) {
          observer.disconnect();
          startEventVideo();
        }
      }, { threshold: 0.25 });
      observer.observe(eventVideo);
    } else {
      startEventVideo();
    }
  }
  const trailer=document.getElementById('fsVideo'), video=trailer?.querySelector('video');
  document.querySelectorAll('[data-video-open]').forEach(b=>b.addEventListener('click',()=>{if(!trailer||!video)return;trailer.showModal();if(!video.src)video.src=video.dataset.src;video.play().catch(()=>{});}));
  trailer?.querySelector('[data-video-close]')?.addEventListener('click',()=>trailer.close());trailer?.addEventListener('click',e=>{if(e.target===trailer)trailer.close();});trailer?.addEventListener('close',()=>video?.pause());
})();
