# System Architecture Document

This document outlines the core architecture design of NexoraAI.

---

## 🎨 1. Presentation Layer (Vite & React 18)
- **Single Page Application (SPA)**: Loaded via lazy routing modules.
- **Design system**: Custom Glassmorphism UI tokens, supporting light/dark theme switches.
- **Charts**: Interactive Recharts components rendering line, area, bar, and pie charts.

---

## ⚙️ 2. Gateway & Application Layer (Node.js & Express)
- **API Gateway**: Performs JWT authentication, request sanitization, and routing.
- **WebSocket Gateway**: Synchronizes real-time collaborator cursors.
- **DevOps Integrations**: Configured using Nginx reverse proxy load balancers and Gzip compression.

---

## 🤖 3. Analytics & Prediction Layer (FastAPI)
- **Data EDA Pipeline**: Calculates descriptive statistics and isolates IQR outliers.
- **AutoML Model Registry**: Coordinates algorithm trainers (XGBoost, SVM, Random Forest).
- **RAG Copilot**: Embeds and retrieves dataset segments using cosine similarity checks.
