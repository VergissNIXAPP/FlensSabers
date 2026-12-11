(() => {
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const intro=document.querySelector('.intro');let seen=false;try{seen=sessionStorage.getItem('flens-intro-seen')==='1';sessionStorage.setItem('flens-intro-seen','1');}catch{}
 if(intro){const hide=()=>intro.remove();if(seen||reduced.matches)hide();else{intro.querySelector('button')?.addEventListener('click',hide);setTimeout(hide,1800);}}
 const menu=document.querySelector('#mobile-menu'),button=document.querySelector('.menu-button');
 function setMenu(open){menu.hidden=!open;button.setAttribute('aria-expanded',String(open));button.setAttribute('aria-label',open?'Menü schließen':'Menü öffnen');}
 if(menu&&button){button.addEventListener('click',()=>setMenu(menu.hidden));menu.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>setMenu(false)));addEventListener('keydown',e=>{if(e.key==='Escape')setMenu(false);});addEventListener('resize',()=>{if(innerWidth>767)setMenu(false);});}
 if(!reduced.matches&&'IntersectionObserver'in window){const obs=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.animate([{opacity:.4,transform:'translateY(22px)'},{opacity:1,transform:'translateY(0)'}],{duration:650,easing:'ease-out'});obs.unobserve(e.target);}}),{threshold:.12});document.querySelectorAll('[data-reveal]').forEach(e=>obs.observe(e));}
 const canvas=document.querySelector('.particle-canvas');if(!canvas||reduced.matches||innerWidth<768)return;const ctx=canvas.getContext('2d');if(!ctx)return;let w,h,frame=0,visible=true,particles=[];
 function resize(){w=canvas.clientWidth;h=canvas.clientHeight;const d=Math.min(devicePixelRatio,1.5);canvas.width=w*d;canvas.height=h*d;ctx.setTransform(d,0,0,d,0,0);particles=Array.from({length:60},()=>({x:Math.random()*w,y:Math.random()*h,r:Math.random()*1.5+.2,v:Math.random()*.4+.1,a:Math.random()*.5+.15}));}
 function tick(){frame=0;if(!visible||document.hidden||reduced.matches)return;ctx.clearRect(0,0,w,h);for(const p of particles){p.y-=p.v;if(p.y<0)p.y=h;ctx.fillStyle=`rgba(118,220,245,${p.a})`;ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,Math.PI*2);ctx.fill();}frame=requestAnimationFrame(tick);}
 function start(){if(!frame&&visible&&!document.hidden&&!reduced.matches)frame=requestAnimationFrame(tick);}function stop(){if(frame)cancelAnimationFrame(frame);frame=0;}
 resize();addEventListener('resize',resize);document.addEventListener('visibilitychange',()=>document.hidden?stop():start());if('IntersectionObserver'in window)new IntersectionObserver(e=>{visible=e[0].isIntersecting;visible?start():stop();}).observe(canvas);reduced.addEventListener?.('change',()=>reduced.matches?stop():start());start();
})();
