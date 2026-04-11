# Methodology & Problem Statement

> This section formalizes the academic problem domain and the methodological approach to the design and development of the Ocean Monitoring frontend.

## 1. Problem Statement

Harnessing renewable energy efficiently from the ocean requires rigorous monitoring. Hybrid energy systems, particularly those that integrate **electromagnetic coils** (for high-frequency macro-wave energy) alongside **piezoelectric materials** (for micro-vibration scavenging), generate massive and asynchronous telemetry datasets. 

Traditional SCADA (Supervisory Control and Data Acquisition) or off-the-shelf monitoring platforms struggle with:
1. Processing real-time, highly granular time-series data without UI degradation.
2. Providing immersive, situational-awareness tools (e.g., 3D physics mapping) to remote operators.
3. Managing strict data ownership requirements where cloud-based endpoints present unacceptable risk profiles.

## 2. Methodological Approach

The dissertation project applies an **iterative, modular engineering model**. The methodology focuses heavily on the triad of:
- **Resilience:** Graceful degradation of systems and persistence through `localStorage`.
- **Sovereignty:** Operating completely off-grid via a Local PostgreSQL instantiation.
- **Cognitive Ergonomics:** Utilizing deep-ocean visual aesthetics (glassmorphism/translucency), WebGL spatial modeling, and color-coded alert mapping to decrease operator reaction times to critical drift states.

## 3. System Requirements & Goals

### Functional
- System must fetch, calculate, and display real-time charge differentials across multi-modality energy generators.
- System must graphically represent the Beaufort scale equivalent via simulated wave heights.
- System must authenticate users via industry-standard protocols, guaranteeing RBAC (Role Based Access Control).

### Non-Functional
- The monitoring system must maintain > 60 FPS in interactive Three.js 3D panes.
- Data fetching latency from the local database layer must stay under 50ms to ensure near-instant dashboard reactions.
- Time-series graphing must intelligently truncate at the edge to prevent array memory overflows over extended operational runs.
