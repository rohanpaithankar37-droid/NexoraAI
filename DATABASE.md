# Database Schema Reference

NexoraAI stores all operational and structural records inside MongoDB.

---

## 📋 Core Mongoose Schemas

### 1. User
- **Fields**: `email` (string, unique), `password` (hashed string), `role` (enum: Admin/Manager/Viewer).
- **Index**: Unique index on `email`.

### 2. Dataset
- **Fields**: `datasetName` (string), `filePath` (string), `gridFsId` (ObjectId), `analysisCompleted` (boolean).

### 3. AIAgent
- **Fields**: `name` (string), `role` (string), `status` (enum: Active/Idle/Disabled), `accuracyPercent` (number).

### 4. WorkflowRun
- **Fields**: `userId` (string), `name` (string), `steps` (array of agent execution statuses), `status` (enum: Running/Completed/Failed).

### 5. Integration
- **Fields**: `userId` (string), `name` (string), `status` (Connected/Disconnected), `lastSyncedAt` (Date).

### 6. UserSession
- **Fields**: `userId` (string), `device` (string), `ipAddress` (string), `status` (Active/Revoked).
