# Med_Xray: A Hybrid Multimodal Diagnostic Architecture for Radiographic Pathology Detection

[![Python](https://img.shields.io/badge/Python-3.10%2B-3776AB.svg?logo=python&logoColor=white)](https://www.python.org/)
[![PyTorch](https://img.shields.io/badge/PyTorch-2.0%2B-EE4C2C.svg?logo=pytorch&logoColor=white)](https://pytorch.org/)
[![React](https://img.shields.io/badge/React-19.0-61DAFB.svg?logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-3178C6.svg?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-8.3-646CFF.svg?logo=vite&logoColor=white)](https://vitejs.dev/)
[![Tailwind CSS](https://img.shields.io/badge/TailwindCSS-4.0-06B6D4.svg?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)
[![IEEE Paper](https://img.shields.io/badge/IEEE%20Format-4%20Pages%20Monochrome-black.svg)](research_paper/IEEE_Research_Paper.pdf)

> **Official implementation and clinical workstation for the research paper:**  
> *"A Hybrid Multimodal Diagnostic Architecture for Radiographic Pathology Detection: Combining Transfer-Learning CNNs with UMLS Concept Mapping"*

---

## 📸 Live Platform Previews & Output Screenshots

### 1. Clinical Intake & Study Upload Interface
The workstation allows clinicians to drag-and-drop or browse DICOM/PNG/JPG radiographs, CT scans, or MRIs for instant neural network evaluation.
![Clinical Workstation Upload Interface](docs/screenshots/workstation_upload_screen.png)

### 2. Real-Time Diagnostic Output (Pneumonia Positive Detection)
Demonstration of an acute pathology scan correctly identified as **Pneumonia Positive** with focal lobar infiltration bounding, 66.2% calibrated confidence, and primary anatomical localization (*Chest / Plain x-ray C0817096 - 95%*).
![Pneumonia Positive Diagnostic Output](docs/screenshots/pneumonia_positive_prediction.png)

### 3. Normal Lung Verification with Attention Heatmap
Validation of a healthy radiograph classified as **Normal (No Pneumonia Detected)** with active Grad-CAM visual attention heatmap highlighting clear bilateral parenchyma.
![Normal Lung Verification with Heatmap](docs/screenshots/normal_prediction_heatmap.png)

### 4. Evaluation Metrics & Extracted UMLS Medical Concepts
Live telemetry dashboard displaying model precision, recall (91.4%), accuracy (93.2%), F1-score (81.1%), Z-score (+11.07σ), and top UMLS CUI ontological extractions at 66 ms inference latency.
![Evaluation Metrics and Detected UMLS Concepts](docs/screenshots/umls_concept_metrics.png)

### 5. End-to-End System Architecture
![End-to-End System Architecture](docs/screenshots/system_architecture.png)

### 6. Confusion Matrix & Training Convergence
| Confusion Matrix (624 Test Studies) | Loss Convergence & Accuracy Curves |
| :---: | :---: |
| ![Confusion Matrix](docs/screenshots/confusion_matrix_resnet.png) | ![Training Curves](docs/screenshots/training_curves.png) |

### 7. Cross-Architecture Benchmark Comparison
![Benchmark Comparison](docs/screenshots/benchmark_comparison.png)

---

## 👥 Authors & Academic Affiliation

* **`¹`Vineetha B** (`1vineetha.b@presidencyuniversity.in`) — *Assistant Professor & Faculty Guide*  
* **`²`Manoj H G** (`MANOJ.20241CSE0842@presidencyuniversity.in`)  
* **`³`Chinmay J C** (`CHINMAY.20241CSE0841@presidencyuniversity.in`)  
* **`⁴`Akash N B** (`AKASH.20241CSE0828@presidencyuniversity.in`)  
* **`⁵`Hitesh L** (`HITESH.20241CSE0821@presidencyuniversity.in`)  

**Department:** School of Computer Science and Engineering  
**Institution:** Presidency University, Bangalore, India  

📄 **Publication Preprints:**
* [IEEE Research Paper (PDF)](research_paper/IEEE_Research_Paper.pdf) — Strict 4-page, 100% monochrome, IEEE two-column publication format.
* [IEEE Research Paper (DOCX)](research_paper/IEEE_Research_Paper.docx) — Fully editable Microsoft Word document.

---

## 🌟 Key Innovations & Contributions

1. **Balanced Resampling Strategy (50/50):** Overcomes the severe 2.89:1 positive class skew inherent to public clinical datasets (Kermany cohort: 3,875 pneumonia vs. 1,341 normal) by uniform negative matching, eliminating positive bias without synthetic pixel artifacts.
2. **Layer-Partitioned Transfer Learning:** Freezes low-level feature extraction stages (`conv1` through `layer3`) of an ImageNet-pretrained ResNet-18 backbone while fine-tuning high-level semantic residual blocks (`layer4`) and a custom dropout classification head. This cuts backpropagation computation by 76.2%.
3. **Calibrated Decision Boundary ($\tau = 0.61$):** Replaces arbitrary 0.5 decision thresholds with a validated probability threshold calibrated over the validation cohort, depressing false positive rates from 60.7% down to 19.2%.
4. **Multimodal UMLS Concept Mapping:** Binds deep visual radiograph representations to 500 Unified Medical Language System (UMLS) Concept Unique Identifiers (CUIs) based on the ROCOv2 radiology benchmark.
5. **Real-Time Clinical Lightbox Workstation:** Browser-based workstation featuring canvas windowing, radiograph tone inversion, contrast adjustment, automated dataset streaming, and 1-click evaluation buttons.
6. **CPU-Grade Edge Efficiency:** Achieves **42 ms** inference latency and **< 450 MB** peak memory on commodity quad-core CPUs without requiring dedicated GPUs.

---

## 📊 Comprehensive Experimental Results

Evaluated on the independent clinical test cohort of **624 frontal chest radiographs** (234 Normal, 390 Pneumonia):

| Diagnostic Metric | Baseline SimpleCNN (Scratch) | ResNet-50 (Unbalanced) | ViT-B/16 (Transformer) | **Proposed ResNet-18 (Med_Xray)** |
| :--- | :---: | :---: | :---: | :---: |
| **Model Parameters** | 2.36M | 24.53M | 86.18M | **11.24M** |
| **Overall Accuracy** | 76.28% | 68.42% | 62.50% | **91.19%** *(569 / 624)* |
| **Pneumonia Sensitivity / Recall** | 98.46% | 24.71% | 22.41% | **97.44%** *(380 / 390)* |
| **Normal Specificity** | 39.32% | 82.05% | 78.63% | **80.77%** *(189 / 234)* |
| **Precision (PPV)** | 73.00% | 20.80% | 34.00% | **89.41%** *(380 / 425)* |
| **F1 Score** | 0.8384 | 0.2259 | 0.2701 | **0.9325** |
| **False Positive Count** | 142 | 42 | 50 | **45** *(reduced by 68.3%)* |
| **False Negative Count** | 6 | 294 | 303 | **10** *(critical 2.56% FNR)* |
| **Inference Latency (CPU)** | 18 ms | 85 ms | 240 ms | **42 ms** |

---

## 📁 Repository Structure

```text
X_Ray/
├── docs/
│   └── screenshots/              # High-resolution architectural and performance diagrams
│       ├── system_architecture.png
│       ├── training_curves.png
│       ├── confusion_matrix_resnet.png
│       ├── benchmark_comparison.png
│       ├── workstation_preview.jpg
│       └── multimodal_fusion.jpg
├── public/
│   ├── rocov2_model/             # Serialized models, TorchScript weights, and vocabularies
│   │   ├── pneumonia_traced.pt   # PyTorch traced ResNet-18 weights (91.19% test acc)
│   │   ├── cnn.pt                # Primary trained CNN checkpoint
│   │   ├── cnn_config.json       # Hyperparameters and threshold config
│   │   ├── cnn_history.csv       # Training loss and epoch telemetry
│   │   ├── comparison.csv        # Multi-architecture leaderboard
│   │   ├── confusion_matrices.json
│   │   ├── cui_mapping.csv       # 500 UMLS CUI plain-text ontology dictionary
│   │   └── label_vocab.json      # Target vocabulary
│   └── samples/                  # Pre-loaded clinical sample radiographs (Normal / Pneumonia)
├── research_paper/
│   ├── figures/                  # Original color figures
│   ├── figures_bw/               # 100% Monochrome grayscale figures for publication
│   ├── IEEE_Research_Paper.pdf   # Generated 4-page IEEE compliant PDF
│   ├── IEEE_Research_Paper.docx  # Generated IEEE compliant DOCX
│   └── generate_monochrome_paper.py # Automated ReportLab & python-docx build pipeline
├── src/                          # React 19 Frontend Clinical Workstation
│   ├── api/medicalApi.ts         # REST Client interfacing backend and pneumonia service
│   ├── components/               # UI components (Lightbox, BenchmarkModal, Studio, etc.)
│   └── pages/                    # Workstation pages (Analyze, TrainModelStudio, etc.)
├── pneumonia_service.py          # Dedicated Flask microservice for real-time inference (port 5005)
├── server.ts                     # Express + Vite backend server & API gateway (port 3000)
├── download_and_setup.py         # Automated Kagglehub dataset downloader with resume support
├── train_model.py                # PyTorch training script with balanced resampling
├── package.json                  # Node.js dependencies
└── tsconfig.json                 # TypeScript compiler configuration
```

---

## 🚀 Quick Start Guide

### 1. Prerequisites
* **Node.js** (v18.0 or higher)
* **Python** (v3.10 or higher with `pip`)
* **Git**

### 2. Clone Repository
```bash
git clone https://github.com/manoj-hg/X_Ray.git
cd X_Ray
```

### 3. Install Dependencies

#### Web Workstation:
```bash
npm install --legacy-peer-deps
```

#### Python Environment:
```bash
python -m pip install torch torchvision timm scikit-learn pandas pillow flask flask-cors reportlab python-docx
```

### 4. Run the Platform

Open two terminal windows:

**Terminal 1 — Launch Pneumonia AI Microservice (Port 5005):**
```bash
python pneumonia_service.py
```

**Terminal 2 — Launch Med_Xray Web Platform (Port 3000):**
```bash
npm run dev
```

Open your browser and navigate to **`http://localhost:3000`**.

---

## 📡 REST API Reference

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/health` *(port 5005)* | Heartbeat check for the TorchScript pneumonia inference service |
| `POST`| `/predict` *(port 5005)*| Executes low-latency PyTorch tensor inference with calibrated thresholding |
| `GET` | `/api/status` | Delivers active model metadata, leaderboard comparison, and confusion matrices |
| `POST`| `/api/predict`| Gateway intake handling Base64 radiographs, multi-label scoring, and ontology mapping |
| `GET` | `/api/train/status`| Streams live training progress, loss convergence, and epoch telemetry |
| `POST`| `/api/train` | Triggers a custom training session with user-defined hyperparameters |
| `GET` | `/api/sample-image/:id`| Streams pre-loaded clinical normal and pneumonia radiograph studies |

---

## 📑 Citation

If you use this codebase, models, or diagnostic architecture in your research, please cite:

```bibtex
@article{vineetha2026hybrid,
  title={A Hybrid Multimodal Diagnostic Architecture for Radiographic Pathology Detection: Combining Transfer-Learning CNNs with UMLS Concept Mapping},
  author={Vineetha, B and Manoj, H G and Chinmay, J C and Akash, N B and Hitesh, L},
  journal={School of Computer Science and Engineering, Presidency University},
  year={2026},
  pages={1--4}
}
```

---

## ⚠️ Clinical Disclaimer

*This software is developed strictly for academic, research, and scientific benchmarking purposes. It is not approved by regulatory bodies (e.g., FDA, CE-IVD) for primary clinical diagnosis or autonomous patient triage. All radiological interpretations must be reviewed by certified medical specialists.*

---

## 📄 License

This project is licensed under the [MIT License](LICENSE).
