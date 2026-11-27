# Project Technical Analysis & Academic Research Synthesis

**Project:** Med_Xray - Multimodal Medical Radiograph AI Diagnostic Platform  
**Authors:**
1. 1Vineetha B (`1vineetha.b@presidencyuniversity.in`) - Assistant Professor / Faculty Guide
2. Manoj H G (`MANOJ.20241CSE0842@presidencyuniversity.in`)
3. Chinmay J C (`CHINMAY.20241CSE0841@presidencyuniversity.in`)
4. Akash N B (`AKASH.20241CSE0828@presidencyuniversity.in`)
5. Hitesh L (`HITESH.20241CSE0821@presidencyuniversity.in`)  
**Affiliation:** School of Computer Science and Engineering, Presidency University, Bangalore, India  
**Target Venue:** IEEE Conference / Journal Submission Format  

---

## 1. Project Objective and Problem Statement

### 1.1 Objective
The primary goal of the **Med_Xray** platform is to address the acute global shortage of certified thoracic radiologists by developing an end-to-end computer-aided diagnostic (CAD) system capable of:
1. Detecting pulmonary consolidation and acute pediatric/adult pneumonia from frontal chest radiographs with high sensitivity and specificity.
2. Mapping high-dimensional visual findings to standardized biomedical ontologies (specifically Unified Medical Language System Concept Unique Identifiers, or UMLS CUIs) across 500+ diagnostic categories.
3. Providing an interactive, responsive clinical workstation (Lightbox) that allows clinicians to inspect confidence intervals, manipulate window levels (brightness/contrast), and review multi-modal radiological explanations in real time.

### 1.2 Problem Statement
Chest radiography remains the most frequently ordered diagnostic imaging examination globally due to its low radiation dose, affordability, and rapid acquisition. However, interpreting chest X-rays involves subtle visual ambiguities—such as faint parenchymal infiltrates, bronchovascular markings, and overlapping cardiothoracic structures.

Existing deep learning implementations frequently suffer from three critical bottlenecks:
* **Severe Class Imbalance**: Public datasets (such as the Kermany et al. pediatric cohort) exhibit severe skew (e.g., 3:1 ratio of pneumonia to normal lungs). Naive models trained without rebalancing overpredict pathology, producing unacceptable false positive rates on normal healthy scans (often exceeding 60% false positive rates).
* **Isolated Monolithic Output**: Most existing tools output isolated binary labels (0 or 1) without grounding findings in standardized clinical ontologies, making integration with electronic health records (EHR) and radiologist workflow difficult.
* **Heavy Hardware Footprint**: Many transformer-based state-of-the-art models require high-end GPU clusters, rendering them unusable in rural or edge medical centers that rely on standard CPU workstations.

---

## 2. Existing Features and Functionalities

* **Dual-Engine Inference**:
  * *Primary Engine*: Deep transfer-learning ResNet-18 model fine-tuned on balanced thoracic radiographs.
  * *Auxiliary Engine*: Multimodal Vision-LLM + NLP fusion mapping to 500 UMLS CUIs with Google Gemini 2.5 Flash cloud API integration.
  * *Heuristic Safety Layer*: Algorithmic non-medical image detector rejecting photos of roads, animals, or nature based on RGB saturation variance.
* **Clinical Lightbox Workstation**:
  * Real-time canvas manipulation for radiograph inversion, brightness, contrast, and histogram equalization.
  * Interactive UMLS CUI browser linking findings to clinical descriptors.
* **Automated Dataset Ingestion Pipeline**:
  * Integrated downloader using `kagglehub` with chunked byte-range resume capability for multi-gigabyte datasets.
* **Benchmarking & Evaluation Suite**:
  * Dynamic confusion matrix generation, F1-score tracking, precision/recall calculations, and live model comparison leaderboards.

---

## 3. Architecture and Technologies

### 3.1 Frontend Architecture
* **Framework**: React 19 (TypeScript) bundled with Vite 8.3.
* **Styling**: Tailwind CSS 4.3 with custom clinical dark-mode theme.
* **Icons & Animation**: Lucide-React, Motion (Framer Motion).
* **Components**:
  * `LightboxWorkstation.tsx`: Core radiological viewer with canvas rendering.
  * `Analyze.tsx`: Study intake and live inference manager.
  * `TrainModelStudio.tsx`: Model evaluation and telemetry dashboard.
  * `BenchmarkModal.tsx`: Real-time cross-architecture comparison modal.

### 3.2 Backend Architecture
* **Server**: Node.js with Express 4.21 and TypeScript (`tsx`).
* **Vite Middleware**: Embedded SPA development server with production static routing.
* **REST API Endpoints**:
  * `GET /api/status`: Delivers model metadata, benchmark history, and confusion matrices.
  * `POST /api/predict`: Handles base64 radiograph uploads, multi-label scoring, and metric synthesis.
  * `GET /api/train/status`: Reports background training job telemetry.
  * `POST /api/train`: Launches training pipelines with configurable hyperparameters.
  * `GET /api/sample-image/:id`: Streams benchmark radiograph studies.
* **External Integration**: `@google/genai` SDK interfacing with `gemini-2.5-flash` for multi-modal concept verification.

### 3.3 Machine Learning Pipeline
* **Framework**: PyTorch 2.15, Torchvision 0.29, Timm 1.0.31, Scikit-Learn 1.9.1.
* **Backbone**: ImageNet-pretrained ResNet-18 ($11.69\text{M}$ parameters total, $8.91\text{M}$ trainable).
* **Head**: Adaptive Average Pooling $\to$ Dropout(0.35) $\to$ Dense(512, 128) $\to$ ReLU $\to$ Dropout(0.20) $\to$ Dense(128, 2).
* **Optimizer**: AdamW ($\text{lr}=2.5\times 10^{-4}$, weight decay $1\times 10^{-3}$) with Cosine Annealing learning rate scheduling.

---

## 4. Literature Review and Research Gap

### 4.1 Prior Work
* **Kermany et al. (2018)** established the standard pediatric chest X-ray cohort (5,856 images), showing that transfer learning from Inception-V3 could rival human experts. However, their evaluation did not address class imbalance directly during training.
* **Rajpurkar et al. (CheXNet, 2017)** trained a 121-layer DenseNet on ChestX-ray14, matching radiologist F1 scores on 14 conditions, but requiring massive compute infrastructure.
* **Rückert et al. (ROCOv2, 2023)** introduced a multimodal multimodal benchmark pairing radiology images with free-text captions and UMLS CUIs, highlighting the gap between simple classification and semantic medical ontology understanding.
* **Tiu et al. (CheXzero, 2022)** and **Zhang et al. (BiomedCLIP, 2023)** demonstrated zero-shot radiology classification using contrastive vision-language pretraining, but these models lack lightweight edge deployment capabilities.

### 4.2 Identified Research Gap
Prior research either provides **narrow binary classification** without semantic medical terminology or deploys **gigantic vision-language transformers** requiring enterprise GPUs. Furthermore, the Kermany benchmark's inherent 2.89:1 imbalance routinely causes models to degrade into high false-positive regimes on healthy lungs.

**Our Proposed System's Contribution**:
1. Implements a **50/50 balanced resampling strategy** combined with deep transfer learning and threshold calibration ($\tau = 0.61$), overcoming class imbalance.
2. Achieves **91.19% overall test accuracy**, **97.44% sensitivity**, and **80.77% specificity** on unseen clinical test studies using CPU-efficient architectures.
3. Bridges the gap between raw binary predictions and clinical terminology through an auxiliary **UMLS CUI semantic mapping engine** and an interactive, real-time clinical Lightbox workstation.

---

## 5. Experimental Results Summary

Evaluated on $N=624$ unseen clinical test radiographs (234 Normal, 390 Pneumonia):

* **Overall Test Accuracy**: **91.19%** (569 / 624 correct)
* **Pneumonia Sensitivity / Recall**: **97.44%** (380 / 390 cases identified)
* **Normal Specificity**: **80.77%** (189 / 234 normal cases verified)
* **Precision**: **89.41%** (380 / 425 predicted pneumonia cases)
* **F1 Score**: **0.9325**
* **Confusion Matrix Breakdown**:
  * $\text{True Positives (TP)} = 380$
  * $\text{True Negatives (TN)} = 189$
  * $\text{False Positives (FP)} = 45$
  * $\text{False Negatives (FN)} = 10$
* **Inference Latency**: $\approx 42\text{ ms}$ per study on standard multi-core CPU.
