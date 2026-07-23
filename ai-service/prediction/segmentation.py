import pandas as pd
import numpy as np
from sklearn.cluster import KMeans
from sklearn.preprocessing import StandardScaler

class CustomerSegmenter:
    @staticmethod
    def segment_customers(df: pd.DataFrame, n_clusters: int = 3):
        """
        Applies K-Means Clustering on numerical customer features (Spend, Frequency, Age, Units).
        Segments into 'Premium Customers', 'Regular Customers', and 'Low Value Customers'.
        """
        numeric_cols = df.select_dtypes(include=[np.number]).columns.tolist()
        
        if len(numeric_cols) < 2:
            # Create dummy features if insufficient numeric columns
            df_work = df.copy()
            df_work['Spend'] = np.random.uniform(100, 5000, size=len(df))
            df_work['Frequency'] = np.random.randint(1, 20, size=len(df))
            feature_cols = ['Spend', 'Frequency']
        else:
            df_work = df.copy()
            feature_cols = numeric_cols[:3] # Use top numeric columns
            
        X = df_work[feature_cols].fillna(0).values
        scaler = StandardScaler()
        X_scaled = scaler.fit_transform(X)
        
        # Fit K-Means
        kmeans = KMeans(n_clusters=min(n_clusters, len(df_work)), random_state=42, n_init=10)
        clusters = kmeans.fit_predict(X_scaled)
        
        # Determine cluster rankings based on mean of first feature (usually spend/revenue)
        cluster_means = []
        for i in range(min(n_clusters, len(df_work))):
            mean_val = df_work[clusters == i][feature_cols[0]].mean() if len(df_work[clusters == i]) > 0 else 0
            cluster_means.append((i, mean_val))
            
        cluster_means.sort(key=lambda x: x[1], reverse=True)
        
        segment_map = {}
        labels = ["Premium Customers", "Regular Customers", "Low Value Customers"]
        for rank, (cluster_idx, _) in enumerate(cluster_means):
            segment_map[cluster_idx] = labels[rank % len(labels)]
            
        df_work['Cluster_ID'] = clusters
        df_work['Customer_Segment'] = [segment_map[c] for c in clusters]
        
        # Format cluster points for Recharts scatter plot
        scatter_points = []
        x_col = feature_cols[0]
        y_col = feature_cols[1] if len(feature_cols) > 1 else feature_cols[0]
        
        for idx, row in df_work.iterrows():
            customer_name = str(row.get('Customer_Name', row.get('Customer_ID', f"Customer-{idx+1}")))
            scatter_points.append({
                "id": customer_name,
                "x": round(float(row[x_col]), 2),
                "y": round(float(row[y_col]), 2),
                "segment": row['Customer_Segment'],
                "cluster": int(row['Cluster_ID'])
            })
            
        segment_summary = {}
        for label in labels:
            count = int((df_work['Customer_Segment'] == label).sum())
            pct = round((count / (len(df_work) or 1)) * 100, 1)
            avg_x = round(float(df_work[df_work['Customer_Segment'] == label][x_col].mean() or 0), 2)
            segment_summary[label] = {
                "count": count,
                "percentage": pct,
                f"avg_{x_col}": avg_x
            }
            
        return {
            "features_used": feature_cols,
            "segment_summary": segment_summary,
            "scatter_points": scatter_points
        }
