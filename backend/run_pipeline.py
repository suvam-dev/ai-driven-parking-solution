import os
import sys
import json
import numpy as np
import pandas as pd
from sklearn.cluster import DBSCAN
import config

def stage_1_load_validate(data_path):
    print("Stage 1: Loading and validating dataset...")
    df = pd.read_csv(data_path)
    print(f"Loaded raw dataset with shape: {df.shape}")
    
    # Parse datetimes, coercing errors to NaT
    datetime_cols = [c for c in df.columns if 'datetime' in c.lower() or 'timestamp' in c.lower()]
    for col in datetime_cols:
        df[col] = pd.to_datetime(df[col], errors='coerce')
        
    return df

def stage_2_clean_normalize(df):
    print("Stage 2: Cleaning and normalizing data...")
    # Clean vehicle type
    df['vehicle_type_raw'] = df['updated_vehicle_type'].fillna(df['vehicle_type'])
    df['vehicle_type_clean'] = (
        df['vehicle_type_raw']
        .astype(str)
        .str.lower()
        .str.strip()
        .map(config.VEHICLE_TYPE_MAP)
        .fillna('other')
    )
    
    # Clean violation type
    def parse_violation_primary(val):
        if pd.isna(val):
            return "other"
        val_str = str(val).strip()
        try:
            arr = json.loads(val_str)
            if isinstance(arr, list) and len(arr) > 0:
                primary = arr[0].strip().upper()
                return config.VIOLATION_TYPE_MAP.get(primary, "other")
            return "other"
        except (json.JSONDecodeError, TypeError):
            return config.VIOLATION_TYPE_MAP.get(val_str.upper(), "other")
            
    df['violation_type_clean'] = df['violation_type'].apply(parse_violation_primary)
    
    # Filter by validation status
    df = df[df['validation_status'].isin(config.VALIDATION_STATUS_KEEP)].copy()
    
    # Filter by geographical bounding box
    geo_mask = (
        df['latitude'].notna() & df['longitude'].notna() &
        (df['latitude'] != 0) & (df['longitude'] != 0) &
        df['latitude'].between(config.GEO_BOUNDS['lat_min'], config.GEO_BOUNDS['lat_max']) &
        df['longitude'].between(config.GEO_BOUNDS['lng_min'], config.GEO_BOUNDS['lng_max'])
    )
    df = df[geo_mask].copy()
    
    # Filter null created_datetime
    df = df[df['created_datetime'].notna()].copy()
    
    print(f"Cleaned dataset shape: {df.shape}")
    return df

def stage_3_feature_engineering(df):
    print("Stage 3: Performing feature engineering...")
    # Align timezone types for calculations
    if df['closed_datetime'].dt.tz is None and df['created_datetime'].dt.tz is not None:
        df['closed_datetime'] = df['closed_datetime'].dt.tz_localize('UTC')
    if df['action_taken_timestamp'].dt.tz is None and df['created_datetime'].dt.tz is not None:
        df['action_taken_timestamp'] = df['action_taken_timestamp'].dt.tz_localize('UTC')
        
    # dwell_minutes
    df['dwell_minutes'] = np.where(
        df['closed_datetime'].notna(),
        (df['closed_datetime'] - df['created_datetime']).dt.total_seconds() / 60,
        np.nan
    )
    # Handle negative dwell
    df.loc[df['dwell_minutes'] < 0, 'dwell_minutes'] = np.nan
    
    # enforcement_lag_minutes
    df['enforcement_lag_minutes'] = np.where(
        df['action_taken_timestamp'].notna(),
        (df['action_taken_timestamp'] - df['created_datetime']).dt.total_seconds() / 60,
        np.nan
    )
    df.loc[df['enforcement_lag_minutes'] < 0, 'enforcement_lag_minutes'] = np.nan
    
    # Time-based features
    df['hour_of_day'] = df['created_datetime'].dt.hour
    df['day_of_week'] = df['created_datetime'].dt.dayofweek
    df['created_date'] = df['created_datetime'].dt.date
    
    # is_peak_hour
    def is_peak(hour):
        for start, end in config.PEAK_HOURS:
            if start < end:
                if start <= hour < end:
                    return True
            else:
                if hour >= start or hour < end:
                    return True
        return False
        
    df['is_peak_hour'] = df['hour_of_day'].apply(is_peak)
    
    return df

def stage_4_clustering(df):
    print("Stage 4: Performing spatial clustering using DBSCAN...")
    coords = df[['latitude', 'longitude']].dropna()
    coords_rad = np.radians(coords.values)
    
    EARTH_RADIUS_M = 6_371_000
    eps_rad = config.DBSCAN_EPS_METERS / EARTH_RADIUS_M
    
    db = DBSCAN(
        eps=eps_rad, 
        min_samples=config.DBSCAN_MIN_SAMPLES, 
        algorithm='ball_tree', 
        metric='haversine'
    )
    df['cluster_id'] = db.fit_predict(coords_rad)
    
    n_clusters = len(set(df['cluster_id'])) - (1 if -1 in df['cluster_id'].values else 0)
    noise_count = (df['cluster_id'] == -1).sum()
    print(f"Formed {n_clusters} clusters. Noise points: {noise_count} ({noise_count / len(df) * 100:.1f}%)")
    
    return df

def stage_5_scoring(df):
    print("Stage 5: Calibrating cluster-level congestion impact scores...")
    # Impute dwell minutes using mean
    dwell_mean = df['dwell_minutes'].mean()
    if pd.isna(dwell_mean):
        dwell_mean = 0.0
    df['dwell_minutes_imputed'] = df['dwell_minutes'].fillna(dwell_mean)
    
    # Map vehicle impact weights
    df['vehicle_weight'] = df['vehicle_type_clean'].map(config.VEHICLE_IMPACT_WEIGHTS).fillna(0.3)
    
    # Exclude noise points (-1) from hotspots scoring
    clustered = df[df['cluster_id'] != -1].copy()
    
    hotspots = clustered.groupby('cluster_id').agg(
        centroid_lat=('latitude', 'mean'),
        centroid_lng=('longitude', 'mean'),
        violation_count=('id', 'count'),
        avg_dwell_minutes=('dwell_minutes_imputed', 'mean'),
        peak_hour_ratio=('is_peak_hour', 'mean'),
        recurrence_days=('created_date', 'nunique'),
        vehicle_weight_score=('vehicle_weight', 'mean'),
        representative_junction_name=('junction_name', lambda x: x.mode().iloc[0] if x.notna().any() and len(x.mode()) > 0 else None),
    ).reset_index()
    
    # Min-max normalization helper
    def min_max_norm(series):
        mn, mx = series.min(), series.max()
        if mx == mn:
            return pd.Series(0.5, index=series.index)
        return (series - mn) / (mx - mn)
        
    hotspots['norm_violation_count'] = min_max_norm(hotspots['violation_count'])
    hotspots['norm_avg_dwell'] = min_max_norm(hotspots['avg_dwell_minutes'])
    hotspots['norm_recurrence_days'] = min_max_norm(hotspots['recurrence_days'])
    
    # Calculate composite score
    w = config.SCORE_WEIGHTS
    hotspots['impact_score'] = (
        w['frequency'] * hotspots['norm_violation_count'] +
        w['dwell'] * hotspots['norm_avg_dwell'] +
        w['peak_ratio'] * hotspots['peak_hour_ratio'] +
        w['recurrence'] * hotspots['norm_recurrence_days'] +
        w['vehicle_weight'] * hotspots['vehicle_weight_score']
    )
    
    hotspots['impact_rank'] = hotspots['impact_score'].rank(ascending=False, method='dense').astype(int)
    hotspots = hotspots.sort_values(by='impact_score', ascending=False).reset_index(drop=True)
    
    print(f"Calibrated congestion impact scores for {len(hotspots)} hotspots.")
    return hotspots

def stage_6_write_output(hotspots, df, hotspots_path, violations_path):
    print(f"Stage 6: Writing hotspots to {hotspots_path}...")
    os.makedirs(os.path.dirname(hotspots_path), exist_ok=True)
    hotspots.to_csv(hotspots_path, index=False)
    
    print(f"Stage 6: Writing clustered violations to {violations_path}...")
    # Select key columns to keep size compact
    cols_to_save = [
        'id', 'latitude', 'longitude', 'created_datetime', 
        'vehicle_type_clean', 'violation_type_clean', 'junction_name',
        'dwell_minutes', 'is_peak_hour', 'cluster_id'
    ]
    # Filter to only clustered violations (exclude noise -1)
    clustered_df = df[df['cluster_id'] != -1][cols_to_save].copy()
    clustered_df.to_csv(violations_path, index=False)
    print("Outputs successfully written.")

def main():
    print("Starting Parking Violation Intelligence Engine Pipeline...")
    
    # Paths
    base_dir = os.path.dirname(os.path.abspath(__file__))
    data_path = os.path.join(base_dir, "../data/jan to may police violation_anonymized791b166.csv")
    output_path = os.path.join(base_dir, "output/hotspots.csv")

    output_violations_path = os.path.join(base_dir, "output/clustered_violations.csv")
    
    # Pipeline Execution Flow
    df = stage_1_load_validate(data_path)
    df = stage_2_clean_normalize(df)
    df = stage_3_feature_engineering(df)
    df = stage_4_clustering(df)
    hotspots = stage_5_scoring(df)
    stage_6_write_output(hotspots, df, output_path, output_violations_path)
    
    print("\nTop 5 Congestion Hotspots:")
    print(hotspots[['impact_rank', 'representative_junction_name', 'violation_count', 'impact_score']].head(5).to_string(index=False))
    print("\nPipeline execution complete!")


if __name__ == "__main__":
    main()
