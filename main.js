import { mountPortrait } from './head-tracker.js';
mountPortrait(document.querySelector('#portrait'));
const reduced = matchMedia('(prefers-reduced-motion: reduce)');

const gallery = document.querySelector('#gallery');
const wheel = document.querySelector('#wheel');
const details = [...document.querySelectorAll('.details article')];
const dots = [...document.querySelectorAll('.dots button')];
const total = details.length;
const increment = 360 / total;
let position = 0;
function rotate(angle) { wheel.style.setProperty('--rotation', angle+'deg'); }
function select(value) {
  position = value;
  const active = ((value % total) + total) % total;
  rotate(-value * increment);
  details.forEach((article,i) => { article.hidden = i !== active; });
  dots.forEach((button,i) => button.setAttribute('aria-pressed', i === active));
  document.querySelector('#count').textContent = (active+1)+' / '+total;
}
document.querySelector('#prev').onclick = () => select(position-1);
document.querySelector('#next').onclick = () => select(position+1);
dots.forEach((button,i) => button.onclick = () => {
  const delta = ((i-position)%total + total)%total;
  select(position + (delta > total/2 ? delta-total : delta));
});
gallery.addEventListener('keydown', e => {
  if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
  e.preventDefault();
  select(position + (e.key === 'ArrowLeft' ? -1 : 1));
});
let drag;
gallery.addEventListener('pointerdown', e => {
  if (!e.isPrimary || e.button !== 0) return;
  drag = {id:e.pointerId,x:e.clientX};
  gallery.setPointerCapture(e.pointerId);
  wheel.style.transition = 'none';
});
gallery.addEventListener('pointermove', e => {
  if (!drag || drag.id !== e.pointerId || reduced.matches) return;
  const fraction = Math.max(-1, Math.min(1,(e.clientX-drag.x)/(gallery.clientWidth*.38)));
  rotate((-position + fraction)*increment);
});
function endDrag(e) {
  if (!drag || drag.id !== e.pointerId) return;
  const dx = e.clientX-drag.x;
  const step = e.type === 'pointerup' && Math.abs(dx)>30 ? -Math.sign(dx) : 0;
  drag = null;
  wheel.style.transition = '';
  select(position+step);
}
gallery.addEventListener('pointerup',endDrag);
gallery.addEventListener('lostpointercapture',endDrag);
gallery.addEventListener('pointercancel',endDrag);
select(0);


const pauseButton = document.querySelector('#autoplay');
const descriptions = document.querySelector('.details');
let playing = !reduced.matches;
let inView = false;
let timer = 0;
function updateAutoplay() {
  clearInterval(timer);
  const running = playing && inView && !document.hidden && !drag;
  pauseButton.textContent = playing ? 'Pause' : 'Play';
  pauseButton.setAttribute('aria-label', (playing ? 'Pause' : 'Start') + ' automatic project rotation');
  descriptions.setAttribute('aria-live', running ? 'off' : 'polite');
  if (running) timer = setInterval(() => select(position + 1), 1000);
}
function pauseRotation() { playing = false; updateAutoplay(); }
pauseButton.addEventListener('click', () => { playing = !playing; updateAutoplay(); });
const work = document.querySelector('#work');
work.addEventListener('pointerdown', e => { if (!pauseButton.contains(e.target)) pauseRotation(); });
work.addEventListener('focusin', e => { if (e.target !== pauseButton) pauseRotation(); });
reduced.addEventListener('change', () => { playing = !reduced.matches; updateAutoplay(); });
document.addEventListener('visibilitychange', updateAutoplay);
new IntersectionObserver(([entry]) => { inView = entry.isIntersecting; updateAutoplay(); }, {threshold:0.25}).observe(gallery);
updateAutoplay();

const reveals = new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (!entry.isIntersecting) continue;
    entry.target.classList.add('entered');
    reveals.unobserve(entry.target);
  }
}, {threshold:0.08});
document.querySelectorAll('.panel').forEach(panel => reveals.observe(panel));
