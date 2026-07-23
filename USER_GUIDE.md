# User Guide

Welcome to the NexoraAI workspace. Follow this guide to manage datasets, build predictions, and consult with the AI Copilot.

---

## 📈 1. Upload & Ingestion
1. Go to the **Datasets** tab in the sidebar.
2. Drag and drop your `.csv` or `.xlsx` file (up to 100MB).
3. The platform validates the structure and uploads it to GridFS storage.

---

## 📊 2. AI Exploratory Data Analysis (EDA)
1. Navigate to the **Analytics** tab.
2. Select your uploaded dataset from the active workspace dropdown.
3. The system automatically executes missing value handling, duplicate removal, skewness analysis, and suggests visualization charts.

---

## 🤖 3. Launching AutoML
1. Go to the **Models** tab.
2. Choose your dataset, algorithm model (e.g., XGBoost, Random Forest), and specify your target prediction column.
3. Click **Start Training** to view training logs and compare models.

---

## 💬 4. RAG AI Assistant (Copilot)
1. Open the **AI Assistant** tab.
2. Type questions like: *"Show total sales by category"* or *"Identify outlier values"*.
3. The assistant returns answers and renders charts (line/area/bar/pie) directly inside the chat window.
