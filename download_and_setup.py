import os
import sys
import time
import shutil
import kagglehub
from train_model import train_pneumonia_model

print("=" * 60)
print("=== Step 1: Downloading Dataset via kagglehub ===")
print("=" * 60)

max_retries = 5
path = None

for attempt in range(1, max_retries + 1):
    try:
        print(f"Download attempt {attempt}/{max_retries}...")
        path = kagglehub.dataset_download("paultimothymooney/chest-xray-pneumonia")
        print("Download succeeded! Path to dataset files:", path)
        break
    except Exception as e:
        print(f"Attempt {attempt} encountered error: {e}")
        if attempt < max_retries:
            print("Retrying in 5 seconds (kagglehub will resume from cached bytes)...")
            time.sleep(5)
        else:
            print("Max retries reached. Exiting.")
            sys.exit(1)

print("\n" + "=" * 60)
print("=== Step 2: Placing Dataset in Project Directory ===")
print("=" * 60)

target_folder = os.path.abspath(os.path.join(os.path.dirname(__file__), "dataset", "chest-xray-pneumonia"))
os.makedirs(target_folder, exist_ok=True)
print(f"Target folder: {target_folder}")

items = os.listdir(path)
print(f"Downloaded files/folders: {items}")

for item in items:
    src = os.path.join(path, item)
    dst = os.path.join(target_folder, item)
    if os.path.isdir(src):
        if not os.path.exists(dst):
            print(f"Copying {item} -> {dst}...")
            shutil.copytree(src, dst)
        else:
            print(f"Folder {dst} already exists.")
    else:
        if not os.path.exists(dst):
            print(f"Copying {item} -> {dst}...")
            shutil.copy2(src, dst)
        else:
            print(f"File {dst} already exists.")

print("\n" + "=" * 60)
print("=== Step 3: Training PyTorch Model on Dataset ===")
print("=" * 60)

output_model_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), "public", "rocov2_model"))
results = train_pneumonia_model(target_folder, output_model_dir, epochs=3, max_train_samples=2500, batch_size=32)

print("\n" + "=" * 60)
print("All tasks completed successfully!")
print("Model results:", results)
print("=" * 60)
