# 🎓 LectureLens

**Turn YouTube lectures into detailed, AI-powered study notes.**

LectureLens is an AI-powered learning assistant that transforms YouTube educational videos into structured, easy-to-understand study notes. It helps students save time, understand complex concepts, and revise important topics without repeatedly watching lengthy lectures.

## ✨ Features

- 🎥 **YouTube Integration** – Generate notes from YouTube lecture links.
- 🤖 **AI-Powered Notes** – Uses Google Gemini to create structured study material.
- 📝 **Topic-Wise Explanations** – Organizes lecture content into meaningful sections.
- ⏱️ **Timestamp Navigation** – Jump directly to relevant parts of the video.
- 🖼️ **Visual Learning** – Includes relevant video screenshots and diagrams when available.
- 📊 **Structured Content** – Supports tables, formulas, examples, and step-by-step explanations.
- 📚 **Exam Preparation** – Provides revision summaries and practice questions.
- 🌐 **Multilingual Lecture Support** – Designed to process lectures with captions in different languages and generate English notes.

## 🛠️ Tech Stack

**Frontend**
- React
- Vite
- JavaScript
- CSS

**Backend**
- Python
- FastAPI
- Uvicorn

**AI Integration**
- Google Gemini API

**Video Processing**
- yt-dlp
- YouTube captions and video frames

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
│   ├── src/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   └── main.jsx
│   └── package.json
│
├── .gitignore
└── README.md
```

## ⚙️ Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/likhitakarri22/LectureLens.git
cd LectureLens
```

### 2. Backend Setup

```bash
python -m venv env
```

Activate the environment on Windows:

```cmd
env\Scripts\activate
```

Install dependencies:

```bash
cd backend
pip install -r requirements.txt
```

Create a `.env` file inside the backend folder:

```env
GEMINI_API_KEY=your_gemini_api_key
```

Start the backend:

```bash
uvicorn main:app --reload --port 8001
```

Backend API documentation:

http://127.0.0.1:8001/docs

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
```

Configure the frontend API URL using the environment variable expected by the application:

```env
VITE_API_URL=http://127.0.0.1:8001
```

Start the frontend:

```bash
npm run dev
```

Open the local URL displayed by Vite in your terminal.

## 🔐 Environment Variables

| Variable | Description |
|---|---|
| `GEMINI_API_KEY` | Google Gemini API key |
| `VITE_API_URL` | Backend API base URL |

**Important:** Never commit API keys or `.env` files to GitHub.

## 🚀 Future Improvements

- Cloud deployment and public access
- Improved lecture visual understanding
- Downloadable study notes
- More export formats
- Enhanced revision and quiz features

## 👩‍💻 Author

**Likhita Karri**

GitHub: [@likhitakarri22](https://github.com/likhitakarri22)

---

*LectureLens – Learn smarter, not longer.*
