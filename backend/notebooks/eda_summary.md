# EDA Summary — Parking Violation Intelligence Engine

## Data Quality Funnel

| Stage | Rows | % of Raw |
|---|---|---|
| Raw data | 298,450 | 100% |
| After validation filter | 115,400 | 38.7% |
| After geo filter | 112,974 | 37.9% |
| After datetime filter | 112,974 | 37.9% |

## Key Findings

- **Peak Hours**: [(4, 6), (2, 4)] — covering 39.0% of violations
- **DBSCAN config**: eps=638.2m, min_samples=5
- **Clusters formed**: 67
- **Dwell imputation rate**: 100.0% of rows imputed with mean=nanmin
- **Rank sensitivity**: proposed vs equal ρ=nan, proposed vs freq-dominant ρ=nan

## Scoring Weights

| Component | Weight |
|---|---|
| Frequency (violation_count) | 0.30 |
| Dwell (avg_dwell_minutes) | 0.20 |
| Peak hour ratio | 0.20 |
| Recurrence (unique days) | 0.15 |
| Vehicle weight | 0.15 |

## Known Limitations

- **Null dwell imputation**: 100.0% of rows lack closed_datetime; imputed with dataset mean.
- **Vehicle type skew**: two_wheelers account for 46.4% of violations — may dominate cluster composition.
