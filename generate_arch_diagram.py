import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
import matplotlib.patches as patches

def generate_system_architecture(output_path="System_Architecture_Black_White.png"):
    # Target IEEE column width: ~3.45 inches wide, ~7.5 inches tall
    fig, ax = plt.subplots(figsize=(3.45, 8.2), dpi=300)
    ax.axis('off')
    ax.set_xlim(0, 100)
    ax.set_ylim(0, 100)
    fig.patch.set_facecolor('#ffffff')

    # Component definitions: (name, items, y_center, height)
    components = [
        {
            "title": "INPUT SOURCES",
            "items": [
                "• National Vulnerability Database (NVD)",
                "• CVE Feeds & Exploit Database",
                "• Vulners API & AlienVault OTX",
                "• CIRCL CVE Search",
                "• Security Blogs & Developer Forums"
            ],
            "y": 91.5,
            "h": 12.0
        },
        {
            "title": "WEB SCRAPING MODULE",
            "items": [
                "• Python Requests & BeautifulSoup",
                "• HTTP GET/POST & Header Handling",
                "• HTML / JSON DOM Extraction",
                "• Automated Data Collection",
                "• Hash-based Duplicate Removal"
            ],
            "y": 74.0,
            "h": 12.0
        },
        {
            "title": "THREAT ANALYSIS ENGINE",
            "items": [
                "• Data Preprocessing & Cleaning",
                "• Keyword Extraction & Regex Matching",
                "• Natural Language Processing (NLP)",
                "• Named Entity Recognition (spaCy)",
                "• Vulnerability Classification & Triage"
            ],
            "y": 55.5,
            "h": 13.5
        },
        {
            "title": "DATABASE",
            "items": [
                "• Structured Threat Intelligence",
                "• Historical Vulnerability Records",
                "• Extracted Indicators of Compromise (IoCs)"
            ],
            "y": 38.0,
            "h": 10.0
        },
        {
            "title": "REPORTING & NOTIFICATION MODULE",
            "items": [
                "• JSON, CSV & HTML Report Generation",
                "• Real-Time Email Notifications",
                "• Dashboard Alerts & SIEM Integration",
                "• Automated Periodic Summaries"
            ],
            "y": 21.5,
            "h": 11.5
        },
        {
            "title": "FINAL OUTPUT",
            "items": [
                "• Identified Vulnerabilities & CVE Details",
                "• Actionable Threat Intelligence",
                "• Severity & Impact Scoring",
                "• Early Warning Notifications"
            ],
            "y": 6.5,
            "h": 10.5
        }
    ]

    box_w = 92
    box_x = 4

    for comp in components:
        cy = comp["y"]
        h = comp["h"]
        top_y = cy + h / 2.0
        bot_y = cy - h / 2.0
        
        # White rectangle with crisp black border
        rect = patches.Rectangle(
            (box_x, bot_y), box_w, h,
            facecolor='#ffffff', edgecolor='#000000', linewidth=1.1, zorder=2
        )
        ax.add_patch(rect)
        
        # Header text
        header_y = top_y - 2.1
        ax.text(
            50, header_y, comp["title"],
            ha='center', va='center',
            fontsize=8.2, fontweight='bold', fontfamily='sans-serif',
            color='#000000', zorder=3
        )
        
        # Dividing line under header
        line_y = header_y - 1.5
        ax.plot([box_x + 3, box_x + box_w - 3], [line_y, line_y], color='#000000', linewidth=0.6, zorder=3)
        
        # Items list
        n_items = len(comp["items"])
        item_spacing = (line_y - bot_y - 1.2) / max(1, n_items)
        for idx, item in enumerate(comp["items"]):
            iy = line_y - 1.4 - (idx * item_spacing)
            ax.text(
                box_x + 4.5, iy, item,
                ha='left', va='center',
                fontsize=6.8, fontfamily='sans-serif',
                color='#000000', zorder=3
            )

    # Draw Connecting Arrows between boxes
    for i in range(len(components) - 1):
        c1 = components[i]
        c2 = components[i + 1]
        y_start = c1["y"] - c1["h"] / 2.0
        y_end = c2["y"] + c2["h"] / 2.0
        
        # Arrow
        ax.annotate(
            '',
            xy=(50, y_end),
            xytext=(50, y_start),
            arrowprops=dict(
                arrowstyle='->,head_width=0.35,head_length=0.45',
                color='#000000',
                lw=1.2
            ),
            zorder=4
        )

    plt.tight_layout(pad=0.2)
    plt.savefig(output_path, dpi=300, facecolor='#ffffff', edgecolor='none')
    plt.close()
    print(f"Monochrome architecture diagram saved to: {output_path}")

if __name__ == "__main__":
    generate_system_architecture()
