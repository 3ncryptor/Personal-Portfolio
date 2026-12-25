:::lead
A data science capstone on India's air quality: an analysis pipeline over hourly PM2.5 data from 29 cities, and a model that forecasts PM2.5 for one city up to 48 hours ahead. A team of six built it for a course. The code runs from a single command-line entry point, because six people should not have six ways to run it.
:::

:::metrics

- **842,160** hourly rows, August 2022 to November 2025
- **29** cities
- **5** forecast horizons, from 1 hour to 48 hours
- **0.83** test R² for the 1-hour forecast in Delhi
  :::

::chapter[Overview]

## The problem

Every winter, Delhi and other northern cities go through weeks of dangerous air. The questions are always the same: when does it get worst, which cities, under what weather, and how much warning can we get? The dataset had the raw material: hourly PM2.5, weather and calendar flags such as festival periods and crop-burning season, for 29 cities. The project was to turn that into findings a reader can act on, and into a short-range forecast.

## My role

This was a team project with six members. My part, in the team's own contribution matrix, was ETL and cleaning, the analysis, the statistical work, the report and the presentation. The Tableau dashboards were built by teammates.

| Area        | What I did                                                                                   |
| ----------- | -------------------------------------------------------------------------------------------- |
| Pipeline    | Built the Python package in `src/`: ingestion, validation, cleaning and feature engineering  |
| Analysis    | Built the analysis stages: profiling, temporal patterns, interactions, events and extremes   |
| Forecasting | Built the prediction layer: per-city loading, multi-horizon models, metrics and saved models |
| Tooling     | Wrote the CLI, `setup.sh`, the pytest suite and the documentation                            |
| Report      | Wrote parts of the final report and presented it                                             |

::chapter[How it works]

## Two layers, one preprocessing path

`cli.py` has two modes. `--stage` runs the exploratory analysis over the whole national file. `--predict --city <City>` runs the forecast for one city. Both share the same validation, cleaning and feature code, so the model sees exactly the data the analysis describes.

```diagram flow
title: The analysis pipeline
direction: row
caption: "Figure 1. Every run goes through the same preprocessing. After that, only the analysis stages you ask for run, or the forecast for one city."
steps:
  - { label: "Load", note: "src/ingestion/loader.py" }
  - { label: "Validate", note: "schema, ranges, duplicates" }
  - { label: "Clean", note: "drop negative PM2.5, fix wind sign, clip humidity" }
  - { label: "Features", note: "lags, rolling means, seasonal flags" }
  - { label: "Analyse or forecast", note: "--stage or --predict", tone: ok }
```

The analysis stages (`profiling`, `temporal`, `interactions`, `events`, `visual`, or `full`) write CSV tables to `outputs/tables/` and figures to `outputs/plots/`. The `full` stage also writes the dashboard-shaped CSVs the team's Tableau workbook reads.

## The forecast

The prediction layer reads the 842,160-row file in chunks and keeps only the chosen city and the columns it needs, which is much lighter than the full analysis. `src/analysis/forecasting.py` then trains one Random Forest per horizon (1, 6, 12, 24 and 48 hours) on seven features: PM2.5 one hour, one day and one week back, a 24-hour rolling mean, wind speed, humidity and temperature.

```diagram anatomy
title: What the model sees
caption: "Figure 2. The seven input features. Four describe recent PM2.5, three describe the weather at the time of the forecast."
parts:
  - { label: "pm25_lag_1", value: "1 hour ago", highlight: true }
  - { label: "pm25_lag_24", value: "1 day ago" }
  - { label: "pm25_lag_168", value: "1 week ago" }
  - { label: "pm25_roll_24", value: "24-hour mean" }
  - { label: "weather", value: "wind, humidity, temperature" }
```

The split is by time, not random. The last part of each city's series is held out, and a training row is only used if its target also falls inside the training window. A random split would leak future hours into training and make the scores look far better than they are.

## What the numbers say

The run saved in `outputs/prediction/models/Delhi/20260429T185532Z/manifest.json` (Delhi, last 20% held out) gives these test scores:

| Horizon  | MAE (µg/m³) | R²   |
| -------- | ----------- | ---- |
| 1 hour   | 10.3        | 0.83 |
| 6 hours  | 19.9        | 0.42 |
| 12 hours | 20.9        | 0.37 |
| 24 hours | 17.8        | 0.50 |
| 48 hours | 20.6        | 0.37 |

The one-hour forecast is useful. Beyond that, accuracy drops fast. The training R² stays between 0.96 and 0.99 at every horizon, so the longer horizons are overfitting: the forests fit the training period well and do not carry that over to the held-out period.

::chapter[Decisions]

## What I learned

### Split by time, and guard the edges

The easy option was scikit-learn's random split. I used a time-ordered split and also dropped training rows whose target would land in the test period. It lowers the scores, but they are the scores you would actually get on tomorrow's data.

### Load one city for prediction

Running the forecast through the full analysis load meant reading every column for every city. A separate, chunked loader that keeps only one city and the needed columns made the prediction path quick enough to rerun while tuning.

### Save every run

Each prediction run writes its models with `joblib` and a `manifest.json` with the split, features and per-horizon metrics, plus a `last_run.json`. That made it possible to compare runs and to quote the numbers above from a file rather than from memory.

::chapter[Where it is now]

## Status

The project is archived. It was submitted as a course capstone, and the repository holds the code, the raw data, the generated tables and plots, the saved model manifests and the team's report. The report lists what would come next: per-city validation beyond Delhi, other pollutants, and sequence models for the 24 to 48 hour range. The air, unfortunately, is not archived.

- Code: [github.com/3ncryptor/DVA_Capstone_2](https://github.com/3ncryptor/DVA_Capstone_2)
