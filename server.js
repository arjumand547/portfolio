// Backend: serves the site, exposes /api/portfolio, /api/chat and /api/contact
const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const DATA = JSON.parse(fs.readFileSync(path.join(__dirname, 'public', 'portfolio.json'), 'utf8'));
const MSG_FILE = path.join(__dirname, 'data', 'messages.json');

app.use(express.json({ limit: '10kb' }));
app.use(express.static(path.join(__dirname, 'public')));

app.get('/api/portfolio', (_req, res) => res.json(DATA));

// Tiny rule-based "ask my portfolio" assistant: scores each intent by keyword hits
const list = (a) => a.join(', ');
const intents = [
  { k: ['skill', 'tech', 'stack', 'know', 'language'], a: () => Object.entries(DATA.skills).map(([g, s]) => `${g}: ${list(s)}`).join('\n') },
  { k: ['project', 'built', 'build', 'work', 'portfolio'], a: () => 'Projects:\n' + DATA.projects.map(p => `• ${p.title}: ${p.desc}`).join('\n') },
  { k: ['learn', 'agent', 'generative', 'genai', 'current'], a: () => `Currently learning: ${list(DATA.skills['Learning now'])}.` },
  { k: ['contact', 'email', 'reach', 'hire', 'whatsapp', 'phone'], a: () => `Email ${DATA.email} or WhatsApp +${DATA.whatsapp}. GitHub: github.com/${DATA.github}.` },
  { k: ['study', 'education', 'university', 'bzu', 'semester', 'degree', 'who'], a: () => `${DATA.name} is a ${DATA.role}.` },
  { k: ['ai', 'machine', 'ml', 'model', 'forest', 'regress'], a: () => `AI/ML skills: ${list(DATA.skills['AI & ML'])}. See InsightFlow for data work in action.` },
  { k: ['database', 'sql', 'mysql'], a: () => `Database work: ${list(DATA.skills['Data & Databases'])}. The Employee Management System and MK-Agro both use it.` },
  { k: ['hi', 'hello', 'hey', 'salam'], a: () => `Hi! I answer questions about ${DATA.name}. Try skills, projects or contact.` }
];
app.post('/api/chat', (req, res) => {
  const q = String(req.body.message || '').toLowerCase().slice(0, 300);
  const words = q.match(/[a-z]+/g) || [];
  let best = null, top = 0;
  for (const it of intents) {
    const score = it.k.filter(k => words.some(w => w === k || (k.length > 3 && w.startsWith(k)))).length;
    if (score > top) { top = score; best = it; }
  }
  res.json({ reply: best ? best.a() : 'I can talk about skills, projects, what Arjumand is learning, or how to contact him.' });
});

// Contact form: stores messages locally or in Supabase on Vercel
app.post('/api/contact', (req, res) => {
  const { name, email, message } = req.body || {};
  if (typeof name !== 'string' || !name.trim() ||
      typeof email !== 'string' || !/^\S+@\S+\.\S+$/.test(email) ||
      typeof message !== 'string' || message.trim().length < 5)
    return res.status(400).json({ error: 'Enter your name, a valid email and a message.' });
  const entry = {
    name: name.trim().slice(0, 80),
    email: email.trim().slice(0, 120),
    message: message.trim().slice(0, 2000)
  };

  if (process.env.VERCEL) {
    const { SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY } = process.env;
    if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY)
      return res.status(503).json({ error: 'The contact service is not configured.' });

    fetch(`${SUPABASE_URL.replace(/\/$/, '')}/rest/v1/messages`, {
      method: 'POST',
      headers: {
        apikey: SUPABASE_SERVICE_ROLE_KEY,
        Authorization: `Bearer ${SUPABASE_SERVICE_ROLE_KEY}`,
        'Content-Type': 'application/json',
        Prefer: 'return=minimal'
      },
      body: JSON.stringify(entry)
    }).then((response) => {
      if (!response.ok) {
        console.error(`Supabase message insert failed with HTTP ${response.status}`);
        return res.status(502).json({ error: 'Could not save your message. Please try again later.' });
      }
      res.json({ ok: true });
    }).catch((error) => {
      console.error('Supabase message insert failed:', error);
      res.status(502).json({ error: 'Could not save your message. Please try again later.' });
    });
    return;
  }

  let all = [];
  try { all = JSON.parse(fs.readFileSync(MSG_FILE, 'utf8')); } catch {}
  all.push({ ...entry, at: new Date().toISOString() });
  fs.writeFileSync(MSG_FILE, JSON.stringify(all, null, 2));
  res.json({ ok: true });
});

app.listen(PORT, () => console.log(`Portfolio running at http://localhost:${PORT}`));
