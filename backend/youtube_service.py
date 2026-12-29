
import re
import html
import tempfile
from pathlib import Path
from urllib.parse import parse_qs, urlparse

from youtube_transcript_api import YouTubeTranscriptApi
import yt_dlp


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


def get_transcript_primary(video_id: str) -> dict:
    transcripts = list(YouTubeTranscriptApi().list(video_id))

    if not transcripts:
        raise ValueError("No captions available.")

    selected = sorted(
        transcripts,
        key=lambda t: (
            not t.language_code.lower().startswith("en"),
            t.is_generated
        )
    )[0]

    fetched = list(selected.fetch())

    segments = [
        (item.start, item.text.strip())
        for item in fetched
        if item.text.strip()
    ]

    if not segments:
        raise ValueError("The video transcript is empty.")

    last = fetched[-1]

    return {
        "language": f"{selected.language} ({selected.language_code})",
        "segments": segments,
        "duration": last.start + getattr(last, "duration", 0)
    }


def parse_vtt(content: str):
    segments = []
    last_end = 0

    timestamp_pattern = re.compile(
        r"(?:(\d{2}):)?(\d{2}):(\d{2})[.,](\d{3})\s+-->\s+"
        r"(?:(\d{2}):)?(\d{2}):(\d{2})[.,](\d{3})"
    )

    lines = content.splitlines()
    i = 0

    while i < len(lines):
        match = timestamp_pattern.search(lines[i])

        if not match:
            i += 1
            continue

        start_hours = int(match.group(1) or 0)
        start_minutes = int(match.group(2))
        start_seconds = int(match.group(3))
        start_ms = int(match.group(4))

        end_hours = int(match.group(5) or 0)
        end_minutes = int(match.group(6))
        end_seconds = int(match.group(7))
        end_ms = int(match.group(8))

        start = (
            start_hours * 3600
            + start_minutes * 60
            + start_seconds
            + start_ms / 1000
        )

        end = (
            end_hours * 3600
            + end_minutes * 60
            + end_seconds
            + end_ms / 1000
        )

        i += 1
        text_lines = []

        while i < len(lines) and not timestamp_pattern.search(lines[i]):
            line = lines[i].strip()

            if line and not line.startswith(("NOTE", "STYLE")):
                line = re.sub(r"<[^>]+>", "", line)
                line = html.unescape(line)
                if line:
                    text_lines.append(line)

            i += 1

        text = " ".join(text_lines).strip()

        if text:
            segments.append((start, text))
            last_end = max(last_end, end)

    return segments, last_end


def get_transcript_ytdlp(video_id: str) -> dict:
    video_url = f"https://www.youtube.com/watch?v={video_id}"

    with tempfile.TemporaryDirectory() as temp_dir:
        options = {
            "skip_download": True,
            "writesubtitles": True,
            "writeautomaticsub": True,
            "subtitleslangs": ["all"],
            "subtitlesformat": "vtt/best",
            "outtmpl": str(Path(temp_dir) / "%(id)s.%(ext)s"),
            "quiet": True,
            "no_warnings": True,
            "ignoreerrors": False,
        }

        with yt_dlp.YoutubeDL(options) as ydl:
            ydl.download([video_url])

        subtitle_files = list(Path(temp_dir).glob("*.vtt"))

        if not subtitle_files:
            raise ValueError("No downloadable subtitles were found.")

        # Prefer English captions, otherwise use an available language.
        subtitle_files.sort(
            key=lambda path: (
                not re.search(r"\.en(?:[-_.]|\.vtt$)", path.name, re.I),
                path.name
            )
        )

        for subtitle_file in subtitle_files:
            content = subtitle_file.read_text(
                encoding="utf-8-sig",
                errors="replace"
            )

            segments, duration = parse_vtt(content)

            if segments:
                language = subtitle_file.stem.split(".")[-1]

                return {
                    "language": f"yt-dlp subtitles ({language})",
                    "segments": segments,
                    "duration": duration
                }

        raise ValueError("Downloaded subtitle files were empty.")


def get_transcript(url: str) -> dict:
    video_id = extract_video_id(url)

    try:
        return get_transcript_primary(video_id)

    except Exception as primary_error:
        print(
            "LectureLens: Primary caption retrieval failed. "
            "Trying yt-dlp fallback..."
        )

        try:
            result = get_transcript_ytdlp(video_id)
            print("LectureLens: Captions retrieved using yt-dlp.")
            return result

        except Exception as fallback_error:
            print("LectureLens: yt-dlp fallback failed:", str(fallback_error))

            raise ValueError(
                "Unable to retrieve YouTube captions using either method. "
                "YouTube may be restricting requests from the hosting server, "
                "or captions may be unavailable."
            ) from fallback_error
