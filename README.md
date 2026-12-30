# LectureLens 📚

**Turn YouTube lectures into structured AI-generated study notes.**

LectureLens is an AI-powered study assistant that helps students convert educational YouTube lectures into clear, organised study material.

Paste a YouTube lecture link, generate notes, and revise important concepts without manually writing everything down.

## ✨ Features

- **AI-Generated Notes:** Convert lecture captions into structured study notes.
- **Topic-Wise Explanations:** Organise notes into topics with timestamps.
- **Key Concepts:** Identify important concepts and definitions.
- **Diagrams & Flowcharts:** Generate Mermaid diagrams to explain processes and working mechanisms when supported by the lecture.
- **Formulas & Examples:** Organise formulas, worked examples and explanations.
- **Quick Revision:** Generate summaries and important facts.
- **Exam Preparation:** Generate MCQs, short-answer, long-answer and application-based questions.
- **YouTube Timestamps:** Navigate to relevant parts of the original lecture.

## 🛠️ Tech Stack

### Frontend
- React
- Vite
- JavaScript
- CSS

### Backend
- Python
- FastAPI
- YouTube Transcript API
- yt-dlp
- Google Gemini API

## ⚙️ How It Works

1. Paste an educational YouTube video URL.
2. LectureLens retrieves available captions.
3. Gemini analyses the lecture content.
4. The application generates structured notes, diagrams and revision material.
5. Review the notes and prepare for exams.

## 📁 Project Structure

```text
LectureLens/
│
├── backend/
│   ├── main.py
│   ├── ai_service.py
│   ├── youtube_service.py
│   ├── video_service.py
│   └── requirements.txt
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── App.jsx
│   │   └── App.css
│   └── package.json
│
├── start.bat
├── .gitignore
└── README.md
```

## 🚀 Run Locally

### Prerequisites

- Python
- Node.js and npm
- Google Gemini API key

### 1. Clone the repository

```bash
git clone https://github.com/likhitakarri22/LectureLens.git
cd LectureLens
```

### 2. Set up the backend

```bash
cd backend
python -m venv env
```

Activate the environment on Windows:

```cmd
env\Scripts\activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

### 3. Configure environment variables

Create a `.env` file inside the backend folder:

```env
GEMINI_API_KEY=your_gemini_api_key
GEMINI_MODEL=gemini-3.5-flash-lite
```

Replace the placeholder with your Gemini API key.

### 4. Start the backend

From the backend directory:

```bash
uvicorn main:app --reload --port 8001
```

Backend API:

`http://127.0.0.1:8001`

API documentation:

`http://127.0.0.1:8001/docs`

### 5. Start the frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the local frontend URL shown in your terminal, usually:

`http://localhost:5173`

## 🔐 Environment Variables

| Variable | Description |
|---|---|
| `GEMINI_API_KEY` | Google Gemini API key |
| `GEMINI_MODEL` | Gemini model used for note generation |
| `GEMINI_MIN_GAP_SECONDS` | Minimum delay between Gemini requests |
| `ALLOWED_ORIGINS` | Allowed frontend origins for the backend |

Keep your API keys private. Never commit your `.env` file to GitHub.

## ⚠️ Notes

- Caption availability depends on the YouTube video.
- YouTube may temporarily restrict automated caption requests.
- Gemini availability and API quotas can affect note generation.
- Diagram detail depends on the information available in the lecture captions.
- Video-frame analysis may be unavailable when frame processing is skipped.

## 🎯 Project Goal

The goal of LectureLens is to make learning more efficient by transforming lengthy educational lectures into structured, understandable and useful study material.

**Learn smarter. Revise faster. Study better.**
