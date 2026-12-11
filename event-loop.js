(() => {
  'use strict';
  const video = document.querySelector('#events video[data-event-loop]');
  if (!video) return;
  video.controls = false;
  video.loop = true;
  video.defaultMuted = true;
  video.muted = true;
  video.playsInline = true;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  let visible = false, manuallyPaused = false, manualStart = false;
  function syncLabel() {
    video.setAttribute('aria-label', video.paused ? 'FlensSabers Eventvideo abspielen' : 'FlensSabers Eventvideo pausieren');
  }
  function start() { if (video.paused) video.play().catch(syncLabel); }
  function syncPlayback() {
    if (!visible || document.hidden || manuallyPaused || (reduced.matches && !manualStart)) video.pause();
    else start();
  }
  function toggle() {
    if (video.paused) { manuallyPaused = false; manualStart = true; start(); }
    else { manuallyPaused = true; video.pause(); }
  }
  video.addEventListener('click', toggle);
  video.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (!e.repeat) toggle(); }
  });
  video.addEventListener('play', syncLabel);
  video.addEventListener('pause', syncLabel);
  document.addEventListener('visibilitychange', syncPlayback);
  if (reduced.addEventListener) reduced.addEventListener('change', syncPlayback);
  else if (reduced.addListener) reduced.addListener(syncPlayback);
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) if (entry.target === video) visible = entry.isIntersecting && entry.intersectionRatio >= 0.25;
      syncPlayback();
    }, { threshold: [0, 0.25] });
    observer.observe(video);
  } else { visible = true; syncPlayback(); }
  syncLabel();
})();
