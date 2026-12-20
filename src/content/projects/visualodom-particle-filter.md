---
title: "VisualOdom particle filter"
blurb: "drone localization without GPS"
showOnHome: true
summary: Drone localization with a particle filter over learned visual encoders, closed-loop in Gazebo.
date: 2024-05-12
tech: [Python, ROS2, OpenCV, PyTorch, Particle Filter]
github: https://github.com/MayankD409/VisualOdom-Particle-Filter
madeAt: UMD
cover: ./covers/visualodom-particle-filter.jpg
---

A vision-based localization and visual odometry system for drones utilizing particle filters and advanced image encoding techniques. This project integrates CNN and VecKM (Inner product sum) based encoders, and Histogram of Features encoders to accurately estimate similarity score to update the weights of particle filter and effeciently localize the drone. We were able to validate the performance through simulation in Gazebo and ROS2.
