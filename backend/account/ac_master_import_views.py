
import csv
import io
from datetime import date, datetime
from decimal import Decimal, InvalidOperation
from urllib.parse import urlparse

from django.db import transaction
from django.utils import timezone

from openpyxl import load_workbook

from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from .permissions import IsOrgSuperAdmin
from .models import (
    ACBrand,
    ACMasterModel,
    ACOperatingMode,
    ACTechnicalSpecification,
    ACPowerSpecification,
    ACModelLabelHistory,
    ACModelSource,
)


# ============================================================
# IMPORT CONFIGURATION
# ============================================================

MAX_IMPORT_SIZE = 10 * 1024 * 1024

REQUIRED_COLUMNS = {
    "brand_name",
    "model_number",
}

ALLOWED_COLUMNS = {
    "brand_name",
    "manufacturer_name",
    "country_of_origin",
    "official_website",
    "model_number",
    "model_name",
    "ac_type",
    "launch_year",
    "availability_start_year",
    "availability_end_year",
    "inverter_technology",
    "operating_modes",
    "capacity_ton",
    "cooling_capacity_w",
    "min_cooling_capacity_w",
    "max_cooling_capacity_w",
    "refrigerant",
    "max_ambient_temperature_c",
    "operating_current_a",
    "compressor_type",
    "compressor_technology",
    "rated_input_power_w",
    "min_input_power_w",
    "max_input_power_w",
    "rated_voltage_v",
    "min_voltage_v",
    "max_voltage_v",
    "frequency_hz",
    "power_factor",
    "label_year",
    "star_rating",
    "iseer_rating",
    "annual_energy_consumption_kwh",
    "valid_from",
    "valid_to",
    "bee_registration_number",
    "source_type",
    "source_url",
}

DECIMAL_FIELDS = {
    "capacity_ton",
    "cooling_capacity_w",
    "min_cooling_capacity_w",
    "max_cooling_capacity_w",
    "max_ambient_temperature_c",
    "operating_current_a",
    "rated_input_power_w",
    "min_input_power_w",
    "max_input_power_w",
    "rated_voltage_v",
    "min_voltage_v",
    "max_voltage_v",
    "frequency_hz",
    "power_factor",
    "iseer_rating",
    "annual_energy_consumption_kwh",
}

YEAR_FIELDS = {
    "launch_year",
    "availability_start_year",
    "availability_end_year",
    "label_year",
}

TECHNICAL_FIELDS = {
    "capacity_ton",
    "cooling_capacity_w",
    "min_cooling_capacity_w",
    "max_cooling_capacity_w",
    "refrigerant",
    "max_ambient_temperature_c",
    "operating_current_a",
    "compressor_type",
    "compressor_technology",
}

POWER_FIELDS = {
    "rated_input_power_w",
    "min_input_power_w",
    "max_input_power_w",
    "rated_voltage_v",
    "min_voltage_v",
    "max_voltage_v",
    "frequency_hz",
    "power_factor",
}

LABEL_FIELDS = {
    "star_rating",
    "iseer_rating",
    "annual_energy_consumption_kwh",
    "valid_from",
    "valid_to",
    "bee_registration_number",
}


# ============================================================
# COMMON HELPERS
# ============================================================

def normalize_header(value):
    return (
        str(value or "")
        .strip()
        .lower()
        .replace(" ", "_")
        .replace("-", "_")
    )


def clean_value(value):
    if value is None:
        return ""

    return str(value).strip()


def parse_boolean(value):
    if value is None or clean_value(value) == "":
        return None

    value = clean_value(value).lower()

    if value in {"true", "yes", "1", "y"}:
        return True

    if value in {"false", "no", "0", "n"}:
        return False

    raise ValueError("Must be TRUE or FALSE.")


def parse_decimal(value, field_name, errors):
    if value is None or clean_value(value) == "":
        return None

    try:
        number = Decimal(str(value).strip())

        if not number.is_finite():
            raise ValueError

        if number < 0:
            raise ValueError

        return number

    except (InvalidOperation, ValueError):
        errors.append(
            f"{field_name}: Invalid or negative numeric value."
        )

        return None


def parse_integer(value, field_name, errors):
    if value is None or clean_value(value) == "":
        return None

    try:
        number = Decimal(str(value).strip())

        if not number.is_finite() or number != number.to_integral_value():
            raise ValueError

        number = int(number)

        if field_name in YEAR_FIELDS and not 1900 <= number <= 2100:
            raise ValueError

        return number

    except (InvalidOperation, ValueError):
        errors.append(f"{field_name}: Invalid integer/year.")

        return None


def parse_date(value, field_name, errors):
    if value is None or clean_value(value) == "":
        return None

    if isinstance(value, datetime):
        return value.date()

    if isinstance(value, date):
        return value

    try:
        return date.fromisoformat(str(value).strip())

    except ValueError:
        errors.append(
            f"{field_name}: Use YYYY-MM-DD date format."
        )

        return None


def read_import_file(uploaded_file):
    filename = uploaded_file.name.lower()

    if not filename.endswith((".xlsx", ".csv")):
        raise ValueError("Only XLSX and CSV files are supported.")

    if uploaded_file.size > MAX_IMPORT_SIZE:
        raise ValueError("Maximum upload size is 10 MB.")

    content = uploaded_file.read()

    if not content:
        raise ValueError("Uploaded file is empty.")

    if filename.endswith(".csv"):
        try:
            decoded = content.decode("utf-8-sig")
        except UnicodeDecodeError:
            raise ValueError("CSV must use UTF-8 encoding.")

        rows = list(csv.reader(io.StringIO(decoded)))

    else:
        workbook = load_workbook(
            io.BytesIO(content),
            read_only=True,
            data_only=True
        )

        worksheet = workbook.active
        rows = list(worksheet.iter_rows(values_only=True))

        workbook.close()

    if not rows:
        raise ValueError("No records found in the uploaded file.")

    return rows


# ============================================================
# ROW VALIDATION
# ============================================================

def parse_import_rows(rows):
    headers = [normalize_header(value) for value in rows[0]]

    if len(headers) != len(set(headers)):
        raise ValueError("Duplicate column headers found.")

    header_set = set(headers)

    missing = REQUIRED_COLUMNS - header_set
    unsupported = header_set - ALLOWED_COLUMNS - {""}

    if missing:
        raise ValueError(
            "Missing required columns: " + ", ".join(sorted(missing))
        )

    if unsupported:
        raise ValueError(
            "Unsupported columns: " + ", ".join(sorted(unsupported))
        )

    records = []
    seen_models = set()

    for row_number, values in enumerate(rows[1:], start=2):

        row = {
            header: values[index] if index < len(values) else None
            for index, header in enumerate(headers)
            if header
        }

        if not any(clean_value(value) for value in row.values()):
            continue

        errors = []

        brand_name = clean_value(row.get("brand_name"))
        model_number = clean_value(row.get("model_number"))

        if not brand_name:
            errors.append("Brand name is required.")

        if not model_number:
            errors.append("Model number is required.")

        ac_type = clean_value(row.get("ac_type")) or "Split"

        allowed_types = {
            "Split", "Window", "Cassette", "Tower",
            "Portable", "Ductable", "Floor Standing"
        }

        if ac_type not in allowed_types:
            errors.append(f"Invalid AC type: {ac_type}")

        key = (brand_name.casefold(), model_number.casefold())

        if key in seen_models:
            errors.append("Duplicate brand/model in uploaded file.")

        seen_models.add(key)

        payload = {
            "brand_name": brand_name,
            "manufacturer_name": clean_value(
                row.get("manufacturer_name")
            ),
            "country_of_origin": clean_value(
                row.get("country_of_origin")
            ),
            "official_website": clean_value(
                row.get("official_website")
            ),
            "model_number": model_number,
            "model_name": clean_value(row.get("model_name")),
            "ac_type": ac_type,
            "inverter_technology": None,
            "technical": {},
            "power": {},
            "label": {},
            "modes": [],
            "source_url": clean_value(row.get("source_url")),
            "source_type": (
                clean_value(row.get("source_type")).upper() or "OTHER"
            ),
        }

        # Boolean
        try:
            payload["inverter_technology"] = parse_boolean(
                row.get("inverter_technology")
            )
        except ValueError as exc:
            errors.append(f"inverter_technology: {exc}")

        # Years
        for field in YEAR_FIELDS:
            payload[field] = parse_integer(
                row.get(field), field, errors
            )

        # Decimal specifications
        for field in DECIMAL_FIELDS:
            payload["technical" if field in TECHNICAL_FIELDS else
                    "power" if field in POWER_FIELDS else "label"][field] = (
                parse_decimal(row.get(field), field, errors)
            )

        # Text specifications
        for field in (
            "refrigerant",
            "compressor_type",
            "compressor_technology",
        ):
            value = clean_value(row.get(field))

            if field in TECHNICAL_FIELDS:
                payload["technical"][field] = value or None

        # BEE star rating
        payload["label"]["star_rating"] = parse_integer(
            row.get("star_rating"), "star_rating", errors
        )

        if payload["label"]["star_rating"] is not None:
            if not 1 <= payload["label"]["star_rating"] <= 5:
                errors.append("star_rating must be between 1 and 5.")

        # Historical label year
        label_year = payload.get("label_year")

        has_label_data = any(
            row.get(field) not in (None, "")
            for field in LABEL_FIELDS
        )

        if has_label_data and label_year is None:
            errors.append(
                "label_year is required when BEE label data is supplied."
            )

        payload["label"]["valid_from"] = parse_date(
            row.get("valid_from"), "valid_from", errors
        )

        payload["label"]["valid_to"] = parse_date(
            row.get("valid_to"), "valid_to", errors
        )

        if (
            payload["label"]["valid_from"]
            and payload["label"]["valid_to"]
            and payload["label"]["valid_from"] > payload["label"]["valid_to"]
        ):
            errors.append("valid_from cannot be after valid_to.")

        payload["label"]["bee_registration_number"] = clean_value(
            row.get("bee_registration_number")
        )

        # Operating modes
        modes = clean_value(row.get("operating_modes"))

        if modes:
            payload["modes"] = [
                mode.strip()
                for mode in modes.replace(",", ";").split(";")
                if mode.strip()
            ]

        # Source validation
        valid_source_types = {
            "BEE", "MANUFACTURER", "SMARTPRIX", "OTHER"
        }

        if payload["source_type"] not in valid_source_types:
            errors.append("Invalid source_type.")

        if payload["source_url"]:
            parsed_url = urlparse(payload["source_url"])

            if parsed_url.scheme not in {"http", "https"} or not parsed_url.netloc:
                errors.append("source_url must be a valid HTTP/HTTPS URL.")

        # Detect existing records
        existing = None

        if brand_name and model_number:
            brand = ACBrand.objects.filter(
                brand_name__iexact=brand_name
            ).first()

            if brand:
                existing = ACMasterModel.objects.filter(
                    brand=brand,
                    model_number__iexact=model_number
                ).first()

        records.append({
            "row_number": row_number,
            "payload": payload,
            "errors": errors,
            "action": "UPDATE" if existing else "CREATE",
        })

    if not records:
        raise ValueError("No data rows found.")

    return records


# ============================================================
# SAVE VALIDATED RECORDS
# ============================================================

def save_import_records(records):

    created_count = 0
    updated_count = 0

    for record in records:
        payload = record["payload"]

        brand, brand_created = ACBrand.objects.get_or_create(
            brand_name__iexact=payload["brand_name"],
            defaults={
                "brand_name": payload["brand_name"],
                "manufacturer_name": payload["manufacturer_name"],
                "country_of_origin": payload["country_of_origin"],
                "official_website": payload["official_website"],
            }
        )

        brand_defaults = {}

        for field in (
            "manufacturer_name",
            "country_of_origin",
            "official_website",
        ):
            if payload[field]:
                brand_defaults[field] = payload[field]

        if brand_defaults:
            for field, value in brand_defaults.items():
                setattr(brand, field, value)
            brand.save(update_fields=list(brand_defaults.keys()))

        model = ACMasterModel.objects.filter(
            brand=brand,
            model_number__iexact=payload["model_number"]
        ).first()

        model_created = model is None

        model_defaults = {
            "ac_type": payload["ac_type"],
        }

        for field in (
            "model_name",
            "launch_year",
            "availability_start_year",
            "availability_end_year",
            "inverter_technology",
        ):
            value = payload.get(field)

            if value is not None and value != "":
                model_defaults[field] = value

        if model_created:
            model = ACMasterModel.objects.create(
                brand=brand,
                model_number=payload["model_number"],
                **model_defaults
            )
        else:
            for field, value in model_defaults.items():
                setattr(model, field, value)

            model.save()

        if model_created:
            created_count += 1
        else:
            updated_count += 1

        # Technical specifications
        technical_defaults = {
            key: value
            for key, value in payload["technical"].items()
            if value is not None and value != ""
        }

        if technical_defaults:
            ACTechnicalSpecification.objects.update_or_create(
                model=model,
                defaults=technical_defaults
            )

        # Power specifications
        power_defaults = {
            key: value
            for key, value in payload["power"].items()
            if value is not None and value != ""
        }

        if power_defaults:
            ACPowerSpecification.objects.update_or_create(
                model=model,
                defaults=power_defaults
            )

        # Operating modes
        if payload["modes"]:
            mode_objects = []

            for mode_name in payload["modes"]:
                mode, _ = ACOperatingMode.objects.get_or_create(
                    mode_name__iexact=mode_name,
                    defaults={"mode_name": mode_name}
                )

                mode_objects.append(mode)

            model.operating_modes.add(*mode_objects)

        # Historical BEE label
        label_year = payload.get("label_year")

        if label_year is not None:
            label_defaults = {
                key: value
                for key, value in payload["label"].items()
                if value is not None and value != ""
            }

            if label_defaults:
                ACModelLabelHistory.objects.update_or_create(
                    model=model,
                    label_year=label_year,
                    defaults=label_defaults
                )

        # Source
        if payload["source_url"]:
            ACModelSource.objects.get_or_create(
                model=model,
                source_url=payload["source_url"],
                specification_field="MODEL_RECORD",
                defaults={
                    "source_type": payload["source_type"],
                    "source_value": "Imported through AC Master import",
                    "verification_status": "PENDING",
                    "notes": "Imported from Excel/CSV."
                }
            )

    return {
        "created": created_count,
        "updated": updated_count,
    }


# ============================================================
# IMPORT API
# ============================================================

class ACMasterImportView(APIView):

    permission_classes = [IsAuthenticated, IsOrgSuperAdmin]

    def post(self, request):

        uploaded_file = request.FILES.get("file")

        if not uploaded_file:
            return Response(
                {"error": "Please upload an Excel or CSV file."},
                status=status.HTTP_400_BAD_REQUEST
            )

        try:
            rows = read_import_file(uploaded_file)
            records = parse_import_rows(rows)

        except ValueError as exc:
            return Response(
                {"error": str(exc)},
                status=status.HTTP_400_BAD_REQUEST
            )

        valid_records = [
            item for item in records if not item["errors"]
        ]

        invalid_records = [
            item for item in records if item["errors"]
        ]

        preview = [
            {
                "row": item["row_number"],
                "brand": item["payload"]["brand_name"],
                "model": item["payload"]["model_number"],
                "action": item["action"],
                "errors": item["errors"],
            }
            for item in records
        ]

        confirm = str(
            request.data.get("confirm", "false")
        ).lower() == "true"

        # Stage 1: Preview only
        if not confirm:
            return Response({
                "status": "preview",
                "total_rows": len(records),
                "valid_rows": len(valid_records),
                "invalid_rows": len(invalid_records),
                "preview": preview,
                "message": (
                    "Review the records and confirm the import."
                    if not invalid_records
                    else "Correct invalid rows before confirming."
                ),
            }, status=status.HTTP_200_OK)

        # Stage 2: Confirm and save
        if invalid_records:
            return Response({
                "error": "Import contains invalid rows.",
                "invalid_rows": len(invalid_records),
                "preview": preview,
            }, status=status.HTTP_400_BAD_REQUEST)

        try:
            with transaction.atomic():
                result = save_import_records(valid_records)

        except Exception as exc:
            return Response({
                "error": "Import failed. No records were committed.",
                "details": str(exc),
            }, status=status.HTTP_400_BAD_REQUEST)

        return Response({
            "status": "success",
            "total_rows": len(records),
            "created": result["created"],
            "updated": result["updated"],
            "message": "AC Master records imported successfully.",
        }, status=status.HTTP_200_OK)
