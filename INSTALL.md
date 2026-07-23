# Installation Guide

Follow these instructions to configure and install the NexoraAI platform on a local developer system.

---

## 📋 System Prerequisites

Ensure you have the following runtime dependencies installed:
- **Node.js**: version 18.0.0 or higher
- **NPM**: version 9.0.0 or higher
- **MongoDB**: version 6.0.0 or higher
- **Redis Cache**: version 6.2.0 or higher
- **Python**: version 3.10.0 or higher (for the Fast API AI services)

---

## 🛠️ Step-by-Step Installation

### Step 1: Clone the Codebase
```bash
git clone https://github.com/nexoraai/nexoraai.git
cd nexoraai
```

### Step 2: Configure Environment Variables
Copy the default environment configuration files:
```bash
cp .env.example .env
```

Review the values inside `.env` to verify your local database ports.

### Step 3: Backend Setup
Install Node dependencies and launch the backend server:
```bash
cd backend
npm install
npm run dev
```

The Express.js server will boot and begin listening on port `5000`.

### Step 4: Frontend Dashboard Setup
Install dependencies and spin up the Vite development server:
```bash
cd ../frontend
npm install
npm run dev
```

The Vite dev server will launch and display the URL: `http://localhost:5173`.
