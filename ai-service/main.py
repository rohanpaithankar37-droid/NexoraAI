import os
import shutil
import tempfile
from fastapi import FastAPI, UploadFile, File, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware
import pandas as pd

# Import modular components
from preprocessing.cleaner import clean_dataset
from statistics.stats import calculate_summary_stats
from analytics.eda import perform_correlation_analysis
from utils.quality import generate_quality_report
from visualization.recommender import recommend_visualizations
from insights.engine import generate_business_insights

app = FastAPI(
    title="NexoraAI Analytics Engine",
    description="Python FastAPI Service for Automated Business Intelligence & Clean EDA - Phase 5",
    version="2.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/health")
def health_check():
  return {
    "status": "online",
    "service": "NexoraAI Python AI Service (Phase 5)"
  }

@app.post("/api/ai/clean-eda")
async def clean_and_eda(file: UploadFile = File(...)):
  # Verify file extension format
  ext = os.path.splitext(file.filename)[1].lower()
  if ext not in ['.csv', '.xls', '.xlsx']:
    raise HTTPException(status_code=400, detail="Unsupported file format. Use CSV or Excel.")

  # Write uploaded file bytes to a temporary local location
  try:
    with tempfile.NamedTemporaryFile(delete=False, suffix=ext) as temp_file:
      shutil.copyfileobj(file.file, temp_file)
      temp_path = temp_file.name

    # Ingest using Pandas
    if ext == '.csv':
      df = pd.read_csv(temp_path)
    else:
      df = pd.read_excel(temp_path)

    # 1. Clean dataset
    cleaned_df, cleaning_info, outliers_info = clean_dataset(df)

    # 2. Statistics report
    summary_stats = calculate_summary_stats(cleaned_df)

    # 3. Correlation analysis
    correlation = perform_correlation_analysis(cleaned_df)

    # 4. Quality Checklist indicators
    quality_report = generate_quality_report(cleaned_df)

    # 5. Visualization recommendations
    chart_recommendations = recommend_visualizations(cleaned_df)

    # 6. Business insights & executive summaries
    insights_data = generate_business_insights(cleaned_df)

    # Convert preview data rows to JSON-safe dictionary list
    preview_rows = cleaned_df.head(20).replace({pd.NA: None, float('nan'): None}).to_dict(orient='records')

    # Cleanup temp storage
    os.unlink(temp_path)

    return {
      "file_name": file.filename,
      "cleaning_info": {
        "original_rows": len(df) + cleaning_info.get('duplicates_removed', 0),
        "cleaned_rows": len(cleaned_df),
        "duplicates_removed": cleaning_info.get('duplicates_removed', 0),
        "missing_values_handled": cleaning_info.get('missing_values_handled', 0)
      },
      "eda": {
        "summary": {
          "total_rows": len(cleaned_df),
          "total_cols": len(cleaned_df.columns),
          "numeric_columns_count": len(cleaned_df.select_dtypes(include=['number']).columns),
          "categorical_columns_count": len(cleaned_df.select_dtypes(include=['object', 'category']).columns)
        },
        "stats": summary_stats,
        "correlation": correlation.get('pearson', {}),
        "correlation_details": correlation,
        "chart_recommendations": chart_recommendations,
        "insights": insights_data.get('insights', []),
        "recommendations": insights_data.get('recommendations', []),
        "executive_summary": insights_data.get('executive_summary', {}),
        "quality_report": quality_report,
        "outliers_details": outliers_info
      },
      "preview_data": preview_rows
    }

  except Exception as e:
    if 'temp_path' in locals() and os.path.exists(temp_path):
      os.unlink(temp_path)
    raise HTTPException(status_code=500, detail=f"Failed to process dataset file: {str(e)}")

# Placeholder endpoints to prevent breaking other AI service proxies
@app.post("/api/ai/predict/sales")
def predict_sales():
  return {"status": "success", "message": "Predictive Sales forecasting placeholder"}

@app.post("/api/ai/predict/segment")
def predict_segment():
  return {"status": "success", "message": "Customer segmentation model placeholder"}

@app.post("/api/ai/predict/anomaly")
def predict_anomaly():
  return {"status": "success", "message": "Risk anomaly detection placeholder"}

@app.post("/api/ai/chat")
def ai_chat():
  return {"status": "success", "message": "Chat assistant placeholder"}

@app.post("/api/ai/report")
def ai_report():
  return {"status": "success", "message": "Report generation placeholder"}

if __name__ == "__main__":
  import uvicorn
  uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
