# """
# Create branches (run ONCE, before assign_to_branches.py).

# Creates 10 assets of type "Branch" on ThingsBoard and saves them to
# branch_list.json. assign_to_branches.py then reads that file and spreads the
# devices across these branches.

# Safe to re-run: branches that already exist are reused, not duplicated.
# Edit BRANCHES below to your real branch names.

# PowerShell:
# $env:TB_URL="https://3tp.tapasyatech.in"
# $env:TB_USER="pranali@tapasyatech.in"
# $env:TB_PASS="Tenant!@#"
# python create_branches.py
# """
# import json
# import logging
# import os
# import sys

# import requests

# TB_URL = os.getenv("TB_URL", "https://3tp.tapasyatech.in").rstrip("/")
# TB_USER = os.getenv("TB_USER", "")
# TB_PASS = os.getenv("TB_PASS", "")

# BRANCH_ASSET_TYPE = "Branch"
# OUTPUT_FILE = "branch_list.json"

# BRANCHES = [
#     "Branch-Pune",
#     "Branch-Mumbai",
#     "Branch-Delhi",
#     "Branch-Bengaluru",
#     "Branch-Hyderabad",
#     "Branch-Chennai",
#     "Branch-Kolkata",
#     "Branch-Ahmedabad",
#     "Branch-Jaipur",
#     "Branch-Lucknow",
# ]

# logging.basicConfig(level=logging.INFO, format="%(asctime)s | %(levelname)s | %(message)s")


# def login():
#     r = requests.post(
#         f"{TB_URL}/api/auth/login",
#         json={"username": TB_USER, "password": TB_PASS},
#         timeout=20,
#     )
#     r.raise_for_status()
#     return {"X-Authorization": f"Bearer {r.json()['token']}"}


# def get_or_create_branch(headers, name):
#     r = requests.get(
#         f"{TB_URL}/api/tenant/assets",
#         params={"assetName": name},
#         headers=headers,
#         timeout=20,
#     )
#     if r.status_code != 404:
#         r.raise_for_status()
#         logging.info("%s already exists - reusing", name)
#         return r.json()["id"]["id"]

#     r = requests.post(
#         f"{TB_URL}/api/asset",
#         json={"name": name, "type": BRANCH_ASSET_TYPE, "label": name},
#         headers=headers,
#         timeout=20,
#     )
#     r.raise_for_status()
#     logging.info("%s created", name)
#     return r.json()["id"]["id"]


# def main():
#     if not TB_USER or not TB_PASS:
#         sys.exit("Set TB_USER and TB_PASS environment variables first.")

#     headers = login()
#     result = []

#     for name in BRANCHES:
#         try:
#             result.append({"branch": name, "branch_id": get_or_create_branch(headers, name)})
#         except requests.HTTPError as exc:
#             logging.error("%s failed: %s %s", name, exc, exc.response.text[:200])

#     with open(OUTPUT_FILE, "w", encoding="utf-8") as f:
#         json.dump(result, f, indent=2)

#     logging.info("Done: %d/%d branches saved to %s", len(result), len(BRANCHES), OUTPUT_FILE)


# if __name__ == "__main__":
#     main()




import os
import json
import logging
from pathlib import Path

import requests
from dotenv import load_dotenv

load_dotenv()

OUTPUT_DIR = Path("output")
OUTPUT_DIR.mkdir(exist_ok=True)

BRANCH_ASSET_TYPE = "Branch"

BRANCHES = [
    "Branch-Pune",
    "Branch-Mumbai",
    "Branch-Delhi",
    "Branch-Bengaluru",
    "Branch-Hyderabad",
    "Branch-Chennai",
    "Branch-Kolkata",
    "Branch-Ahmedabad",
    "Branch-Jaipur",
    "Branch-Lucknow",
]

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s | %(levelname)s | %(message)s"
)


class ThingsBoardClient:

    def __init__(self, name, url, username, password):
        self.name = name
        self.url = url.rstrip("/")
        self.username = username
        self.password = password
        self.headers = {}

    def login(self):

        response = requests.post(
            f"{self.url}/api/auth/login",
            json={
                "username": self.username,
                "password": self.password
            },
            timeout=30
        )

        response.raise_for_status()

        token = response.json()["token"]

        self.headers = {
            "X-Authorization": f"Bearer {token}",
            "Content-Type": "application/json"
        }

        logging.info("[%s] Login successful", self.name)

    def get_branch(self, name):

        response = requests.get(
            f"{self.url}/api/tenant/assets",
            params={"assetName": name},
            headers=self.headers,
            timeout=30
        )

        if response.status_code == 404:
            return None

        response.raise_for_status()

        data = response.json()

        if data.get("name") == name:
            return data

        return None

    def create_branch(self, name):

        existing = self.get_branch(name)

        if existing:
            logging.info(
                "[%s] Existing branch reused: %s",
                self.name, name
            )
            asset = existing

        else:
            response = requests.post(
                f"{self.url}/api/asset",
                json={
                    "name": name,
                    "type": BRANCH_ASSET_TYPE,
                    "label": name
                },
                headers=self.headers,
                timeout=30
            )

            response.raise_for_status()

            asset = response.json()

            logging.info(
                "[%s] Created branch: %s",
                self.name, name
            )

        return {
            "branch": name,
            "branch_id": asset["id"]["id"],
            "branch_asset_type": BRANCH_ASSET_TYPE,
            "server": self.name
        }

    def create_all_branches(self):

        self.login()

        results = []

        for name in BRANCHES:

            try:
                branch = self.create_branch(name)
                results.append(branch)

            except requests.RequestException as error:

                logging.error(
                    "[%s] Failed: %s | %s",
                    self.name,
                    name,
                    error
                )

                if error.response is not None:
                    logging.error(
                        "Response: %s",
                        error.response.text[:500]
                    )

        filename = OUTPUT_DIR / (
            f"{self.name.lower()}_branches.json"
        )

        with open(filename, "w", encoding="utf-8") as file:
            json.dump(results, file, indent=4)

        logging.info(
            "[%s] Completed: %d/%d branches",
            self.name,
            len(results),
            len(BRANCHES)
        )

        logging.info("Saved: %s", filename)


def main():

    servers = [
        ThingsBoardClient(
            "LOCAL",
            os.getenv("LOCAL_TB_URL", ""),
            os.getenv("LOCAL_TB_USER", ""),
            os.getenv("LOCAL_TB_PASS", "")
        ),
        ThingsBoardClient(
            "CLOUD",
            os.getenv("CLOUD_TB_URL", ""),
            os.getenv("CLOUD_TB_USER", ""),
            os.getenv("CLOUD_TB_PASS", "")
        )
    ]

    for server in servers:

        if not all([
            server.url,
            server.username,
            server.password
        ]):
            logging.warning(
                "Skipping %s: Missing credentials",
                server.name
            )
            continue

        try:
            server.create_all_branches()

        except requests.RequestException as error:
            logging.error(
                "[%s] Server failed: %s",
                server.name,
                error
            )

    print("\nBranch creation process completed.")


if __name__ == "__main__":
    main()
