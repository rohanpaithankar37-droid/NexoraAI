# API Documentation

The NexoraAI backend exposes a REST API built with Node.js & Express. All endpoints require a JSON Web Token (JWT) sent via the `Authorization: Bearer <TOKEN>` header, except for public authentication routes.

---

## 🔐 Authentication Endpoints

### 1. Register User
- **URL**: `/api/auth/register`
- **Method**: `POST`
- **Body**:
  ```json
  {
    "email": "user@nexora.ai",
    "password": "SecurePassword123"
  }
  ```
- **Response**: `201 Created`

### 2. Login User
- **URL**: `/api/auth/login`
- **Method**: `POST`
- **Body**:
  ```json
  {
    "email": "user@nexora.ai",
    "password": "SecurePassword123"
  }
  ```
- **Response**: `200 OK` (returns `accessToken`, `refreshToken`, and user object)

---

## 📊 Analytics & AutoML Endpoints

### 1. Run Data Cleansing & EDA
- **URL**: `/api/analytics/run`
- **Method**: `POST`
- **Body**:
  ```json
  {
    "datasetId": "dataset_mongo_id_here"
  }
  ```
- **Response**: `200 OK` (returns EDA heatmaps, data quality audits, and skewness stats)

### 2. Train AutoML Predictor
- **URL**: `/api/models/train`
- **Method**: `POST`
- **Body**:
  ```json
  {
    "datasetId": "dataset_id",
    "targetColumn": "Revenue",
    "algorithm": "XGBoost"
  }
  ```
- **Response**: `200 OK` (returns model training progress)

---

## 🤖 AI Agents & Workflows

### 1. Get Agents List
- **URL**: `/api/agents`
- **Method**: `GET`
- **Response**: `200 OK` (returns active agents list)

### 2. Trigger Workflow Orchestration
- **URL**: `/api/agents/workflows`
- **Method**: `POST`
- **Body**:
  ```json
  {
    "name": "Auto Ingestion Pipeline",
    "steps": ["Data Cleaning Agent", "Forecast Agent"]
  }
  ```
- **Response**: `201 Created`
