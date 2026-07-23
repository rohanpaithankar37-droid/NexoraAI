import pandas as pd
import numpy as np

class FeatureEngineer:
    @staticmethod
    def engineer_features(df: pd.DataFrame):
        """
        Engineers datetime features, growth metrics, and aggregation indicators.
        """
        df_feat = df.copy()
        engineered_columns = []
        
        # 1. Date features
        date_cols = [c for c in df_feat.columns if pd.api.types.is_datetime64_any_dtype(df_feat[c]) or 'date' in c.lower()]
        for dcol in date_cols:
            try:
                dt_series = pd.to_datetime(df_feat[dcol], errors='coerce')
                if dt_series.notnull().any():
                    df_feat[f"{dcol}_Year"] = dt_series.dt.year
                    df_feat[f"{dcol}_Month"] = dt_series.dt.month
                    df_feat[f"{dcol}_Quarter"] = dt_series.dt.quarter
                    df_feat[f"{dcol}_DayOfWeek"] = dt_series.dt.dayofweek
                    engineered_columns.extend([f"{dcol}_Year", f"{dcol}_Month", f"{dcol}_Quarter", f"{dcol}_DayOfWeek"])
            except Exception:
                pass
                
        # 2. Revenue / Sales Metrics
        rev_cols = [c for c in df_feat.columns if any(k in c.lower() for k in ['revenue', 'sales', 'total_spend', 'amount'])]
        units_cols = [c for c in df_feat.columns if any(k in c.lower() for k in ['units', 'quantity', 'count', 'frequency'])]
        
        if rev_cols and units_cols:
            try:
                r_col = rev_cols[0]
                u_col = units_cols[0]
                if pd.api.types.is_numeric_dtype(df_feat[r_col]) and pd.api.types.is_numeric_dtype(df_feat[u_col]):
                    df_feat['Avg_Unit_Price'] = np.where(df_feat[u_col] > 0, df_feat[r_col] / df_feat[u_col], 0)
                    engineered_columns.append('Avg_Unit_Price')
            except Exception:
                pass
                
        return df_feat, engineered_columns
