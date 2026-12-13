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
const spread = document.querySelector('.spread input');
const value = document.querySelector('#value');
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
  const sigma = spread.valueAsNumber;
  value.textContent = sigma.toFixed(2);
  // Project a square grid onto an oblique plane. Each strip hides the one behind it.
  const n = 64;
  let previous;
  for (let row = 0; row <= n; row++) {
    const y = 8 * (row/n - .5);
    const points = [];
    for (let col = 0; col <= n; col++) {
      const x = 8 * (col/n - .5);
      const z = Math.exp(-(x*x + y*y)/(2*sigma*sigma));
      points.push([300 + 50*x - 21*y, 272 + 7*x + 17*y - 228*z]);
    }
    if (previous) {
      ctx.beginPath();
      for (const point of previous) ctx.lineTo(...point);
      for (let i = n; i >= 0; i--) ctx.lineTo(...points[i]);
      ctx.closePath();
      ctx.fillStyle = '#fafaf7';
      ctx.fill();
      ctx.beginPath();
      for (let i = 0; i <= n; i++) {
        ctx.moveTo(...previous[i]);
        ctx.lineTo(...points[i]);
      }
      ctx.strokeStyle = '#555650';
      ctx.lineWidth = .75;
      ctx.stroke();
    }
    const highlight = Math.abs(y) < .51;
    ctx.beginPath();
    for (const point of points) ctx.lineTo(...point);
    ctx.strokeStyle = highlight ? '#ff531b' : '#191a19';
    ctx.lineWidth = highlight ? 2.6 : 1.25;
    ctx.stroke();
    previous = points;
  }
}
new ResizeObserver(() => {
  const scale = Math.min(devicePixelRatio, 2);
  canvas.width = canvas.clientWidth * scale;
  canvas.height = canvas.clientHeight * scale;
  ctx.setTransform(canvas.width/600,0,0,canvas.height/390,0,0);
  draw();
}).observe(canvas);
function tick(now) {
  if (now-last >= 40) {
    phase += Math.min(now-last,60)*.00055;
    spread.value = 1 + .45 * Math.sin(phase);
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
spread.oninput = () => {
  running = false;
  phase = Math.asin(Math.max(-1, Math.min(1, (spread.valueAsNumber - 1)/.45)));
  update();
  draw();
};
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
