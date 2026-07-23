import pandas as pd
import numpy as np
from sklearn.ensemble import IsolationForest

class AnomalyDetector:
    @staticmethod
    def detect_anomalies(df: pd.DataFrame, contamination: float = 0.05):
        """
        Uses Isolation Forest to detect abnormal transactions, unusual sales drops, or outlier patterns.
        """
        numeric_cols = df.select_dtypes(include=[np.number]).columns.tolist()
        
        if not numeric_cols:
            return {
                "total_records": len(df),
                "anomalies_detected": 0,
                "anomalies_summary": [],
                "flagged_rows": []
            }
            
        X = df[numeric_cols].fillna(0).values
        iso_forest = IsolationForest(contamination=contamination, random_state=42)
        preds = iso_forest.fit_predict(X)
        scores = iso_forest.decision_function(X) # lower score = more anomalous
        
        df_work = df.copy()
        df_work['Is_Anomaly'] = preds == -1
        df_work['Anomaly_Score'] = np.round(scores, 4)
        
        anomalies_df = df_work[df_work['Is_Anomaly']]
        
        flagged_rows = []
        for idx, row in anomalies_df.iterrows():
            score = float(row['Anomaly_Score'])
            severity = "High" if score < -0.15 else ("Medium" if score < -0.05 else "Low")
            
            row_dict = {
                "row_index": idx + 1,
                "anomaly_score": score,
                "severity": severity,
                "details": {col: (round(float(row[col]), 2) if isinstance(row[col], (int, float, np.number)) else str(row[col])) for col in df.columns[:6]}
            }
            flagged_rows.append(row_dict)
            
        return {
            "total_records": len(df),
            "anomalies_detected": len(flagged_rows),
            "anomaly_percentage": round((len(flagged_rows) / (len(df) or 1)) * 100, 2),
            "contamination_threshold": contamination,
            "flagged_rows": flagged_rows
        }
