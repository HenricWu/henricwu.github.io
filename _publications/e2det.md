---
image: /assets/academic/papers/e2det-overview.png
image_width: 1866
image_height: 1049
image_alt: "E2Det architecture showing small-object-aware input enhancement, cross-layer feature fusion, and a high-resolution detection head."
figure_label: "Fig. 3"
figure_caption: "Overview of the E2Det architecture, reproduced from the authors' accepted manuscript."
layout: academic-detail
featured: true
display_order: -1
display_year: "2026"
short_venue: "IEEE TAES"
status: "Published"
project_name: "E2Det"
author_line: "Shoudong Han, Xi He, <strong>Haoyang Wu</strong>, Heng Li, Delie Ming"
summary: "E2Det detects small vehicles and pedestrians in UAV imagery without cropping the image into tiles. It enhances weak small-object cues before the detector backbone, then preserves fine detail through cross-layer feature fusion and a high-resolution detection head. The full frame is processed in a single pass, avoiding the repeated inference and result merging of crop-based pipelines."
topic: "UAV SMALL-OBJECT DETECTION"
title: "E2Det: Crop-Free Small-Object Detection in UAV Electro-Optical Imagery"
collection: publications
category: manuscripts
permalink: /publication/e2det
excerpt: "A single-pass, crop-free enhancement-to-detection framework for small objects in UAV imagery."
date: 2026-12-05
venue: "IEEE Transactions on Aerospace and Electronic Systems (Early Access), 2026"
paperurl: "https://doi.org/10.1109/TAES.2026.3759932"
paper_label: "IEEE Xplore"
paper_action_label: "Read on IEEE Xplore"
citation: 'Shoudong Han, Xi He, <b>Haoyang Wu</b>, Heng Li, and Delie Ming. “E2Det: Crop-Free Small-Object Detection in UAV Electro-Optical Imagery.” <i>IEEE Transactions on Aerospace and Electronic Systems</i>, Early Access, 2026. DOI: 10.1109/TAES.2026.3759932.'
---

Small objects in UAV imagery may occupy only a few pixels, making their features easy to lose during downsampling. Crop-based methods enlarge selected regions but add repeated detector passes, coordinate remapping, and box merging. E2Det instead strengthens weak object cues before downsampling while keeping the image at its original dimensions.

The detector then fuses shallow features into two stages of its feature pyramid and predicts on a higher-resolution feature map. The paper evaluates the approach on VisDrone and UAVDT, and includes onboard measurements and tests on high-altitude thermal-infrared imagery.

**Status:** Published in IEEE Xplore Early Access. [IEEE Xplore record](https://ieeexplore.ieee.org/document/11825396).
