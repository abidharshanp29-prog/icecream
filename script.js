(() => {
  const canvas = document.querySelector('#falooda-canvas');
  const ctx = canvas.getContext('2d', { alpha: false });
  const hero = document.querySelector('.hero');
  const currentLabel = document.querySelector('#frame-current');
  const total = 240;
  const images = new Array(total);
  let activeFrame = 0;
  let drawQueued = false;
  let loadIndex = 0;
  const pad = n => String(n).padStart(6, '0');

  function resize() {
    const rect = canvas.getBoundingClientRect();
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(rect.width * ratio);
    canvas.height = Math.round(rect.height * ratio);
    queueDraw();
  }

  function drawFrame(index) {
    let image = images[index];
    if (!image?.complete || !image.naturalWidth) {
      for (let distance = 1; distance < total; distance++) {
        if (images[index - distance]?.complete && images[index - distance]?.naturalWidth) { image = images[index - distance]; break; }
        if (images[index + distance]?.complete && images[index + distance]?.naturalWidth) { image = images[index + distance]; break; }
      }
    }
    if (!image?.complete || !image.naturalWidth) return;
    const cw = canvas.width, ch = canvas.height;
    const scale = Math.max(cw / image.naturalWidth, ch / image.naturalHeight);
    const sw = cw / scale, sh = ch / scale;
    const sx = (image.naturalWidth - sw) / 2, sy = (image.naturalHeight - sh) / 2;
    ctx.clearRect(0, 0, cw, ch);
    ctx.drawImage(image, sx, sy, sw, sh, 0, 0, cw, ch);
    currentLabel.textContent = String(index + 1).padStart(2, '0');
  }

  function queueDraw() {
    if (drawQueued) return;
    drawQueued = true;
    requestAnimationFrame(() => { drawQueued = false; drawFrame(activeFrame); });
  }

  function loadNext() {
    if (loadIndex >= total) return;
    const index = loadIndex++;
    const image = new Image();
    images[index] = image;
    image.decoding = 'async';
    image.onload = queueDraw;
    const folder = String(Math.floor(index / 90) + 1).padStart(2, '0');
    image.src = `frames/${folder}/frame_${pad(index + 1)}.webp`;
    if (index < 12) loadNext();
    else image.onload = () => { queueDraw(); loadNext(); };
  }

  function updateFromScroll() {
    const rect = hero.getBoundingClientRect();
    const travel = hero.offsetHeight - window.innerHeight;
    const progress = Math.max(0, Math.min(1, -rect.top / travel));
    activeFrame = Math.round(progress * (total - 1));
    queueDraw();
  }

  const menuButton = document.querySelector('.menu-toggle');
  menuButton.addEventListener('click', () => {
    const open = document.body.classList.toggle('nav-open');
    menuButton.setAttribute('aria-expanded', String(open));
  });
  document.querySelectorAll('nav a').forEach(link => link.addEventListener('click', () => {
    document.body.classList.remove('nav-open');
    menuButton.setAttribute('aria-expanded', 'false');
  }));

  loadNext();
  resize();
  updateFromScroll();
  window.addEventListener('resize', resize, { passive: true });
  window.addEventListener('scroll', updateFromScroll, { passive: true });
})();
