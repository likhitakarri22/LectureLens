import os
import tempfile

import cv2
import yt_dlp


def format_timestamp(seconds):
    seconds = int(seconds)
    hours = seconds // 3600
    minutes = (seconds % 3600) // 60
    remaining = seconds % 60

    if hours:
        return f"{hours:02d}:{minutes:02d}:{remaining:02d}"

    return f"{minutes:02d}:{remaining:02d}"


def changed_fraction(a, b):
    """Share of pixels that differ noticeably between two small grey frames."""
    return float((cv2.absdiff(a, b) > 30).mean())


def pick_times(capture, duration, max_frames):
    """One time per slice of the lecture: the last view before the biggest change,
    which is usually a finished slide or board."""
    step = max(duration / 300, 6)
    samples = []
    t = 1.0
    while t < duration:
        capture.set(cv2.CAP_PROP_POS_MSEC, t * 1000)
        ok, frame = capture.read()
        if ok:
            samples.append((t, cv2.cvtColor(cv2.resize(frame, (160, 90)), cv2.COLOR_BGR2GRAY)))
        t += step

    buckets = {}
    for i, (t, grey) in enumerate(samples):
        change = changed_fraction(grey, samples[i + 1][1]) if i + 1 < len(samples) else 0
        key = int(t / duration * max_frames)
        score = (change if change > 0.08 else 0, t)
        if key not in buckets or score > buckets[key][0]:
            buckets[key] = (score, t, grey)

    chosen, previous = [], None
    for _, t, grey in (buckets[k] for k in sorted(buckets)):
        if previous is None or changed_fraction(previous, grey) > 0.01:
            chosen.append(t)
            previous = grey
    return chosen


def sharpest_frame(capture, seconds):
    """Of the frames at and just before this time, return the least blurry one."""
    best, best_score = None, -1.0
    for offset in (0, 0.5, 1, 2):
        capture.set(cv2.CAP_PROP_POS_MSEC, max(seconds - offset, 0) * 1000)
        ok, frame = capture.read()
        if ok:
            score = cv2.Laplacian(cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY), cv2.CV_64F).var()
            if score > best_score:
                best, best_score = frame, score
    return best


def get_video_frames(url, max_frames=30):
    """
    Downloads an accessible YouTube video temporarily,
    samples representative frames and returns (frames, warning_message).

    The temporary video is deleted automatically.
    """

    frames = []

    options = {
        "format": "bv*[height<=480][vcodec^=avc1]/b[height<=480][vcodec^=avc1]/bv*[height<=480]/b[height<=480]",
        "outtmpl": os.path.join(
            tempfile.gettempdir(),
            "lecturelens_video.%(ext)s"
        ),
        "noplaylist": True,
        "quiet": True,
        "no_warnings": True,
        "socket_timeout": 30,
        "retries": 2,
        "max_filesize": 300 * 1024 * 1024,
    }

    try:
        with tempfile.TemporaryDirectory() as temp_dir:
            options["outtmpl"] = os.path.join(
                temp_dir,
                "lecture.%(ext)s"
            )

            with yt_dlp.YoutubeDL(options) as ydl:
                info = ydl.extract_info(url, download=False)

                duration = info.get("duration") or 0

                if duration <= 0:
                    raise ValueError(
                        "Video duration could not be determined."
                    )

                if duration > 7200:
                    raise ValueError(
                        "Video is longer than the 2-hour "
                        "visual analysis limit."
                    )

                ydl.download([url])

            video_files = [
                os.path.join(temp_dir, name)
                for name in os.listdir(temp_dir)
                if os.path.isfile(os.path.join(temp_dir, name))
                and not name.endswith(".part")
            ]

            if not video_files:
                raise ValueError("Video download produced no file.")

            video_path = max(
                video_files,
                key=os.path.getsize
            )

            capture = cv2.VideoCapture(video_path)

            if not capture.isOpened():
                raise ValueError(
                    "Could not open the downloaded video."
                )

            actual_duration = (
                capture.get(cv2.CAP_PROP_FRAME_COUNT)
                / max(capture.get(cv2.CAP_PROP_FPS), 1)
            )

            if actual_duration > 0:
                duration = actual_duration

            sample_times = pick_times(capture, duration, max_frames)

            for seconds in sample_times:
                frame = sharpest_frame(capture, seconds)

                if frame is None:
                    continue

                height, width = frame.shape[:2]

                # Resize large frames to reduce API payload size.
                if width > 854:
                    new_height = int(height * 854 / width)

                    frame = cv2.resize(
                        frame,
                        (854, new_height)
                    )

                success, encoded = cv2.imencode(
                    ".jpg",
                    frame,
                    [cv2.IMWRITE_JPEG_QUALITY, 90]
                )

                if not success:
                    continue

                frames.append({
                    "timestamp": format_timestamp(seconds),
                    "seconds": int(seconds),
                    "image": encoded.tobytes(),
                })

            capture.release()

    except Exception as error:
        print(
            "LectureLens visual analysis warning:",
            str(error)
        )

        return [], (
            "Visual analysis was unavailable because the video could not "
            "be downloaded or read. Notes use captions only."
        )

    print(
        f"LectureLens: Captured {len(frames)} video frames."
    )

    return frames, ""