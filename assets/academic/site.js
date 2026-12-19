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
  const photos = [...track.querySelectorAll('img')];
  const count = photos.length;
  if (count < 2 || dots.length !== count) return;

  // Extend native scroll snapping by one frame at either end. Keep the
  // original first child in place for its entrance animation.
  const duplicate = photo => {
    const copy = photo.cloneNode(false);
    copy.alt = '';
    copy.setAttribute('aria-hidden', 'true');
    copy.removeAttribute('fetchpriority');
    copy.loading = 'lazy';
    return copy;
  };
  const before = duplicate(photos[count - 1]);
  const after = duplicate(photos[0]);
  before.style.order = '-1';
  track.append(before, after);
  const slots = [before, ...photos, after];
  const offset = slot => slots[slot].offsetLeft - before.offsetLeft;
  const showSlot = (slot, behavior = 'instant') => track.scrollTo({left: offset(slot), behavior});
  const duration = 5500;
  frameIndex?.style.setProperty('--photo-duration', duration+'ms');
  let index = 0, timer, scrollTimer, visible = false, hovered = false, touch;
  let playing = !reduced.matches;
  const syncPlayback = () => {
    play.textContent = playing ? 'Pause' : 'Play';
    play.setAttribute('aria-label', playing ? 'Pause photo slideshow' : 'Play photo slideshow');
    const running = playing && visible && !hovered && !touch && !document.hidden;
    gallery.classList.toggle('gallery-playing', running);
    if (running && !timer) {
      timer = setInterval(() => go(index + 1), duration);
    } else if (!running) {
      clearInterval(timer);
      timer = null;
    }
  };
  const go = next => {
    index = (next + count) % count;
    showSlot(next + 1, reduced.matches ? 'instant' : 'smooth');
  };
  const pause = () => { playing = false; syncPlayback(); };
  const manual = next => { pause(); go(next); };
  gallery.querySelector('.photo-prev').addEventListener('click', () => manual(index - 1));
  gallery.querySelector('.photo-next').addEventListener('click', () => manual(index + 1));
  dots.forEach((dot, i) => dot.addEventListener('click', () => manual(i)));
  play.addEventListener('click', () => {
    playing = !playing;
    if (playing) hovered = false; // Explicit Play works without moving the mouse away.
    syncPlayback();
  });
  // A page scroll starting over the portrait should not switch off the album.
  track.addEventListener('click', pause);
  track.addEventListener('wheel', event => {
    if (!event.ctrlKey && (event.shiftKey || Math.abs(event.deltaX) > Math.abs(event.deltaY))) pause();
  }, {passive: true});
  track.addEventListener('touchstart', event => {
    touch = event.touches[0];
    syncPlayback();
  }, {passive: true});
  const release = event => {
    const end = event.changedTouches[0];
    if (touch && end && event.type === 'touchend') {
      const dx = Math.abs(end.clientX-touch.clientX);
      if (dx > 10 && dx > Math.abs(end.clientY-touch.clientY)) playing = false;
    }
    touch = null;
    syncPlayback();
  };
  track.addEventListener('touchend', release, {passive: true});
  track.addEventListener('touchcancel', release, {passive: true});
  track.addEventListener('keydown', event => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault(); manual(index + (event.key === 'ArrowRight' ? 1 : -1));
  });
  let alignedWidth;
  const settle = () => {
    clearTimeout(scrollTimer);
    // Resizing can trigger a snap at the old pixel offset before ResizeObserver runs.
    if (track.clientWidth !== alignedWidth) return;
    const slot = slots.findIndex((_, i) => Math.abs(track.scrollLeft - offset(i)) < 2);
    if (slot < 0) return;
    index = (slot + count - 1) % count;
    // Swap the settled edge copy for its identical original without scrolling back.
    if (slot === 0 || slot === count + 1) showSlot(index + 1);
    if (frameIndex) frameIndex.textContent = [index + 1,count].map(n => String(n).padStart(2,'0')).join(' / ');
    dots.forEach((dot, i) => dot.setAttribute('aria-current', String(i === index)));
  };
  track.addEventListener('scrollend', settle);
  track.addEventListener('scroll', () => {
    clearTimeout(scrollTimer);
    scrollTimer = setTimeout(settle, 100); // Older mobile browsers lack scrollend.
  }, {passive: true});
  gallery.addEventListener('pointerenter', event => {
    if (event.pointerType === 'mouse') { hovered = true; syncPlayback(); }
  });
  gallery.addEventListener('pointerleave', () => { hovered = false; syncPlayback(); });
  // Focusing Pause before its click must not invert the requested action.
  gallery.addEventListener('focusin', event => {
    if (event.target !== play && event.target.matches(':focus-visible')) pause();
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
  const alignPhoto = () => {
    alignedWidth = track.clientWidth;
    showSlot(index + 1);
  };
  alignPhoto();
  if ('ResizeObserver' in window) new ResizeObserver(alignPhoto).observe(track);
  else window.addEventListener('resize', alignPhoto);
  gallery.classList.add('gallery-ready');
  syncPlayback();
})();
