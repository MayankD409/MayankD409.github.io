---
title: "Humanoid gait"
blurb: "walking learned from motion capture"
showOnHome: true
summary: Taught a simulated humanoid to walk from retargeted Human3.6M motion capture. PPO with imitation rewards, in PyBullet.
date: 2025-04-11
tech: [Python, PyBullet, PPO, Imitation Learning, Stable-Baselines3]
github: https://github.com/MayankD409/Humanoid_gait_generation
cover: ./covers/humanoid-gait.png
---

Developed a pipeline to enable a humanoid robot to learn human-like walking gaits using imitation learning techniques. Leveraged the Human3.6M motion capture dataset, processed via motion retargeting, to serve as expert demonstrations within the PyBullet physics simulator. Implemented and trained Actor-Critic agents using Proximal Policy Optimization for Imitation Learning (PPO-IL), demonstrating successful motion imitation of stable walking behaviors.
