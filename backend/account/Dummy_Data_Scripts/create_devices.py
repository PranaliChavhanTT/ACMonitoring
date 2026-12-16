"""
Script 1 - Create AC devices on ThingsBoard (run ONCE).

Creates DEVICE_COUNT devices (default 70) named TEST-AC-001 ... TEST-AC-070,
sets MQTT_BASIC credentials (clientId = username = password = device name,
same as your existing simulator) and saves everything to devices.json.

Safe to re-run: devices that already exist are reused, not duplicated.

PowerShell:
$env:TB_URL="https://3tp.tapasyatech.in"
$env:TB_USER="pranali@tapasyatech.in"
$env:TB_PASS="Tenant!@#"
python create_devices.py
"""

import json
import logging
import os
import sys

import requests

TB_URL = os.getenv("TB_URL", "https://3tp.tapasyatech.in").rstrip("/")
TB_USER = os.getenv("TB_USER", "")
TB_PASS = os.getenv("TB_PASS", "")

DEVICE_COUNT = 70
NAME_PREFIX = "DUMMY-AC-"
DEVICE_TYPE = "AC"
OUTPUT_FILE = "devices.json"

logging.basicConfig(level=logging.INFO, format="%(asctime)s | %(levelname)s | %(message)s")


def login():
    r = requests.post(
        f"{TB_URL}/api/auth/login",
        json={"username": TB_USER, "password": TB_PASS},
        timeout=20,
    )
    r.raise_for_status()
    return {"X-Authorization": f"Bearer {r.json()['token']}"}


def find_device(headers, name):
    r = requests.get(
        f"{TB_URL}/api/tenant/devices",
        params={"deviceName": name},
        headers=headers,
        timeout=20,
    )
    if r.status_code == 404:
        return None
    r.raise_for_status()
    return r.json()


def create_device(headers, name):
    r = requests.post(
        f"{TB_URL}/api/device",
        json={"name": name, "type": DEVICE_TYPE, "label": name},
        headers=headers,
        timeout=20,
    )
    r.raise_for_status()
    return r.json()


def set_mqtt_basic_credentials(headers, device_id, name):
    r = requests.get(
        f"{TB_URL}/api/device/{device_id}/credentials",
        headers=headers,
        timeout=20,
    )
    r.raise_for_status()
    creds = r.json()

    creds["credentialsType"] = "MQTT_BASIC"
    creds["credentialsId"] = None
    creds["credentialsValue"] = json.dumps(
        {"clientId": name, "userName": name, "password": name}
    )

    r = requests.post(
        f"{TB_URL}/api/device/credentials",
        json=creds,
        headers=headers,
        timeout=20,
    )
    r.raise_for_status()


def main():
    if not TB_USER or not TB_PASS:
        sys.exit("Set TB_USER and TB_PASS environment variables first.")

    headers = login()
    devices = []

    for i in range(1, DEVICE_COUNT + 1):
        name = f"{NAME_PREFIX}{i:03d}"
        try:
            dev = find_device(headers, name)
            if dev:
                logging.info("%s already exists - reusing", name)
            else:
                dev = create_device(headers, name)
                logging.info("%s created", name)

            device_id = dev["id"]["id"]
            set_mqtt_basic_credentials(headers, device_id, name)

            devices.append(
                {
                    "ac_id": name,
                    "device_id": device_id,
                    "client_id": name,
                    "username": name,
                    "password": name,
                }
            )
        except requests.HTTPError as exc:
            logging.error("%s failed: %s %s", name, exc, exc.response.text[:200])

    with open(OUTPUT_FILE, "w", encoding="utf-8") as f:
        json.dump(devices, f, indent=2)

    logging.info("Done: %d/%d devices saved to %s", len(devices), DEVICE_COUNT, OUTPUT_FILE)


if __name__ == "__main__":
    main()
