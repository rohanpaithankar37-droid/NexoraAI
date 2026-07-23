import pandas as pd
import numpy as np

def perform_correlation_analysis(df: pd.DataFrame):
  numeric_df = df.select_dtypes(include=[np.number])
  if numeric_df.shape[1] < 2:
    return {'pearson': {}, 'spearman': {}, 'strong_relations': []}

  # Calculate Pearson and Spearman correlation matrices
  pearson_corr = numeric_df.corr(method='pearson').replace({np.nan: None})
  spearman_corr = numeric_df.corr(method='spearman').replace({np.nan: None})

  strong_relations = []
  columns = pearson_corr.columns

  for i in range(len(columns)):
    for j in range(i + 1, len(columns)):
      col1 = columns[i]
      col2 = columns[j]
      val = pearson_corr.loc[col1, col2]

      if val is not None and abs(val) >= 0.6:
        strong_relations.append({
          'col1': col1,
          'col2': col2,
          'type': 'Positive' if val > 0 else 'Negative',
          'strength': float(round(val, 2))
        })

  return {
    'pearson': pearson_corr.to_dict(),
    'spearman': spearman_corr.to_dict(),
    'strong_relations': strong_relations
  }
