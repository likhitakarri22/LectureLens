import re
from urllib.parse import parse_qs, urlparse

from youtube_transcript_api import YouTubeTranscriptApi


def extract_video_id(url: str) -> str:
    parsed = urlparse(url)
    host = (parsed.hostname or "").lower().removeprefix("www.").removeprefix("m.")
    video_id = ""
    if host == "youtu.be":
        video_id = parsed.path.strip("/").split("/")[0]
    elif host == "youtube.com":
        parts = parsed.path.strip("/").split("/")
        if parts[0] == "watch":
            video_id = parse_qs(parsed.query).get("v", [""])[0]
        elif parts[0] in ("embed", "shorts", "live") and len(parts) > 1:
            video_id = parts[1]
    if not re.fullmatch(r"[A-Za-z0-9_-]{11}", video_id):
        raise ValueError("Invalid YouTube URL.")
    return video_id


def get_transcript(url: str) -> dict:
    video_id = extract_video_id(url)
    try:
        transcripts = list(YouTubeTranscriptApi().list(video_id))
        # English first, then manual captions, then whatever exists.
        selected = sorted(transcripts, key=lambda t: (
            not t.language_code.lower().startswith("en"), t.is_generated))[0]
        fetched = list(selected.fetch())
    except Exception as error:
        if type(error).__name__ in ("IpBlocked", "RequestBlocked"):
            raise ValueError("YouTube is temporarily blocking caption requests from "
                             "your network. Try again later.") from error
        raise ValueError("Could not retrieve captions. The video may be private, "
                         "unavailable or without subtitles.") from error

    segments = [(item.start, item.text.strip()) for item in fetched if item.text.strip()]
    if not segments:
        raise ValueError("The video transcript is empty.")
    last = fetched[-1]
    return {"language": f"{selected.language} ({selected.language_code})",
            "segments": segments,
            "duration": last.start + getattr(last, "duration", 0)}