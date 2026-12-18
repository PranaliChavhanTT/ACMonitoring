"""Export AC telemetry and outdoor weather to an Excel workbook.

Pulls time-series data for a single ThingsBoard device, merges it with
historical hourly weather from the Open-Meteo archive API, and writes a
single formatted worksheet with autofilter, frozen header, and
auto-sized columns.

Environment variables:
    TPT_USERNAME    ThingsBoard login e-mail.
    TPT_PASSWORD    ThingsBoard login password.

PowerShell example:
$env:TPT_USERNAME = "pranali@tapasyatech.in"
$env:TPT_PASSWORD = "Tenant!@#"
"""

from __future__ import annotations

import os
from datetime import datetime, timedelta, timezone
from zoneinfo import ZoneInfo

import pandas as pd
import requests


# ==========================================================================
# Configuration
# ==========================================================================

BASE_URL = "https://3tp.tapasyatech.in"

USERNAME = os.getenv("TPT_USERNAME")
PASSWORD = os.getenv("TPT_PASSWORD")

# Actual ThingsBoard device UUID.

# DEVICE_ID = "b438b1d0-c3d9-11f1-9fbd-e7ab598bb869"
# DEVICE_NAME = "AC001"
# BRANCH_LATITUDE = 18.508700
# BRANCH_LONGITUDE = 73.812500

# DEVICE_ID = "fdf8b310-c3d9-11f1-9fbd-e7ab598bb869"
# DEVICE_NAME = "AC002"
# BRANCH_LATITUDE = 18.463500
# BRANCH_LONGITUDE = 73.834100

# DEVICE_ID = "1f4d0d40-d6a4-11f1-b0fa-0d1a0230425c"
# DEVICE_NAME = "TEST-AC-01"
# BRANCH_LATITUDE = 9.966600
# BRANCH_LONGITUDE= 76.284100

DEVICE_ID = "937e3ae0-d6a4-11f1-b0fa-0d1a0230425c"
DEVICE_NAME = "TEST-AC-02"
BRANCH_LATITUDE = 31.634000
BRANCH_LONGITUDE= 74.872300

# DEVICE_ID = "485248e0-e1ad-11f1-b0fa-0d1a0230425c"
# DEVICE_NAME = "TEST-AC-03"
# BRANCH_LATITUDE = 31.634000
# BRANCH_LONGITUDE= 74.872300

# DEVICE_ID = "22eaf300-e1b1-11f1-b0fa-0d1a0230425c"
# DEVICE_NAME = "TEST-AC-04"
# BRANCH_LATITUDE = 31.634000
# BRANCH_LONGITUDE= 74.872300



TELEMETRY_KEYS = [
    "voltage",
    "current",
    "power",
    "energy",
    "frequency",
    "power_factor",
    "indoor_temperature",
    "indoor_humidity",
]

WEATHER_API_URL = "https://archive-api.open-meteo.com/v1/archive"

# Number of days of history to export.
HISTORY_DAYS = 60

OUTPUT_FILE = f"{DEVICE_NAME}_last_{HISTORY_DAYS}_days.xlsx"

IST = ZoneInfo("Asia/Kolkata")

# Shared HTTP session; the bearer token is attached after login.
session = requests.Session()


# ==========================================================================
# Authentication
# ==========================================================================

def login() -> None:
    """Authenticate against ThingsBoard and attach the bearer token."""
    if not USERNAME or not PASSWORD:
        raise ValueError(
            "Set TPT_USERNAME and TPT_PASSWORD environment variables."
        )

    url = f"{BASE_URL}/api/auth/login"

    response = session.post(
        url,
        json={"username": USERNAME, "password": PASSWORD},
        timeout=30,
    )
    response.raise_for_status()

    token = response.json()["token"]
    session.headers.update({"X-Authorization": f"Bearer {token}"})

    print("Login successful!")


# ==========================================================================
# Fetch historical telemetry
# ==========================================================================

def fetch_telemetry(start_ts: int, end_ts: int) -> dict:
    """Return raw timeseries data for the device between two epoch-ms stamps."""
    url = (
        f"{BASE_URL}/api/plugins/telemetry/DEVICE/"
        f"{DEVICE_ID}/values/timeseries"
    )

    params = {
        "keys": ",".join(TELEMETRY_KEYS),
        "startTs": start_ts,
        "endTs": end_ts,
        "limit": 100000,
        "orderBy": "ASC",
    }

    response = session.get(url, params=params, timeout=120)
    response.raise_for_status()

    return response.json()


def fetch_outdoor_weather(
    start_time: datetime,
    end_time: datetime,
) -> pd.DataFrame:
    """Return hourly outdoor temperature and humidity for the branch location."""
    params = {
        "latitude": BRANCH_LATITUDE,
        "longitude": BRANCH_LONGITUDE,
        "start_date": start_time.astimezone(IST).strftime("%Y-%m-%d"),
        "end_date": end_time.astimezone(IST).strftime("%Y-%m-%d"),
        "hourly": "temperature_2m,relative_humidity_2m",
        "timezone": "Asia/Kolkata",
    }

    response = requests.get(WEATHER_API_URL, params=params, timeout=60)
    response.raise_for_status()

    hourly = response.json()["hourly"]

    return pd.DataFrame(
        {
            "Timestamp": pd.to_datetime(hourly["time"]),
            "outdoor_temperature": hourly["temperature_2m"],
            "outdoor_humidity": hourly["relative_humidity_2m"],
        }
    )


# ==========================================================================
# Merge AC telemetry with weather data
# ==========================================================================

def merge_weather_data(
    df: pd.DataFrame,
    weather_df: pd.DataFrame,
) -> pd.DataFrame:
    """Attach the nearest weather reading (within 30 minutes) to each row."""
    df["Timestamp"] = pd.to_datetime(df["Timestamp"])
    weather_df["Timestamp"] = pd.to_datetime(weather_df["Timestamp"])

    df = df.sort_values("Timestamp")
    weather_df = weather_df.sort_values("Timestamp")

    return pd.merge_asof(
        df,
        weather_df,
        on="Timestamp",
        direction="nearest",
        tolerance=pd.Timedelta("30min"),
    )


# ==========================================================================
# Convert telemetry into rows
# ==========================================================================

def convert_to_rows(telemetry: dict) -> list[dict]:
    """Pivot per-key timeseries into one row per timestamp, in IST."""
    records: dict[int, dict] = {}

    for parameter, values in telemetry.items():
        for item in values:
            timestamp = int(item["ts"])
            records.setdefault(timestamp, {})[parameter] = item["value"]

    rows = []

    for timestamp, values in records.items():
        dt = datetime.fromtimestamp(
            timestamp / 1000, tz=timezone.utc
        ).astimezone(IST)

        rows.append(
            {
                "Timestamp": dt.strftime("%Y-%m-%d %H:%M:%S"),
                **values,
            }
        )

    return rows


# ==========================================================================
# Main export
# ==========================================================================

def export_last_60_days() -> None:
    """Fetch HISTORY_DAYS of telemetry, merge weather, and write the workbook."""
    login()

    end_time = datetime.now(timezone.utc)
    start_time = end_time - timedelta(days=HISTORY_DAYS)

    all_rows: list[dict] = []
    current = start_time

    print(f"Fetching last {HISTORY_DAYS} days of telemetry...")

    # Fetch one day at a time to stay within the API's window limits.
    while current < end_time:
        next_time = min(current + timedelta(days=1), end_time)

        start_ts = int(current.timestamp() * 1000)
        end_ts = int(next_time.timestamp() * 1000)

        print(f"Fetching: {current.strftime('%Y-%m-%d')}")

        telemetry = fetch_telemetry(start_ts, end_ts)
        all_rows.extend(convert_to_rows(telemetry))

        current = next_time

    # ---- Build the dataframe ----
    df = pd.DataFrame(all_rows)

    if df.empty:
        print("No telemetry records found!")
        return

    df["Timestamp"] = pd.to_datetime(df["Timestamp"])

    # ---- Merge outdoor weather ----
    print("Fetching outdoor weather data...")

    weather_df = fetch_outdoor_weather(start_time, end_time)
    df = merge_weather_data(df, weather_df)

    print("Outdoor weather data merged successfully!")

    # ---- Clean up ----
    df["Timestamp"] = pd.to_datetime(df["Timestamp"])
    df = df.sort_values("Timestamp")
    df = df.drop_duplicates(subset=["Timestamp"], keep="last")

    columns = [
        "Timestamp",
        *TELEMETRY_KEYS,
        "outdoor_temperature",
        "outdoor_humidity",
    ]
    df = df.reindex(columns=columns)

    # ---- Write the workbook ----
    with pd.ExcelWriter(OUTPUT_FILE, engine="openpyxl") as writer:
        df.to_excel(writer, sheet_name="Telemetry", index=False)

        worksheet = writer.sheets["Telemetry"]
        worksheet.freeze_panes = "A2"
        worksheet.auto_filter.ref = worksheet.dimensions

        for column_cells in worksheet.columns:
            max_length = max(
                len(str(cell.value or "")) for cell in column_cells
            )
            worksheet.column_dimensions[
                column_cells[0].column_letter
            ].width = min(max_length + 3, 25)

    print("\nExport completed successfully!")
    print("Device:", DEVICE_NAME)
    print("Total records:", len(df))
    print("Excel file:", OUTPUT_FILE)


# ==========================================================================
# Entry point
# ==========================================================================

if __name__ == "__main__":
    export_last_60_days()