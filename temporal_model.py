# Placeholder temporal analysis that computes simple optical-flow based motion consistency metric.
import cv2
import numpy as np

def temporal_consistency_score(frame_paths, max_pairs=64):
    if len(frame_paths) < 2:
        return 0.5
    mags = []
    prev = cv2.imread(frame_paths[0])
    prev_gray = cv2.cvtColor(prev, cv2.COLOR_BGR2GRAY)
    count = 0
    for p in frame_paths[1:]:
        cur = cv2.imread(p)
        if cur is None:
            continue
        cur_gray = cv2.cvtColor(cur, cv2.COLOR_BGR2GRAY)
        flow = cv2.calcOpticalFlowFarneback(prev_gray, cur_gray,
                                            None, 0.5, 3, 15, 3, 5, 1.2, 0)
        mag, ang = cv2.cartToPolar(flow[...,0], flow[...,1])
        mags.append(np.median(mag))
        prev_gray = cur_gray
        count += 1
        if count >= max_pairs:
            break
    if len(mags) == 0:
        return 0.5
    med = float(np.median(mags))
    # Heuristic: very low motion median may indicate synthetic smoothing; very high may indicate real jitter.
    score = min(1.0, med / 5.0)
    return float(score)
