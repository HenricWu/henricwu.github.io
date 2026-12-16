(() => {
  const diagrams = [...document.querySelectorAll('.research-diagram')];
  if (!diagrams.length || !('IntersectionObserver' in window)) return;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const visible = new Set();
  const sync = () => diagrams.forEach(diagram => diagram.classList.toggle('is-animating', visible.has(diagram) && !reduced.matches && !document.hidden));
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => entry.isIntersecting ? visible.add(entry.target) : visible.delete(entry.target));
    sync();
  }, {threshold: .25});
  diagrams.forEach(diagram => observer.observe(diagram));
  reduced.addEventListener('change', sync);
  document.addEventListener('visibilitychange', sync);
})();

(() => {
  const gallery = document.querySelector('.photo-gallery');
  if (!gallery) return;
  const track = gallery.querySelector('.photo-track');
  const dots = [...gallery.querySelectorAll('.photo-dots button')];
  const play = gallery.querySelector('.photo-play');
  const frameIndex = gallery.parentElement.querySelector('.frame-index');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  let index = 0, timer, scrollTimer, visible = false, hovered = false;
  let playing = !reduced.matches;
  const syncPlayback = () => {
    clearInterval(timer);
    play.textContent = playing ? 'Pause' : 'Play';
    play.setAttribute('aria-label', playing ? 'Pause photo slideshow' : 'Play photo slideshow');
    const running = playing && visible && !hovered && !document.hidden;
    gallery.classList.toggle('gallery-playing', running);
    if (running) {
      timer = setInterval(() => go(index + 1), 5500);
    }
  };
  const go = next => {
    index = (next + dots.length) % dots.length;
    track.scrollTo({left: index * track.clientWidth, behavior: reduced.matches ? 'instant' : 'smooth'});
  };
  const pause = () => { playing = false; syncPlayback(); };
  const manual = next => { pause(); go(next); };
  gallery.querySelector('.photo-prev').addEventListener('click', () => manual(index - 1));
  gallery.querySelector('.photo-next').addEventListener('click', () => manual(index + 1));
  dots.forEach((dot, i) => dot.addEventListener('click', () => manual(i)));
  play.addEventListener('click', () => { playing = !playing; syncPlayback(); });
  track.addEventListener('pointerdown', pause, {passive: true});
  track.addEventListener('wheel', pause, {passive: true});
  track.addEventListener('keydown', event => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault(); manual(index + (event.key === 'ArrowRight' ? 1 : -1));
  });
  track.addEventListener('scroll', () => {
    clearTimeout(scrollTimer);
    scrollTimer = setTimeout(() => {
      index = Math.round(track.scrollLeft / track.clientWidth);
      if (frameIndex) frameIndex.textContent = [index + 1,dots.length].map(n => String(n).padStart(2,'0')).join(' / ');
      dots.forEach((dot, i) => dot.setAttribute('aria-current', String(i === index)));
    }, 100);
  }, {passive: true});
  gallery.addEventListener('pointerenter', event => {
    if (event.pointerType === 'mouse') { hovered = true; syncPlayback(); }
  });
  gallery.addEventListener('pointerleave', () => { hovered = false; syncPlayback(); });
  // Focusing Pause before its click must not invert the requested action.
  gallery.addEventListener('focusin', event => {
    if (event.target !== play) pause();
  });
  document.addEventListener('visibilitychange', syncPlayback);
  reduced.addEventListener('change', () => { if (reduced.matches) pause(); });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(entries => {
      visible = entries[0].intersectionRatio >= .25;
      syncPlayback();
    }, {threshold: .25}).observe(gallery);
  } else {
    playing = false;
    visible = true;
  }
  const alignPhoto = () => track.scrollTo({left: index * track.clientWidth, behavior: 'instant'});
  if ('ResizeObserver' in window) new ResizeObserver(alignPhoto).observe(track);
  else window.addEventListener('resize', alignPhoto);
  gallery.classList.add('gallery-ready');
  syncPlayback();
})();
