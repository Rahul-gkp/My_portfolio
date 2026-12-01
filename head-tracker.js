/** Frame indices refer to the decoded clip in presentation order. */
const LEFT = 66;
const IDLE = 96;
const RIGHT = 122;
const FRAME_SIZE = 128;
const FRAMES = 240;
const IDLE_DELAY_MS = 1600;
const RESPONSE_MS = 120;

export function frameAt(clientX, viewportWidth) {
  const x = Math.max(-1, Math.min(1, 2 * clientX / Math.max(1, viewportWidth) - 1));
  return IDLE + x * (x < 0 ? IDLE - LEFT : RIGHT - IDLE);
}

export function mountPortrait(root) {
  const canvas = root.querySelector('canvas');
  const context = canvas.getContext('2d');
  if (!context) return;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let sheet, loading, visible = false, current = IDLE, target = IDLE;
  let raf = 0, previousTime = 0, timer = 0, painted = IDLE;
  function paint(frame) {
    if (frame === painted) return;
    if (frame !== IDLE) {
      context.drawImage(sheet, frame * FRAME_SIZE, 0, FRAME_SIZE, FRAME_SIZE,
                        0, 0, FRAME_SIZE, FRAME_SIZE);
    }
    canvas.hidden = frame === IDLE;
    painted = frame;
  }
  function tick(time) {
    raf = 0;
    const dt = previousTime ? Math.min(64, time - previousTime) : 16;
    previousTime = time;
    current += (target-current) * (1-Math.exp(-dt/RESPONSE_MS));
    if (Math.abs(target-current) < 0.03) current = target;
    paint(Math.round(current));
    if (current !== target) schedule();
    else previousTime = 0;
  }
  function schedule() {
    if (!raf && sheet && visible && !document.hidden && !motion.matches && current !== target)
      raf = requestAnimationFrame(tick);
  }
  function reset(immediate = false) {
    clearTimeout(timer);
    target = IDLE;
    if (immediate) {
      cancelAnimationFrame(raf);
      raf = previousTime = 0;
      current = IDLE;
      paint(IDLE);
    } else schedule();
  }
  function load() {
    if (loading || sheet) return;
    const image = new Image();
    loading = true;
    image.onload = () => {
      loading = false;
      if (image.naturalWidth !== FRAME_SIZE*FRAMES || image.naturalHeight !== FRAME_SIZE) return;
      sheet = image;
      schedule();
    };
    image.onerror = () => { loading = false; };
    image.src = '/hero/head-strip.jpg';
  }
  function move(e) {
    if (!visible || document.hidden || motion.matches || !e.isPrimary) return;
    target = frameAt(e.clientX, document.documentElement.clientWidth);
    clearTimeout(timer);
    timer = setTimeout(() => reset(), IDLE_DELAY_MS);
    load();
    schedule();
  }
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (!visible) reset(true);
  }).observe(root);
  window.addEventListener('pointermove', move, {passive:true});
  window.addEventListener('pointerdown', move, {passive:true});
  window.addEventListener('pointerout', e => { if (!e.relatedTarget) reset(); });
  window.addEventListener('pointercancel', () => reset());
  window.addEventListener('blur', () => reset());
  document.addEventListener('visibilitychange', () => { if (document.hidden) reset(true); });
  motion.addEventListener('change', () => reset(true));
}
