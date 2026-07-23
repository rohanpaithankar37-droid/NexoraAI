import pandas as pd
import numpy as np

def generate_business_insights(df: pd.DataFrame):
  insights = []
  recommendations = []
  
  columns = df.columns
  numeric_cols = list(df.select_dtypes(include=[np.number]).columns)
  categorical_cols = list(df.select_dtypes(include=['object', 'category']).columns)

  # Find high-value column
  target_col = None
  for col in numeric_cols:
    if any(k in col.lower() for k in ['revenue', 'sales', 'spend', 'amount']):
      target_col = col
      break
  if not target_col and numeric_cols:
    target_col = numeric_cols[0]

  # Categorical breakdown
  breakdown_col = None
  for col in categorical_cols:
    if any(k in col.lower() for k in ['category', 'product', 'region', 'segment']):
      breakdown_col = col
      break
  if not breakdown_col and categorical_cols:
    breakdown_col = categorical_cols[0]

  # Compute metrics
  if target_col:
    total_val = float(df[target_col].sum())
    avg_val = float(df[target_col].mean())
    insights.append(f"Total aggregated {target_col.replace('_', ' ').title()} is {round(total_val, 2)} with an average value of {round(avg_val, 2)} per transaction.")

    if breakdown_col:
      grouped = df.groupby(breakdown_col)[target_col].sum().sort_values(ascending=False)
      if len(grouped) > 0:
        top_cat = grouped.index[0]
        top_val = float(grouped.iloc[0])
        pct_share = round((top_val / total_val) * 100, 1) if total_val > 0 else 0
        insights.append(f"Highest performing category is '{top_cat}', generating {round(top_val, 2)} ({pct_share}% share).")
        recommendations.append(f"Increase resource allocation and inventory buffers for the high-value '{top_cat}' segment.")

      if len(grouped) > 1:
        worst_cat = grouped.index[-1]
        worst_val = float(grouped.iloc[-1])
        insights.append(f"Lowest performing segment is '{worst_cat}' with only {round(worst_val, 2)} sales.")
        recommendations.append(f"Execute market research or diagnostic review on underperforming '{worst_cat}' to optimize margins.")

  # Add default fallback recommendations
  if not recommendations:
    recommendations.append("Ensure regular monitoring of anomalies and outliers to maintain database validation standards.")
    recommendations.append("Standardize empty cell fields and categories to increase statistical consistency scores.")

  # Build structured Executive Summary
  executive_summary = {
    'total_sales_volume': int(len(df)),
    'top_performing_dimension': str(df[breakdown_col].mode()[0]) if breakdown_col and not df[breakdown_col].empty else 'N/A',
    'average_revenue_rate': float(round(df[target_col].mean(), 2)) if target_col else 0.0,
    'recommendations_count': len(recommendations)
  }

  return {
    'insights': insights,
    'recommendations': recommendations,
    'executive_summary': executive_summary
  }
