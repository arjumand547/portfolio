# Syed Arjumand Haider Shah - Portfolio

A modern, responsive full-stack portfolio showcasing my background in Artificial Intelligence, software development, data analysis, and system design.

The portfolio brings together my skills, projects, professional interests, and contact information in a polished single-source experience. It also includes an AI-assisted chatbot, validated contact workflow, responsive navigation, and swipe navigation for mobile devices.

## Live Portfolio

- Live Demo: [arjumand.vercel.app](https://arjumand.vercel.app)
- Portfolio repository: [github.com/arjumand547/portfolio](https://github.com/arjumand547/portfolio)
  

## Highlights

- Responsive glass-style interface with light motion and reduced-motion support
- Dedicated pages for About, Skills, Projects, Artifact Lab, Ask AI, and Contact
- Artifact Lab with six LLM-powered writing, learning, career, and code tools
- Dynamic portfolio content loaded from structured JSON data
- AI-assisted portfolio chatbot with a local fallback response mode
- Contact form with server-side validation and persistent submission storage
- Mobile swipe navigation between portfolio pages
- Active navigation state and scroll progress indicator
- Secure handling of third-party API credentials on the server
- Vercel-ready serverless API integration

## Featured Projects

| Project | Description | Tech | Links |
|---|---|---|---|
| InsightFlow | Dataset upload, cleaning, analysis, and interactive data visualization | Python, Streamlit | [Live](https://arjumand547-insightflow.streamlit.app/) / [GitHub](https://github.com/arjumand547/InsightFlow) |
| Employee Management System | Employee record management backed by a relational database | Python, MySQL, Streamlit | [Live](https://employee-management-system-arjumand547.streamlit.app/) / [GitHub](https://github.com/arjumand547/Employee_Management_System) |
| MK-Agro | Digital customer and payment records system for a fertilizer store | Database design, customer records | Client project |
| AI Learning Partner | Installable study companion built as a progressive web application | PWA, JavaScript, Vercel | [Live](https://ai-learning-partner-ivory.vercel.app/#home) / [GitHub](https://github.com/arjumand547/ai-learning-partner) |

## Technology Stack

**Frontend**

- HTML5, CSS3, and modern JavaScript
- Responsive and accessible interface components
- CSS animations and reduced-motion support
- Static JSON-based portfolio data

**Backend**

- Node.js and Express
- REST-style API endpoints
- Server-side form validation and rate limiting
- Supabase integration for persistent submissions
- Groq-powered chatbot support with a local fallback

**Deployment**

- Vercel serverless functions
- Static frontend delivery
- Environment-based configuration

## Project Structure

```text
portfolio-main/
├── api/                 # Vercel serverless API entry
├── data/                # Local message storage
├── public/
│   ├── assets/          # Background media and project assets
│   ├── app.js           # Shared frontend behavior
│   ├── index.html       # Home and About
│   ├── skills.html      # Skills and learning
│   ├── projects.html    # Project showcase
│   ├── artifact-lab.html # Six interactive AI experiments
│   ├── artifact-lab.css  # Lab doors and artifact interfaces
│   ├── artifact-lab.js   # Client-side simulation algorithms
│   ├── ask-ai.html      # Portfolio chatbot
│   ├── contact.html     # Contact form
│   ├── portfolio.json   # Portfolio content
│   └── style.css        # Shared design system
├── server.js            # Local Express server
├── vercel.json          # Vercel routing configuration
└── package.json
```

## Run Locally

Requirements: Node.js 18 or later.

```bash
npm install
npm start
```

Open `http://localhost:3000` in a browser.

Open `http://localhost:3000/artifact-lab` to enter the Artifact Lab. The Artifact Lab uses the same `GROQ_API_KEY` and `openai/gpt-oss-20b` configuration as Ask AI through `POST /api/artifact`; no additional key or dependency is required. On Vercel, configure the existing `GROQ_API_KEY` environment variable for deployed AI responses.

Portfolio content can be updated in `public/portfolio.json`. Background and media assets can be replaced inside `public/assets/` while preserving the existing filenames or updating references in `public/style.css`.

## API Overview

| Endpoint | Purpose |
|---|---|
| `GET /api/portfolio` | Serves portfolio content |
| `POST /api/chat` | Handles portfolio chatbot questions |
| `POST /api/contact` | Validates and stores contact submissions |
| `GET /api/health` | Reports storage configuration status |

The application works with local fallback behavior for portfolio and chatbot content. Optional environment variables can enable external AI responses and persistent cloud storage.

## Deployment

The repository is compatible with Vercel deployment. Import the repository, keep API credentials in Vercel environment variables, and configure the relevant backend services before use.

- `SUPABASE_URL`
- `SUPABASE_SERVICE_ROLE_KEY`
- `GROQ_API_KEY` (optional)

API credentials are intentionally kept on the server and should never be committed to the frontend or repository.

## About

I am a BS Artificial Intelligence student at Bahauddin Zakariya University, Multan. I work across Python, databases, machine learning, data analysis, web development, and AI-assisted system design, with an interest in building practical and efficient solutions.

## License

This portfolio is provided for personal portfolio and demonstration purposes.
