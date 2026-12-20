---
title: "RL-MPC lane changing"
blurb: "RL picks the moment, MPC drives it"
showOnHome: true
summary: RL decides when to change lanes, MPC executes the move. 25% fewer collisions in SUMO traffic.
date: 2024-12-15
tech: [Python, SUMO, SAC/PPO/TD3, MPC, TraCI]
github: https://github.com/MayankD409/RL_MPC
madeAt: UMD
cover: ./covers/rl-mpc.png
---

A hybrid RL-MPC framework for autonomous vehicle lane-changing, integrating Soft Actor-Critic/PPO/TD3 to dynamically adjust risk-aware weights based on traffic conditions. Designed and trained the RL agent using a curriculum-based protocol in the SUMO simulation environment, achieving 30% higher success rates, 25% lower collision rates, and 20% faster lane-change completion compared to traditional MPC systems.
