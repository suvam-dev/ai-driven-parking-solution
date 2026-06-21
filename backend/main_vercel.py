import csv
import os
from typing import Optional, List, Dict, Any
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(
    title="Parking Violation Intelligence API (Vercel)",
    description="Lightweight API serving congestion hotspots without heavy ML dependencies.",
    version="1.0.0"
)

# Enable CORS for frontend integration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
HOTSPOTS_PATH = os.path.join(BASE_DIR, "output/hotspots.csv")
VIOLATIONS_PATH = os.path.join(BASE_DIR, "output/clustered_violations.csv")

hotspots_list: List[Dict[str, Any]] = []
violations_by_cluster: Dict[int, List[Dict[str, Any]]] = {}

def load_data_lightweight():
    global hotspots_list, violations_by_cluster
    hotspots_list.clear()
    violations_by_cluster.clear()
    
    # Load Hotspots
    if os.path.exists(HOTSPOTS_PATH):
        with open(HOTSPOTS_PATH, mode='r', encoding='utf-8') as f:
            reader = csv.DictReader(f)
            for row in reader:
                h_id = int(row['cluster_id'])
                hotspots_list.append({
                    "cluster_id": h_id,
                    "centroid_lat": float(row['centroid_lat']),
                    "centroid_lng": float(row['centroid_lng']),
                    "violation_count": int(row['violation_count']),
                    "avg_dwell_minutes": float(row['avg_dwell_minutes']) if row['avg_dwell_minutes'] else 0.0,
                    "peak_hour_ratio": float(row['peak_hour_ratio']),
                    "recurrence_days": int(row['recurrence_days']),
                    "vehicle_weight_score": float(row['vehicle_weight_score']),
                    "representative_junction_name": row['representative_junction_name'] or "No Junction",
                    "norm_violation_count": float(row['norm_violation_count']),
                    "norm_avg_dwell": float(row['norm_avg_dwell']),
                    "norm_recurrence_days": float(row['norm_recurrence_days']),
                    "impact_score": float(row['impact_score']),
                    "impact_rank": int(row['impact_rank'])
                })
        print(f"Loaded {len(hotspots_list)} hotspots from pre-computed CSV.")
    else:
        print("WARNING: hotspots.csv not found.")

    # Load Violations
    if os.path.exists(VIOLATIONS_PATH):
        count = 0
        with open(VIOLATIONS_PATH, mode='r', encoding='utf-8') as f:
            reader = csv.DictReader(f)
            for row in reader:
                c_id = int(row['cluster_id'])
                # Map blank dwell to None
                dwell = row['dwell_minutes']
                dwell_val = float(dwell) if (dwell and dwell.strip() != "") else None
                
                v_item = {
                    "id": row['id'],
                    "latitude": float(row['latitude']),
                    "longitude": float(row['longitude']),
                    "created_datetime": row['created_datetime'],
                    "vehicle_type_clean": row['vehicle_type_clean'],
                    "violation_type_clean": row['violation_type_clean'],
                    "junction_name": row['junction_name'] or "No Junction",
                    "dwell_minutes": dwell_val,
                    "is_peak_hour": row['is_peak_hour'].lower() == 'true',
                    "cluster_id": c_id
                }
                if c_id not in violations_by_cluster:
                    violations_by_cluster[c_id] = []
                violations_by_cluster[c_id].append(v_item)
                count += 1
        print(f"Loaded {count} violations indexed by cluster_id.")
    else:
        print("WARNING: clustered_violations.csv not found.")

# Initial load of static assets
load_data_lightweight()

@app.get("/")
def read_root():
    return {
        "status": "online",
        "env": "vercel",
        "data_status": {
            "hotspots_loaded": len(hotspots_list) > 0,
            "violations_loaded": len(violations_by_cluster) > 0,
            "hotspots_count": len(hotspots_list),
            "violations_count": sum(len(v) for v in violations_by_cluster.values())
        }
    }

@app.get("/api/hotspots")
def get_hotspots(min_score: Optional[float] = None, limit: Optional[int] = None):
    results = hotspots_list
    if min_score is not None:
        results = [h for h in results if h['impact_score'] >= min_score]
    # Sort descending by impact score
    results = sorted(results, key=lambda x: x['impact_score'], reverse=True)
    if limit is not None:
        results = results[:limit]
    return results

@app.get("/api/hotspots/geojson")
def get_hotspots_geojson(min_score: Optional[float] = None, limit: Optional[int] = None):
    results = hotspots_list
    if min_score is not None:
        results = [h for h in results if h['impact_score'] >= min_score]
    results = sorted(results, key=lambda x: x['impact_score'], reverse=True)
    if limit is not None:
        results = results[:limit]
        
    features = []
    for h in results:
        feature = {
            "type": "Feature",
            "properties": {
                "cluster_id": h["cluster_id"],
                "representative_junction_name": h["representative_junction_name"],
                "violation_count": h["violation_count"],
                "avg_dwell_minutes": h["avg_dwell_minutes"],
                "peak_hour_ratio": h["peak_hour_ratio"],
                "recurrence_days": h["recurrence_days"],
                "vehicle_weight_score": h["vehicle_weight_score"],
                "impact_score": h["impact_score"],
                "impact_rank": h["impact_rank"]
            },
            "geometry": {
                "type": "Point",
                "coordinates": [h["centroid_lng"], h["centroid_lat"]]
            }
        }
        features.append(feature)
        
    return {
        "type": "FeatureCollection",
        "features": features
    }

@app.get("/api/hotspots/{cluster_id}")
def get_hotspot_details(cluster_id: int):
    for h in hotspots_list:
        if h['cluster_id'] == cluster_id:
            return h
    raise HTTPException(status_code=404, detail=f"Hotspot with cluster_id {cluster_id} not found.")

@app.get("/api/hotspots/{cluster_id}/violations")
def get_hotspot_violations(cluster_id: int, limit: Optional[int] = 100):
    if cluster_id not in violations_by_cluster:
        # Check if the cluster exists at all
        exists = any(h['cluster_id'] == cluster_id for h in hotspots_list)
        if not exists:
            raise HTTPException(status_code=404, detail=f"Cluster {cluster_id} does not exist.")
        return []
        
    violations = violations_by_cluster[cluster_id]
    if limit is not None:
        violations = violations[:limit]
    return violations

@app.get("/api/violations/geojson")
def get_all_violations_geojson():
    features = []
    # Build a lookup for impact_rank to color the violations efficiently
    rank_lookup = {h["cluster_id"]: h["impact_rank"] for h in hotspots_list}
    
    for c_id, violations in violations_by_cluster.items():
        rank = rank_lookup.get(c_id, 999)
        for v in violations:
            features.append({
                "type": "Feature",
                "properties": {
                    "cluster_id": c_id,
                    "impact_rank": rank,
                    "vehicle_type": v["vehicle_type_clean"],
                    "violation_type": v["violation_type_clean"]
                },
                "geometry": {
                    "type": "Point",
                    "coordinates": [v["longitude"], v["latitude"]]
                }
            })
            
    return {
        "type": "FeatureCollection",
        "features": features
    }
