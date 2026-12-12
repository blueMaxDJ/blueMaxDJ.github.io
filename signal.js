const menu = document.querySelector('#menu');
const links = document.querySelector('nav');
function toggleMenu(open) {
  links.classList.toggle('show', open);
  menu.setAttribute('aria-expanded', open);
}
menu.onclick = () => toggleMenu(!links.classList.contains('show'));
links.onclick = () => toggleMenu(false);
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && links.classList.contains('show')) {
    toggleMenu(false);
    menu.focus();
  }
});

const canvas = document.querySelector('canvas');
const ctx = canvas.getContext('2d');
const motion = document.querySelector('#motion');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let running = !reduced.matches;
let visible = false;
let phase = 0, last = 0, frame;

function draw() {
  ctx.clearRect(0, 0, 600, 420);
  ctx.fillStyle = '#d5d6d0';
  for (let x = 10; x <= 590; x += 20) {
    for (let y = 10; y <= 370; y += 20) ctx.fillRect(x, y, 1.5, 1.5);
  }
  ctx.fillStyle = '#878984';
  for (const x of [10,590]) for (const y of [10,370]) {
    ctx.fillRect(x-5,y,11,1);
    ctx.fillRect(x,y-5,1,11);
  }
  // Draw successive slices of a traveling wave packet from back to front.
  for (let i=0; i<=68; i++) {
    const z = i/68;
    ctx.beginPath();
    for (let j=0; j<=240; j++) {
      const u = j/240;
      const x = 10 + 466*u + 114*z;
      const t = u - .5;
      const amplitude = 147 * Math.exp(-12*t*t - 3*(z-.44)**2);
      const y = 181 + 118*z - 49*u - amplitude*Math.cos(13*t+4*z-1.8+phase);
      ctx.lineTo(x,y);
    }
    ctx.strokeStyle = i>=29 && i<=39 ? '#ff531b' : '#20211f';
    ctx.lineWidth = i>=29 && i<=39 ? 1.75 : 1.05;
    ctx.stroke();
  }
}
new ResizeObserver(() => {
  const scale = Math.min(devicePixelRatio, 2);
  canvas.width = canvas.clientWidth * scale;
  canvas.height = canvas.clientHeight * scale;
  ctx.setTransform(canvas.width/600,0,0,canvas.height/420,0,0);
  draw();
}).observe(canvas);
function tick(now) {
  if (now-last >= 40) {
    phase += Math.min(now-last,60)*.00065;
    last = now;
    draw();
  }
  frame = requestAnimationFrame(tick);
}
function update() {
  cancelAnimationFrame(frame);
  motion.setAttribute('aria-label', running ? 'Pause animation' : 'Play animation');
  motion.querySelector('path').setAttribute('d',running ? 'M7 4v12M13 4v12' : 'M5 3v14l11-7Z');
  if (running && visible) frame = requestAnimationFrame(tick);
}
motion.onclick = () => { running = !running; update(); };
reduced.onchange = () => { running = !reduced.matches; update(); };
new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting;
  update();
}).observe(canvas);
let previouslyClosed = [];
window.onbeforeprint = () => {
  previouslyClosed = [...document.querySelectorAll('details:not([open])')];
  previouslyClosed.forEach(item => item.open = true);
};
window.onafterprint = () => previouslyClosed.forEach(item => item.open = false);
