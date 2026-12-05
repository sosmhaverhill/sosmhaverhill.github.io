(function () {
  const root = document.querySelector('[data-slideshow]');
  if (!root) return;

  const frame = root.querySelector('.slideshow-frame');
  const slides = [...root.querySelectorAll('.slideshow-slide')];
  const prevButton = root.querySelector('.slideshow-prev');
  const nextButton = root.querySelector('.slideshow-next');
  const dotsWrap = root.querySelector('.slideshow-dots');
  const status = root.querySelector('.slideshow-status');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const INTERVAL = 5000;
  const SWIPE = 40;
  let index = 0;
  let timer = null;
  let hold = 0;

  slides.forEach((_, i) => {
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.className = 'slideshow-dot';
    dot.setAttribute('aria-label', `Show photo ${i + 1} of ${slides.length}`);
    if (i === 0) dot.setAttribute('aria-current', 'true');
    dot.addEventListener('click', () => {
      go(i);
      interact();
    });
    dotsWrap.append(dot);
  });
  const dots = [...dotsWrap.querySelectorAll('.slideshow-dot')];

  function go(next) {
    index = (next + slides.length) % slides.length;
    slides.forEach((slide, i) => {
      const on = i === index;
      slide.classList.toggle('is-active', on);
      slide.setAttribute('aria-hidden', on ? 'false' : 'true');
    });
    dots.forEach((dot, i) => {
      if (i === index) dot.setAttribute('aria-current', 'true');
      else dot.removeAttribute('aria-current');
    });
    if (status) status.textContent = `Photo ${index + 1} of ${slides.length}`;
  }

  function step(delta) {
    go(index + delta);
  }

  function canAutoplay() {
    return !reduceMotion.matches && hold === 0 && !document.hidden;
  }

  function stop() {
    if (timer) {
      window.clearInterval(timer);
      timer = null;
    }
  }

  function start() {
    stop();
    if (!canAutoplay()) return;
    timer = window.setInterval(() => step(1), INTERVAL);
  }

  function interact() {
    stop();
    start();
  }

  function pause() {
    hold += 1;
    stop();
  }

  function resume() {
    hold = Math.max(0, hold - 1);
    start();
  }

  prevButton.addEventListener('click', () => {
    step(-1);
    interact();
  });
  nextButton.addEventListener('click', () => {
    step(1);
    interact();
  });

  root.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      step(-1);
      interact();
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      step(1);
      interact();
    }
  });

  if (window.matchMedia('(hover: hover)').matches) {
    root.addEventListener('pointerenter', pause);
    root.addEventListener('pointerleave', resume);
  }
  root.addEventListener('focusin', pause);
  root.addEventListener('focusout', event => {
    if (!root.contains(event.relatedTarget)) resume();
  });

  let startX = 0;
  let startY = 0;
  let tracking = false;

  frame.addEventListener('pointerdown', event => {
    if (event.button && event.button !== 0) return;
    tracking = true;
    startX = event.clientX;
    startY = event.clientY;
  });

  frame.addEventListener('pointerup', event => {
    if (!tracking) return;
    tracking = false;
    const dx = event.clientX - startX;
    const dy = event.clientY - startY;
    if (Math.abs(dx) >= SWIPE && Math.abs(dx) > Math.abs(dy)) {
      step(dx < 0 ? 1 : -1);
      interact();
    }
  });

  frame.addEventListener('pointercancel', () => {
    tracking = false;
  });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stop();
    else start();
  });

  if (typeof reduceMotion.addEventListener === 'function') {
    reduceMotion.addEventListener('change', () => {
      if (reduceMotion.matches) stop();
      else start();
    });
  }

  go(0);
  start();
})();
