import librosa
import numpy as np

def audio_artifacts_score(wav_path):
    try:
        y, sr = librosa.load(wav_path, sr=16000, mono=True, duration=30)
    except Exception:
        return 0.5
    # compute spectral flatness as a simple proxy (artificial audio tends to be less noisy)
    S = np.abs(librosa.stft(y, n_fft=1024, hop_length=512))
    flatness = librosa.feature.spectral_flatness(S=S).mean()
    # map to 0-1 (higher flatness -> more noise -> more likely real)
    score = float(np.clip(flatness, 0.0, 1.0))
    return score
