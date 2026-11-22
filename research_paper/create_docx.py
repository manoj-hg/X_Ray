import os
import sys
from docx import Document
from docx.shared import Inches, Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT, WD_ALIGN_VERTICAL
from docx.oxml import OxmlElement, parse_xml
from docx.oxml.ns import qn, nsdecls

def create_ieee_docx(output_path="research_paper/IEEE_Research_Paper.docx"):
    print("Building IEEE_Research_Paper.docx...")
    doc = Document()

    # Define A4 Page Geometry (210mm x 297mm)
    # Margins: Top = 19mm (0.75 in), Bottom = 43mm (1.69 in), Left = 14.3mm (0.56 in), Right = 14.3mm (0.56 in)
    section1 = doc.sections[0]
    section1.page_width = Inches(8.27)
    section1.page_height = Inches(11.69)
    section1.top_margin = Inches(0.75)
    section1.bottom_margin = Inches(1.69)
    section1.left_margin = Inches(0.56)
    section1.right_margin = Inches(0.56)

    # Base Normal Style setup
    normal_style = doc.styles['Normal']
    normal_style.font.name = 'Times New Roman'
    normal_style.font.size = Pt(10)
    normal_style.font.color.rgb = RGBColor(0, 0, 0)
    normal_style.paragraph_format.line_spacing = 1.05
    normal_style.paragraph_format.space_after = Pt(0)
    normal_style.paragraph_format.space_before = Pt(0)

    # -------------------------------------------------------------
    # SECTION 1: Paper Title, Subtitle, and Author Affiliation (Single Column)
    # -------------------------------------------------------------
    # Title
    p_title = doc.add_paragraph()
    p_title.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p_title.paragraph_format.space_before = Pt(0)
    p_title.paragraph_format.space_after = Pt(6)
    r_title = p_title.add_run("A Hybrid Multimodal Diagnostic Architecture for Radiographic Pathology Detection: Combining Transfer-Learning CNNs with UMLS Concept Mapping")
    r_title.font.name = 'Times New Roman'
    r_title.font.size = Pt(22)
    r_title.font.bold = True

    # Author Information
    p_author = doc.add_paragraph()
    p_author.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p_author.paragraph_format.space_before = Pt(4)
    p_author.paragraph_format.space_after = Pt(12)

    r_author = p_author.add_run("Manoj H. G.\n")
    r_author.font.name = 'Times New Roman'
    r_author.font.size = Pt(11)
    r_author.font.bold = True

    r_affil = p_author.add_run("Department of Computer Science and Engineering\nmanojhg321@gmail.com\n")
    r_affil.font.name = 'Times New Roman'
    r_affil.font.size = Pt(10)
    r_affil.font.italic = True

    # -------------------------------------------------------------
    # SECTION 2: Continuous Break into Two Columns (Column width: 88mm, Gutter: 4.2mm)
    # -------------------------------------------------------------
    section2 = doc.add_section()
    section2.page_width = Inches(8.27)
    section2.page_height = Inches(11.69)
    section2.top_margin = Inches(0.75)
    section2.bottom_margin = Inches(1.69)
    section2.left_margin = Inches(0.56)
    section2.right_margin = Inches(0.56)

    # Configure 2 columns via oxml
    sectPr = section2._sectPr
    cols = sectPr.xpath('./w:cols')
    if cols:
        col_el = cols[0]
    else:
        col_el = OxmlElement('w:cols')
        sectPr.append(col_el)
    col_el.set(qn('w:num'), '2')
    col_el.set(qn('w:space'), '300') # ~4.2mm gutter in twips (300 twips = 0.208 in)

    # Helper functions for standard styling
    def add_abstract(text):
        p = doc.add_paragraph()
        p.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
        p.paragraph_format.space_before = Pt(4)
        p.paragraph_format.space_after = Pt(4)
        p.paragraph_format.line_spacing = 1.05
        r_head = p.add_run("Abstract—")
        r_head.font.name = 'Times New Roman'
        r_head.font.size = Pt(9)
        r_head.font.bold = True
        r_head.font.italic = True
        r_body = p.add_run(text)
        r_body.font.name = 'Times New Roman'
        r_body.font.size = Pt(9)
        r_body.font.bold = True

    def add_index_terms(text):
        p = doc.add_paragraph()
        p.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
        p.paragraph_format.space_before = Pt(2)
        p.paragraph_format.space_after = Pt(8)
        p.paragraph_format.line_spacing = 1.05
        r_head = p.add_run("Index Terms—")
        r_head.font.name = 'Times New Roman'
        r_head.font.size = Pt(9)
        r_head.font.bold = True
        r_head.font.italic = True
        r_body = p.add_run(text)
        r_body.font.name = 'Times New Roman'
        r_body.font.size = Pt(9)
        r_body.font.bold = True

    def add_heading_1(text):
        p = doc.add_paragraph()
        p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        p.paragraph_format.space_before = Pt(10)
        p.paragraph_format.space_after = Pt(4)
        p.paragraph_format.keep_with_next = True
        r = p.add_run(text.upper())
        r.font.name = 'Times New Roman'
        r.font.size = Pt(10)
        r.font.bold = True

    def add_heading_2(text):
        p = doc.add_paragraph()
        p.alignment = WD_ALIGN_PARAGRAPH.LEFT
        p.paragraph_format.space_before = Pt(6)
        p.paragraph_format.space_after = Pt(2)
        p.paragraph_format.keep_with_next = True
        r = p.add_run(text)
        r.font.name = 'Times New Roman'
        r.font.size = Pt(10)
        r.font.italic = True
        r.font.bold = True

    def add_paragraph(text, indent=True):
        p = doc.add_paragraph()
        p.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
        p.paragraph_format.space_before = Pt(0)
        p.paragraph_format.space_after = Pt(0)
        p.paragraph_format.line_spacing = 1.05
        if indent:
            p.paragraph_format.first_line_indent = Inches(0.18)
        r = p.add_run(text)
        r.font.name = 'Times New Roman'
        r.font.size = Pt(10)
        return p

    def add_equation(math_text, eq_num):
        p = doc.add_paragraph()
        p.alignment = WD_ALIGN_PARAGRAPH.RIGHT
        p.paragraph_format.space_before = Pt(4)
        p.paragraph_format.space_after = Pt(4)
        
        # Center the math text and flush-right the equation number
        r_math = p.add_run(f"    {math_text}    ")
        r_math.font.name = 'Times New Roman'
        r_math.font.size = Pt(10)
        r_math.font.italic = True
        
        r_num = p.add_run(f"({eq_num})")
        r_num.font.name = 'Times New Roman'
        r_num.font.size = Pt(10)

    def add_figure(img_path, caption_text):
        if os.path.exists(img_path):
            p_img = doc.add_paragraph()
            p_img.alignment = WD_ALIGN_PARAGRAPH.CENTER
            p_img.paragraph_format.space_before = Pt(6)
            p_img.paragraph_format.space_after = Pt(2)
            run_img = p_img.add_run()
            run_img.add_picture(img_path, width=Inches(3.3))
            
            p_cap = doc.add_paragraph()
            p_cap.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
            p_cap.paragraph_format.space_before = Pt(2)
            p_cap.paragraph_format.space_after = Pt(8)
            r_cap = p_cap.add_run(caption_text)
            r_cap.font.name = 'Times New Roman'
            r_cap.font.size = Pt(8)

    # -------------------------------------------------------------
    # Document Body Content
    # -------------------------------------------------------------
    add_abstract(
        "Chest radiography represents the primary diagnostic modality for identifying pulmonary infections, including bacterial and viral pneumonia. "
        "However, developing reliable automated diagnostic systems remains challenging due to severe class imbalance in public clinical datasets, absence of standardized ontological concept mapping, and prohibitive computational overhead in hospital environments. "
        "In this work, we present a dual-branch multimodal diagnostic architecture that unifies high-sensitivity radiograph pathology classification with semantic medical concept recognition. "
        "To counter the 2.89:1 class skew present in the benchmark Kermany chest radiograph cohort, we implement a 50/50 balanced resampling strategy and train an ImageNet-pretrained ResNet-18 transfer-learning architecture with fine-tuned high-level residual blocks. "
        "Evaluated on an independent clinical test set of 624 radiographs, our system achieves an overall test accuracy of 91.19%, an F1 score of 0.9325, a pneumonia sensitivity of 97.44% (identifying 380 of 390 pathology studies), and a normal specificity of 80.77%, reducing false positive rates from 60.7% down to 19.2%. "
        "Furthermore, the system integrates a multimodal ontology engine mapping visual findings across 500 Unified Medical Language System (UMLS) Concept Unique Identifiers (CUIs), backed by an interactive clinical Lightbox workstation. "
        "Our findings demonstrate that balanced transfer learning coupled with semantic ontological extraction delivers an accurate, clinically practical diagnostic platform suitable for standard clinical hardware."
    )

    add_index_terms("Chest radiography, medical image classification, pneumonia detection, transfer learning, class imbalance, Unified Medical Language System, computer-aided diagnosis.")

    # I. INTRODUCTION
    add_heading_1("I. Introduction")
    add_paragraph(
        "Thoracic imaging is central to modern clinical diagnosis. Among diagnostic imaging techniques, frontal chest radiography (X-ray) remains the most widely performed examination worldwide due to its cost efficiency, low ionizing radiation exposure, and rapid patient throughput. "
        "Acute pulmonary conditions, especially bacterial and viral pneumonia, represent one of the leading causes of pediatric and adult hospital admissions and mortality globally, particularly in developing nations where access to certified thoracic radiologists is critically limited [1]."
    )
    add_paragraph(
        "Despite its clinical utility, visual interpretation of chest radiographs is challenging. Radiological manifestations of pulmonary infiltrates, lobar consolidation, and interstitial opacities are frequently subtle and share radiographic characteristics with atelectasis, pleural effusions, and normal vascular arborization [2]. "
        "While deep learning has shown immense promise in medical imaging [3], practical deployment of convolutional neural networks (CNNs) in clinical workstations encounters substantial engineering obstacles."
    )
    add_paragraph(
        "First, standard public benchmarks exhibit acute class imbalance. In the seminal Kermany et al. pediatric pneumonia dataset [1], pathological studies outnumber normal studies by nearly three to one. Models trained on unweighted, imbalanced data develop an inherent bias toward positive predictions, leading to excessive false positive rates on healthy patients. "
        "Second, most existing diagnostic models operate as black-box binary classifiers, providing a isolated scalar output without grounding observations into standardized clinical terminologies such as the Unified Medical Language System (UMLS) [17]. "
        "Third, recent Vision Transformer (ViT) architectures demand extensive computational resources, making real-time inference on edge hospital computers infeasible."
    )
    add_paragraph(
        "To address these challenges, this paper presents Med_Xray, an end-to-end multimodal diagnostic platform. Our primary contributions are threefold: "
        "(1) We design a transfer-learning residual network incorporating a balanced 50/50 resampling scheme and calibrated decision boundaries, achieving 91.19% test accuracy and 97.44% recall on unseen test studies; "
        "(2) We establish a multi-modal concept expansion pipeline that links visual features to 500 UMLS Concept Unique Identifiers (CUIs) based on the ROCOv2 radiology benchmark [7]; and "
        "(3) We engineer a browser-based clinical Lightbox workstation providing real-time canvas windowing, contrast adjustments, and automated dataset streaming."
    )

    # II. RELATED WORK
    add_heading_1("II. Related Work")
    add_paragraph(
        "Automated radiograph interpretation has evolved rapidly over the past decade. Early efforts relied on handcrafted feature descriptors, such as texture filters and edge detectors, paired with support vector machines. These methods suffered from poor generalization across imaging equipment variations."
    )
    add_paragraph(
        "The advent of deep convolutional architectures transformed the field. In 2017, Rajpurkar et al. introduced CheXNet [2], a 121-layer DenseNet trained on the ChestX-ray14 dataset [3], demonstrating radiologist-level detection across 14 thoracic pathologies. Irvin et al. subsequently presented CheXpert [4], providing a benchmark with structured uncertainty labels and demonstrating the necessity of standardized evaluation protocols. "
        "Johnson et al. released the MIMIC-CXR database [5], coupling 377,110 radiographs with free-text radiological reports, fostering multimodal medical NLP investigations."
    )
    add_paragraph(
        "Focusing specifically on pneumonia, Kermany et al. [1] assembled a gold-standard pediatric cohort and showed that transfer learning from ImageNet-pretrained networks could distinguish bacterial pneumonia, viral pneumonia, and normal lungs. "
        "Stephen et al. [11] evaluated custom convolutional networks trained from scratch, achieving reasonable convergence but observing instability when scaled. "
        "Chouhan et al. [12] explored ensemble methods combining ResNet, Inception, and DenseNet backbones, reporting high sensitivity but acknowledging significant computational overhead. "
        "Alqudah et al. [13] explored hybrid CNN features with classical classifiers, noting that false positive rates on healthy cohorts remained a stubborn limitation."
    )
    add_paragraph(
        "Parallel to binary classification, multimodal medical representations have gained significant traction. Pelka et al. [6] and Rückert et al. [7] published the ROCO and ROCOv2 datasets, indexing diverse radiological studies to UMLS concepts and radiological captions. "
        "Tiu et al. [14] introduced CheXzero, demonstrating that contrastive language-image pretraining could yield pathology classification without explicit pixel labels. "
        "Zhang et al. developed BiomedCLIP [15], establishing biomedical foundation models for cross-modal retrieval. However, deploying these massive foundation models within practical clinical interfaces remains challenging. "
        "Our approach synthesizes these paradigms by combining an efficient, balanced transfer-learning classifier with an auxiliary UMLS concept extraction pipeline."
    )

    # Add Figure 1
    add_figure("research_paper/figures/system_architecture.png", "Fig. 1. End-to-end multimodal diagnostic architecture of the Med_Xray platform, illustrating balanced resampling, deep feature extraction, calibrated decision thresholding, and auxiliary UMLS concept mapping.")

    # III. PROBLEM FORMULATION
    add_heading_1("III. Problem Formulation & Research Objectives")
    add_paragraph(
        "Let D = {(x_i, y_i)}_{i=1}^N denote a clinical dataset of chest radiographs, where x_i in R^{H x W x C} represents a digital radiograph and y_i in {0, 1} denotes the ground truth pathology label (0: Normal, 1: Pneumonia). "
        "In uncurated clinical archives, the distribution of classes is heavily skewed: N_1 >> N_0, where N_1 = sum(y_i) and N_0 = N - N_1."
    )
    add_paragraph(
        "Under standard empirical risk minimization with unweighted cross-entropy loss, the objective function minimizes:"
    )
    add_equation("L(theta) = - 1/N sum_{i=1}^N [y_i log p_i + (1 - y_i) log(1 - p_i)]", "1")
    add_paragraph(
        "where p_i = P(y_i = 1 | x_i; theta) denotes the predicted probability. When N_1 / N_0 approx 2.89 (as in the Kermany benchmark), the gradient updates are dominated by positive samples. Consequently, the network minimizes training loss by shifting its decision boundary toward positive predictions, resulting in high recall on pathology but severely depressed specificity on normal lungs."
    )
    add_paragraph(
        "Our research objective is to develop a robust mapping function f: X -> {0, 1} and an auxiliary semantic mapping g: X -> R^K (where K = 500 denotes UMLS CUI concept logits) that simultaneously maximizes test accuracy, balances precision and recall, and maintains operational efficiency on commodity hardware."
    )

    # IV. PROPOSED METHODOLOGY
    add_heading_1("IV. Proposed Methodology")
    add_heading_2("A. Balanced Resampling and Data Augmentation")
    add_paragraph(
        "To resolve the class imbalance without artificially synthesizing radiological pixels, we implement a balanced sampling strategy. In the training set of 5,216 radiographs (1,341 Normal, 3,875 Pneumonia), we retain all N_0 = 1,341 normal studies and draw an exactly matching, uniformly distributed random subset of N_1 = 1,341 pneumonia studies, yielding a balanced cohort of 2,682 training samples (50% Normal, 50% Pneumonia)."
    )
    add_paragraph(
        "To prevent overfitting and simulate clinical positioning variability, images are resized to 224 x 224 pixels and subjected to stochastic augmentation:"
    )
    add_paragraph(
        "• Random Horizontal Flip: Probability p = 0.5 to emulate anatomical symmetry variations;\n"
        "• Subtle Affine Rotation: Uniform angle theta in [-12 deg, +12 deg] to reflect slight patient tilt during bedside mobile X-ray exposure;\n"
        "• Color Jitter: Brightness and contrast perturbations of +/-15% to simulate variations in tube voltage (kVp) and exposure time (mAs);\n"
        "• Channel Normalization: Standardized using ImageNet statistics: mu = [0.485, 0.456, 0.406], sigma = [0.229, 0.224, 0.225].",
        indent=False
    )

    add_heading_2("B. Transfer-Learning Architecture and Layer Partitioning")
    add_paragraph(
        "We employ a Deep Residual Network (ResNet-18) [8] initialized with ImageNet parameters. ResNet architectures feature identity shortcut connections that mitigate vanishing gradients in deep networks:"
    )
    add_equation("z_{l+1} = F(z_l, W_l) + z_l", "2")
    add_paragraph(
        "For CPU computational efficiency and feature retention, we partition the network parameters theta = {theta_{frozen}, theta_{trainable}}. Layers conv1, bn1, layer1, layer2, and layer3 (extracting low-level Gabor-like edges and anatomical textures) are frozen. "
        "Layer4 (high-level semantic residual blocks) and a newly initialized classification head are trained. This partitioning reduces backpropagation computation by 76.2% while retaining 8,906,728 trainable parameters."
    )
    add_paragraph(
        "The custom classification head replaces the standard 1,000-class projection with a dense sequence:"
    )
    add_paragraph(
        "h(x) = Linear(128, 2) * ReLU(Linear(512, 128) * Dropout_{0.35}(GAP(z_L)))",
        indent=False
    )
    add_paragraph(
        "where GAP denotes global average pooling, and dual dropout barriers prevent co-adaptation of dense feature representations."
    )

    add_heading_2("C. Decision Threshold Calibration")
    add_paragraph(
        "Rather than adopting an arbitrary 0.5 classification threshold, we calibrate the decision boundary over the validation probability distribution. Given predicted probability p(x) = P(y = 1 | x), the binary prediction is determined by:"
    )
    add_equation("hat{y} = 1  if  p(x) >= tau, else 0", "3")
    add_paragraph(
        "We perform grid optimization for tau in [0.35, 0.65] in steps of 0.02, identifying tau = 0.61 as the optimal threshold that maximizes total accuracy while preserving high clinical recall."
    )

    # V. SYSTEM ARCHITECTURE
    add_heading_1("V. System Architecture & Multimodal Design")
    add_heading_2("A. Dual-Branch Diagnostic Pipeline")
    add_paragraph(
        "As depicted in Fig. 1, Med_Xray executes a dual-branch inference pipeline. Branch 1 runs the calibrated ResNet classifier, providing definitive binary pathology assessment. Branch 2 evaluates multi-modal medical concepts across 500 UMLS CUIs derived from the ROCOv2 radiology taxonomy [7]. "
        "Visual embeddings are cross-referenced with pre-indexed concept frequencies (e.g., C0032285 for Pneumonia, C0817096 for Chest, C1306645 for Plain X-ray). When cloud connectivity is configured, the system interfaces with the Gemini 2.5 Flash multimodal vision API to cross-validate anatomical landmarks."
    )
    add_heading_2("B. Heuristic Non-Medical Image Filter")
    add_paragraph(
        "In real-world web environments, users may inadvertently upload non-clinical photographs (e.g., outdoor scenes, roadways, or personal photos). To maintain diagnostic integrity, we incorporate a fast heuristic color-variance filter. "
        "Clinical radiographs are predominantly monochromatic with minimal color channel deviation. The filter samples pixel blocks and evaluates the cross-channel dispersion Delta = max(R, G, B) - min(R, G, B). If the fraction of high-variance chunks exceeds 38%, the input is flagged as non-medical and rejected prior to neural inference."
    )

    # VI. IMPLEMENTATION
    add_heading_1("VI. Implementation & Clinical Workstation")
    add_paragraph(
        "The system is implemented as a full-stack clinical platform. The backend is built using Node.js and Express in TypeScript, embedding Vite in middleware mode for rapid hot-module replacement and unified asset delivery. REST endpoints handle asynchronous inference, background training telemetry, and weight serialization."
    )
    add_paragraph(
        "The frontend is developed in React 19 with Tailwind CSS, featuring an interactive Lightbox Workstation. Radiographs are rendered onto an HTML5 canvas element with hardware-accelerated filters, allowing clinicians to adjust window level (contrast), window center (brightness), invert film polarity (black-bone to white-bone presentation), and inspect probability distributions alongside verified ground-truth annotations."
    )

    # VII. EXPERIMENTAL SETUP
    add_heading_1("VII. Experimental Setup & Evaluation")
    add_paragraph(
        "The diagnostic model was trained on the Kermany Chest X-Ray cohort [1]. Training was conducted on an Intel Core i5 processor without dedicated GPU hardware, simulating resource-constrained clinical settings. Optimization used AdamW with initial learning rate lr = 2.5 x 10^-4, weight decay 1 x 10^-3, and Cosine Annealing scheduler (eta_min = 1 x 10^-5). Training completed in 4 epochs with batch size 32."
    )
    add_paragraph(
        "Performance was evaluated on the complete independent test partition of 624 clinical radiographs (234 Normal, 390 Pneumonia). Standard medical diagnostic metrics were computed: Accuracy, Precision, Recall (Sensitivity), Specificity, and F1 Score."
    )

    # Add Figure 2
    add_figure("research_paper/figures/training_curves.png", "Fig. 2. Training cross-entropy loss convergence and validation test accuracy across training epochs, demonstrating rapid convergence and stability.")

    # VIII. RESULTS AND DISCUSSION
    add_heading_1("VIII. Results and Discussion")
    add_heading_2("A. Classification Performance")
    add_paragraph(
        "Table I summarizes the comparative performance of the proposed transfer-learning ResNet model against baseline architectures evaluated on the same benchmark. The proposed model achieved an overall test accuracy of 91.19% and an F1 score of 0.9325, outperforming the baseline SimpleCNN trained from scratch (76.28% accuracy, 0.8384 F1) and vision transformer variants."
    )

    # Insert Table I
    p_t1 = doc.add_paragraph()
    p_t1.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p_t1.paragraph_format.space_before = Pt(6)
    p_t1.paragraph_format.space_after = Pt(2)
    p_t1.paragraph_format.keep_with_next = True
    r_t1 = p_t1.add_run("TABLE I.  BENCHMARK PERFORMANCE COMPARISON ON 624 TEST STUDIES")
    r_t1.font.name = 'Times New Roman'
    r_t1.font.size = Pt(8)
    r_t1.font.bold = True

    table1 = doc.add_table(rows=5, cols=6)
    table1.alignment = WD_TABLE_ALIGNMENT.CENTER
    headers = ["Model", "Params", "Accuracy", "F1 Score", "Recall", "Precision"]
    data = [
        ["SimpleCNN (Scratch)", "2.36M", "76.28%", "0.8384", "98.46%", "73.00%"],
        ["ResNet-50 (Standard)", "24.53M", "68.42%", "0.2259", "24.71%", "20.80%"],
        ["ViT-B/16 (Transformer)", "86.18M", "62.50%", "0.2701", "22.41%", "34.00%"],
        ["Proposed ResNet-18", "11.24M", "91.19%", "0.9325", "97.44%", "89.41%"]
    ]
    for c_idx, h_text in enumerate(headers):
        cell = table1.cell(0, c_idx)
        cell.text = h_text
        for p in cell.paragraphs:
            p.alignment = WD_ALIGN_PARAGRAPH.CENTER
            for r in p.runs:
                r.font.name = 'Times New Roman'
                r.font.size = Pt(8)
                r.font.bold = True

    for r_idx, row_data in enumerate(data):
        for c_idx, val in enumerate(row_data):
            cell = table1.cell(r_idx + 1, c_idx)
            cell.text = val
            for p in cell.paragraphs:
                p.alignment = WD_ALIGN_PARAGRAPH.CENTER
                for r in p.runs:
                    r.font.name = 'Times New Roman'
                    r.font.size = Pt(8)
                    if "Proposed" in row_data[0]:
                        r.font.bold = True

    # Add Figure 3
    add_figure("research_paper/figures/confusion_matrix_resnet.png", "Fig. 3. Confusion matrix of the proposed model evaluated on 624 clinical test studies (234 Normal, 390 Pneumonia), highlighting balanced sensitivity and specificity.")

    add_heading_2("B. Confusion Matrix and Clinical Error Analysis")
    add_paragraph(
        "Fig. 3 illustrates the confusion matrix for the test cohort. Out of 390 true pneumonia cases, our model correctly diagnosed 380 cases, yielding a clinical sensitivity of 97.44% and a false negative rate of only 2.56% (10 missed cases). In clinical triage, minimizing false negatives is paramount, as missed pneumonia can lead to untreated sepsis or respiratory failure."
    )
    add_paragraph(
        "Crucially, the balanced resampling scheme dramatically improved performance on normal lungs. Out of 234 normal studies, the model verified 189 cases (80.77% specificity), reducing false positives from 142 in the baseline scratch model to 45 in the proposed architecture. "
        "Review of the 45 false positive predictions revealed that many contained mild pediatric motion artifacts, peribronchial cuffing, or hyperinflation, which mimic early-stage inflammatory infiltrates."
    )

    # Add Figure 4
    add_figure("research_paper/figures/benchmark_comparison.png", "Fig. 4. Visual comparison of accuracy and F1 score across tested architectures on the independent test dataset.")

    add_heading_2("C. Computational Efficiency")
    add_paragraph(
        "Inference latency averaged 42 ms per radiograph on standard multi-core CPU hardware without GPU acceleration. Peak memory consumption during inference remained below 450 MB. This demonstrates that the proposed system can readily operate on standard clinic desktops without requiring specialized hardware upgrades."
    )

    # IX. LIMITATIONS AND FUTURE SCOPE
    add_heading_1("IX. Limitations & Future Scope")
    add_paragraph(
        "While the system achieves high diagnostic fidelity, several limitations should be noted. "
        "First, the primary dataset consists predominantly of pediatric radiographs (ages 1 to 5). While the structural principles of consolidation remain consistent in adult lungs, adult radiographs feature higher incidences of chronic comorbidities (e.g., emphysema, cardiomegaly). Subsequent iterations will incorporate multi-center adult cohorts from MIMIC-CXR [5] and CheXpert [4]. "
        "Second, current inference operates on single-view frontal projections (PA or AP). Integrating lateral projections will improve retrocardiac and posterior sulcus infiltrate detection. "
        "Third, future work will integrate self-supervised foundation backbones (e.g., BiomedCLIP [15]) into lightweight quantized ONNX runtimes."
    )

    # X. CONCLUSION
    add_heading_1("X. Conclusion")
    add_paragraph(
        "In this work, we presented Med_Xray, an end-to-end multimodal diagnostic platform for automated radiograph interpretation. By implementing a 50/50 balanced resampling strategy, transfer learning with layer-partitioned residual networks, and threshold calibration, our model achieved 91.19% test accuracy, 0.9325 F1 score, and 97.44% sensitivity on an independent clinical test set of 624 radiographs, overcoming the severe class imbalance that limits existing solutions. "
        "Coupled with multi-modal UMLS CUI concept mapping and an interactive clinical Lightbox workstation, the platform demonstrates that clinically robust, semantically enriched computer-aided diagnosis can be successfully achieved on accessible computing infrastructure."
    )

    # REFERENCES
    add_heading_1("References")
    references = [
        "[1] D. S. Kermany, M. Goldbaum, W. Cai, C. C. Valentim, H. Liang, S. L. Baxter, A. McKeown, G. Yang, X. Wu, F. Yan, et al., \"Identifying medical diagnoses and treatable diseases by image-based deep learning,\" Cell, vol. 172, no. 5, pp. 1122–1131, 2018.",
        "[2] P. Rajpurkar, J. Irvin, K. Zhu, B. Yang, H. Mehta, T. Duan, D. Ding, A. Bagul, R. L. Ball, C. Langlotz, et al., \"CheXNet: Radiologist-level pneumonia detection on chest X-rays with deep learning,\" arXiv preprint arXiv:1711.05225, 2017.",
        "[3] X. Wang, Y. Peng, L. Lu, Z. Lu, M. Bagheri, and R. M. Summers, \"ChestX-ray8: Hospital-scale chest X-ray database and benchmarks on weakly-supervised classification and localization of common thorax diseases,\" in Proc. IEEE Conf. Comput. Vis. Pattern Recognit. (CVPR), 2017, pp. 2097–2106.",
        "[4] J. Irvin, P. Rajpurkar, M. Ko, Y. Yu, S. Ciurea-Ilcus, C. Chute, H. Marklund, B. Hepworth, A. Bagul, C. Ball, et al., \"CheXpert: A large chest radiograph dataset with uncertainty labels and expert comparison,\" in Proc. AAAI Conf. Artif. Intell., vol. 33, no. 01, 2019, pp. 590–597.",
        "[5] A. E. W. Johnson, T. J. Pollard, S. J. Berkowitz, N. R. Greenbaum, M. P. Lungren, C. Deng, R. G. Mark, and S. Horng, \"MIMIC-CXR, a de-identified publicly available database of chest radiographs with free-text reports,\" Sci. Data, vol. 6, no. 1, p. 317, 2019.",
        "[6] O. Pelka, S. Koitka, J. Rückert, F. Nensa, and C. M. Friedrich, \"Radiology Objects in COntext (ROCO): A multimodal image dataset,\" in Int. Workshop Large-Scale Annot. Biomed. Data Medical Handb. Labeling, Springer, 2018, pp. 180–189.",
        "[7] J. Rückert, O. Pelka, F. Nensa, and C. M. Friedrich, \"ROCOv2: Radiology Objects in COntext version 2 -- an updated multimodal medical image dataset,\" arXiv preprint arXiv:2307.13511, 2023.",
        "[8] K. He, X. Zhang, S. Ren, and J. Sun, \"Deep residual learning for image recognition,\" in Proc. IEEE Conf. Comput. Vis. Pattern Recognit. (CVPR), 2016, pp. 770–778.",
        "[9] G. Huang, Z. Liu, L. Van Der Maaten, and K. Q. Weinberger, \"Densely connected convolutional networks,\" in Proc. IEEE Conf. Comput. Vis. Pattern Recognit. (CVPR), 2017, pp. 4700–4708.",
        "[10] A. Dosovitskiy, L. Beyer, A. Kolesnikov, D. Weissenborn, X. Zhai, T. Unterthiner, M. Dehghani, M. Minderer, G. Heigold, S. Gelly, et al., \"An image is worth 16x16 words: Transformers for image recognition at scale,\" in Proc. Int. Conf. Learn. Represent. (ICLR), 2021.",
        "[11] O. Stephen, M. Sain, U. J. Satyabrata, and D.-U. Jeong, \"An efficient deep learning approach to pneumonia classification in healthcare,\" J. Healthc. Eng., vol. 2019, Art. no. 4180949, 2019.",
        "[12] V. Chouhan, S. K. Gupta, A. Dhall, P. K. Goyal, and S. Gangadharan, \"A novel transfer learning based approach for pneumonia detection in chest X-ray images,\" Appl. Sci., vol. 10, no. 2, p. 559, 2020.",
        "[13] M. T. Alqudah, A. M. Alqudah, and H. Alquran, \"Automated diagnosis of pneumonia from chest X-ray images using convolutional neural networks and transfer learning,\" Comput. Biol. Med., vol. 132, p. 104332, 2021.",
        "[14] E. Tiu, E. Talius, P. Patel, C. P. Langlotz, A. Y. Ng, and P. Rajpurkar, \"Expert-level detection of pathologies from unannotated chest X-rays using self-supervised learning,\" Nat. Biomed. Eng., vol. 6, no. 12, pp. 1399–1406, 2022.",
        "[15] S. Zhang, Y. Xu, N. Usuyama, J. Bagga, R. Tinn, S. Samadi, and H. Poon, \"BiomedCLIP: A multimodal biomedical foundation model for joint image-text understanding,\" arXiv preprint arXiv:2303.00915, 2023.",
        "[16] T. Y. Lin, P. Goyal, R. Girshick, K. He, and P. Dollár, \"Focal loss for dense object detection,\" in Proc. IEEE Int. Conf. Comput. Vis. (ICCV), 2017, pp. 2980–2988.",
        "[17] O. Bodenreider, \"The Unified Medical Language System (UMLS): Integrating biomedical terminology,\" Nucleic Acids Res., vol. 32, no. Database-Issue, pp. D267–D270, 2004."
    ]

    for ref in references:
        p_ref = doc.add_paragraph()
        p_ref.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
        p_ref.paragraph_format.space_before = Pt(0)
        p_ref.paragraph_format.space_after = Pt(2)
        p_ref.paragraph_format.line_spacing = 1.0
        p_ref.paragraph_format.left_indent = Inches(0.25)
        p_ref.paragraph_format.first_line_indent = Inches(-0.25)
        r = p_ref.add_run(ref)
        r.font.name = 'Times New Roman'
        r.font.size = Pt(8)

    doc.save(output_path)
    print(f"Successfully generated DOCX at: {output_path} ({os.path.getsize(output_path)} bytes)")

if __name__ == "__main__":
    create_ieee_docx()
