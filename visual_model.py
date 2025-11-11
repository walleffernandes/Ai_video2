import torch
import torchvision.transforms as T
from PIL import Image
import numpy as np

# This module provides a placeholder visual detector using a pretrained torchvision backbone.
# For production you should fine-tune on DeepFake datasets and replace with specialized detectors.

device = torch.device('cuda' if torch.cuda.is_available() else 'cpu')

def load_model(name='resnet50'):
    if name == 'resnet50':
        model = torch.hub.load('pytorch/vision:v0.15.2', 'resnet50', pretrained=True)
        model.eval()
        model.to(device)
        return model
    # Add other model loaders as needed
    return None

transform = T.Compose([
    T.Resize((224,224)),
    T.ToTensor(),
    T.Normalize(mean=[0.485,0.456,0.406], std=[0.229,0.224,0.225]),
])

def score_frames(model, frame_paths):
    """Return a normalized 'ai-likeness' score between 0 and 1 based on frame features.
    NOTE: This is a heuristic placeholder. Fine-tune a classifier on embeddings for real detection."""
    if model is None:
        return 0.5
    embeddings = []
    with torch.no_grad():
        for p in frame_paths:
            img = Image.open(p).convert('RGB')
            x = transform(img).unsqueeze(0).to(device)
            feat = model(x)
            if isinstance(feat, torch.Tensor):
                emb = feat.squeeze().cpu().numpy()
            else:
                emb = np.array(feat)
            embeddings.append(emb.mean())
    # simple heuristic: higher mean feature -> map to score
    if len(embeddings) == 0:
        return 0.5
    m = float(np.mean(embeddings))
    # map m to 0-1 using tanh
    score = (np.tanh((m - 0.0) / 100.0) + 1) / 2
    return float(score)
