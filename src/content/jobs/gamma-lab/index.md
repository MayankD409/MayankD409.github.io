---
company: GAMMA Lab, UMD
title: Research Assistant
role: "research assistant"
location: College Park, MD
url: https://gamma.umd.edu/
start: 2024-01-01
end: 2024-05-01
logo: ./logo.png
summary: Human trajectory prediction for robot navigation in crowds. Built a spatio-temporal graph network conditioned on the robot's planned path, about 8% more accurate than the baseline at under 2 ms inference, validated on a real robot.
stack: [ST-GCNN, PyTorch, MPC, ROS]
---

- Built an ST-GCNN with a bidirectional GRU that predicts where pedestrians will walk, with each person as a node in a spatio-temporal graph.
- Conditioned it on the robot's own planned path, since people react to the robot as much as to each other.
- About 8% more accurate than the baseline, at under 2 ms per prediction: fast enough to run inside the planning loop.
- Fed the predictions into an MPC planner so the robot plans around where people will be, not just where they are.
- Validated in simulation, then on a Clearpath Husky in real crowds.
