const $ = (s) => document.querySelector(s);
document.documentElement.classList.add('js');
const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// Only absolute http(s) URLs may go into an href; anything else (javascript:, data:, junk) becomes ''
function safeUrl(u) {
  if (typeof u !== 'string' || !u.trim()) return '';
  try {
    const url = new URL(u.trim());
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.href : '';
  } catch { return ''; }
}

// Cursor spotlight for every glass panel
document.addEventListener('pointermove', (e) => {
  document.querySelectorAll('.spot').forEach((el) => {
    const r = el.getBoundingClientRect();
    el.style.setProperty('--mx', e.clientX - r.left + 'px');
    el.style.setProperty('--my', e.clientY - r.top + 'px');
  });
});

async function load() {
  let d;
  try { d = await (await fetch('/api/portfolio')).json(); }
  catch { d = await (await fetch('portfolio.json')).json(); } // works even without the backend
  $('#skills').innerHTML = Object.entries(d.skills).map(([g, s]) =>
    `<div class="glass spot reveal skill"><h3>${esc(g)}</h3><div class="pills">${s.map((x, j) => `<span style="--j:${j}">${esc(x)}</span>`).join('')}</div></div>`).join('');
  $('#projects-grid').innerHTML = d.projects.map((p) => {
    const live = safeUrl(p.live), repo = safeUrl(p.repo);
    return `
    <article class="card glass spot reveal">
      <span class="tag">${esc(p.tag)}</span><h3>${esc(p.title)}</h3><p>${esc(p.desc)}</p>
      <div class="pills">${p.stack.map((x, j) => `<span style="--j:${j}">${esc(x)}</span>`).join('')}</div>
      <div class="row">
        ${live ? `<a class="btn primary" href="${esc(live)}" target="_blank" rel="noopener noreferrer">Live demo</a>` : '<span class="soon">Live demo coming soon</span>'}
        ${repo ? `<a class="btn glass" href="${esc(repo)}" target="_blank" rel="noopener noreferrer">Source code</a>` : ''}
      </div>
    </article>`;
  }).join('');

  // Contact links: validate each piece before it becomes part of a URL
  const mail = /^[^\s@<>"']+@[^\s@<>"']+\.[^\s@<>"']+$/.test(d.email || '') ? d.email : '';
  const wa = String(d.whatsapp || '').replace(/\D/g, '');
  const gh = /^[A-Za-z0-9-]{1,39}$/.test(d.github || '') ? d.github : '';
  $('#links').innerHTML = [
    mail && ['Email', mail, 'mailto:' + mail],
    wa && ['WhatsApp', '+' + wa, 'https://wa.me/' + wa],
    gh && ['GitHub', '@' + gh, 'https://github.com/' + gh],
  ].filter(Boolean).map(([a, b, h]) => `<a class="glass spot reveal" href="${esc(h)}" target="_blank" rel="noopener noreferrer"><small>${a}</small>${esc(b)}</a>`).join('');
}
load().then(initReveal);

// Ask-my-portfolio chat (talks to /api/chat)
const log = $('#log');
function add(text, who) {
  const m = document.createElement('div');
  m.className = 'msg ' + who; m.textContent = text; log.append(m); log.scrollTop = log.scrollHeight;
}
async function ask(q) {
  if (!q.trim()) return;
  add(q, 'me');
  const t = document.createElement('div');
  t.className = 'msg bot typing'; t.innerHTML = '<i></i><i></i><i></i>'; log.append(t); log.scrollTop = log.scrollHeight;
  try {
    const r = await fetch('/api/chat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ message: q }) });
    const j = await r.json().catch(() => ({}));
    await new Promise((ok) => setTimeout(ok, 500));
    t.remove(); add(r.ok && j.reply ? j.reply : (j.error || 'Something went wrong. Please try again.'), 'bot');
  } catch { t.remove(); add('The assistant needs the backend. Run npm start and open localhost:3000.', 'bot'); }
}
$('#chat-form').addEventListener('submit', (e) => { e.preventDefault(); const i = $('#chat-input'); ask(i.value); i.value = ''; });
document.querySelectorAll('.chips button').forEach((b) => b.addEventListener('click', () => ask(b.textContent)));

// Contact form (talks to /api/contact)
$('#contact-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const s = $('#form-status'), f = e.target;
  const fallback = 'Could not send. Please try again later, or email me directly.';
  try {
    const r = await fetch('/api/contact', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(Object.fromEntries(new FormData(f))) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) { s.textContent = j.error || fallback; return; }
    s.textContent = 'Message sent. Thank you!'; f.reset();
  } catch { s.textContent = fallback; }
});

// Scroll animations: reveal elements as they enter the view, staggered inside each group
function initReveal() {
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
  document.querySelectorAll('.reveal').forEach((el) => {
    el.style.setProperty('--i', [...el.parentElement.children].filter((c) => c.classList.contains('reveal')).indexOf(el));
    io.observe(el);
  });
}
// Scroll progress bar + active nav link
const bar = $('#progress');
addEventListener('scroll', () => {
  bar.style.transform = `scaleX(${scrollY / (document.documentElement.scrollHeight - innerHeight || 1)})`;
}, { passive: true });
const links = [...document.querySelectorAll('.nav nav a')];
const so = new IntersectionObserver((es) => es.forEach((e) => {
  if (e.isIntersecting) links.forEach((l) => l.classList.toggle('on', l.getAttribute('href') === '#' + e.target.id));
}), { rootMargin: '-45% 0px -50% 0px' });
document.querySelectorAll('main section').forEach((s) => so.observe(s));
