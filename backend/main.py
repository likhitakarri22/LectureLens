from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, HttpUrl

from youtube_service import get_transcript
from video_service import get_video_frames
from ai_service import AIError, QuotaError, generate_notes


app = FastAPI(title="LectureLens API")


app.add_middleware(
    CORSMiddleware,
    allow_origins=[
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "https://lecturelens-six.vercel.app",
],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class LectureRequest(BaseModel):
    url: HttpUrl


@app.get("/")
def home():
    return {
        "message": "LectureLens API is running!"
    }


@app.post("/generate-notes")
def create_notes(request: LectureRequest):
    try:
        video_url = str(request.url)

        print("\nLectureLens: New lecture requested.")

        print("LectureLens: Retrieving captions...")
        transcript = get_transcript(video_url)

        print("LectureLens: Analysing video frames...")
        frames, visual_message = get_video_frames(
            video_url,
            max_frames=30
        )

        print(
            f"LectureLens: Sending {len(frames)} frames "
            "for visual analysis."
        )

        notes = generate_notes(
            transcript,
            frames=frames,
            visual_message=visual_message
        )

        return {
            "success": True,
            "message": "Notes generated successfully!",
            "visual_frames_analysed": notes["visual_analysis"]["frames_analysed"],
            "notes": notes,
        }

    except ValueError as error:
        print("LectureLens validation error:", str(error))

        raise HTTPException(
            status_code=400,
            detail=str(error)
        )

    except QuotaError as error:
        raise HTTPException(status_code=429, detail=str(error))

    except AIError as error:
        print("LectureLens AI error:", str(error))
        raise HTTPException(status_code=502, detail=str(error))

    except Exception as error:
        print("LectureLens server error:", str(error))

        raise HTTPException(
            status_code=500,
            detail="Unable to generate notes. Please try again."
        )