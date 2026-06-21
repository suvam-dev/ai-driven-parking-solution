import csv
import os
from typing import Optional, List, Dict, Any
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
import datetime

app = FastAPI(
    title="Parking Violation Intelligence API (Vercel)",
    description="Lightweight API serving congestion hotspots without heavy ML dependencies.",
    version="1.0.0"
)

frontend_url = os.getenv("FRONTEND_URL", "http://localhost:3000")

# Enable CORS for frontend integration
app.add_middleware(
    CORSMiddleware,
    allow_origins=[frontend_url, "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/api/health")
@app.get("/")
def health_check():
    return {"status": "ok", "version": "1.0.0"}

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
HOTSPOTS_PATH = os.path.join(BASE_DIR, "output/hotspots.csv")
VIOLATIONS_PATH = os.path.join(BASE_DIR, "output/clustered_violations.csv")

hotspots_list: List[Dict[str, Any]] = []
violations_by_cluster: Dict[int, List[Dict[str, Any]]] = {}

# Intelligence globals
intelligence_overview: Dict[str, Any] = {}
intelligence_trends: List[Dict[str, Any]] = []
intelligence_regions: List[Dict[str, Any]] = []
intelligence_insights: List[Dict[str, Any]] = []

def compile_intelligence():
    global hotspots_list, violations_by_cluster
    global intelligence_overview, intelligence_trends, intelligence_regions, intelligence_insights
    
    intelligence_overview.clear()
    intelligence_trends.clear()
    intelligence_regions.clear()
    intelligence_insights.clear()
    
    if not hotspots_list or not violations_by_cluster:
        return

    # 1. Overview
    avg_impact = sum(h['impact_score'] for h in hotspots_list) / len(hotspots_list)
    city_health_score = max(0.0, 100.0 - (avg_impact * 150))
    critical_zones = sum(1 for h in hotspots_list if h['impact_rank'] <= 20)
    
    intelligence_overview = {
        "total_clusters": len(hotspots_list),
        "critical_zones": critical_zones,
        "city_health_score": round(city_health_score, 1),
        "health_trend_7d": 0.0
    }
    
    # 2. Trends
    daily_counts = {}
    for c_id, violations in violations_by_cluster.items():
        for v in violations:
            dt_str = v['created_datetime']
            if not dt_str:
                continue
            date_only = dt_str.split(' ')[0]
            daily_counts[date_only] = daily_counts.get(date_only, 0) + 1
            
    sorted_dates = sorted(daily_counts.keys())
    for d in sorted_dates:
        intelligence_trends.append({
            "date": d,
            "violations": daily_counts[d]
        })
        
    if len(sorted_dates) >= 14:
        last_7d = sum(daily_counts[d] for d in sorted_dates[-7:])
        prev_7d = sum(daily_counts[d] for d in sorted_dates[-14:-7])
        if prev_7d > 0:
            pct_change = ((last_7d - prev_7d) / prev_7d) * 100
            intelligence_overview['health_trend_7d'] = round(-pct_change, 1)

    # 3. Regions
    region_scores = {"North": [], "South": [], "East": [], "West": [], "Central": []}
    for h in hotspots_list:
        lat, lng = h['centroid_lat'], h['centroid_lng']
        if lat > 13.00: r = "North"
        elif lat < 12.94: r = "South"
        elif lng > 77.62: r = "East"
        elif lng < 77.57: r = "West"
        else: r = "Central"
        region_scores[r].append(h['impact_score'])
        
    for r, scores in region_scores.items():
        if not scores:
            continue
        avg_s = sum(scores) / len(scores)
        scaled_score = int(avg_s * 500) 
        scaled_score = min(150, max(20, scaled_score))
        
        # Region Insights
        insight_text = ""
        if scaled_score > 100: insight_text = "Critical capacity failure. Intervention required."
        elif avg_s > avg_impact: insight_text = "Above average network friction. Monitor closely."
        else: insight_text = "Stable traffic flows. Corridors operating within capacity."
            
        intelligence_regions.append({
            "subject": r,
            "score": scaled_score,
            "fullMark": 150,
            "trend": round((avg_s - avg_impact) * 100, 1),
            "insight": insight_text
        })

    # 4. Insights (Heuristics)
    top_volume = max(hotspots_list, key=lambda x: x['violation_count'])
    intelligence_insights.append({
        "id": 1,
        "type": "critical",
        "text": f"Severe volume detected at {top_volume['representative_junction_name']} ({top_volume['violation_count']} violations).",
        "action": "Deploy immediate traffic mitigation unit.",
        "time": "System generated",
        "confidence": 98,
        "color": "text-rose-400",
        "bg": "bg-rose-500/10",
        "border": "border-rose-500/20"
    })
    
    top_peak = max(hotspots_list, key=lambda x: x['peak_hour_ratio'])
    if top_peak['peak_hour_ratio'] > 0.3:
        intelligence_insights.append({
            "id": 2,
            "type": "insight",
            "text": f"{top_peak['representative_junction_name']} exhibits extreme peak-hour congestion ratio ({round(top_peak['peak_hour_ratio']*100)}%).",
            "action": "Implement peak-hour only deployment schedule.",
            "time": "System generated",
            "confidence": 92,
            "color": "text-indigo-400",
            "bg": "bg-indigo-500/10",
            "border": "border-indigo-500/20"
        })
        
    top_dwell = max(hotspots_list, key=lambda x: x['avg_dwell_minutes'])
    if top_dwell['avg_dwell_minutes'] > 0:
        intelligence_insights.append({
            "id": 3,
            "type": "warning",
            "text": f"Extended average dwell time ({round(top_dwell['avg_dwell_minutes'], 1)} min) at {top_dwell['representative_junction_name']} is compounding local congestion.",
            "action": "Review static parking infrastructure limits.",
            "time": "System generated",
            "confidence": 88,
            "color": "text-amber-400",
            "bg": "bg-amber-500/10",
            "border": "border-amber-500/20"
        })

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

    # Generate Intelligence
    compile_intelligence()
    print("Intelligence data compiled successfully.")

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

# --- NEW INTELLIGENCE ENDPOINTS ---

@app.get("/api/intelligence/overview")
def get_intelligence_overview():
    return intelligence_overview

@app.get("/api/intelligence/trends")
def get_intelligence_trends():
    return intelligence_trends

@app.get("/api/intelligence/regions")
def get_intelligence_regions():
    return intelligence_regions

@app.get("/api/intelligence/insights")
def get_intelligence_insights():
    return intelligence_insights

