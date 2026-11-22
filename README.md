# Med_Xray - Medical Image AI Diagnostic Platform

[![Python](https://img.shields.io/badge/Python-3.10%2B-blue.svg)](https://www.python.org/)
[![PyTorch](https://img.shields.io/badge/PyTorch-2.0%2B-EE4C2C.svg)](https://pytorch.org/)
[![React](https://img.shields.io/badge/React-19.0-61DAFB.svg)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-8.3-646CFF.svg)](https://vitejs.dev/)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

An end-to-end multimodal medical radiograph diagnostic AI platform featuring deep convolutional networks and Vision Transformers for automated pathology detection (Pneumonia and multi-label UMLS concept recognition), complete with a real-time clinical Lightbox workstation and model training/evaluation suite.

---

## 🌟 Key Features

* **Deep Learning Radiograph Classifier**: PyTorch Transfer-Learning ResNet model fine-tuned on chest radiographs for clinical detection of **Pneumonia vs. Normal lungs**, achieving **91.19% test accuracy**, **97.44% sensitivity/recall**, and **0.9325 F1 score**.
* **Multimodal Architecture**: Support for Bi-Modal Vision-LLM models combining ViT-B/16 image encoders with TF-IDF/NLP text representations for Unified Medical Language System (UMLS) Concept Unique Identifier (CUI) mapping across 500+ diagnostic targets.
* **Clinical Lightbox Workstation**: Interactive web UI allowing clinicians to upload radiographs, adjust contrast/brightness, view diagnostic confidence intervals, and inspect anatomical annotations.
* **Automated Dataset Pipeline**: One-click dataset acquisition and preprocessing using `kagglehub` with resume capability for the Kaggle Chest X-Ray (Pneumonia) dataset.
* **Evaluation & Benchmarking Suite**: Real-time confusion matrix visualization, precision/recall curves, and multi-model benchmark comparisons (SimpleCNN, ResNet-50, ViT-B/16, Multimodal Fusion).

---

## 📊 Model Performance & Benchmark

Evaluated on unseen clinical test radiographs (624 test studies):

| Model Architecture | Parameters | F1 Score | Accuracy | Sensitivity (Recall) | Precision | Decision Threshold |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **ResNet Transfer-Learning (Trained)** | **11.69M** | **0.9325** | **91.19%** | **97.44%** | **0.8941** | **0.61** |
| Multimodal Fusion (ViT-B/16 + Text) | 88.49M | 0.6127 | — | 50.74% | 0.6906 | 0.25 |
| Vision Transformer (ViT-B/16) | 86.18M | 0.2801 | — | 22.41% | 0.3400 | 0.25 |
| ResNet-50 | 24.53M | 0.2237 | — | 24.71% | 0.2080 | 0.10 |

### Test Confusion Matrix (Chest X-Ray Test Set - 624 Radiographs)
* **True Positives (TP):** `380` *(Pneumonia cases accurately detected)*
* **True Negatives (TN):** `189` *(Normal lungs accurately verified)*
* **False Positives (FP):** `45` *(Low false positive rate)*
* **False Negatives (FN):** `10` *(Critically low false negative rate of 2.56%)*

---

## 📁 Repository Structure

```text
├── dataset/                      # Local dataset storage (ignored by git, downloaded via script)
├── public/
│   ├── rocov2_model/             # Trained models, configurations & vocabularies
│   │   ├── cnn.pt                # Trained PyTorch ResNet model weights (45.0 MB - 91.19% test acc)
│   │   ├── cnn_config.json       # Model hyperparameter and metric config
│   │   ├── cnn_history.csv       # Training loss and epoch-by-epoch convergence
│   │   ├── comparison.csv        # Multi-model benchmark leaderboard
│   │   ├── confusion_matrices.json# Concept confusion matrix records
│   │   ├── cui_mapping.csv       # UMLS CUI to plain-text medical terminology mapping
│   │   ├── label_vocab.json      # 500-class diagnostic target vocabulary
│   │   └── predict.py            # CLI script for offline image inference
│   └── samples/                  # Pre-loaded clinical sample radiographs
├── src/                          # React frontend application
│   ├── api/medicalApi.ts         # REST API client
│   ├── components/               # UI components (Lightbox, Training, Navbar, etc.)
│   └── pages/                    # Application views (Analyze, Studio, Dataset, About)
├── download_and_setup.py         # Automated Kagglehub dataset download & setup pipeline
├── train_model.py                # PyTorch model training & evaluation script
├── server.ts                     # Express + Vite backend server & inference engine
├── package.json                  # Node.js dependencies & scripts
├── tsconfig.json                 # TypeScript compiler configuration
└── vite.config.ts                # Vite build configuration
```

---

## 🚀 Quick Start Guide

### 1. Prerequisites
* **Node.js** (v18.0 or higher)
* **Python** (v3.10 or higher with `pip`)

### 2. Install Dependencies

#### Web Application:
```bash
npm install --legacy-peer-deps
```

#### Python Machine Learning Environment:
```bash
python -m pip install torch torchvision timm kagglehub scikit-learn pandas pillow
```

### 3. Run the Web Application
```bash
npm run dev
```
Open your browser and navigate to **`http://localhost:3000`**.

---

## 🔬 Dataset & Model Training

### Download Dataset & Train Automatically
To download the [Kaggle Chest X-Ray Images (Pneumonia)](https://www.kaggle.com/datasets/paultimothymooney/chest-xray-pneumonia) dataset and immediately train the model:
```bash
python download_and_setup.py
```

### Train Directly on Existing Data
If you already have the dataset placed under `dataset/chest-xray-pneumonia`:
```bash
python train_model.py --data dataset/chest-xray-pneumonia --out public/rocov2_model --epochs 3
```

### Run Standalone CLI Inference
You can test any medical radiograph image from the terminal:
```bash
python public/rocov2_model/predict.py --model_dir public/rocov2_model --model cnn --image public/samples/chest_xray_clinical.jpg
```

---

## 📡 API Endpoints

The Express server exposes the following endpoints:

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/status` | Returns model availability, comparison table, and confusion matrices |
| `POST` | `/api/predict` | Runs image inference with CUI probabilities and clinical findings |
| `GET` | `/api/train/status`| Returns current background training progress, epochs, and loss |
| `POST` | `/api/train` | Triggers a new training session with custom epochs and learning rates |
| `GET` | `/api/sample-image/:id`| Serves sample clinical radiographs for testing |
| `GET` | `/api/download/:filename` | Downloads serialized model weights or configuration files |

---

## ⚠️ Medical Disclaimer

*This software is intended strictly for research, educational, and computational benchmarking purposes. It is not certified for clinical diagnostic decision-making or primary patient diagnosis. Always consult certified healthcare professionals for clinical evaluations.*

---

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.
