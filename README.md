# NexoraAI – AI-Powered Business Intelligence & Predictive Analytics Platform

NexoraAI is an enterprise-grade, multi-tenant AI business intelligence (BI) and AutoML platform. It empowers teams to ingest datasets, clean tables automatically, train prediction models, collaborate via Kanban task boards, and deploy autonomous AI Agent orchestration workflows with production-ready telemetry.

---

## 🏗️ Technical Architecture Diagram

```mermaid
graph TD
    User([SaaS User / CEO / Developer]) -->|React SPA / Vite| Nginx[Nginx load balancer]
    Nginx -->|Reverse Proxy / SSL| Express[Node.js Express Backend]
    Express -->|AutoML Tasks / Python Fast API| AI[FastAPI AI Service]
    Express -->|Caching| Redis[(Redis Cluster)]
    Express -->|Data Storage| Mongo[(MongoDB Replica Sets)]
```

---

## 📂 Codebase Folder Structure

- **`frontend/`**: Vite React 18 frontend dashboard.
  - **`src/pages/`**:
    - [DashboardPage.jsx](file:///d:/NexoraAI/frontend/src/pages/DashboardPage.jsx): General BI telemetry and togglable Executive CEO perspective views.
    - [AnalyticsPage.jsx](file:///d:/NexoraAI/frontend/src/pages/AnalyticsPage.jsx): Statistical profiler, IQR outlier filtering, and Heatmaps.
    - [AgentHubPage.jsx](file:///d:/NexoraAI/frontend/src/pages/AgentHubPage.jsx): AI Agents list status switches and sequential workflow builder monitors.
    - [AssistantPage.jsx](file:///d:/NexoraAI/frontend/src/pages/AssistantPage.jsx): RAG Copilot rendering inline charts based on query targets.
    - [ModelsPage.jsx](file:///d:/NexoraAI/frontend/src/pages/ModelsPage.jsx): Model trainer selection registers and deployment keys.
    - [PredictionsPage.jsx](file:///d:/NexoraAI/frontend/src/pages/PredictionsPage.jsx): Kanban task workflow rules board.
    - [ReportsPage.jsx](file:///d:/NexoraAI/frontend/src/pages/ReportsPage.jsx): Infrastructure diagnostics CPU/RAM health dashboard.
    - [SettingsPage.jsx](file:///d:/NexoraAI/frontend/src/pages/SettingsPage.jsx): Teams, SaaS Billing, active authorized sessions, and SOC2 audit ticks.
- **`backend/`**: Express.js server and API routing.
  - **`src/models/`**:
    - [AIAgent.js](file:///d:/NexoraAI/backend/src/models/AIAgent.js): Autonomous agent schema tracking completes counts.
    - [WorkflowRun.js](file:///d:/NexoraAI/backend/src/models/WorkflowRun.js): Collaborative execution run details.
    - [UserSession.js](file:///d:/NexoraAI/backend/src/models/UserSession.js): Devices audit trails.
    - [Integration.js](file:///d:/NexoraAI/backend/src/models/Integration.js): Cloud storage Google Drive/Slack connection mappings.

---

## 🚀 Installation & Launch Guide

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

---

## 🧪 Production Verification Suite

### Automated Testing

To run backend integration tests and coverage checks:
```bash
cd backend
npm test
```

To run frontend build checks:
```bash
cd frontend
npm run build
```
All Vite rollup modules compile with zero warnings or errors.
