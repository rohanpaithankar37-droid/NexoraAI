# Release Notes - NexoraAI v1.0.0

We are proud to announce the production release of **NexoraAI** - the complete, automated AI-powered SaaS Business Intelligence & Predictive Analytics Platform.

---

## Key Highlights

### 1. Autonomous AI Agent Orchestration
* Orchestrate collaborative agent pipelines (e.g. *Data Cleaning Agent ➔ Forecast Agent ➔ Report Writer Agent*).
* Live progress monitors with step status execution timelines.

### 2. Executive CEO BI Dashboard
* Switch between general analyst telemetry views and high-level Executive views.
* View ARR expansion trends, compliance SOC2 progress checklists, and active session boundaries.

### 3. AutoML Model Management
* Train multiple ML models (XGBoost, SVM, Random Forest) on custom target columns.
* Deploy predictors and test endpoint requests in the model comparison console.

### 4. Enterprise Integrations & Connectors
* Toggle connection status for third-party platforms (Google Drive, Slack, GitHub).
* Seamless synchronization and cloud storage.

---

## Deployment & Setup Guide

Ensure local prerequisites are satisfied:
- **Node.js**: version 18+
- **MongoDB**: version 6.0+
- **Redis Cache**: version 6.0+

```bash
# Clone the repository
git clone https://github.com/nexoraai/nexoraai.git
cd nexoraai

# Configure environment variables
cp .env.example .env

# Install backend dependencies
cd backend
npm install
npm start

# Install frontend dependencies
cd ../frontend
npm install
npm run dev
```
