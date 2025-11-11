import os
from fastapi import FastAPI, File, UploadFile
from fastapi.responses import JSONResponse
import uuid
from pathlib import Path
from .extractor import extract_frames, extract_audio
from .visual_model import load_model, score_frames
from .temporal_model import temporal_consistency_score
from .audio_analysis import audio_artifacts_score
from .metadata import metadata_score

app = FastAPI(title='AI Video Detector Backend')

MODEL = None
try:
    MODEL = load_model('resnet50')
except Exception as e:
    MODEL = None

@app.post('/analyze')
async def analyze(file: UploadFile = File(...)):
    temp_dir = Path('/tmp') / f'analysis_{uuid.uuid4().hex}'
    temp_dir.mkdir(parents=True, exist_ok=True)
    video_path = str(temp_dir / file.filename)
    with open(video_path, 'wb') as out:
        content = await file.read()
        out.write(content)
    frames_dir = str(temp_dir / 'frames')
    frames = extract_frames(video_path, frames_dir, fps=5.0, max_frames=96)
    visual = score_frames(MODEL, frames)
    temporal = temporal_consistency_score(frames)
    audio_path = str(temp_dir / 'audio.wav')
    extract_audio(video_path, audio_path)
    audio = audio_artifacts_score(audio_path)
    meta = metadata_score(video_path)
    # weighted ensemble
    final = 0.45 * visual + 0.35 * temporal + 0.15 * audio + 0.05 * meta
    result = {
        'visual_score': visual,
        'temporal_score': temporal,
        'audio_score': audio,
        'metadata_score': meta,
        'final_score': final,
        'is_ai': final >= 0.6
    }
    # cleanup optional (keep for debugging)
    return JSONResponse(result)

if __name__ == '__main__':
    import uvicorn
    uvicorn.run(app, host='0.0.0.0', port=8000)
