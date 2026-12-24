
# import random

# from django.core.management.base import BaseCommand, CommandError
# from django.db import transaction

# from account.models import ACDevice, ACMasterModel


# def to_float(value):
#     return float(value) if value is not None else None


# class Command(BaseCommand):
#     help = "Randomly assign AC master models to unassigned AC devices"

#     def add_arguments(self, parser):
#         parser.add_argument("--limit", type=int, default=50)
#         parser.add_argument("--model-pool-size", type=int, default=5)
#         parser.add_argument("--apply", action="store_true")
#         parser.add_argument("--overwrite", action="store_true")
#         parser.add_argument("--seed", type=int, default=None)

#     def handle(self, *args, **options):
#         limit = options["limit"]
#         pool_size = options["model_pool_size"]
#         apply_changes = options["apply"]
#         overwrite = options["overwrite"]
#         seed = options["seed"]

#         if limit <= 0 or pool_size <= 0:
#             raise CommandError("Limit and model-pool-size must be positive.")

#         rng = random.Random(seed)

#         models = list(
#             ACMasterModel.objects.filter(
#                 is_active=True,
#                 technical_specs__isnull=False,
#                 power_specs__isnull=False,
#             )
#             .select_related(
#                 "brand",
#                 "technical_specs",
#                 "power_specs",
#             )
#         )

#         if not models:
#             raise CommandError(
#                 "No active AC master models with both technical "
#                 "and power specifications were found."
#             )

#         devices = ACDevice.objects.select_related(
#             "master_model"
#         ).order_by("ac_id")

#         if not overwrite:
#             devices = devices.filter(master_model__isnull=True)

#         devices = list(devices[:limit])

#         if not devices:
#             self.stdout.write(
#                 self.style.WARNING("No eligible AC devices found.")
#             )
#             return

#         selected_pool = rng.sample(
#             models,
#             min(pool_size, len(models))
#         )

#         self.stdout.write(
#             f"Eligible devices: {len(devices)}"
#         )
#         self.stdout.write(
#             f"Available master models: {len(models)}"
#         )
#         self.stdout.write(
#             f"Random model pool: {len(selected_pool)}"
#         )
#         self.stdout.write(
#             "\nASSIGNMENT PREVIEW"
#         )

#         assignments = []

#         for device in devices:
#             master = rng.choice(selected_pool)
#             technical = master.technical_specs
#             power = master.power_specs

#             brand_name = (
#                 master.brand.manufacturer_name
#                 or master.brand.brand_name
#             )

#             values = {
#                 "master_model": master,
#                 "manufacturer": brand_name,
#                 "model_number": master.model_number,
#                 "capacity_ton": to_float(technical.capacity_ton),
#                 "ac_type": master.ac_type,
#                 "compressor_technology": (
#                     technical.compressor_technology
#                 ),
#                 "rated_cooling_capacity_w": to_float(
#                     technical.cooling_capacity_w
#                 ),
#                 "rated_input_power_w": to_float(
#                     power.rated_input_power_w
#                 ),
#             }

#             self.stdout.write(
#                 f"{device.ac_id} -> "
#                 f"{master.brand.brand_name} | "
#                 f"{master.model_number} | "
#                 f"{values['capacity_ton']} Ton"
#             )

#             assignments.append((device, values))

#         if not apply_changes:
#             self.stdout.write(
#                 self.style.WARNING(
#                     "\nPREVIEW ONLY: No database changes were made. "
#                     "Use --apply to save these assignments."
#                 )
#             )
#             return

#         updated = 0

#         with transaction.atomic():
#             for device, values in assignments:
#                 for field, value in values.items():
#                     setattr(device, field, value)

#                 device.save()
#                 updated += 1

#         self.stdout.write(
#             self.style.SUCCESS(
#                 f"\nSuccessfully updated {updated} AC devices."
#             )
#         )

"""
Randomly assign AC master models (brand + model + tonnage) to AC devices and
copy every dependent spec from the master data, using the same rules as
ACDeviceSerializer.validate(), so benchmarking/comparison data is consistent.

Examples
--------
# Preview 50 unassigned devices (nothing saved)
python manage.py randomize_ac_master_assignments

# Assign all unassigned devices, random from the whole master catalogue
python manage.py randomize_ac_master_assignments --limit 0 --model-pool-size 0 --apply

# Only simulated devices, only 1.5 ton models, reproducible
python manage.py randomize_ac_master_assignments --simulated-only --tonnage 1.5 --seed 42 --apply

# Re-randomise devices that already have a master model
python manage.py randomize_ac_master_assignments --overwrite --apply

# Don't change the model, just refresh specs from master (after master data was updated)
python manage.py randomize_ac_master_assignments --sync-only --apply
"""
import random
from collections import Counter
from decimal import Decimal

from django.core.management.base import BaseCommand, CommandError
from django.db import transaction

from account.models import ACDevice, ACMasterModel


def to_float(value):
    return float(value) if value is not None else None


def build_values(master):
    """Fields on ACDevice derived from an ACMasterModel (mirrors the serializer)."""
    technical = getattr(master, "technical_specs", None)
    power = getattr(master, "power_specs", None)
    # label_history is Meta-ordered by -label_year; use prefetched list if present
    labels = list(master.label_history.all())
    latest = max(labels, key=lambda l: l.label_year) if labels else None

    compressor = ""
    if technical:
        compressor = technical.compressor_technology or technical.compressor_type or ""
    if not compressor:
        if master.inverter_technology is True:
            compressor = "INVERTER"
        elif master.inverter_technology is False:
            compressor = "NON_INVERTER"

    return {
        "master_model": master,
        "manufacturer": master.brand.manufacturer_name or master.brand.brand_name,
        "model_number": master.model_number,
        "ac_type": master.ac_type,
        "capacity_ton": to_float(technical.capacity_ton) if technical else None,
        "rated_cooling_capacity_w": to_float(technical.cooling_capacity_w) if technical else None,
        "compressor_technology": compressor,
        "rated_input_power_w": to_float(power.rated_input_power_w) if power else None,
        "iseer_rating": to_float(latest.iseer_rating) if latest else None,
        "bee_star_rating": latest.star_rating if latest else None,
        "bee_label_year": latest.label_year if latest else None,
        "annual_energy_consumption_kwh": (
            to_float(latest.annual_energy_consumption_kwh) if latest else None
        ),
    }


class Command(BaseCommand):
    help = (
        "Randomly assign AC master models (brand, model, tonnage) to AC devices and "
        "auto-fill all linked specs (power, ISEER, BEE star, annual energy)."
    )

    def add_arguments(self, parser):
        parser.add_argument("--limit", type=int, default=50,
                            help="Max devices to process. 0 = all. Default 50.")
        parser.add_argument("--model-pool-size", type=int, default=0,
                            help="Randomly pick N master models and use only those. "
                                 "0 = use the whole catalogue (default).")
        parser.add_argument("--tonnage", type=float, default=None,
                            help="Only use master models with this capacity_ton (e.g. 1.5).")
        parser.add_argument("--brand", type=str, default=None,
                            help="Only use this brand (brand_name, case-insensitive).")
        parser.add_argument("--simulated-only", action="store_true",
                            help="Only touch devices with is_simulated=True.")
        parser.add_argument("--overwrite", action="store_true",
                            help="Also re-assign devices that already have a master model.")
        parser.add_argument("--sync-only", action="store_true",
                            help="Keep each device's current master model; just refresh its "
                                 "specs from the master data.")
        parser.add_argument("--seed", type=int, default=None,
                            help="Seed for reproducible randomness.")
        parser.add_argument("--apply", action="store_true",
                            help="Save changes. Without it this is a preview only.")

    def handle(self, *args, **opts):
        limit = opts["limit"]
        pool_size = opts["model_pool_size"]
        if limit < 0 or pool_size < 0:
            raise CommandError("--limit and --model-pool-size cannot be negative.")

        rng = random.Random(opts["seed"])
        sync_only = opts["sync_only"]

        # ---------------- devices ----------------
        devices = ACDevice.objects.select_related("master_model").order_by("ac_id")
        if opts["simulated_only"]:
            devices = devices.filter(is_simulated=True)
        if sync_only:
            devices = devices.filter(master_model__isnull=False)
        elif not opts["overwrite"]:
            devices = devices.filter(master_model__isnull=True)
        devices = list(devices[:limit] if limit else devices)

        if not devices:
            self.stdout.write(self.style.WARNING("No eligible AC devices found."))
            return

        # ---------------- master pool ----------------
        qs = (
            ACMasterModel.objects.filter(
                is_active=True,
                technical_specs__isnull=False,
                power_specs__isnull=False,
            )
            .select_related("brand", "technical_specs", "power_specs")
            .prefetch_related("label_history")
        )
        if opts["tonnage"] is not None:
            qs = qs.filter(technical_specs__capacity_ton=Decimal(str(opts["tonnage"])))
        if opts["brand"]:
            qs = qs.filter(brand__brand_name__iexact=opts["brand"])

        pool = []
        if not sync_only:
            pool = list(qs)
            if not pool:
                raise CommandError(
                    "No active master models with technical + power specs match the filters."
                )
            if pool_size:
                pool = rng.sample(pool, min(pool_size, len(pool)))
            self.stdout.write(f"Master models in random pool: {len(pool)}")

        self.stdout.write(f"Devices to process: {len(devices)}\n")

        # ---------------- build assignments ----------------
        assignments = []
        brand_count = Counter()
        ton_count = Counter()

        if sync_only:
            ids = [d.master_model_id for d in devices]
            masters = {
                m.pk: m
                for m in ACMasterModel.objects.filter(pk__in=ids)
                .select_related("brand", "technical_specs", "power_specs")
                .prefetch_related("label_history")
            }

        for device in devices:
            master = masters[device.master_model_id] if sync_only else rng.choice(pool)
            values = build_values(master)
            assignments.append((device, values))
            brand_count[master.brand.brand_name] += 1
            ton_count[values["capacity_ton"]] += 1
            self.stdout.write(
                f"{device.ac_id} -> {master.brand.brand_name} | {master.model_number} | "
                f"{values['capacity_ton']} Ton | {values['bee_star_rating']}★ | "
                f"ISEER {values['iseer_rating']} | "
                f"{values['annual_energy_consumption_kwh']} kWh/yr"
            )

        self.stdout.write("\nBy brand:   " + ", ".join(f"{b}={n}" for b, n in brand_count.most_common()))
        self.stdout.write("By tonnage: " + ", ".join(f"{t}={n}" for t, n in sorted(ton_count.items(), key=lambda x: (x[0] is None, x[0]))))

        if not opts["apply"]:
            self.stdout.write(self.style.WARNING(
                "\nPREVIEW ONLY: nothing saved. Re-run with --apply to save."
            ))
            return

        # ---------------- save ----------------
        with transaction.atomic():
            for device, values in assignments:
                for field, value in values.items():
                    setattr(device, field, value)
                device.save(update_fields=list(values.keys()) + ["updated_at"])

        self.stdout.write(self.style.SUCCESS(f"\nUpdated {len(assignments)} AC devices."))
