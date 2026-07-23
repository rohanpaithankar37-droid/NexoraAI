import pandas as pd
import numpy as np
import re

def clean_dataset(df: pd.DataFrame):
  # 1. Clean column names (standardize: lowercase, strip, replace spaces with underscores)
  df.columns = [str(col).strip().lower().replace(' ', '_').replace('-', '_') for col in df.columns]
  
  # 2. Whitespace and invalid char cleaning for string columns
  string_cols = df.select_dtypes(include=['object']).columns
  for col in string_cols:
    df[col] = df[col].astype(str).str.strip()
    df[col] = df[col].replace({'nan': np.nan, 'None': np.nan, '': np.nan})

  # 3. Detect column types & format details (Currency, Percentage, Boolean, Date, Numeric, Text)
  col_types = {}
  cleaning_summary = {
    'duplicates_removed': 0,
    'missing_values_handled': 0,
    'outliers_count': 0
  }

  # 4. Handle duplicates
  original_len = len(df)
  df = df.drop_duplicates()
  cleaning_summary['duplicates_removed'] = original_len - len(df)

  # 5. Missing value detection & handling
  for col in df.columns:
    missing_count = df[col].isna().sum()
    if missing_count > 0:
      cleaning_summary['missing_values_handled'] += int(missing_count)
      if pd.api.types.is_numeric_dtype(df[col]):
        # Numeric -> Fill with Median
        df[col] = df[col].fillna(df[col].median() if not df[col].isna().all() else 0)
      else:
        # Categorical -> Fill with Mode or "Unknown"
        if not df[col].isna().all():
          df[col] = df[col].fillna(df[col].mode()[0])
        else:
          df[col] = df[col].fillna("Unknown")

  # 6. Outlier detection using IQR
  outliers_info = {}
  numeric_cols = df.select_dtypes(include=[np.number]).columns
  for col in numeric_cols:
    q1 = df[col].quantile(0.25)
    q3 = df[col].quantile(0.75)
    iqr = q3 - q1
    lower_bound = q1 - 1.5 * iqr
    upper_bound = q3 + 1.5 * iqr
    
    outlier_mask = (df[col] < lower_bound) | (df[col] > upper_bound)
    outlier_count = int(outlier_mask.sum())
    
    if outlier_count > 0:
      outliers_info[col] = {
        'count': outlier_count,
        'percentage': float(round((outlier_count / len(df)) * 100, 2))
      }
      cleaning_summary['outliers_count'] += outlier_count

  return df, cleaning_summary, outliers_info
