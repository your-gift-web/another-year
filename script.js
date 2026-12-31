'use strict';
/* Optional MP3s: after uploading, put the path here, e.g. 'assets/audio/opening.mp3'.
   An empty path uses the built-in synthesized music. */
const AUDIO = { opening: '', memories: '', emotional: '', celebration: '' };
const MOOD = ['opening', 'opening', 'memories', 'emotional', 'celebration', 'celebration'];
const CHORDS = { opening: [110, 164.8, 220, 261.6], memories: [174.6, 220, 261.6, 329.6], emotional: [146.8, 220, 293.7, 349.2], celebration: [196, 246.9, 293.7, 392] };

const $ = id => document.getElementById(id);
const scenes = [...document.querySelectorAll('.scene')];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
let current = 0, busy = false, musicOn = true, ctx, pad, track, mood, noteTimer, wasArrived = false;

/* ---------- Audio ---------- */
function tone(freq, length = .2, volume = .05, delay = 0) {
  if (!ctx) return;
  const t = ctx.currentTime + delay, o = ctx.createOscillator(), g = ctx.createGain();
  o.frequency.value = freq;
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(volume, t + .02);
  g.gain.exponentialRampToValueAtTime(.001, t + length);
  o.connect(g).connect(ctx.destination);
  o.start(t); o.stop(t + length);
}
function fade(el, to, done) {
  clearInterval(el.timer);
  el.timer = setInterval(() => {
    const step = to - el.volume;
    el.volume = Math.max(0, Math.min(1, el.volume + Math.sign(step) * Math.min(.03, Math.abs(step))));
    if (Math.abs(to - el.volume) < .01) { clearInterval(el.timer); if (done) done(); }
  }, 80);
}
function stopMusic() {
  clearInterval(noteTimer);
  if (track) { const old = track; track = null; fade(old, 0, () => old.pause()); }
  if (pad) {
    const { gain, oscillators } = pad, t = ctx.currentTime;
    pad = null;
    gain.gain.setTargetAtTime(0, t, .4);
    oscillators.forEach(o => o.stop(t + 2));
  }
}
function synth(name) {
  if (!ctx) return;
  const gain = ctx.createGain();
  gain.gain.value = 0;
  gain.gain.setTargetAtTime(.018, ctx.currentTime, .9);
  gain.connect(ctx.destination);
  const notes = CHORDS[name];
  const oscillators = notes.map(f => { const o = ctx.createOscillator(); o.frequency.value = f; o.connect(gain); o.start(); return o; });
  pad = { gain, oscillators };
  let i = 0;
  noteTimer = setInterval(() => tone(notes[[0, 2, 1, 3][i++ % 4]] * 2, 1.6, .025), name === 'celebration' ? 420 : name === 'memories' ? 600 : 950);
}
function playMusic(name) {
  stopMusic();
  mood = name;
  if (!musicOn) return;
  if (!AUDIO[name]) return synth(name);
  const el = new Audio(AUDIO[name]);
  el.loop = true; el.volume = 0; track = el;
  el.play().then(() => { if (track === el) fade(el, .4); else el.pause(); })
    .catch(() => { if (track === el) { track = null; synth(name); } });
}
$('music').onclick = () => {
  musicOn = !musicOn;
  $('music').textContent = musicOn ? 'Pause music' : 'Play music';
  $('music').setAttribute('aria-pressed', musicOn);
  if (ctx) ctx.resume();
  if (musicOn) playMusic(mood); else stopMusic();
};
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { if (ctx) ctx.suspend(); if (track) track.pause(); }
  else { if (ctx) ctx.resume(); if (track && musicOn) track.play().catch(() => {}); }
});

/* ---------- Scenes ---------- */
function setClock(hourTurn, minuteTurn) {
  $('hh').style.transform = `rotate(${hourTurn}deg)`;
  $('mh').style.transform = `rotate(${minuteTurn}deg)`;
}
function show(n) {
  scenes[current].classList.remove('active');
  scenes[current].classList.toggle('out', n > current);
  current = n;
  scenes[n].classList.remove('out');
  scenes[n].classList.add('active');
  scenes[n].scrollTop = 0;
  $('sweep').classList.remove('go'); void $('sweep').offsetWidth; $('sweep').classList.add('go');
  $('clock').classList.toggle('away', n === 2 || n === 3 || n === 4);
  /* The hands creep from 11:55 to midnight as the story moves. */
  const minute = [50, 55, 56, 57, 58, 60][n];
  setClock(690 + minute / 2, 1440 + minute * 6);
  $('nav').hidden = $('music').hidden = n === 0;
  $('where').textContent = `Scene ${n} of 5`;
  $('prog').style.transform = `scaleX(${n / 5})`;
  $('prev').disabled = n <= 1;
  $('next').disabled = n === 5;
  if (n && MOOD[n] !== mood) playMusic(MOOD[n]);
  burst(innerWidth / 2, innerHeight / 2, 35);
  if (n === 5) celebrate();
}
function go(n) {
  if (busy || n < 0 || n > 5 || n === current) return;
  busy = true;
  show(n);
  setTimeout(() => { busy = false; }, calm ? 100 : 1500);
}
$('next').onclick = () => go(current + 1);
$('prev').onclick = () => { if (current > 1) go(current - 1); };
$('enter').onclick = () => {
  if (busy) return;
  busy = true;
  $('enter').disabled = true;
  const Audio_ = window.AudioContext || window.webkitAudioContext;
  if (Audio_ && !ctx) ctx = new Audio_();
  if (ctx) ctx.resume();
  playMusic('opening');
  for (let i = 0; i < 6; i++) tone(i % 2 ? 900 : 1200, .08, .04, i * .35);
  setClock(720, 1440);
  setTimeout(() => { busy = false; go(1); }, calm ? 100 : 2300);
};
$('replay').onclick = () => {
  if (busy) return;
  stopMusic(); mood = null;
  document.querySelectorAll('.card.open').forEach(c => { c.classList.remove('open'); c.textContent = c.dataset.title; });
  $('gift').classList.remove('open');
  $('giftmsg').textContent = 'Tap the gift.';
  $('cheer').textContent = '';
  rockets = []; sparks = [];
  musicOn = true;
  $('music').textContent = 'Pause music';
  $('music').setAttribute('aria-pressed', true);
  $('enter').disabled = false;
  go(0);
};

/* ---------- Surprises ---------- */
document.querySelectorAll('.card').forEach(card => {
  card.dataset.title = card.textContent;
  card.onclick = () => {
    const open = card.classList.toggle('open');
    card.textContent = open ? card.dataset.m : card.dataset.title;
    tone(open ? 660 : 440, .3);
  };
});
$('gift').onclick = () => {
  const r = $('gift').getBoundingClientRect();
  $('gift').classList.add('open');
  $('giftmsg').textContent = 'Surprise: the real gift is one more year of me. No returns, no exchanges. And truly, I am so glad we are friends.';
  burst(r.left + r.width / 2, r.top + 30, 70);
  [523, 659, 784, 1047].forEach((f, i) => tone(f, .7, .05, i * .12));
};
$('boom').onclick = () => {
  $('cheer').textContent = 'Cheers to 2027, and to us, the best of friends!';
  celebrate();
};

/* ---------- Countdown ---------- */
const target = new Date(2027, 0, 1, 0, 0, 0);
function tick() {
  const left = Math.max(0, target - Date.now()), s = Math.ceil(left / 1000);
  const arrived = left === 0;
  $('count').hidden = arrived;
  $('arrived').hidden = !arrived;
  $('d').textContent = Math.floor(s / 86400);
  $('h').textContent = Math.floor(s / 3600) % 24;
  $('m').textContent = Math.floor(s / 60) % 60;
  $('sec').textContent = s % 60;
  if (arrived && !wasArrived && current === 4) celebrate();
  wasArrived = arrived;
}

/* ---------- Particles and fireworks ---------- */
const canvas = $('fx'), g = canvas.getContext('2d');
let w, h, sparks = [], rockets = [];
function size() {
  const ratio = Math.min(devicePixelRatio || 1, 1.5);
  w = innerWidth; h = innerHeight;
  canvas.width = w * ratio; canvas.height = h * ratio;
  g.setTransform(ratio, 0, 0, ratio, 0, 0);
}
addEventListener('resize', size);
size();
const floaters = Array.from({ length: calm ? 0 : 45 }, (_, i) => ({
  x: Math.random() * w, y: Math.random() * h, r: i < 10 ? 5 + Math.random() * 4 : .6 + Math.random() * 1.6,
  v: .15 + Math.random() * .5, petal: i < 10, phase: Math.random() * 6
}));
function burst(x, y, count) {
  if (calm) return;
  const color = ['#F4D6C8', '#B76E79', '#FFF5EE', '#e8a0a8'][Math.floor(Math.random() * 4)];
  for (let i = 0; i < count && sparks.length < 450; i++) {
    const a = Math.random() * 6.28, v = 1 + Math.random() * 4;
    sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 1, color });
  }
}
function celebrate() {
  if (calm) return;
  for (let i = 0; i < 9; i++) rockets.push({ x: w * (.1 + Math.random() * .8), y: h + i * 110, top: h * (.12 + Math.random() * .35) });
}
function draw(time) {
  g.clearRect(0, 0, w, h);
  floaters.forEach(p => {
    p.y += p.petal ? p.v : -p.v;
    p.x += Math.sin(time / 900 + p.phase) * .3;
    if (p.y > h + 10) p.y = -10;
    if (p.y < -10) p.y = h + 10;
    g.fillStyle = p.petal ? '#B76E79' : '#F4D6C8';
    g.globalAlpha = p.petal ? .45 : .4 + Math.sin(time / 400 + p.phase) * .3;
    g.beginPath();
    g.ellipse(p.x, p.y, p.r, p.petal ? p.r * .55 : p.r, p.petal ? time / 1200 + p.phase : 0, 0, 6.29);
    g.fill();
  });
  rockets = rockets.filter(r => {
    r.y -= 8;
    g.globalAlpha = 1; g.fillStyle = '#FFF5EE';
    g.fillRect(r.x, r.y, 2, 10);
    if (r.y > r.top) return true;
    burst(r.x, r.y, 55);
    tone(90 + Math.random() * 60, .5, .06);
    return false;
  });
  sparks = sparks.filter(p => {
    p.x += p.vx; p.y += p.vy; p.vx *= .98; p.vy = p.vy * .98 + .035; p.life -= .013;
    g.globalAlpha = Math.max(0, p.life); g.fillStyle = p.color;
    g.fillRect(p.x, p.y, 3, 3);
    return p.life > 0;
  });
  g.globalAlpha = 1;
  requestAnimationFrame(draw);
}

setClock(690 + 25, 1440 + 300);
tick();
setInterval(tick, 500);
requestAnimationFrame(draw);
setTimeout(() => { $('enter').disabled = false; $('enter').textContent = 'Enter'; }, calm ? 100 : 2600);
