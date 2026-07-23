import pandas as pd
import numpy as np
from scipy.stats import skew, kurtosis

def calculate_summary_stats(df: pd.DataFrame):
  stats_report = {}
  numeric_cols = df.select_dtypes(include=[np.number]).columns

  for col in numeric_cols:
    non_null = df[col].dropna()
    if len(non_null) == 0:
      continue

    # Calculate statistics safely
    mean_val = float(non_null.mean())
    median_val = float(non_null.median())
    std_val = float(non_null.std()) if len(non_null) > 1 else 0.0
    var_val = float(non_null.var()) if len(non_null) > 1 else 0.0
    min_val = float(non_null.min())
    max_val = float(non_null.max())
    
    # Calculate Skewness and Kurtosis
    skew_val = float(skew(non_null)) if len(non_null) > 2 else 0.0
    kurt_val = float(kurtosis(non_null)) if len(non_null) > 2 else 0.0

    stats_report[col] = {
      'mean': float(round(mean_val, 2)),
      'median': float(round(median_val, 2)),
      'std': float(round(std_val, 2)),
      'var': float(round(var_val, 2)),
      'min': float(round(min_val, 2)),
      'max': float(round(max_val, 2)),
      'range': float(round(max_val - min_val, 2)),
      'q25': float(round(non_null.quantile(0.25), 2)),
      'q50': float(round(non_null.quantile(0.50), 2)),
      'q75': float(round(non_null.quantile(0.75), 2)),
      'skewness': float(round(skew_val, 2)),
      'kurtosis': float(round(kurt_val, 2))
    }

  return stats_report
