---
company: Intuitive Surgical
title: System Software Engineer Co-op
role: "system software engineer co-op"
location: Sunnyvale, CA
url: https://www.intuitive.com/en-us/products-and-services/ion
start: 2024-05-01
end: 2024-12-01
logo: ./logo.png
summary: Computer vision on Ion, Intuitive’s robotic platform for lung biopsy. Fine-tuned RAFT optical flow on kinematics-labeled endoscope data for visual-motion verification, and automated the robot’s life-test pipeline and analysis.
stack: [Optical Flow, RAFT, Python, MATLAB]
---

- Fine-tuned RAFT on a custom dataset labeled with the robot's own high-precision kinematics, improving optical flow accuracy by over 40% in low-texture endoscope video.
- Used that flow to verify the video moves the way the robot says it moved.
- Compensated for mechanical camera rotation inside the catheter, using classical and deep optical flow, so the image stays aligned with the doctor's controls.
- Automated about 95% of the simulated life-test pipeline (vision, range of motion, wear) and its data analysis in Python and MATLAB. Tests ran over 20% faster, around 15 hours a week of manual checking went away, and failures showed up early in the data.
