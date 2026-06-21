import os
import asyncio
from typing import Optional, List, Dict, Any
import numpy as np
import pandas as pd
from fastapi import FastAPI, HTTPException, BackgroundTasks

from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

app = FastAPI(
    title="Parking Violation Intelligence API",
    description="API serving congestion hotspots and spatial violation clusters for targeted enforcement.",
    version="1.0.0"
)

# Enable CORS for frontend integration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Restrict this in production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Paths
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
HOTSPOTS_PATH = os.path.join(BASE_DIR, "output/hotspots.csv")
VIOLATIONS_PATH = os.path.join(BASE_DIR, "output/clustered_violations.csv")

# Global data cache
hotspots_df: Optional[pd.DataFrame] = None
violations_df: Optional[pd.DataFrame] = None
is_pipeline_running = False

def load_data():
    global hotspots_df, violations_df
    print("Loading hotspots and clustered violations data...")
    try:
        if os.path.exists(HOTSPOTS_PATH):
            hotspots_df = pd.read_csv(HOTSPOTS_PATH)
            # Replace NaN junction names with "No Junction" or None
            hotspots_df['representative_junction_name'] = hotspots_df['representative_junction_name'].fillna("No Junction")
            print(f"Loaded {len(hotspots_df)} hotspots.")
        else:
            print(f"WARNING: Hotspots file not found at {HOTSPOTS_PATH}. Run the pipeline first.")
            hotspots_df = None

        if os.path.exists(VIOLATIONS_PATH):
            violations_df = pd.read_csv(VIOLATIONS_PATH)
            violations_df['junction_name'] = violations_df['junction_name'].fillna("No Junction")
            print(f"Loaded {len(violations_df)} clustered violations.")
        else:
            print(f"WARNING: Clustered violations file not found at {VIOLATIONS_PATH}. Run the pipeline first.")
            violations_df = None
    except Exception as e:
        print(f"Error loading data: {e}")

@app.on_event("startup")
async def startup_event():
    load_data()

# Trigger Pipeline in background
def run_pipeline_background():
    global is_pipeline_running
    try:
        is_pipeline_running = True
        print("Pipeline run started in background...")
        # Import and run the pipeline main function
        import run_pipeline
        run_pipeline.main()
        # Reload the updated outputs
        load_data()
        print("Pipeline run finished successfully and data reloaded.")
    except Exception as e:
        print(f"Pipeline execution failed: {e}")
    finally:
        is_pipeline_running = False

@app.get("/")
def read_root():
    return {
        "status": "online",
        "data_status": {
            "hotspots_loaded": hotspots_df is not None,
            "violations_loaded": violations_df is not None,
            "hotspots_count": len(hotspots_df) if hotspots_df is not None else 0,
            "violations_count": len(violations_df) if violations_df is not None else 0
        },
        "endpoints": [
            "/api/hotspots",
            "/api/hotspots/geojson",
            "/api/hotspots/{cluster_id}",
            "/api/hotspots/{cluster_id}/violations"
        ]
    }

@app.get("/api/hotspots")
def get_hotspots(min_score: Optional[float] = None, limit: Optional[int] = None):
    if hotspots_df is None:
        raise HTTPException(status_code=503, detail="Hotspots data is not loaded. Run pipeline first.")
        
    df_filtered = hotspots_df.copy()
    
    if min_score is not None:
        df_filtered = df_filtered[df_filtered['impact_score'] >= min_score]
        
    # Sort by impact score descending
    df_filtered = df_filtered.sort_values(by='impact_score', ascending=False)
    
    if limit is not None:
        df_filtered = df_filtered.head(limit)
        
    # Convert to list of dicts, replace nan/inf to avoid JSON errors
    data = df_filtered.replace({np.nan: None}).to_dict(orient="records")
    return data

@app.get("/api/hotspots/geojson")
def get_hotspots_geojson(min_score: Optional[float] = None, limit: Optional[int] = None):
    if hotspots_df is None:
        raise HTTPException(status_code=503, detail="Hotspots data is not loaded. Run pipeline first.")
        
    df_filtered = hotspots_df.copy()
    if min_score is not None:
        df_filtered = df_filtered[df_filtered['impact_score'] >= min_score]
        
    df_filtered = df_filtered.sort_values(by='impact_score', ascending=False)
    if limit is not None:
        df_filtered = df_filtered.head(limit)
        
    features = []
    for _, row in df_filtered.iterrows():
        feature = {
            "type": "Feature",
            "properties": {
                "cluster_id": int(row["cluster_id"]),
                "representative_junction_name": str(row["representative_junction_name"]),
                "violation_count": int(row["violation_count"]),
                "avg_dwell_minutes": float(row["avg_dwell_minutes"]) if pd.notna(row["avg_dwell_minutes"]) else None,
                "peak_hour_ratio": float(row["peak_hour_ratio"]),
                "recurrence_days": int(row["recurrence_days"]),
                "vehicle_weight_score": float(row["vehicle_weight_score"]),
                "impact_score": float(row["impact_score"]),
                "impact_rank": int(row["impact_rank"])
            },
            "geometry": {
                "type": "Point",
                "coordinates": [float(row["centroid_lng"]), float(row["centroid_lat"])]
            }
        }
        features.append(feature)
        
    return {
        "type": "FeatureCollection",
        "features": features
    }

@app.get("/api/hotspots/{cluster_id}")
def get_hotspot_details(cluster_id: int):
    if hotspots_df is None:
        raise HTTPException(status_code=503, detail="Hotspots data is not loaded.")
        
    row = hotspots_df[hotspots_df['cluster_id'] == cluster_id]
    if row.empty:
        raise HTTPException(status_code=404, detail=f"Hotspot with cluster_id {cluster_id} not found.")
        
    return row.replace({np.nan: None}).iloc[0].to_dict()

@app.get("/api/hotspots/{cluster_id}/violations")
def get_hotspot_violations(cluster_id: int, limit: Optional[int] = 100):
    if violations_df is None:
        raise HTTPException(status_code=503, detail="Violations data is not loaded.")
        
    filtered = violations_df[violations_df['cluster_id'] == cluster_id]
    if filtered.empty:
        # Check if the cluster exists at all
        if hotspots_df is not None and cluster_id not in hotspots_df['cluster_id'].values:
            raise HTTPException(status_code=404, detail=f"Cluster {cluster_id} does not exist.")
        return []
        
    # Limit number of points returned to avoid blocking frontend rendering
    if limit is not None:
        filtered = filtered.head(limit)
        
    return filtered.replace({np.nan: None}).to_dict(orient="records")

@app.post("/api/pipeline/run")
def trigger_pipeline(background_tasks: BackgroundTasks):
    global is_pipeline_running
    if is_pipeline_running:
        return {"status": "running", "message": "Pipeline execution is already in progress."}
        
    background_tasks.add_task(run_pipeline_background)
    return {"status": "started", "message": "Pipeline execution started in background."}
