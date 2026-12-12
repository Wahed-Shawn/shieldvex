"""Compact CNN for CIFAKE real-vs-synthetic image classification."""
import torch
from torch import nn


class DeepfakeCNN(nn.Module):
    """CNN trained on 32x32 CIFAKE images; not a general face-swap detector."""
    def __init__(self, num_classes: int = 2):
        super().__init__()
        def block(in_ch, out_ch, pool=True):
            layers = [nn.Conv2d(in_ch, out_ch, 3, padding=1, bias=False),
                      nn.BatchNorm2d(out_ch), nn.ReLU(inplace=True),
                      nn.Conv2d(out_ch, out_ch, 3, padding=1, bias=False),
                      nn.BatchNorm2d(out_ch), nn.ReLU(inplace=True)]
            if pool:
                layers.append(nn.MaxPool2d(2))
            return nn.Sequential(*layers)
        self.features = nn.Sequential(block(3, 32), block(32, 64), block(64, 128))
        self.pool = nn.AdaptiveAvgPool2d((1, 1))
        self.classifier = nn.Sequential(nn.Flatten(), nn.Dropout(0.35), nn.Linear(128, 64),
                                        nn.ReLU(inplace=True), nn.Dropout(0.2), nn.Linear(64, num_classes))

    def forward(self, x):
        return self.classifier(self.pool(self.features(x)))
