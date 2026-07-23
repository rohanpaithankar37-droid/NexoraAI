import pandas as pd
import numpy as np

def recommend_visualizations(df: pd.DataFrame):
  recommendations = []
  columns = df.columns
  
  # Categorize columns
  date_cols = [c for c in columns if 'date' in c.lower() or 'time' in c.lower() or 'month' in c.lower()]
  numeric_cols = list(df.select_dtypes(include=[np.number]).columns)
  categorical_cols = list(df.select_dtypes(include=['object', 'category']).columns)

  # 1. Date vs Numeric -> Line Chart
  if date_cols and numeric_cols:
    d_col = date_cols[0]
    n_col = numeric_cols[0]
    recommendations.append({
      'type': 'Line',
      'title': f'{n_col.replace("_", " ").title()} Trend Over Time',
      'x': d_col,
      'y': n_col,
      'reason': f'Displays temporal trends and fluctuations in {n_col.replace("_", " ").title()} across time intervals.'
    })

  # 2. Categorical vs Numeric -> Bar Chart
  if categorical_cols and numeric_cols:
    c_col = categorical_cols[0]
    n_col = numeric_cols[0]
    recommendations.append({
      'type': 'Bar',
      'title': f'{n_col.replace("_", " ").title()} by {c_col.replace("_", " ").title()}',
      'x': c_col,
      'y': n_col,
      'reason': f'Compares numeric distributions of {n_col.replace("_", " ").title()} across different {c_col.replace("_", " ").title()} segments.'
    })

  # 3. Categorical distribution -> Pie Chart
  if categorical_cols:
    c_col = categorical_cols[0]
    recommendations.append({
      'type': 'Pie',
      'title': f'{c_col.replace("_", " ").title()} Volume Distribution',
      'x': c_col,
      'reason': f'Illustrates percentage breakdowns and relative proportions of each {c_col.replace("_", " ").title()} category.'
    })

  # 4. Numeric vs Numeric -> Scatter Plot
  if len(numeric_cols) >= 2:
    n_col1 = numeric_cols[0]
    n_col2 = numeric_cols[1]
    recommendations.append({
      'type': 'Scatter',
      'title': f'{n_col1.replace("_", " ").title()} vs {n_col2.replace("_", " ").title()}',
      'x': n_col1,
      'y': n_col2,
      'reason': f'Explores correlation patterns, outliers, and cluster groupings between {n_col1.replace("_", " ").title()} and {n_col2.replace("_", " ").title()}.'
    })

  # 5. Fallback Default
  if not recommendations and numeric_cols:
    n_col = numeric_cols[0]
    recommendations.append({
      'type': 'Histogram',
      'title': f'{n_col.replace("_", " ").title()} Frequency Distribution',
      'x': n_col,
      'reason': 'Shows density spreads and distribution skews of values.'
    })

  return recommendations
