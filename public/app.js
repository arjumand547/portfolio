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

function safeProjectImage(image) {
  if (typeof image !== 'string' || !image.trim()) return '';
  const value = image.trim();
  if (/^assets\/(?!.*\.\.)[A-Za-z0-9_./-]+\.(?:avif|gif|jpe?g|png|webp)$/i.test(value)) return value;
  return safeUrl(value);
}

async function getPortfolio() {
  try {
    const response = await fetch('/api/portfolio');
    if (!response.ok) throw new Error(`Portfolio API returned HTTP ${response.status}`);
    return await response.json();
  } catch (apiError) {
    console.warn('Portfolio API unavailable; using the static portfolio data.', apiError);
    const response = await fetch('portfolio.json');
    if (!response.ok) throw new Error(`Could not load portfolio data: HTTP ${response.status}`);
    return response.json();
  }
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
  const skills = $('#skills');
  const projectsGrid = $('#projects-grid');
  const contactLinks = $('#links');
  const homeInterests = $('#home-interests');
  const homeSocial = $('#home-social');
  const learningContent = $('#learning-content');
  if (!skills && !projectsGrid && !contactLinks && !homeInterests && !homeSocial) return;

  const d = await getPortfolio();
  if (skills) {
    const groups = Object.entries(d.skills);
    skills.innerHTML = groups.map(([group, values]) =>
      `<article class="glass spot reveal skill"><h3>${esc(group)}</h3><div class="pills">${values.map((value, j) => `<span style="--j:${j}">${esc(value)}</span>`).join('')}</div></article>`).join('');
  }
  if (learningContent) learningContent.innerHTML = (d.currentlyLearning || []).map((item) => `<p>${esc(item)}</p>`).join('');
  if (projectsGrid) projectsGrid.innerHTML = d.projects.map((p) => {
    const live = safeUrl(p.live), repo = safeUrl(p.repo);
    const image = safeProjectImage(p.image);
    return `
    <article class="card glass spot reveal">
      ${image ? `<img class="project-image" src="${esc(image)}" alt="${esc(p.title)} project screenshot" loading="lazy" decoding="async">` : ''}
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
  const linkedin = safeUrl(d.linkedin);
  if (homeInterests) homeInterests.innerHTML = (d.professionalInterests || []).map((interest) => `<span>${esc(interest)}</span>`).join('');
  if (homeSocial) homeSocial.innerHTML = [
    gh && `<a class="btn glass" href="https://github.com/${esc(gh)}" target="_blank" rel="noopener noreferrer">GitHub <span aria-hidden="true">↗</span></a>`,
    linkedin && `<a class="btn glass" href="${esc(linkedin)}" target="_blank" rel="noopener noreferrer">LinkedIn <span aria-hidden="true">↗</span></a>`,
    mail && `<a class="btn glass" href="mailto:${esc(mail)}">Email <span aria-hidden="true">↗</span></a>`
  ].filter(Boolean).join('');
  if (contactLinks) contactLinks.innerHTML = [
    mail && ['Email', mail, 'mailto:' + mail, false],
    wa && ['WhatsApp', '+' + wa, 'https://wa.me/' + wa, true],
    gh && ['GitHub', '@' + gh, 'https://github.com/' + gh, true],
    linkedin && ['LinkedIn', 'View profile', linkedin, true],
  ].filter(Boolean).map(([label, value, href, external]) => `<a class="glass spot reveal" href="${esc(href)}"${external ? ' target="_blank" rel="noopener noreferrer"' : ''}><small>${label}</small>${esc(value)}</a>`).join('');
}
load().catch((err) => {
  console.error('Loading portfolio content failed:', err);
}).finally(initReveal);

function initTypewriter() {
  const target = $('#typed-intro');
  if (!target) return;
  const text = target.dataset.text || target.textContent.trim();
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || document.visibilityState === 'hidden') {
    target.textContent = text;
    target.classList.remove('typed-caret');
    return;
  }
  target.textContent = '';
  const startedAt = performance.now();
  const typeFrame = (now) => {
    const index = Math.min(text.length, Math.floor((now - startedAt) / 24));
    target.textContent = text.slice(0, index);
    if (index < text.length) requestAnimationFrame(typeFrame);
  };
  requestAnimationFrame(typeFrame);
}
initTypewriter();

// Ask-my-portfolio chat (talks to /api/chat)
const log = $('#log');
function add(text, who) {
  if (!log) return;
  const m = document.createElement('div');
  m.className = 'msg ' + who; m.textContent = text; log.append(m); log.scrollTop = log.scrollHeight;
}
async function ask(q) {
  const question = q.trim();
  if (!question) return;
  add(question, 'me');
  const t = document.createElement('div');
  t.className = 'msg bot typing'; t.setAttribute('role', 'status'); t.setAttribute('aria-label', 'Assistant is thinking');
  t.innerHTML = '<i></i><i></i><i></i>'; log.append(t); log.scrollTop = log.scrollHeight;
  try {
    const r = await fetch('/api/chat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ message: q }) });
    const j = await r.json().catch(() => ({}));
    await new Promise((ok) => setTimeout(ok, 500));
    t.remove(); add(r.ok && j.reply ? j.reply : (j.error || 'Something went wrong. Please try again.'), 'bot');
  } catch { t.remove(); add('The assistant could not connect just now. Please try again shortly.', 'bot'); }
}
const chatForm = $('#chat-form');
if (chatForm) chatForm.addEventListener('submit', (e) => { e.preventDefault(); const i = $('#chat-input'); ask(i.value); i.value = ''; });
document.querySelectorAll('.chips button').forEach((b) => b.addEventListener('click', () => ask(b.textContent)));

// Contact form (talks to /api/contact)
const contactForm = $('#contact-form');
if (contactForm) {
  const status = $('#form-status');
  const submitButton = contactForm.querySelector('button[type="submit"]');
  const fieldErrors = [...contactForm.querySelectorAll('[data-error-for]')];
  const clearFieldErrors = () => {
    fieldErrors.forEach((element) => { element.textContent = ''; });
    contactForm.querySelectorAll('[aria-invalid="true"]').forEach((field) => field.removeAttribute('aria-invalid'));
  };

  contactForm.addEventListener('invalid', (event) => {
    const field = event.target;
    const fieldName = field.name;
    const errorElement = fieldErrors.find((element) => element.dataset.errorFor === fieldName);
    if (errorElement) {
      errorElement.textContent = field.validity.valueMissing
        ? `Please enter your ${fieldName === 'name' ? 'name' : fieldName === 'email' ? 'email address' : 'message'}.`
        : fieldName === 'email'
          ? 'Please enter a valid email address.'
          : `Please check your ${fieldName}.`;
      field.setAttribute('aria-invalid', 'true');
    }
    status.textContent = 'Please correct the highlighted fields.';
    status.dataset.state = 'error';
  }, true);

  contactForm.addEventListener('input', (event) => {
    const field = event.target;
    const errorElement = fieldErrors.find((element) => element.dataset.errorFor === field.name);
    if (errorElement) {
      errorElement.textContent = '';
      field.removeAttribute('aria-invalid');
    }
    status.textContent = '';
    delete status.dataset.state;
  });

  contactForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    clearFieldErrors();
    status.textContent = 'Sending your message…';
    status.dataset.state = 'sending';
    submitButton.disabled = true;
    submitButton.textContent = 'Sending…';

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(Object.fromEntries(new FormData(contactForm)))
      });
      const contentType = response.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) {
        status.textContent = `The server returned an unexpected response (HTTP ${response.status}). Check the Vercel deployment and function logs.`;
        status.dataset.state = 'error';
        return;
      }

      const result = await response.json();
      if (!response.ok) {
        if (result.fields && typeof result.fields === 'object') {
          Object.entries(result.fields).forEach(([name, message]) => {
            const field = contactForm.elements.namedItem(name);
            const errorElement = fieldErrors.find((element) => element.dataset.errorFor === name);
            if (field && errorElement && typeof message === 'string') {
              field.setAttribute('aria-invalid', 'true');
              errorElement.textContent = message;
            }
          });
        }
        status.textContent = result.error || `Message could not be sent (HTTP ${response.status}).`;
        status.dataset.state = 'error';
        return;
      }

      if (result.ok !== true) {
        status.textContent = 'The server did not confirm that your message was saved. Please check before retrying.';
        status.dataset.state = 'error';
        return;
      }
      status.textContent = 'Message sent and saved. Thank you!';
      status.dataset.state = 'success';
      contactForm.reset();
    } catch (error) {
      console.error('Contact form request failed:', error);
      status.textContent = 'Could not connect to the contact service. Check your connection and the Vercel function logs, then try again.';
      status.dataset.state = 'error';
    } finally {
      submitButton.disabled = false;
      submitButton.textContent = 'Send message';
    }
  });
}

// Scroll animations: reveal elements as they enter the view, staggered inside each group
function initReveal() {
  if (!('IntersectionObserver' in window)) {
    document.querySelectorAll('.reveal').forEach((el) => el.classList.add('in'));
    return;
  }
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
links.forEach((link) => {
  const active = link.dataset.nav === document.body.dataset.page;
  link.classList.toggle('on', active);
  if (active) link.setAttribute('aria-current', 'page');
  else link.removeAttribute('aria-current');
});

function navigateTo(destination) {
  document.body.classList.add('page-leaving');
  window.setTimeout(() => location.assign(destination.href), 220);
}

document.querySelectorAll('a[data-page-link]').forEach((link) => {
  link.addEventListener('click', (event) => {
    const destination = new URL(link.href, location.href);
    if (destination.origin !== location.origin ||
        (destination.pathname === location.pathname &&
         (!destination.hash || destination.hash === location.hash))) return;
    event.preventDefault();
    navigateTo(destination);
  });
});

const nav = document.querySelector('.nav');
addEventListener('scroll', () => {
  nav?.classList.toggle('scrolled', scrollY > 24);
}, { passive: true });

const swipePages = [
  'index.html',
  'skills.html',
  'projects.html',
  'ask-ai.html',
  'contact.html'
];
let swipeStart = null;

addEventListener('touchstart', (event) => {
  if (event.touches.length !== 1 || event.target.closest('input, textarea, button, a, form')) return;
  const touch = event.touches[0];
  swipeStart = { x: touch.clientX, y: touch.clientY };
}, { passive: true });

addEventListener('touchend', (event) => {
  if (!swipeStart || event.changedTouches.length !== 1) return;
  const touch = event.changedTouches[0];
  const deltaX = touch.clientX - swipeStart.x;
  const deltaY = touch.clientY - swipeStart.y;
  swipeStart = null;

  if (Math.abs(deltaX) < 70 || Math.abs(deltaX) < Math.abs(deltaY) * 1.35) return;
  const currentPage = document.body.dataset.page;
  const currentIndex = currentPage === 'about'
    ? 0
    : swipePages.indexOf(`${currentPage}.html`);
  if (currentIndex < 0) return;

  const nextIndex = deltaX < 0
    ? (currentIndex + 1) % swipePages.length
    : (currentIndex - 1 + swipePages.length) % swipePages.length;
  navigateTo(new URL(swipePages[nextIndex], location.href));
}, { passive: true });
