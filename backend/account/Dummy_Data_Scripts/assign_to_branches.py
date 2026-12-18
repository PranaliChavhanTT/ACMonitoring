# """
# Create / update Django ACDevice rows for the dummy ThingsBoard devices, so the
# AC section shows the right Branch and Customer.

# Run this AFTER assign_to_branches.py (which creates the ThingsBoard
# Branch -> Device links and saves each branch's asset id in Django).

# For every ThingsBoard device whose name starts with DEVICE_PREFIX it:
#   1. reads the device's Branch asset from ThingsBoard
#   2. finds the Django Branch with that tpt_asset_id
#   3. creates or updates the ACDevice row
#         ac_id / device_name = ThingsBoard device name
#         tpt_device_id       = ThingsBoard device id
#         branch              = the branch found above
#         is_simulated        = True
#   4. makes sure a CustomerDeviceMapping links the device to the branch's
#      customer (other customers' mappings for that device are set inactive)

# Safe to re-run. Use --dry-run first to see what would change without writing.

# Put this file in:  <project>\\backend\\account\\Dummy_Data_Scripts\\

# PowerShell:
#     $env:TB_USER="your-tenant-login"
#     $env:TB_PASS="your-password"
#     python sync_devices_to_django.py --dry-run
#     python sync_devices_to_django.py

# Optional environment variables: DJANGO_SETTINGS_MODULE, DEVICE_PREFIX, TB_URL
# """
# import argparse
# import logging
# import os
# import sys
# from collections import defaultdict
# from pathlib import Path

# import requests

# SCRIPT_DIR = Path(__file__).resolve().parent
# BACKEND_DIR = SCRIPT_DIR.parents[1]  # folder that contains manage.py

# TB_URL = os.getenv("TB_URL", "https://3tp.tapasyatech.in").rstrip("/")
# TB_USER = os.getenv("TB_USER")
# TB_PASS = os.getenv("TB_PASS")
# DEVICE_PREFIX = os.getenv("DEVICE_PREFIX", "DUMMY-AC-")

# PAGE_SIZE = 100
# TIMEOUT = 30

# logging.basicConfig(
#     level=logging.INFO,
#     format="%(asctime)s | %(levelname)s | %(message)s",
# )
# logger = logging.getLogger(__name__)


# # ============================================================
# # DJANGO INITIALIZATION
# # ============================================================

# def find_settings_module():
#     ignored = {"venv", ".venv", "env", "site-packages", "migrations", "__pycache__"}
#     candidates = []
#     for settings_file in BACKEND_DIR.rglob("settings.py"):
#         if any(part in ignored for part in settings_file.parts):
#             continue
#         parts = list(settings_file.relative_to(BACKEND_DIR).with_suffix("").parts)
#         candidates.append((len(parts), ".".join(parts)))
#     if not candidates:
#         raise RuntimeError("No settings.py found. Set DJANGO_SETTINGS_MODULE manually.")
#     candidates.sort()
#     return candidates[0][1]


# def initialize_django():
#     sys.path.insert(0, str(BACKEND_DIR))
#     os.environ["DJANGO_SETTINGS_MODULE"] = (
#         os.getenv("DJANGO_SETTINGS_MODULE") or find_settings_module()
#     )
#     import django

#     django.setup()
#     logger.info("Django initialized using settings: %s", os.environ["DJANGO_SETTINGS_MODULE"])


# # ============================================================
# # THINGSBOARD (read-only)
# # ============================================================

# class ThingsBoardClient:

#     def __init__(self):
#         if not TB_USER or not TB_PASS:
#             raise RuntimeError("Set TB_USER and TB_PASS environment variables.")

#         self.session = requests.Session()
#         response = self.session.post(
#             f"{TB_URL}/api/auth/login",
#             json={"username": TB_USER, "password": TB_PASS},
#             timeout=TIMEOUT,
#         )
#         response.raise_for_status()
#         token = response.json().get("token")
#         if not token:
#             raise RuntimeError("ThingsBoard authentication token missing.")

#         self.session.headers.update(
#             {"X-Authorization": f"Bearer {token}", "Content-Type": "application/json"}
#         )
#         logger.info("Connected to ThingsBoard.")

#     def get_devices(self):
#         devices = {}
#         page = 0
#         while True:
#             response = self.session.get(
#                 f"{TB_URL}/api/tenant/devices",
#                 params={"pageSize": PAGE_SIZE, "page": page,
#                         "sortProperty": "name", "sortOrder": "ASC"},
#                 timeout=TIMEOUT,
#             )
#             response.raise_for_status()
#             result = response.json()
#             page_devices = result.get("data", [])

#             for device in page_devices:
#                 name = device.get("name", "")
#                 device_id = device.get("id", {}).get("id")
#                 if name.startswith(DEVICE_PREFIX) and device_id:
#                     devices[str(device_id)] = {"name": name, "device_id": str(device_id)}

#             total_pages = result.get("totalPages")
#             if total_pages is not None:
#                 if page + 1 >= total_pages:
#                     break
#             elif len(page_devices) < PAGE_SIZE:
#                 break
#             page += 1

#         if not devices:
#             raise RuntimeError(
#                 f"No ThingsBoard devices found with prefix '{DEVICE_PREFIX}'. "
#                 "Set DEVICE_PREFIX to match your device names."
#             )
#         logger.info("ThingsBoard devices found (prefix %s): %s", DEVICE_PREFIX, len(devices))
#         return list(devices.values())

#     def get_branch_asset_ids(self, device_id):
#         """IDs of every ASSET that has a 'Contains' relation to this device."""
#         response = self.session.get(
#             f"{TB_URL}/api/relations/info",
#             params={"toId": device_id, "toType": "DEVICE"},
#             timeout=TIMEOUT,
#         )
#         response.raise_for_status()
#         return [
#             str(r["from"]["id"])
#             for r in response.json()
#             if r.get("from", {}).get("entityType") == "ASSET" and r.get("type") == "Contains"
#         ]


# # ============================================================
# # SYNC
# # ============================================================

# def sync(client, devices, dry_run):
#     from django.db import transaction
#     from account.models import ACDevice, Branch, CustomerDeviceMapping

#     branch_by_asset = {
#         str(b.tpt_asset_id): b
#         for b in Branch.objects.select_related("customer").exclude(tpt_asset_id__isnull=True)
#         .exclude(tpt_asset_id="")
#     }

#     created = updated = skipped = 0
#     per_branch = defaultdict(int)

#     for device in sorted(devices, key=lambda d: d["name"]):
#         name = device["name"]
#         tb_id = device["device_id"]

#         branches = [branch_by_asset[a] for a in client.get_branch_asset_ids(tb_id)
#                     if a in branch_by_asset]

#         if not branches:
#             logger.warning("%s: no matching Django branch found - skipped", name)
#             skipped += 1
#             continue
#         if len(branches) > 1:
#             logger.warning("%s: linked to %d branches, using %s",
#                            name, len(branches), branches[0].name)
#         branch = branches[0]

#         if not branch.customer_id:
#             logger.warning("%s: branch %s has no customer - skipped", name, branch.name)
#             skipped += 1
#             continue

#         ac = (ACDevice.objects.filter(tpt_device_id=tb_id).first()
#               or ACDevice.objects.filter(ac_id=name).first())
#         is_new = ac is None

#         if dry_run:
#             logger.info("[dry-run] %s %s -> %s (customer %s)",
#                         "CREATE" if is_new else "UPDATE", name, branch.name,
#                         branch.customer_id)
#         else:
#             with transaction.atomic():
#                 if is_new:
#                     ac = ACDevice(ac_id=name)

#                 ac.device_name = ac.device_name or name
#                 ac.branch = branch
#                 ac.is_simulated = True
#                 ac.tpt_device_id = tb_id
#                 ac.tpt_sync_status = "SYNCED"
#                 ac.tpt_sync_error = ""
#                 ac.save()

#                 # One active customer per device.
#                 CustomerDeviceMapping.objects.filter(device=ac).exclude(
#                     customer_id=branch.customer_id
#                 ).update(is_active=False)

#                 CustomerDeviceMapping.objects.update_or_create(
#                     customer_id=branch.customer_id,
#                     device=ac,
#                     defaults={"is_active": True},
#                 )

#             logger.info("%s %s -> %s", "Created" if is_new else "Updated", name, branch.name)

#         created += is_new
#         updated += not is_new
#         per_branch[branch.name] += 1

#     return created, updated, skipped, per_branch


# def main():
#     parser = argparse.ArgumentParser()
#     parser.add_argument("--dry-run", action="store_true",
#                         help="show what would change without writing to Django")
#     args = parser.parse_args()

#     initialize_django()
#     client = ThingsBoardClient()
#     devices = client.get_devices()

#     created, updated, skipped, per_branch = sync(client, devices, args.dry_run)

#     logger.info("--------------------------------")
#     logger.info("SUMMARY%s", " (DRY RUN - nothing written)" if args.dry_run else "")
#     logger.info("--------------------------------")
#     for branch_name in sorted(per_branch):
#         logger.info("%s : %s devices", branch_name, per_branch[branch_name])
#     logger.info("--------------------------------")
#     logger.info("Created: %s | Updated: %s | Skipped: %s", created, updated, skipped)


# if __name__ == "__main__":
#     try:
#         main()
#     except Exception:
#         logger.exception("Sync failed")
#         sys.exit(1)


"""
Assign dummy ThingsBoard devices to the Karnataka Zone branches stored in Django.

- Branches come from the Django database (customer + zone below).
- Any branch without a (valid) ThingsBoard asset gets one created, and its
  asset id is saved back to Django (branch.tpt_asset_id).
- Devices are read straight from ThingsBoard by name prefix.
- Old Branch->Device "Contains" links are removed, then each device is linked
  to one branch, randomly but as evenly as possible.

Put this file in:  <project>\\backend\\account\\Dummy_Data_Scripts\\

PowerShell:
    $env:TB_USER="your-tenant-login"
    $env:TB_PASS="your-password"
    python assign_to_branches.py

Optional environment variables:
    DJANGO_SETTINGS_MODULE   e.g. config.settings  (skips auto-detection)
    DEVICE_PREFIX            e.g. TEST-AC-         (default DUMMY-AC-)
    TB_URL                   default https://3tp.tapasyatech.in
"""
import argparse
import logging
import os
import random
import sys
from collections import defaultdict
from pathlib import Path

import requests

# ============================================================
# CONFIGURATION
# ============================================================

SCRIPT_DIR = Path(__file__).resolve().parent
BACKEND_DIR = SCRIPT_DIR.parents[1]  # folder that contains manage.py

TB_URL = os.getenv("TB_URL", "https://3tp.tapasyatech.in").rstrip("/")
TB_USER = os.getenv("TB_USER")
TB_PASS = os.getenv("TB_PASS")

CUSTOMER_ID = 21
ZONE_ID = "05f14f1f-7960-4708-9ecb-4378dd46daf6"

DEVICE_PREFIX = os.getenv("DEVICE_PREFIX", "DUMMY-AC-")

PAGE_SIZE = 100
TIMEOUT = 30

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s | %(levelname)s | %(message)s",
)
logger = logging.getLogger(__name__)


# ============================================================
# DJANGO INITIALIZATION
# ============================================================

def find_settings_module():
    """Find the Django settings module by locating settings.py under backend/."""
    ignored = {"venv", ".venv", "env", "site-packages", "migrations", "__pycache__"}
    candidates = []

    for settings_file in BACKEND_DIR.rglob("settings.py"):
        if any(part in ignored for part in settings_file.parts):
            continue
        parts = list(settings_file.relative_to(BACKEND_DIR).with_suffix("").parts)
        candidates.append((len(parts), ".".join(parts)))

    if not candidates:
        raise RuntimeError(
            f"No settings.py found under {BACKEND_DIR}. "
            "Set DJANGO_SETTINGS_MODULE manually, e.g. $env:DJANGO_SETTINGS_MODULE='config.settings'"
        )

    candidates.sort()
    return candidates[0][1]


def initialize_django():
    # backend/ must be on sys.path so both the settings package and the
    # "account" app are importable.
    sys.path.insert(0, str(BACKEND_DIR))

    settings_module = os.getenv("DJANGO_SETTINGS_MODULE") or find_settings_module()
    os.environ["DJANGO_SETTINGS_MODULE"] = settings_module

    import django

    django.setup()
    logger.info("Django initialized using settings: %s", settings_module)


# ============================================================
# THINGSBOARD CLIENT
# ============================================================

class ThingsBoardClient:

    def __init__(self):
        if not TB_USER or not TB_PASS:
            raise RuntimeError("Set TB_USER and TB_PASS environment variables.")

        self.session = requests.Session()

        response = self.session.post(
            f"{TB_URL}/api/auth/login",
            json={"username": TB_USER, "password": TB_PASS},
            timeout=TIMEOUT,
        )
        response.raise_for_status()

        token = response.json().get("token")
        if not token:
            raise RuntimeError("ThingsBoard authentication token missing.")

        self.session.headers.update(
            {"X-Authorization": f"Bearer {token}", "Content-Type": "application/json"}
        )
        logger.info("Connected to ThingsBoard.")

    def get_asset(self, asset_id):
        response = self.session.get(f"{TB_URL}/api/asset/{asset_id}", timeout=TIMEOUT)
        if response.status_code == 404:
            return None
        response.raise_for_status()
        return response.json()

    def create_branch_asset(self, name):
        response = self.session.post(
            f"{TB_URL}/api/asset",
            json={"name": name, "type": "Branch", "label": name},
            timeout=TIMEOUT,
        )
        response.raise_for_status()

        asset_id = response.json().get("id", {}).get("id")
        if not asset_id:
            raise RuntimeError(f"Asset ID missing for {name}")

        logger.info("Created ThingsBoard asset: %s | %s", name, asset_id)
        return str(asset_id)

    def get_dummy_devices(self):
        devices = {}
        page = 0

        while True:
            response = self.session.get(
                f"{TB_URL}/api/tenant/devices",
                params={
                    "pageSize": PAGE_SIZE,
                    "page": page,
                    "sortProperty": "name",
                    "sortOrder": "ASC",
                },
                timeout=TIMEOUT,
            )
            response.raise_for_status()
            result = response.json()
            page_devices = result.get("data", [])

            for device in page_devices:
                name = device.get("name", "")
                device_id = device.get("id", {}).get("id")
                if name.startswith(DEVICE_PREFIX) and device_id:
                    devices[str(device_id)] = {"name": name, "device_id": str(device_id)}

            total_pages = result.get("totalPages")
            if total_pages is not None:
                if page + 1 >= total_pages:
                    break
            elif len(page_devices) < PAGE_SIZE:
                break
            page += 1

        if not devices:
            raise RuntimeError(
                f"No ThingsBoard devices found with prefix '{DEVICE_PREFIX}'. "
                "Set DEVICE_PREFIX to match your device names (e.g. TEST-AC-)."
            )

        logger.info("Devices fetched (prefix %s): %s", DEVICE_PREFIX, len(devices))
        return list(devices.values())

    def get_device_relations(self, device_id):
        response = self.session.get(
            f"{TB_URL}/api/relations/info",
            params={"toId": device_id, "toType": "DEVICE"},
            timeout=TIMEOUT,
        )
        response.raise_for_status()
        return response.json()

    def delete_relation(self, asset_id, device_id):
        response = self.session.delete(
            f"{TB_URL}/api/relation",
            params={
                "fromId": asset_id,
                "fromType": "ASSET",
                "relationType": "Contains",
                "toId": device_id,
                "toType": "DEVICE",
            },
            timeout=TIMEOUT,
        )
        response.raise_for_status()

    def create_relation(self, asset_id, device_id):
        response = self.session.post(
            f"{TB_URL}/api/relation",
            json={
                "from": {"entityType": "ASSET", "id": asset_id},
                "to": {"entityType": "DEVICE", "id": device_id},
                "type": "Contains",
                "typeGroup": "COMMON",
            },
            timeout=TIMEOUT,
        )
        response.raise_for_status()


# ============================================================
# DJANGO BRANCHES
# ============================================================

def get_karnataka_branches():
    from account.models import Branch, Zone

    zone = Zone.objects.get(id=ZONE_ID)

    branches = list(
        Branch.objects.filter(
            customer_id=CUSTOMER_ID,
            region__circle__zone=zone,
            is_active=True,
        )
        .select_related("customer", "region", "region__circle")
        .order_by("name")
    )

    if not branches:
        raise RuntimeError("No branches found under Karnataka Zone.")

    logger.info("Branches found under Karnataka Zone: %s", len(branches))
    for branch in branches:
        logger.info(
            "%s | Circle: %s | Region: %s | Asset: %s",
            branch.name,
            branch.region.circle.name,
            branch.region.name,
            branch.tpt_asset_id,
        )

    return branches


def ensure_branch_assets(client, branches):
    from django.db import transaction

    for branch in branches:
        asset_id = str(branch.tpt_asset_id or "").strip()

        if asset_id and client.get_asset(asset_id):
            continue

        if asset_id:
            logger.warning("Asset missing in ThingsBoard for %s - creating new.", branch.name)

        customer_name = (
            getattr(branch.customer, "company", None)
            or getattr(branch.customer, "name", None)
            or "Customer"
        )
        new_asset_id = client.create_branch_asset(f"{customer_name} - {branch.name}")

        with transaction.atomic():
            branch.tpt_asset_id = new_asset_id
            branch.save(update_fields=["tpt_asset_id"])

        logger.info("Saved asset ID in Django: %s -> %s", branch.name, new_asset_id)


# ============================================================
# ASSIGNMENT
# ============================================================

def remove_old_branch_relations(client, device_id):
    """Remove Branch->Device links only; other asset types are left alone."""
    for relation in client.get_device_relations(device_id):
        source = relation.get("from", {})

        if source.get("entityType") != "ASSET" or relation.get("type") != "Contains":
            continue

        old_asset_id = str(source.get("id"))
        old_asset = client.get_asset(old_asset_id)

        if old_asset and old_asset.get("type", "").lower() == "branch":
            client.delete_relation(old_asset_id, device_id)
            logger.info("Removed previous branch relationship: %s", old_asset_id)


def assign_devices(client, devices, branches, mode="random"):
    """
    mode "random": every branch is guaranteed at least one device, the rest
                   are spread randomly (so counts differ between branches).
    mode "even":   as even a split as possible (e.g. 7/6 per branch).
    """
    counts = defaultdict(int)
    successful = 0
    failed = 0

    random.shuffle(devices)

    # Shuffled branch order used to hand out the "one device each" guarantee.
    first_round = list(branches)
    random.shuffle(first_round)

    for index, device in enumerate(devices):
        try:
            remove_old_branch_relations(client, device["device_id"])

            if mode == "even":
                # random pick among the least-filled branches = even split
                minimum = min(counts[str(b.tpt_asset_id)] for b in branches)
                available = [b for b in branches if counts[str(b.tpt_asset_id)] == minimum]
                selected = random.choice(available)
            elif index < len(first_round):
                # first N devices: exactly one per branch
                selected = first_round[index]
            else:
                # remaining devices: any branch at random
                selected = random.choice(branches)

            asset_id = str(selected.tpt_asset_id)

            client.create_relation(asset_id, device["device_id"])

            counts[asset_id] += 1
            successful += 1
            logger.info("%s -> %s", device["name"], selected.name)

        except Exception:
            failed += 1
            logger.exception("Assignment failed for %s", device["name"])

    return successful, failed, counts


# ============================================================
# MAIN
# ============================================================

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument(
        "--mode",
        choices=["random", "even"],
        default="random",
        help="random (default): every branch gets at least 1 device, the rest "
             "are random; even: split as evenly as possible",
    )
    args = parser.parse_args()

    logger.info("Starting Karnataka Zone assignment (mode: %s).", args.mode)

    initialize_django()

    branches = get_karnataka_branches()
    client = ThingsBoardClient()

    ensure_branch_assets(client, branches)

    for branch in branches:
        branch.refresh_from_db()
        if not branch.tpt_asset_id:
            raise RuntimeError(f"Missing asset ID after creation: {branch.name}")

    devices = client.get_dummy_devices()

    successful, failed, counts = assign_devices(client, devices, branches, args.mode)

    logger.info("--------------------------------")
    logger.info("FINAL ASSIGNMENT SUMMARY")
    logger.info("--------------------------------")
    for branch in branches:
        logger.info("%s : %s devices", branch.name, counts[str(branch.tpt_asset_id)])

    empty = [b.name for b in branches if counts[str(b.tpt_asset_id)] == 0]
    if empty:
        logger.warning("Branches with no device: %s", ", ".join(empty))
    logger.info("--------------------------------")
    logger.info("Total branches: %s", len(branches))
    logger.info("Total devices: %s", len(devices))
    logger.info("Successful assignments: %s", successful)
    logger.info("Failed assignments: %s", failed)


if __name__ == "__main__":
    try:
        main()
    except Exception:
        logger.exception("Assignment process failed")
        sys.exit(1)
    