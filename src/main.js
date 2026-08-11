import './style.css';

// ===== PARTICLE CURSOR =====
(function initParticles() {
  const canvas = document.createElement('canvas');
  canvas.id = 'particleCanvas';
  document.body.prepend(canvas);
  const ctx = canvas.getContext('2d');
  let w, h;
  function resize() { w = canvas.width = window.innerWidth; h = canvas.height = window.innerHeight; }
  resize();
  window.addEventListener('resize', resize);
  const particles = [];
  const MAX = 60;
  let mouseX = -100, mouseY = -100;
  document.addEventListener('mousemove', (e) => {
    mouseX = e.clientX; mouseY = e.clientY;
    for (let i = 0; i < 2; i++) {
      if (particles.length < MAX) {
        particles.push({
          x: mouseX + (Math.random() - 0.5) * 10,
          y: mouseY + (Math.random() - 0.5) * 10,
          size: Math.random() * 3 + 1.5,
          speedX: (Math.random() - 0.5) * 1.5,
          speedY: (Math.random() - 0.5) * 1.5,
          life: 1,
          decay: Math.random() * 0.02 + 0.015,
          color: Math.random() > 0.3 ? 'teal' : 'white'
        });
      }
    }
  });
  function animate() {
    ctx.clearRect(0, 0, w, h);
    const isLight = document.body.classList.contains('light');
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.speedX; p.y += p.speedY; p.life -= p.decay; p.speedY -= 0.02;
      if (p.life <= 0) { particles.splice(i, 1); continue; }
      const alpha = p.life * 0.8;
      ctx.fillStyle = p.color === 'teal'
        ? (isLight ? `rgba(13,148,136,${alpha})` : `rgba(100,255,218,${alpha})`)
        : (isLight ? `rgba(31,41,55,${alpha * 0.5})` : `rgba(230,241,255,${alpha * 0.5})`);
      ctx.fillRect(Math.round(p.x), Math.round(p.y), Math.round(p.size), Math.round(p.size));
    }
    const gradient = ctx.createRadialGradient(mouseX, mouseY, 0, mouseX, mouseY, 40);
    gradient.addColorStop(0, isLight ? 'rgba(13,148,136,0.08)' : 'rgba(100,255,218,0.06)');
    gradient.addColorStop(1, 'transparent');
    ctx.fillStyle = gradient;
    ctx.beginPath(); ctx.arc(mouseX, mouseY, 40, 0, Math.PI * 2); ctx.fill();
    requestAnimationFrame(animate);
  }
  animate();
  if ('ontouchstart' in window) canvas.style.display = 'none';
})();

// ===== NAVBAR SCROLL =====
const nav = document.getElementById('navbar');
window.addEventListener('scroll', () => nav.classList.toggle('scrolled', window.scrollY > 50));

// ===== MOBILE MENU =====
const ham = document.getElementById('ham');
const mob = document.getElementById('mob');
ham.addEventListener('click', () => { ham.classList.toggle('on'); mob.classList.toggle('open'); });
document.querySelectorAll('.mob-link').forEach(l => {
  l.addEventListener('click', () => { ham.classList.remove('on'); mob.classList.remove('open'); });
});

// ===== ACTIVE NAV =====
const sections = document.querySelectorAll('section[id]');
const navLinks = document.querySelectorAll('.nav-lnk');
function setActiveLink() {
  const y = window.scrollY + 120;
  sections.forEach(sec => {
    const top = sec.offsetTop, h = sec.offsetHeight, id = sec.id;
    navLinks.forEach(a => {
      if (a.getAttribute('href') === `#${id}`) a.classList.toggle('!text-teal', y >= top && y < top + h);
    });
  });
}
window.addEventListener('scroll', setActiveLink);

// ===== SCROLL REVEAL =====
const obs = new IntersectionObserver(
  entries => entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('show'); obs.unobserve(e.target); } }),
  { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
);
document.querySelectorAll('.reveal').forEach(el => obs.observe(el));

// ===== THEME TOGGLE =====
const themeBtn = document.getElementById('themeToggle');
if (localStorage.getItem('theme') === 'light') document.body.classList.add('light');
themeBtn.addEventListener('click', () => {
  document.body.classList.toggle('light');
  localStorage.setItem('theme', document.body.classList.contains('light') ? 'light' : 'dark');
});
document.getElementById('themeToggleMob')?.addEventListener('click', () => themeBtn.click());

// ===== MAGNETIC PHOTO =====
const magWrap = document.getElementById('magPhoto');
if (magWrap) {
  const inner = magWrap.querySelector('.mag-inner');
  const glow = magWrap.querySelector('.mag-glow');
  magWrap.addEventListener('mousemove', (e) => {
    const rect = magWrap.getBoundingClientRect();
    const x = e.clientX - rect.left, y = e.clientY - rect.top;
    const cx = rect.width / 2, cy = rect.height / 2;
    inner.style.transform = `rotateX(${((cy - y) / cy) * 20}deg) rotateY(${((x - cx) / cx) * 20}deg) scale(1.05)`;
    glow.style.left = `${x}px`; glow.style.top = `${y}px`;
  });
  magWrap.addEventListener('mouseleave', () => { inner.style.transform = 'rotateX(0) rotateY(0) scale(1)'; });
  magWrap.addEventListener('click', () => { inner.classList.add('pulse'); setTimeout(() => inner.classList.remove('pulse'), 600); });
}

// ===== INTERACTIVE TERMINAL =====
const termBody = document.getElementById('termBody');
const termInput = document.getElementById('termInput');
let tourRunning = false;

function termPrint(text, cls = '') {
  const p = document.createElement('p');
  p.className = `term-line pl-5 ${cls}`;
  p.innerHTML = text;
  termBody.appendChild(p);
  termBody.scrollTop = termBody.scrollHeight;
}

function termCmd(text) {
  const p = document.createElement('p');
  p.className = 'term-line';
  p.innerHTML = `<span class="text-teal mr-2">$</span><span class="text-slate-100">${text}</span>`;
  termBody.appendChild(p);
  termBody.scrollTop = termBody.scrollHeight;
}

function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

function scrollTo(id) {
  const el = document.getElementById(id) || document.querySelector(id);
  if (el) {
    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    el.style.transition = 'box-shadow 0.3s ease';
    el.style.boxShadow = '0 0 0 2px rgba(100,255,218,0.5)';
    setTimeout(() => { el.style.boxShadow = 'none'; }, 2000);
  }
}

async function runTour() {
  if (tourRunning) return;
  tourRunning = true;

  const steps = [
    { cmd: 'echo "Welcome to my portfolio!"', out: '🚀 Starting guided tour...', wait: 1500 },
    { cmd: 'cd ~/about', out: 'B.Tech CSE · LPU · 7.84 GPA · Dean\'s List (Top 10%)', section: 'about', wait: 2500 },
    { cmd: 'cat experience.log', out: '📋 Mphasis → Spring Boot REST APIs\n📋 Zynkly → Python AI/ML KYC System', section: 'experience', wait: 3000 },
    { cmd: 'ls skills/', out: 'Java 21 · Spring Boot · Kafka · PostgreSQL · Docker · Redis · MongoDB', section: 'skills', wait: 2500 },
    { cmd: 'git log --oneline projects/', out: '📁 FileVault — presigned URL file storage\n📁 API Health Monitor — Kafka event-driven monitoring', section: 'projects', wait: 3000 },
    { cmd: 'cat achievements.md', out: '🏆 Dean\'s List · 🚀 Registered Startup · 💻 LeetCode · ⚔️ Codeforces', section: 'achievements', wait: 2500 },
    { cmd: 'echo "Let\'s connect!"', out: '📬 Nareshtiwarilog@gmail.com\n🔗 GitHub · LeetCode · Codeforces · X', section: 'contact', wait: 2500 },
    { cmd: 'cd ~', out: '✨ Thanks for visiting! Feel free to explore or reach out.', section: 'home', wait: 2000 },
  ];

  for (const step of steps) {
    termCmd(step.cmd);
    await sleep(600);

    step.out.split('\n').forEach(line => {
      termPrint(line, step.cmd.includes('echo') ? 'text-teal' : '');
    });

    if (step.section) {
      await sleep(400);
      scrollTo(step.section);
    }

    await sleep(step.wait);
  }

  termPrint('Type <span class="text-teal">help</span> for more commands.', 'text-slate-500 text-[11px] mt-2');
  tourRunning = false;
}

const commands = {
  help: () => {
    termPrint('<span class="text-teal">hello world</span>  → start portfolio tour', 'text-slate-200');
    termPrint('<span class="text-teal">about</span>        → jump to about section', 'text-slate-200');
    termPrint('<span class="text-teal">skills</span>       → jump to skills section', 'text-slate-200');
    termPrint('<span class="text-teal">experience</span>   → jump to experience', 'text-slate-200');
    termPrint('<span class="text-teal">projects</span>     → jump to projects', 'text-slate-200');
    termPrint('<span class="text-teal">contact</span>      → jump to contact', 'text-slate-200');
    termPrint('<span class="text-teal">resume</span>       → open resume', 'text-slate-200');
    termPrint('<span class="text-teal">github</span>       → open GitHub profile', 'text-slate-200');
    termPrint('<span class="text-teal">leetcode</span>     → open LeetCode profile', 'text-slate-200');
    termPrint('<span class="text-teal">clear</span>        → clear terminal', 'text-slate-200');
    termPrint('<span class="text-teal">theme</span>        → toggle dark/light mode', 'text-slate-200');
  },
  'hello world': () => runTour(),
  'helloworld': () => runTour(),
  start: () => runTour(),
  tour: () => runTour(),
  about: () => { termPrint('Navigating to About...', 'text-teal'); scrollTo('about'); },
  skills: () => { termPrint('Navigating to Skills...', 'text-teal'); scrollTo('skills'); },
  experience: () => { termPrint('Navigating to Experience...', 'text-teal'); scrollTo('experience'); },
  projects: () => { termPrint('Navigating to Projects...', 'text-teal'); scrollTo('projects'); },
  contact: () => { termPrint('Navigating to Contact...', 'text-teal'); scrollTo('contact'); },
  achievements: () => { termPrint('Navigating to Achievements...', 'text-teal'); scrollTo('achievements'); },
  resume: () => { termPrint('Opening resume...', 'text-teal'); window.open('https://drive.google.com/file/d/12X_BddpDi_o2ZYExNkvhPhLxgw3B-WiC/view?usp=drive_link', '_blank'); },
  github: () => { termPrint('Opening GitHub...', 'text-teal'); window.open('https://github.com/Nareshtiwari74', '_blank'); },
  leetcode: () => { termPrint('Opening LeetCode...', 'text-teal'); window.open('https://leetcode.com/u/tnaresh/', '_blank'); },
  codeforces: () => { termPrint('Opening Codeforces...', 'text-teal'); window.open('https://codeforces.com/profile/nareshtiwarilog', '_blank'); },
  clear: () => { termBody.innerHTML = ''; termPrint('Terminal cleared. Type <span class="text-teal">help</span> for commands.', 'text-slate-500 text-[11px]'); },
  theme: () => { themeBtn.click(); termPrint('Theme toggled.', 'text-teal'); },
  whoami: () => { termPrint('Naresh Tiwari — Backend Engineer', ''); },
  date: () => { termPrint(new Date().toLocaleString(), ''); },
  echo: (args) => { termPrint(args || '', ''); },
  sudo: () => { termPrint('Nice try 😄', 'text-teal'); },
  ls: () => { termPrint('about/  skills/  experience/  projects/  achievements/  contact/', ''); },
  pwd: () => { termPrint('/home/naresh/portfolio', ''); },
  cd: () => { termPrint('Use section names: about, skills, projects, etc.', 'text-slate-500'); },
  neofetch: () => {
    termPrint('┌──────────────────────────┐', 'text-teal');
    termPrint('│  <span class="text-slate-100">Naresh Tiwari</span>            │', 'text-teal');
    termPrint('│  Backend Engineer         │', 'text-teal');
    termPrint('│  ────────────────         │', 'text-teal');
    termPrint('│  <span class="text-slate-200">OS:</span> Linux (MacBook Air)   │', 'text-teal');
    termPrint('│  <span class="text-slate-200">Lang:</span> Java 21, Python     │', 'text-teal');
    termPrint('│  <span class="text-slate-200">Stack:</span> Spring Boot, Kafka │', 'text-teal');
    termPrint('│  <span class="text-slate-200">DB:</span> Postgres, Redis, Mongo│', 'text-teal');
    termPrint('│  <span class="text-slate-200">GPA:</span> 7.84 (Dean\'s List)  │', 'text-teal');
    termPrint('└──────────────────────────┘', 'text-teal');
  },
};

if (termInput) {
  termInput.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter') return;
    const raw = termInput.value.trim();
    if (!raw) return;

    termCmd(raw);
    termInput.value = '';

    const lower = raw.toLowerCase();

    // Check for echo with args
    if (lower.startsWith('echo ')) {
      commands.echo(raw.slice(5));
      return;
    }

    if (commands[lower]) {
      commands[lower]();
    } else {
      termPrint(`command not found: ${raw}. Type <span class="text-teal">help</span> for available commands.`, 'text-red-400');
    }
  });

  // Auto-focus terminal when clicking anywhere on it
  document.getElementById('terminal')?.addEventListener('click', () => termInput.focus());
}

// ===== GITHUB REPOS =====
async function fetchGitHubRepos() {
  const container = document.getElementById('ghProjects');
  if (!container) return;
  try {
    const res = await fetch('https://api.github.com/users/Nareshtiwari74/repos?sort=updated&per_page=6');
    const repos = await res.json();
    if (!Array.isArray(repos) || repos.length === 0) return;
    const langColors = {
      Java: 'lang-java', Python: 'lang-python', JavaScript: 'lang-javascript',
      TypeScript: 'lang-typescript', Kotlin: 'lang-kotlin', 'C++': 'lang-cpp',
      HTML: 'lang-html', CSS: 'lang-css', Shell: 'lang-shell'
    };
    container.innerHTML = repos.filter(r => !r.fork).slice(0, 6).map(r => `
      <a href="${r.html_url}" target="_blank" rel="noopener"
         class="lift dark-bg bg-navy-800 dark-border border border-navy-700 rounded-lg p-5 block reveal show">
        <div class="flex items-start justify-between mb-3">
          <div class="flex items-center gap-2 min-w-0">
            <svg class="text-teal shrink-0" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg>
            <h3 class="font-mono text-sm dark-text text-slate-100 truncate">${r.name}</h3>
          </div>
          <svg class="text-slate-400 shrink-0 ml-2" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>
        </div>
        <p class="text-xs dark-muted leading-relaxed mb-4 line-clamp-3">${r.description || 'No description'}</p>
        <div class="flex items-center gap-4 text-xs dark-muted">
          <span class="flex items-center gap-1"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>${r.stargazers_count}</span>
          <span class="flex items-center gap-1"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="6" y1="3" x2="6" y2="15"/><circle cx="18" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M18 9a9 9 0 0 1-9 9"/></svg>${r.forks_count}</span>
          ${r.language ? `<span class="flex items-center gap-1 ml-auto"><span class="lang-dot ${langColors[r.language] || 'lang-default'}"></span>${r.language}</span>` : ''}
        </div>
      </a>
    `).join('');
  } catch (err) {
    container.innerHTML = '<p class="font-mono text-xs dark-muted text-center py-8 col-span-2">Could not load repos.</p>';
  }
}
fetchGitHubRepos();