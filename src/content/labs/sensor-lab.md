---
title: Live Sensor Lab
summary: Your room, as a robot sees it. Webcam depth in the browser, then the real stuff, plane fitting, clustering, flying-pixel filters.
status: planned
stack: [WebGPU, ONNX Runtime, Canvas]
order: 2
---

Webcam frames run through a small depth model in the browser (WebGPU, with a WASM fallback), get back-projected into a point cloud you can orbit, and then the real content starts: RANSAC plane extraction, clustering, voxel downsampling, a flying-pixel filter at depth edges, simulated dropout on dark surfaces. Each one is a toggle with a sentence on why it matters on a real robot.

A bundled sample clip covers anyone who skips the camera permission.
