# 🧠 Wikipedia Simplifier AI

A complete, full-stack AI-powered application that fetches any Wikipedia article (by topic or URL), simplifies it for three distinct reading levels (**Beginner**, **Student**, **Advanced**), highlights key facts & entities, provides grounded AI Q&A chat, exports downloadable PDF reports, and persists search history in a SQLite database.

---

## 🌟 Key Features

1. **Wikipedia Fetching & Live Search**:
   - Live auto-complete topic search via Wikipedia API.
   - Direct Wikipedia article URL parsing (e.g. `https://en.wikipedia.org/wiki/Quantum_computing`).
2. **Multi-Level AI Simplification**:
   - **Beginner (Ages 5-10)**: Fun analogies, simple words, short sentences.
   - **Student (High School)**: Clear educational breakdown with core concepts.
   - **Advanced (Technical)**: Executive analysis preserving technical precision.
3. **Key Points & Entity Extraction**:
   - Automatically parses **Core Facts**, **Key People & Entities**, **Milestone Dates & Timeline**, and **Key Locations**.
4. **Grounded AI Q&A Tutor**:
   - Ask any question about the article.
   - Answers are strictly grounded in the Wikipedia article text context to eliminate hallucinations.
5. **PDF Export**:
   - One-click export of a formatted summary report as a `.pdf` file.
6. **SQLite History**:
   - Automatically saves simplified articles to a local SQLite database (`wikipedia_simplifier.db`).
   - History drawer lets you reopen or delete previous searches.
7. **Modern Responsive UI**:
   - Built with React, TypeScript, Vite, and Tailwind CSS.
   - Full **Dark Mode / Light Mode** toggle with local storage persistence.

---

## 📁 Project Structure

```text
wikipedia-simplifier/
├── backend/
│   ├── app/
│   │   ├── api/
│   │   │   └── routes.py          # FastAPI endpoints (Search, Fetch, Simplify, Q&A, Export, History)
│   │   ├── services/
│   │   │   ├── wiki_service.py    # MediaWiki & REST Wikipedia API integration
│   │   │   ├── ai_service.py      # OpenAI integration & heuristic fallback generator
│   │   │   └── pdf_service.py     # PDF generation engine (FPDF2)
│   │   ├── database/
│   │   │   ├── db.py              # SQLite connection & SQLAlchemy session
│   │   │   └── models.py          # ArticleHistory SQLAlchemy model
│   │   ├── utils/
│   │   │   └── helpers.py         # Wikipedia URL parser & text cleaning utilities
│   │   └── main.py                # FastAPI entry point & CORS configuration
│   ├── requirements.txt           # Python dependencies
│   ├── .env.example               # Environment variables template
│   └── Dockerfile                 # Backend Python Dockerfile
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.tsx         # Top bar with theme toggle & history button
│   │   │   ├── SearchBar.tsx      # Topic search & URL input with live suggestions
│   │   │   ├── ArticleViewer.tsx  # Original article title, preview, and raw text
│   │   │   ├── Simplifier.tsx     # Level tabs (Beginner/Student/Advanced) & summary text
│   │   │   ├── KeyPoints.tsx      # Highlights (Facts, People, Dates, Locations)
│   │   │   ├── ChatQA.tsx         # Grounded AI Q&A chat drawer
│   │   │   └── HistoryList.tsx    # Drawer for saved simplifications
│   │   ├── services/
│   │   │   └── api.ts             # Axios API client
│   │   ├── types/
│   │   │   └── index.ts           # TypeScript interfaces
│   │   ├── App.tsx                # Main application component
│   │   ├── main.tsx               # React DOM root
│   │   └── index.css              # Tailwind CSS styles & glassmorphism
│   ├── package.json
│   ├── vite.config.ts
│   ├── tailwind.config.js
│   └── Dockerfile                 # Frontend Nginx Dockerfile
├── docker-compose.yml             # Container orchestration
└── README.md                      # Documentation
```

---

## 🚀 Quickstart Guide

### Method 1: Running Locally (Without Docker)

#### 1. Backend Setup (FastAPI)
Navigate to the `backend` folder:
```bash
cd backend
```

Create and activate a virtual environment:
```bash
# On Windows
python -m venv venv
.\venv\Scripts\Activate.ps1

# On macOS/Linux
python -m venv venv
source venv/bin/activate
```

Install dependencies:
```bash
pip install -r requirements.txt
```

Set up environment variables:
```bash
cp .env.example .env
```
*(Optional: Open `.env` and enter your `OPENAI_API_KEY`. If no key is set, the app will automatically use a smart offline heuristic generator for local testing).*

Start the FastAPI server:
```bash
python -m app.main
```
The backend API will run at: **`http://localhost:8000`** (Interactive OpenAPI docs at `http://localhost:8000/docs`).

---

#### 2. Frontend Setup (React + Vite)
Open a new terminal window and navigate to the `frontend` folder:
```bash
cd frontend
```

Install node dependencies:
```bash
npm install
```

Start the Vite development server:
```bash
npm run dev
```
The web application will launch at: 👉 **`http://localhost:5173`**

---

### Method 2: Running via Docker & Docker Compose

To launch the full stack with a single command:

```bash
docker-compose up --build
```

- Frontend: `http://localhost:5173`
- Backend API: `http://localhost:8000`

---

## 📡 API Reference

| Endpoint | Method | Description |
| :--- | :--- | :--- |
| `/api/search` | `GET` | Searches Wikipedia topics matching query string. |
| `/api/article/fetch` | `POST` | Fetches article title, summary, thumbnail, and raw content. |
| `/api/article/simplify` | `POST` | Simplifies article for target level (`beginner`, `student`, `advanced`) & saves to SQLite history. |
| `/api/article/qa` | `POST` | Answers user questions strictly grounded in article text. |
| `/api/export/pdf` | `POST` | Generates downloadable PDF summary report. |
| `/api/history` | `GET` | Retrieves recent search & simplification history from SQLite. |
| `/api/history/{id}` | `DELETE` | Deletes a saved history entry. |
