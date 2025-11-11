import ffmpeg

def metadata_score(video_path):
    try:
        info = ffmpeg.probe(video_path)
    except Exception:
        return 0.5
    # simple heuristics: absence of creation_time or suspicious codec values may indicate generation
    streams = info.get('streams', [])
    format_info = info.get('format', {})
    has_creation_time = any('creation_time' in s.get('tags', {}) for s in streams)
    bitrate = float(format_info.get('bit_rate', 0) or 0)
    # heuristic: very low bitrate or missing creation_time -> slightly more likely synthetic
    score = 0.5
    if not has_creation_time:
        score += 0.1
    if bitrate < 200000:
        score += 0.1
    return float(max(0.0, min(1.0, score)))
