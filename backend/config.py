"""
Production configuration for the Parking Violation Intelligence Engine.

Values derived from EDA notebook (eda_calibration.ipynb) with corrections:
- PEAK_HOURS: Converted from UTC to IST (UTC+5:30) — Bengaluru local time
- DBSCAN_EPS_METERS: Reduced from EDA's 638m (too coarse) to 75m for finer clusters
- SCORE_WEIGHTS: dwell weight redistributed since closed_datetime is 100% null
  in approved-only violations
"""

import os
from dotenv import load_dotenv

load_dotenv()

# ─── Vehicle Type Mapping ───────────────────────────────────────────
# Source: EDA Step 2.1 — 22 raw values → 6 buckets
VEHICLE_TYPE_MAP = {
    "scooter": "two_wheeler",
    "motor cycle": "two_wheeler",
    "moped": "two_wheeler",
    "passenger auto": "three_wheeler",
    "goods auto": "three_wheeler",
    "car": "car",
    "jeep": "car",
    "van": "car",
    "maxi-cab": "car",
    "bus (bmtc/ksrtc)": "bus",
    "private bus": "bus",
    "tourist bus": "bus",
    "factory bus": "bus",
    "school vehicle": "bus",
    "lgv": "truck",
    "hgv": "truck",
    "lorry/goods vehicle": "truck",
    "tempo": "truck",
    "mini lorry": "truck",
    "tanker": "truck",
    "tractor": "truck",
    "others": "other",
}

# ─── Violation Type Mapping ─────────────────────────────────────────
# Source: EDA Step 2.2 — violation_type is a JSON array; parse first element, map here
VIOLATION_TYPE_MAP = {
    "WRONG PARKING": "illegal_parking",
    "NO PARKING": "illegal_parking",
    "PARKING IN A MAIN ROAD": "main_road_parking",
    "PARKING ON FOOTPATH": "footpath_parking",
    "DOUBLE PARKING": "double_parking",
    "PARKING NEAR BUSTOP/SCHOOL/HOSPITAL ETC": "near_facility_parking",
    "PARKING NEAR ROAD CROSSING": "near_facility_parking",
    "PARKING NEAR TRAFFIC LIGHT OR ZEBRA CROSS": "near_facility_parking",
    "PARKING OTHER THAN BUS STOP": "near_facility_parking",
    "PARKING OPPOSITE TO ANOTHER PARKED VEHICLE": "obstructive_parking",
    "DEFECTIVE NUMBER PLATE": "non_parking",
    "REFUSE TO GO FOR HIRE": "non_parking",
    "DEMANDING EXCESS FARE": "non_parking",
    "USING BLACK FILM/OTHER MATERIALS": "non_parking",
}

# ─── Validation Status Filter ───────────────────────────────────────
# Source: EDA Step 1.3 — only 'approved' rows are validated
VALIDATION_STATUS_KEEP = ["approved"]

# ─── Bengaluru Bounding Box ─────────────────────────────────────────
# Source: EDA Step 2.4
GEO_BOUNDS = {
    "lat_min": 12.75, "lat_max": 13.15,
    "lng_min": 77.40, "lng_max": 77.80,
}

# ─── Peak Hours (IST, 24h format, inclusive-exclusive) ──────────────
# Source: EDA Step 5 — data-derived UTC peaks [(4,6), (2,4)] converted to IST (+5:30)
# UTC 2:00-6:00 = IST 7:30-11:30 (morning rush)
# Evening rush not detected in data — using standard Bengaluru evening window
PEAK_HOURS = [(8, 11), (17, 20)]

# ─── Vehicle Impact Weights ─────────────────────────────────────────
# Source: EDA Step 7.2 — carriageway blockage per vehicle type
VEHICLE_IMPACT_WEIGHTS = {
    "truck": 1.0,
    "bus": 1.0,
    "car": 0.6,
    "three_wheeler": 0.4,
    "two_wheeler": 0.2,
    "other": 0.3,
}

# ─── DBSCAN Parameters ─────────────────────────────────────────────
# Source: EDA Step 6 — elbow detected at 638m but that's too coarse (only 67 clusters).
# Using 75m (original PRD value) for finer spatial resolution.
# Will produce more clusters with tighter spatial grouping.
DBSCAN_EPS_METERS = 75
DBSCAN_MIN_SAMPLES = 5

# ─── Composite Score Weights ────────────────────────────────────────
# Source: EDA Step 7 / Backend PRD §5.3
# NOTE: dwell (closed_datetime) is 100% null for approved violations.
#   Redistributing 0.20 dwell weight → frequency (+0.10) and recurrence (+0.10).
#   When dwell data becomes available, revert to [0.30, 0.20, 0.20, 0.15, 0.15].
SCORE_WEIGHTS = {
    "frequency": 0.35,
    "dwell": 0.05,          # kept minimal — imputed mean provides no signal
    "peak_ratio": 0.25,
    "recurrence": 0.20,
    "vehicle_weight": 0.15,
}

assert abs(sum(SCORE_WEIGHTS.values()) - 1.0) < 1e-9, "SCORE_WEIGHTS must sum to 1.0"

# ─── Database Configuration ─────────────────────────────────────────
SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_KEY = os.getenv("SUPABASE_KEY")
