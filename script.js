// bryanna's portfolio — book pages, sparkles, vinyl

/* hero name letters rise in one by one */
const heroName = document.getElementById('heroName');
heroName.innerHTML = [...heroName.textContent]
  .map((ch, i) => `<span class="letter" style="animation-delay:${i * 0.07}s">${ch}</span>`)
  .join('');

/* sections open like book pages when they scroll into view,
   and close again when you scroll back up */
const pages = document.querySelectorAll('.page');
const pageObserver = new IntersectionObserver(entries => {
  for (const entry of entries) {
    entry.target.classList.toggle('open', entry.isIntersecting);
  }
}, { threshold: 0.18 });
pages.forEach(page => pageObserver.observe(page));

/* pink + blue sparkle trail following the cursor (fairy dust, portfolio edition) */
const canvas = document.getElementById('sparkles');
const ctx = canvas.getContext('2d');
let W, H;
function resize() { W = canvas.width = innerWidth; H = canvas.height = innerHeight; }
addEventListener('resize', resize); resize();

const sparkles = [];
const SPARKLE_COLOURS = ['#ff7ac3', '#ffb6e1', '#7ea2ff', '#ffffff'];

function spawnSparkle(x, y) {
  if (sparkles.length > 220) return;
  sparkles.push({
    x: x + (Math.random() - 0.5) * 14,
    y: y + (Math.random() - 0.5) * 14,
    vx: (Math.random() - 0.5) * 0.7,
    vy: -0.3 - Math.random() * 0.7,
    life: 1,
    decay: 0.016 + Math.random() * 0.02,
    size: 1 + Math.random() * 2.4,
    star: Math.random() < 0.3,
    colour: SPARKLE_COLOURS[Math.floor(Math.random() * SPARKLE_COLOURS.length)],
    tw: Math.random() * Math.PI * 2
  });
}

let lastSpawn = 0;
function trail(x, y) {
  const now = performance.now();
  if (now - lastSpawn < 24) return;
  lastSpawn = now;
  spawnSparkle(x, y);
  spawnSparkle(x, y);
}
addEventListener('mousemove', e => trail(e.clientX, e.clientY));
addEventListener('touchmove', e => trail(e.touches[0].clientX, e.touches[0].clientY), { passive: true });

function drawSparkles() {
  ctx.clearRect(0, 0, W, H);
  const now = Date.now();
  for (let i = sparkles.length - 1; i >= 0; i--) {
    const p = sparkles[i];
    p.life -= p.decay;
    if (p.life <= 0) { sparkles.splice(i, 1); continue; }
    p.x += p.vx; p.y += p.vy;
    const twinkle = 0.45 + 0.55 * Math.abs(Math.sin(now / 180 + p.tw));
    ctx.globalAlpha = p.life * twinkle;
    ctx.fillStyle = p.colour;
    if (p.star) {
      const r = p.size * 3.4 * twinkle, rot = p.tw + now / 800;
      ctx.beginPath();
      for (let k = 0; k < 8; k++) {
        const rad = k % 2 === 0 ? r : r * 0.3;
        const a = rot + k * Math.PI / 4;
        const px = p.x + Math.cos(a) * rad, py = p.y + Math.sin(a) * rad;
        k === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
      }
      ctx.closePath(); ctx.fill();
    } else {
      ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2); ctx.fill();
    }
  }
  ctx.globalAlpha = 1;
  requestAnimationFrame(drawSparkles);
}
drawSparkles();

/* the vinyl + spotify: click a song, it plays right here */
const vinyl = document.getElementById('vinyl');
const tonearm = document.getElementById('tonearm');
const vinylTitle = document.getElementById('vinylTitle');
const vinylHint = document.getElementById('vinylHint');
const songs = document.querySelectorAll('#songList li');

function setPlaying(playing) {
  vinyl.classList.toggle('spinning', playing);
  tonearm.classList.toggle('playing', playing);
  vinylHint.textContent = playing ? 'now spinning ♪ click the vinyl to pause' : 'click a song to play it';
}

/* spotify iframe api: lets the song list actually press play */
let spotifyController = null;
window.onSpotifyIframeApiReady = (IFrameAPI) => {
  const element = document.getElementById('spotifyPlayer');
  const options = {
    width: '100%',
    height: '80',
    uri: 'spotify:track:4tyjNEHKos3lZPYAfTiMKH'
  };
  IFrameAPI.createController(element, options, (controller) => {
    spotifyController = controller;
    /* keep the vinyl honest: spin only while music is really playing */
    controller.addListener('playback_update', (e) => {
      setPlaying(!e.data.isPaused);
    });
  });
};

/* if the api gets blocked, fall back to a plain embed */
setTimeout(() => {
  if (!spotifyController) {
    document.getElementById('spotifyPlayer').innerHTML =
      '<iframe title="spotify player" src="https://open.spotify.com/embed/track/4tyjNEHKos3lZPYAfTiMKH?utm_source=generator&theme=0" width="100%" height="80" frameborder="0" allowfullscreen allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" loading="lazy"></iframe>';
  }
}, 4000);

vinyl.addEventListener('click', () => {
  if (spotifyController) {
    spotifyController.togglePlay();
  } else {
    setPlaying(!vinyl.classList.contains('spinning'));
  }
});

songs.forEach(song => {
  song.addEventListener('click', () => {
    songs.forEach(s => s.classList.remove('active'));
    song.classList.add('active');
    vinylTitle.textContent = song.dataset.title;
    setPlaying(true);
    if (spotifyController && song.dataset.spotify) {
      spotifyController.loadUri(`spotify:track:${song.dataset.spotify}`);
      setTimeout(() => spotifyController.play(), 350);
    } else if (song.dataset.spotify) {
      const frame = document.querySelector('#spotifyPlayer iframe');
      if (frame) {
        frame.src = `https://open.spotify.com/embed/track/${song.dataset.spotify}?utm_source=generator&theme=0`;
      }
    }
  });
});
