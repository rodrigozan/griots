# 🔮 Griots — Where Stories Are Forged

AI-powered story planning system for writers. Generate characters, worlds, magic systems, plot structures, and a living Story Bible — all with Claude powering the intelligence.

## ✨ Features (MVP)

| Module                     | Description                                                      |
| -------------------------- | ---------------------------------------------------------------- |
| 🏠 **Dashboard**           | Project overview, vaults, creative spark generator               |
| 👤 **Characters**          | AI-generated character profiles with backstory, lore, magic, arc |
| 💬 **Chat with Character** | Roleplay as your character with full context awareness           |
| 🌍 **Worldbuilding**       | Generate worlds with geography, culture, history, politics       |
| 📖 **Story Bible**         | Lore repository with magic systems and consistency alerts        |
| 📐 **Plot Architect**      | Structured plot generation (3-Act, Hero's Journey, etc.)         |

## 🚀 Getting Started

### Prerequisites

- Python 3.10+
- Node.js 18+
- Anthropic API Key

### Backend (FastAPI)

```bash
cd backend

# Set your API key
export ANTHROPIC_API_KEY=sk-ant-...

# Start venv ambience
py -m venv venv
# or python -m venv venv

.\venv\Scripts\activate

# Install & run
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

Or use the script:

```bash
chmod +x backend/start.sh
ANTHROPIC_API_KEY=sk-ant-... ./backend/start.sh
```

### Frontend (React)

```bash
cd frontend
npm install
npm start
```

App opens at **http://localhost:3000**

## 📁 Project Structure

```
griots/
├── backend/
│   ├── main.py          # FastAPI app with all endpoints
│   ├── requirements.txt
│   └── start.sh
└── frontend/
    ├── src/
    │   ├── App.js             # Shell with sidebar navigation
    │   ├── index.css          # Full design system (Griots dark theme)
    │   ├── services/api.js    # API client
    │   └── pages/
    │       ├── HomePage.js        # Dashboard
    │       ├── CharactersPage.js  # Character vault + detail + chat
    │       ├── WorldsPage.js      # World atlas
    │       ├── StoryBiblePage.js  # Lore repository
    │       └── PlotPage.js        # Plot architect
    └── public/index.html
```

## 🔌 API Endpoints

| Method | Endpoint                    | Description                   |
| ------ | --------------------------- | ----------------------------- |
| POST   | `/projects`                 | Create project                |
| GET    | `/projects`                 | List projects                 |
| POST   | `/characters/generate`      | Generate character with AI    |
| POST   | `/characters/chat`          | Chat with a character in-role |
| POST   | `/worlds/generate`          | Generate a full world         |
| POST   | `/magic/generate`           | Generate magic system         |
| POST   | `/creative-spark`           | Get an inspirational what-if  |
| POST   | `/plot/generate`            | Generate plot structure       |
| GET    | `/story-bible/{project_id}` | Full lore repository          |

## 🎨 Design System

Colors:

- Deep background: `#0d0a14`
- Purple primary: `#7c3aed`
- Orange accent: `#f97316`
- Text: `#f1ede8`

Fonts: Cinzel Decorative (display), Cinzel (headings), Lato (body)

## 🗺️ Roadmap (Post-MVP)

- [ ] Persistent database (PostgreSQL)
- [ ] User authentication
- [ ] AI image generation for characters/worlds
- [ ] Export to PDF / Word
- [ ] Collaboration (multi-user)
- [ ] Consistency engine (cross-reference all lore)
- [ ] Timeline visualization
- [ ] Dialogue generator per scene
