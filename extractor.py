import subprocess
import os
from pathlib import Path

def extract_frames(video_path: str, out_dir: str, fps: float = 5.0, max_frames: int = 128):
    """Extract frames using ffmpeg at given fps. Returns list of saved frame paths."""
    os.makedirs(out_dir, exist_ok=True)
    # Use ffmpeg to extract frames
    cmd = [
        "ffmpeg", "-y", "-i", video_path,
        "-vf", f"fps={fps}",
        os.path.join(out_dir, "frame_%05d.jpg")
    ]
    subprocess.run(cmd, check=False)
    frames = sorted(Path(out_dir).glob('frame_*.jpg'))[:max_frames]
    return [str(p) for p in frames]

def extract_audio(video_path: str, out_audio: str):
    os.makedirs(os.path.dirname(out_audio) or '.', exist_ok=True)
    cmd = ["ffmpeg", "-y", "-i", video_path, "-vn", "-acodec", "pcm_s16le", "-ar", "16000", out_audio]
    subprocess.run(cmd, check=False)
    return out_audio
