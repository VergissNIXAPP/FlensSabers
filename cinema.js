(() => {
  'use strict';
  const year = document.getElementById('y'); if(year) year.textContent = new Date().getFullYear();
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const progress = document.querySelector('.fs-progress');
  let pending = false;
  function updateProgress(){pending=false; const max=document.documentElement.scrollHeight-innerHeight; if(progress) progress.style.width = `${max>0?Math.min(100,Math.max(0,scrollY/max*100)):0}%`;}
  addEventListener('scroll',()=>{if(!pending){pending=true;requestAnimationFrame(updateProgress);}},{passive:true});addEventListener('resize',updateProgress);updateProgress();
  if(!reduced.matches && 'IntersectionObserver' in window){const observer=new IntersectionObserver(entries=>{entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('fs-visible');observer.unobserve(entry.target);}});},{threshold:.08});document.body.classList.add('fs-motion');document.querySelectorAll('.fs-reveal').forEach(el=>observer.observe(el));}
  const side=document.querySelector('.fs-side-switch');
  function setSide(dark){document.body.classList.toggle('fs-dark-side',dark);if(side){side.setAttribute('aria-pressed',String(dark));side.lastElementChild.textContent=dark?'DARK SIDE':'LIGHT SIDE';}}
  try{setSide(localStorage.getItem('fs_cinema_side')==='dark');}catch(_){}
  side?.addEventListener('click',()=>{const dark=!document.body.classList.contains('fs-dark-side');setSide(dark);try{localStorage.setItem('fs_cinema_side',dark?'dark':'light');}catch(_){}});
  const dialog=document.getElementById('fsVideo'), video=dialog?.querySelector('video');
  document.querySelector('[data-video-open]')?.addEventListener('click',()=>{if(!dialog||!video)return;if(!video.getAttribute('src'))video.src=video.dataset.src;dialog.showModal();video.play().catch(()=>{});});
  dialog?.querySelector('[data-video-close]')?.addEventListener('click',()=>dialog.close());dialog?.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();}});dialog?.addEventListener('close',()=>video?.pause());
  const canvas=document.querySelector('.fs-particles');if(!canvas||reduced.matches)return;const ctx=canvas.getContext('2d');if(!ctx)return;let w,h,dpr,particles=[],frame=0,visible=true,last=0;
  function resize(){const rect=canvas.getBoundingClientRect();w=rect.width;h=rect.height;dpr=Math.min(devicePixelRatio||1,1.5);canvas.width=w*dpr;canvas.height=h*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);particles=Array.from({length:w<720?22:48},()=>({x:Math.random()*w,y:Math.random()*h,r:Math.random()*1.7+.3,v:.12+Math.random()*.4,a:.15+Math.random()*.5,hot:Math.random()>.5}));}
  function tick(t){frame=0;if(!visible||document.hidden||reduced.matches)return;const dt=Math.min(2,(t-last)/16.67||1);last=t;ctx.clearRect(0,0,w,h);for(const p of particles){p.y-=p.v*dt;p.x+=.12*dt;if(p.y<0){p.y=h;p.x=Math.random()*w;}if(p.x>w)p.x=0;ctx.fillStyle=p.hot?`rgba(255,117,83,${p.a})`:`rgba(126,218,255,${p.a})`;ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,Math.PI*2);ctx.fill();}frame=requestAnimationFrame(tick);}
  function start(){if(!frame&&visible&&!document.hidden&&!reduced.matches){last=0;frame=requestAnimationFrame(tick);}}
  function stop(){if(frame)cancelAnimationFrame(frame);frame=0;}
  resize();addEventListener('resize',resize,{passive:true});document.addEventListener('visibilitychange',()=>document.hidden?stop():start());if('IntersectionObserver' in window)new IntersectionObserver(e=>{visible=e[0].isIntersecting;visible?start():stop();}).observe(canvas);reduced.addEventListener?.('change',()=>reduced.matches?stop():start());start();
})();
