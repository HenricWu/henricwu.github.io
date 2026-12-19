(() => {
  const root = document.querySelector('.publication-browser');
  if (!root) return;
  const reel = root.querySelector('.paper-reel');
  const slides = [...reel.querySelectorAll('.paper-slide')];
  const toolbar = root.querySelector('.paper-toolbar');
  const previous = toolbar.querySelector('.paper-prev');
  const next = toolbar.querySelector('.paper-next');
  const meter = toolbar.querySelector('.paper-meter');
  const counter = toolbar.querySelector('.paper-counter strong');
  const announcement = root.querySelector('.reel-announcement');
  const disclosure = root.querySelector('.publication-disclosure');
  const collapse = root.querySelector('.publication-collapse');
  const viewer = root.querySelector('.figure-viewer');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');

  const shell = root.querySelector('.paper-reel-shell');
  const entry = shell.querySelector('.reel-entry');
  const exit = shell.querySelector('.reel-exit');
  const play = toolbar.querySelector('.strip-play');
  const hint = toolbar.querySelector('.paper-hint');
  const count = slides.length, split = Math.floor(count/2);
  const speed = 26; // CSS pixels per second, matching the published filmstrip.
  const format = n => String(n).padStart(2,'0');
  let head = 0, stride = 0, width = 0, cardWidth = 0, limit = 0, shown = 1;
  let playing = true, visible = false, holding = false, loopReady = false;
  let animation = 0, lastTime = 0, position = 0, announced, orderTimer;
  const enabled = () => playing && loopReady && !reduced.matches;

  // Move each half to the end once it has cleared the left edge. Compensate
  // for its width in the same frame, keeping one copy of each link in the DOM.
  slides.slice(split).forEach(card => card.classList.add('loop-tail'));
  function setHead(index) {
    head = index;
    reel.classList.toggle('is-shifted', head !== 0);
  }
  // Preserve the view when returning native scrolling to the 1…10 order.
  // While both ends are visible, wait until the gesture clears the seam.
  function restoreOrder() {
    if (!head) return;
    const x = reel.scrollLeft - (count-head)*stride;
    const left = x < -1 ? x + count*stride : Math.max(0,x);
    if (left > limit+1) return;
    setHead(0);
    reel.scrollLeft = left;
  }
  function tick(time) {
    if (lastTime) {
      position += Math.min(time-lastTime,50)*speed/1000;
      const span = (head ? count-split : split)*stride;
      if (position >= span) {
        position -= span;
        setHead(head ? 0 : split);
      }
      reel.scrollLeft = position;
    }
    lastTime = time;
    animation = requestAnimationFrame(tick);
  }
  function sync() {
    const active = enabled();
    const running = active && visible && !holding && !document.hidden && !viewer.open && !disclosure.open;
    shell.classList.toggle('is-gliding',running);
    play.hidden = !loopReady || reduced.matches;
    play.classList.toggle('is-playing',active);
    play.querySelector('span').textContent = active ? 'Pause' : 'Play';
    play.setAttribute('aria-label',(active ? 'Pause' : 'Play')+' paper carousel');
    hint.textContent = active ? 'Click a card to pause' : 'Scroll to browse';
    if (!running) {
      cancelAnimationFrame(animation);
      animation = lastTime = 0;
    } else if (!animation) {
      reel.classList.add('is-free');
      position = reel.scrollLeft;
      animation = requestAnimationFrame(tick);
    }
  }

  // Moving light follows the cards, including across the wrap. Peak intensity
  // occurs when the gap between successive cards passes the edge.
  function lightEdge(edge, distance, direction) {
    const angle = 2*Math.PI*(distance + (stride-cardWidth)/2)/stride;
    const glow = ((1+Math.cos(angle))/2)**6;
    edge.style.setProperty('--glow',(.52 + .48*glow).toFixed(3));
    edge.style.setProperty('--sweep',(126 + direction*104*Math.sin(2*angle)).toFixed(1)+'%');
  }
  // The last snap is clamped to the right edge. Use the same nearest
  // group for numbering and navigation so End → Next takes just one step.
  function firstSlot(x) {
    const spare = width - cardWidth - (shown - 1)*stride;
    return Math.round((x + spare/2)/stride);
  }
  function update() {
    if (!stride || reel.clientWidth !== width) return;
    const x = Math.max(0,Math.min(limit,reel.scrollLeft));
    if (!animation) position = x;
    if (animation) {
      lightEdge(entry,x+width,1);
      lightEdge(exit,x,-1);
    }
    const offset = (head + x/stride) % count;
    const first = (head + firstSlot(x)) % count;
    const last = (first+shown-1) % count;
    const separator = first > last ? ', ' : '–';
    const range = format(first+1) + (first === last ? '' : separator+format(last+1));
    meter.style.setProperty('--position',100*offset/count+'%');
    if (counter.textContent === range) return;
    counter.textContent = range;
    clearTimeout(announced);
    if (enabled()) return;
    announced = setTimeout(() => {
      const names = [slides[first]];
      if (first !== last) names.push(slides[last]);
      announcement.textContent = names.map(card => card.getAttribute('aria-label')).join(', ');
    },180);
  }
  function measure() {
    if (!reel.clientWidth || count < 2) return;
    const oldStride = stride;
    const pinned = oldStride && !enabled() ? firstSlot(position) : null;
    width = reel.clientWidth;
    limit = reel.scrollWidth-width;
    const start = slides[head].getBoundingClientRect();
    cardWidth = start.width;
    stride = slides[head+1].getBoundingClientRect().left-start.left;
    shown = Math.max(1,Math.floor((width+stride-cardWidth)/stride));
    loopReady = split*stride >= width + stride-cardWidth;
    if (oldStride && oldStride !== stride) {
      // Preserve fractional progress while moving, but keep a paused paper
      // fully in view even when the number of columns changes.
      let slot = pinned ?? position/oldStride;
      if (slot > count-shown && loopReady) {
        slot -= head ? count-split : split;
        setHead(head ? 0 : split);
      }
      position = Math.min(limit,slot*stride);
      reel.scrollLeft = position;
    }
    meter.style.setProperty('--portion',100*width/(stride*count)+'%');
    toolbar.hidden = limit <= 1;
    root.classList.add('strip-ready');
    sync();
    update();
  }
  function pause() {
    if (!playing) return;
    playing = false;
    sync();
  }
  play.addEventListener('click', () => {
    playing = !playing;
    if (playing) disclosure.open = false;
    sync();
    if (!playing) reel.scrollLeft = firstSlot(reel.scrollLeft)*stride;
  });

  // Freeze under a pressed pointer. A vertical pan releases the hold without
  // cancelling playback. Only a click or deliberate horizontal input pauses.
  reel.addEventListener('pointerdown',() => {
    holding = true;
    sync();
  },{passive:true});
  function release() {
    if (!holding) return;
    holding = false;
    sync();
  }
  window.addEventListener('pointerup',release,{passive:true});
  window.addEventListener('pointercancel',release,{passive:true});
  window.addEventListener('blur',release);
  function manualScroll() {
    pause();
    restoreOrder();
    reel.classList.remove('is-free');
  }
  // A seam shift itself can fire scrollend before the first frame of
  // a smooth step. Restore only after the whole step has settled.
  function onScroll() {
    update();
    if (!head || enabled() || reel.classList.contains('is-free')) return;
    clearTimeout(orderTimer);
    orderTimer = setTimeout(() => {
      if (!enabled() && !holding && !reel.classList.contains('is-free')) restoreOrder();
    },120);
  }
  let touch;
  reel.addEventListener('touchstart',event => {
    touch = event.touches.length === 1 ? event.touches[0] : null;
  },{passive:true});
  reel.addEventListener('touchmove',event => {
    if (!touch || event.touches.length !== 1) return;
    const dx = Math.abs(event.touches[0].clientX-touch.clientX);
    const dy = Math.abs(event.touches[0].clientY-touch.clientY);
    if (Math.max(dx,dy) < 10) return;
    if (dx > dy) manualScroll();
    touch = null;
  },{passive:true});
  // Trackpads often report small lateral deltas throughout a vertical swipe.
  let wheelX = 0, lastWheel = 0;
  reel.addEventListener('wheel',event => {
    if (event.ctrlKey) return;
    if (event.timeStamp-lastWheel > 160) wheelX = 0;
    lastWheel = event.timeStamp;
    const dx = event.deltaX || (event.shiftKey ? event.deltaY : 0);
    const dy = event.shiftKey ? 0 : event.deltaY;
    if (Math.abs(dx) <= Math.abs(dy)) { wheelX = 0; return; }
    wheelX += dx;
    if (Math.abs(wheelX) >= (event.deltaMode ? 1 : 10)) manualScroll();
  },{passive:true});
  reel.addEventListener('click',event => {
    const card = event.target.closest('.paper-slide');
    pause();
    if (!card || event.target.closest('a,button')) return;
    const x = reel.scrollLeft;
    if (card.offsetLeft < x-1 || card.offsetLeft+card.offsetWidth > x+reel.clientWidth+1) {
      reel.scrollTo({left:card.offsetLeft,behavior:'instant'});
    }
  });
  shell.addEventListener('focusin',event => {
    if (play.contains(event.target) || !event.target.matches(':focus-visible')) return;
    pause();
    const card = event.target.closest('.paper-slide');
    if (card && (card.offsetLeft < reel.scrollLeft-1 ||
        card.offsetLeft+card.offsetWidth > reel.scrollLeft+width+1)) {
      reel.scrollTo({left:card.offsetLeft,behavior:'instant'});
    }
  });
  disclosure.addEventListener('toggle',() => { if (disclosure.open) pause(); });
  document.addEventListener('visibilitychange',sync);
  reduced.addEventListener('change',sync);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    }).observe(reel);
  } else visible = true;

  function move(key) {
    manualScroll();
    let x = reel.scrollLeft;
    const edge = key === 'Home' || key === 'End';
    if (edge) {
      setHead(0);
      x = key === 'Home' ? 0 : limit;
    } else {
      const step = key === 'ArrowRight' ? 1 : -1;
      let target = firstSlot(x) + step;
      if (loopReady && (target > count-shown || target < 0)) {
        const shift = step > 0 ? -(head ? count-split : split) : (head || count-split);
        target += shift;
        setHead(head ? 0 : split);
        reel.scrollLeft = x + shift*stride;
      }
      x = target*stride;
    }
    reel.scrollTo({left:x,behavior:reduced.matches || edge ? 'instant' : 'smooth'});
    update();
  }
  previous.addEventListener('click', () => move('ArrowLeft'));
  next.addEventListener('click', () => move('ArrowRight'));
  shell.addEventListener('keydown',event => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (!['ArrowLeft','ArrowRight','Home','End'].includes(event.key)) return;
    event.preventDefault();
    if (event.target.closest('.paper-slide')) reel.focus({preventScroll:true});
    move(event.key);
  });
  reel.addEventListener('scroll',onScroll,{passive:true});
  if ('ResizeObserver' in window) new ResizeObserver(measure).observe(reel);
  else window.addEventListener('resize',measure);
  measure();

  // Each title goes directly to its permanent article. The disclosure is an
  // independent, complete reading list, also available without JavaScript.
  const summary = disclosure.querySelector('summary');
  collapse.hidden = false;
  collapse.addEventListener('click', () => {
    disclosure.open = false;
    summary.focus({preventScroll:true});
    summary.scrollIntoView({behavior:reduced.matches?'instant':'smooth',block:'center'});
  });
  let wasOpen = false;
  addEventListener('beforeprint', () => { wasOpen = disclosure.open; disclosure.open = true; });
  addEventListener('afterprint', () => { disclosure.open = wasOpen; });

  // The dialog always opens the uncropped original. Without dialog support
  // the explicit Original link still opens the same file.
  if (typeof viewer.showModal !== 'function') return;
  const pan = viewer.querySelector('.viewer-pan');
  const [minus,fit,plus,close] = viewer.querySelectorAll('button');
  const original = viewer.querySelector('a');
  let image, scale = 1, origin;
  let centerX = .5, centerY = .5, viewWidth, viewHeight;
  // Remember the point being inspected before a rotation changes the
  // viewport and clamps its old scroll offsets.
  pan.addEventListener('scroll', () => {
    if (!image || pan.clientWidth !== viewWidth || pan.clientHeight !== viewHeight) return;
    centerX = (pan.scrollLeft + viewWidth/2) / Math.max(viewWidth,image.clientWidth);
    centerY = (pan.scrollTop + viewHeight/2) / Math.max(viewHeight,image.clientHeight);
  }, {passive:true});
  function zoom(next) {
    if (!image) return;
    viewWidth = pan.clientWidth;
    viewHeight = pan.clientHeight;
    const base = Math.min(viewWidth, viewHeight * image.getAttribute('width') / image.getAttribute('height'));
    scale = Math.min(8, Math.max(1,next));
    if (scale === 1) centerX = centerY = .5;
    image.style.width = base * scale + 'px';
    pan.scrollLeft = image.clientWidth*centerX-viewWidth/2;
    pan.scrollTop = image.clientHeight*centerY-viewHeight/2;
    minus.disabled = scale === 1;
    plus.disabled = scale === 8;
  }
  reel.querySelectorAll('.paper-zoom').forEach(button => {
    button.hidden = false;
    button.addEventListener('click',() => {
      pause();
      const plate = button.closest('figure');
      image = plate.querySelector('img').cloneNode();
      image.loading = 'eager';
      image.draggable = false;
      pan.replaceChildren(image);
      original.href = plate.querySelector('.paper-original').href;
      viewer.querySelector('strong').textContent = plate.closest('article').dataset.name;
      viewer.showModal();
      zoom(1);
      close.focus({preventScroll:true});
    });
  });
  pan.addEventListener('dblclick', () => zoom(scale > 1 ? 1 : 2));
  minus.addEventListener('click', () => zoom(scale/2));
  plus.addEventListener('click', () => zoom(scale*2));
  fit.addEventListener('click', () => zoom(1));
  close.addEventListener('click', () => viewer.close());
  viewer.addEventListener('close', () => { image=null; pan.replaceChildren(); });
  viewer.addEventListener('keydown',event => {
    if (event.ctrlKey || event.metaKey) return;
    if (event.key === '+' || event.key === '=') zoom(scale*2);
    if (event.key === '-') zoom(scale/2);
    if (event.key === '0') zoom(1);
  });
  window.addEventListener('resize', () => { if (viewer.open) zoom(scale); });
  pan.addEventListener('pointerdown',event => {
    if (event.pointerType !== 'mouse') return;
    origin = [event.clientX+pan.scrollLeft,event.clientY+pan.scrollTop];
    pan.setPointerCapture(event.pointerId);
  });
  pan.addEventListener('pointermove',event => {
    if (!origin) return;
    pan.scrollLeft = origin[0]-event.clientX;
    pan.scrollTop = origin[1]-event.clientY;
  });
  pan.addEventListener('lostpointercapture',()=>{ origin=null; });
})();
