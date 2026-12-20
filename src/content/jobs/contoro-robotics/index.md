---
company: Contoro Robotics
title: Robotics Perception Engineer
role: "perception engineer"
location: Austin, TX
url: https://contoro.com/
start: 2025-07-01
logo: ./logo.png
summary: Sole perception engineer for a fleet of autonomous robots unloading boxes from trailers and shipping containers. Work spans instance segmentation, 6-DoF box pose estimation, sensor calibration and transforms, CPU/GPU profiling and compute sizing, and the data and training pipelines.
stack: [PyTorch, Detectron2, Point Clouds, Calibration, TensorRT, C++, ROS]
---

- Train and ship the segmentation and detection models the fleet runs: PointRend, DETR, SAM and ViT backbones in PyTorch and Detectron2.
- Rebuilt the dataset pipeline around visual clustering and negative mining from real field failures. Recall on unseen sites went up 15 points, and merged or split boxes dropped 40%.
- Built a per-site adaptive learning loop. Operator corrections become training data, and new weights swap in while the robot keeps unloading.
- Cut on-robot inference time by 35% and fit two models on one GPU by reworking preprocessing, batching and when weights stay in memory. Deployed through ONNX and TensorRT, quantized where accuracy held.
- Took box dimension error from about 4 cm to under 5 mm by measuring each face from its mask pixels projected onto the fitted plane.
- Wrote the point-cloud and 3D LiDAR layer: plane fitting, clustering, outlier rejection and occupancy mapping, building the world model of the scene within a tight latency budget.
- Own calibration for the sensor rig: intrinsics, extrinsics and hand-eye, solved as SE(3) rigid-body transforms, checked against fiducial targets, and automated end to end.
- Worked out fixes for the ways depth sensors fail: dropout on dark surfaces, flying pixels at edges, multipath interference. That work now decides sensor choice and mounting on the next hardware.
