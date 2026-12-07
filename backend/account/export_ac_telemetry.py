
import os
import requests
import pandas as pd

from datetime import datetime, timedelta, timezone
from zoneinfo import ZoneInfo

# ==========================================
# CONFIGURATION
# ==========================================

BASE_URL = "https://3tp.tapasyatech.in"

USERNAME = os.getenv("TPT_USERNAME")
PASSWORD = os.getenv("TPT_PASSWORD")

# Enter the actual ThingsBoard device UUID
DEVICE_ID = "b438b1d0-c3d9-11f1-9fbd-e7ab598bb869"

DEVICE_NAME = "AC001"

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

OUTPUT_FILE = f"{DEVICE_NAME}_last_60_days.xlsx"

IST = ZoneInfo("Asia/Kolkata")

# ==========================================
# AUTHENTICATION
# ==========================================

session = requests.Session()

def login():

    if not USERNAME or not PASSWORD:
        raise ValueError(
            "Set TPT_USERNAME and TPT_PASSWORD environment variables."
        )

    url = f"{BASE_URL}/api/auth/login"

    response = session.post(
        url,
        json={
            "username": USERNAME,
            "password": PASSWORD
        },
        timeout=30
    )

    response.raise_for_status()

    token = response.json()["token"]

    session.headers.update({
        "X-Authorization": f"Bearer {token}"
    })

    print("Login successful!")


# ==========================================
# FETCH HISTORICAL TELEMETRY
# ==========================================

def fetch_telemetry(start_ts, end_ts):

    url = (
        f"{BASE_URL}/api/plugins/telemetry/DEVICE/"
        f"{DEVICE_ID}/values/timeseries"
    )

    params = {
        "keys": ",".join(TELEMETRY_KEYS),
        "startTs": start_ts,
        "endTs": end_ts,
        "limit": 100000,
        "orderBy": "ASC"
    }

    response = session.get(
        url,
        params=params,
        timeout=120
    )

    response.raise_for_status()

    return response.json()


# ==========================================
# CONVERT TELEMETRY INTO ROWS
# ==========================================

def convert_to_rows(telemetry):

    records = {}

    for parameter, values in telemetry.items():

        for item in values:

            timestamp = int(item["ts"])

            if timestamp not in records:
                records[timestamp] = {}

            records[timestamp][parameter] = item["value"]

    rows = []

    for timestamp, values in records.items():

        dt = datetime.fromtimestamp(
            timestamp / 1000,
            tz=timezone.utc
        ).astimezone(IST)

        row = {
            "Timestamp": dt.strftime("%Y-%m-%d %H:%M:%S"),
            **values
        }

        rows.append(row)

    return rows


# ==========================================
# MAIN EXPORT FUNCTION
# ==========================================

def export_last_30_days():

    login()

    end_time = datetime.now(timezone.utc)
    start_time = end_time - timedelta(days=60)

    all_rows = []

    current = start_time

    print("Fetching last 30 days of telemetry...")

    # Fetch one day at a time
    while current < end_time:

        next_time = min(
            current + timedelta(days=1),
            end_time
        )

        start_ts = int(current.timestamp() * 1000)
        end_ts = int(next_time.timestamp() * 1000)

        print(
            f"Fetching: {current.strftime('%Y-%m-%d')}"
        )

        telemetry = fetch_telemetry(
            start_ts,
            end_ts
        )

        rows = convert_to_rows(telemetry)

        all_rows.extend(rows)

        current = next_time

    # ======================================
    # CREATE EXCEL
    # ======================================

    df = pd.DataFrame(all_rows)

    if df.empty:
        print("No telemetry records found!")
        return

    df["Timestamp"] = pd.to_datetime(df["Timestamp"])

    df = df.sort_values("Timestamp")

    df = df.drop_duplicates(
        subset=["Timestamp"],
        keep="last"
    )

    # Keep all expected columns
    columns = ["Timestamp"] + TELEMETRY_KEYS

    df = df.reindex(columns=columns)

    with pd.ExcelWriter(
        OUTPUT_FILE,
        engine="openpyxl"
    ) as writer:

        df.to_excel(
            writer,
            sheet_name="Telemetry",
            index=False
        )

        worksheet = writer.sheets["Telemetry"]

        worksheet.freeze_panes = "A2"
        worksheet.auto_filter.ref = worksheet.dimensions

        for column_cells in worksheet.columns:

            max_length = max(
                len(str(cell.value or ""))
                for cell in column_cells
            )

            worksheet.column_dimensions[
                column_cells[0].column_letter
            ].width = min(max_length + 3, 25)

    print("\nExport completed successfully!")
    print("Device:", DEVICE_NAME)
    print("Total records:", len(df))
    print("Excel file:", OUTPUT_FILE)


# ==========================================
# RUN
# ==========================================

if __name__ == "__main__":
    export_last_30_days()
