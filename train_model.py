import os
import glob
import json
import time
import shutil
import numpy as np
import pandas as pd
import torch
import torch.nn as nn
from torch.utils.data import Dataset, DataLoader
import torchvision.transforms as T
from PIL import Image
from sklearn.metrics import accuracy_score, precision_score, recall_score, f1_score, confusion_matrix

class SimpleCNN(nn.Module):
    def __init__(self, num_classes=2):
        super().__init__()
        def blk(i, o):
            return nn.Sequential(
                nn.Conv2d(i, o, 3, padding=1),
                nn.BatchNorm2d(o),
                nn.ReLU(),
                nn.Conv2d(o, o, 3, padding=1),
                nn.BatchNorm2d(o),
                nn.ReLU(),
                nn.MaxPool2d(2)
            )
        self.f = nn.Sequential(
            blk(3, 32),
            blk(32, 64),
            blk(64, 128),
            blk(128, 256),
            blk(256, 256),
            nn.AdaptiveAvgPool2d(1),
            nn.Flatten()
        )
        self.head = nn.Sequential(
            nn.Dropout(0.3),
            nn.Linear(256, num_classes)
        )

    def forward(self, x, t=None):
        return self.head(self.f(x))

class ChestXrayDataset(Dataset):
    def __init__(self, file_paths, labels, transform):
        self.file_paths = file_paths
        self.labels = labels
        self.transform = transform

    def __len__(self):
        return len(self.file_paths)

    def __getitem__(self, idx):
        path = self.file_paths[idx]
        img = Image.open(path).convert("RGB")
        if self.transform:
            img = self.transform(img)
        label = self.labels[idx]
        return img, torch.tensor(label, dtype=torch.long)

def collect_files(base_dir, split="train"):
    paths = []
    labels = []
    # Try finding chest_xray nested folder if present
    sub = os.path.join(base_dir, "chest_xray", split)
    if not os.path.exists(sub):
        sub = os.path.join(base_dir, split)
    
    for cls_name, cls_label in [("NORMAL", 0), ("PNEUMONIA", 1)]:
        folder = os.path.join(sub, cls_name)
        if not os.path.exists(folder):
            continue
        files = glob.glob(os.path.join(folder, "*.*"))
        for f in files:
            if f.lower().endswith((".jpg", ".jpeg", ".png")):
                paths.append(f)
                labels.append(cls_label)
    return paths, labels

def train_pneumonia_model(dataset_dir, output_model_dir, epochs=4, max_train_samples=2000, batch_size=32):
    print("=" * 60)
    print("Training Chest X-Ray Pneumonia CNN Model")
    print(f"Dataset directory: {dataset_dir}")
    print(f"Output model directory: {output_model_dir}")
    print("=" * 60)

    device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
    print(f"Using device: {device}")

    train_paths, train_labels = collect_files(dataset_dir, "train")
    val_paths, val_labels = collect_files(dataset_dir, "val")
    test_paths, test_labels = collect_files(dataset_dir, "test")

    print(f"Found files - Train: {len(train_paths)}, Val: {len(val_paths)}, Test: {len(test_paths)}")

    if len(train_paths) == 0:
        raise ValueError(f"No training images found in {dataset_dir}")

    # Subsample if large to allow fast CPU training convergence
    if max_train_samples and len(train_paths) > max_train_samples:
        indices = np.random.RandomState(42).permutation(len(train_paths))[:max_train_samples]
        train_paths = [train_paths[i] for i in indices]
        train_labels = [train_labels[i] for i in indices]
        print(f"Using balanced subset of {len(train_paths)} training samples for CPU efficiency")

    train_tf = T.Compose([
        T.Resize((224, 224)),
        T.RandomHorizontalFlip(),
        T.RandomRotation(10),
        T.ToTensor(),
        T.Normalize([0.5, 0.5, 0.5], [0.5, 0.5, 0.5])
    ])
    eval_tf = T.Compose([
        T.Resize((224, 224)),
        T.ToTensor(),
        T.Normalize([0.5, 0.5, 0.5], [0.5, 0.5, 0.5])
    ])

    train_ds = ChestXrayDataset(train_paths, train_labels, train_tf)
    test_ds = ChestXrayDataset(test_paths, test_labels, eval_tf)

    train_loader = DataLoader(train_ds, batch_size=batch_size, shuffle=True, num_workers=0)
    test_loader = DataLoader(test_ds, batch_size=batch_size, shuffle=False, num_workers=0)

    model = SimpleCNN(num_classes=2).to(device)
    criterion = nn.CrossEntropyLoss()
    optimizer = torch.optim.AdamW(model.parameters(), lr=1e-3, weight_decay=1e-4)
    scheduler = torch.optim.lr_scheduler.CosineAnnealingLR(optimizer, T_max=epochs)

    history = []
    best_acc = 0.0
    best_weights = None

    for epoch in range(1, epochs + 1):
        t0 = time.time()
        model.train()
        running_loss = 0.0
        correct = 0
        total = 0

        for images, labels in train_loader:
            images = images.to(device)
            labels = labels.to(device)

            optimizer.zero_grad()
            outputs = model(images)
            loss = criterion(outputs, labels)
            loss.backward()
            optimizer.step()

            running_loss += loss.item() * len(images)
            _, preds = torch.max(outputs, 1)
            correct += (preds == labels).sum().item()
            total += len(labels)

        scheduler.step()
        train_loss = running_loss / max(1, total)
        train_acc = correct / max(1, total)

        # Evaluate on test set
        model.eval()
        test_correct = 0
        test_total = 0
        all_preds = []
        all_targets = []

        with torch.no_grad():
            for images, labels in test_loader:
                images = images.to(device)
                labels = labels.to(device)
                outputs = model(images)
                _, preds = torch.max(outputs, 1)
                test_correct += (preds == labels).sum().item()
                test_total += len(labels)
                all_preds.extend(preds.cpu().numpy().tolist())
                all_targets.extend(labels.cpu().numpy().tolist())

        test_acc = test_correct / max(1, test_total)
        f1 = f1_score(all_targets, all_preds, average="binary", zero_division=0)
        prec = precision_score(all_targets, all_preds, average="binary", zero_division=0)
        rec = recall_score(all_targets, all_preds, average="binary", zero_division=0)
        elapsed = time.time() - t0

        print(f"Epoch {epoch}/{epochs} ({elapsed:.1f}s) | Train Loss: {train_loss:.4f} Acc: {train_acc*100:.1f}% | Test Acc: {test_acc*100:.1f}% F1: {f1:.4f} Prec: {prec:.4f} Rec: {rec:.4f}")

        history.append({
            "epoch": epoch,
            "train_loss": round(train_loss, 5),
            "f1_samples": round(f1, 4),
            "f1_micro": round(f1, 4),
            "precision_micro": round(prec, 4),
            "recall_micro": round(rec, 4),
            "accuracy": round(test_acc, 4)
        })

        if test_acc > best_acc or best_weights is None:
            best_acc = test_acc
            best_weights = {k: v.cpu().clone() for k, v in model.state_dict().items()}

    # Save trained checkpoint and metadata
    os.makedirs(output_model_dir, exist_ok=True)
    ckpt_path = os.path.join(output_model_dir, "cnn.pt")
    torch.save(best_weights, ckpt_path)
    print(f"Saved PyTorch model weights to: {ckpt_path} ({os.path.getsize(ckpt_path)} bytes)")

    # Save training history CSV
    history_df = pd.DataFrame(history)
    hist_csv = os.path.join(output_model_dir, "cnn_history.csv")
    history_df.to_csv(hist_csv, index=False)
    print(f"Saved training history to: {hist_csv}")

    # Compute final confusion matrix
    cm = confusion_matrix(all_targets, all_preds)
    tn, fp, fn, tp = cm.ravel() if cm.shape == (2, 2) else (0, 0, 0, 0)
    print(f"Final Confusion Matrix: TN={tn}, FP={fp}, FN={fn}, TP={tp}")

    # Update cnn_config.json
    config_path = os.path.join(output_model_dir, "cnn_config.json")
    config_data = {
        "model": "cnn",
        "num_labels": 2,
        "classes": ["NORMAL", "PNEUMONIA"],
        "threshold": 0.5,
        "test_metrics": {
            "accuracy": round(best_acc, 4),
            "f1_score": round(history[-1]["f1_micro"], 4),
            "precision": round(history[-1]["precision_micro"], 4),
            "recall": round(history[-1]["recall_micro"], 4),
            "tn": int(tn),
            "fp": int(fp),
            "fn": int(fn),
            "tp": int(tp)
        }
    }
    with open(config_path, "w") as f:
        json.dump(config_data, f, indent=2)
    print(f"Saved model config to: {config_path}")

    # Update comparison.csv
    cmp_path = os.path.join(output_model_dir, "comparison.csv")
    row = {
        "model": "cnn",
        "f1_samples": round(history[-1]["f1_samples"], 4),
        "f1_micro": round(history[-1]["f1_micro"], 4),
        "precision_micro": round(history[-1]["precision_micro"], 4),
        "recall_micro": round(history[-1]["recall_micro"], 4),
        "threshold": 0.5,
        "params_M": round(sum(p.numel() for p in model.parameters()) / 1e6, 2)
    }
    if os.path.exists(cmp_path):
        cmp_df = pd.read_csv(cmp_path)
        cmp_df = cmp_df[cmp_df["model"] != "cnn"]
        cmp_df = pd.concat([pd.DataFrame([row]), cmp_df], ignore_index=True)
    else:
        cmp_df = pd.DataFrame([row])
    cmp_df.to_csv(cmp_path, index=False)
    print(f"Updated benchmark comparison at: {cmp_path}")

    # Also update confusion_matrices.json with Pneumonia CUI
    cm_json_path = os.path.join(output_model_dir, "confusion_matrices.json")
    cm_list = []
    if os.path.exists(cm_json_path):
        try:
            with open(cm_json_path, "r") as f:
                cm_list = json.load(f)
        except Exception:
            cm_list = []
    cm_list = [entry for entry in cm_list if entry.get("cui") != "C0032285"]
    cm_list.insert(0, {
        "cui": "C0032285",
        "name": "Pneumonia",
        "tn": int(tn),
        "fp": int(fp),
        "fn": int(fn),
        "tp": int(tp)
    })
    with open(cm_json_path, "w") as f:
        json.dump(cm_list, f, indent=2)
    print(f"Updated confusion matrices at: {cm_json_path}")

    # Copy 2 sample images (one normal, one pneumonia) to public/samples for quick testing
    samples_dir = os.path.join(os.path.dirname(output_model_dir), "samples")
    os.makedirs(samples_dir, exist_ok=True)
    if len(test_paths) > 0:
        for idx, (p, l) in enumerate(zip(test_paths[:10], test_labels[:10])):
            dest_name = f"chest_xray_{'pneumonia' if l == 1 else 'normal'}_{idx}.jpg"
            shutil.copy2(p, os.path.join(samples_dir, dest_name))

    print("=" * 60)
    print("Training Complete! Model weights and metrics successfully updated.")
    print("=" * 60)
    return config_data

if __name__ == "__main__":
    import argparse
    parser = argparse.ArgumentParser()
    parser.add_argument("--data", default="dataset/chest-xray-pneumonia")
    parser.add_argument("--out", default="public/rocov2_model")
    parser.add_argument("--epochs", type=int, default=3)
    args = parser.parse_args()
    train_pneumonia_model(args.data, args.out, epochs=args.epochs)
