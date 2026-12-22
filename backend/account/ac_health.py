
# # backend/account/ac_health.py

# from datetime import timedelta

# from django.conf import settings
# from django.db.models import Avg
# from django.utils import timezone

# from .models import TelemetryAggregate


# def number(value):
#     if value is None or value == "":
#         return None

#     try:
#         result = float(value)
#         return result if result == result and abs(result) != float("inf") else None
#     except (TypeError, ValueError):
#         return None


# def get_score_for_deviation(ratio):
#     """
#     Starter deviation scoring.
#     Ratio = actual / rated reference.
#     These are investigation thresholds, not manufacturer fault limits.
#     """
#     if ratio <= 1.10:
#         return 100

#     if ratio <= 1.25:
#         return 70

#     if ratio <= 1.50:
#         return 40

#     return 10


# def get_health_status(score, maintenance_due=False, alarm_reported=False):
#     if maintenance_due:
#         return "Maintenance Required"

#     if alarm_reported:
#         return "Abnormal"

#     if score >= 85:
#         return "Healthy"

#     if score >= 70:
#         return "Normal"

#     if score >= 40:
#         return "Abnormal"

#     return "Maintenance Required"


# def get_recent_operating_averages(device):
#     """
#     Use the recent 15-minute aggregate readings.
#     Prefer readings while the AC relay is ON.
#     """

#     start = timezone.now() - timedelta(minutes=15)

#     rows = TelemetryAggregate.objects.filter(
#         device_id=device.ac_id,
#         interval_seconds=60,
#         bucket_start__gte=start,
#         latest_relay=1,
#     )

#     return rows.aggregate(
#         avg_voltage=Avg("avg_voltage"),
#         avg_current=Avg("avg_current"),
#         avg_power=Avg("avg_power"),
#         avg_power_factor=Avg("latest_power_factor"),
#         avg_frequency=Avg("latest_frequency"),
#     )


# def calculate_ac_health(device):
#     """
#     Calculate health using:
#     1. AC Master specifications
#     2. Latest telemetry
#     3. Recent operating averages
#     4. Maintenance information

#     Missing data is excluded from the score.
#     """

#     try:
#         telemetry = device.latest_telemetry
#     except Exception:
#         telemetry = None

#     if telemetry is None:
#         return {
#             "ac_id": device.ac_id,
#             "health_score": None,
#             "health_status": "Offline / Unknown",
#             "data_available": False,
#             "score_coverage_percent": 0,
#             "reasons": ["No telemetry snapshot available."],
#             "components": {},
#         }

#     stale_seconds = int(
#         getattr(settings, "AC_HEALTH_TELEMETRY_STALE_SECONDS", 120)
#     )

#     age = (
#         timezone.now() - telemetry.device_timestamp
#     ).total_seconds()

#     if age > stale_seconds:
#         return {
#             "ac_id": device.ac_id,
#             "health_score": None,
#             "health_status": "Offline / Unknown",
#             "data_available": False,
#             "score_coverage_percent": 0,
#             "last_seen": telemetry.device_timestamp.isoformat(),
#             "reasons": ["Telemetry is stale. Health cannot be reliably assessed."],
#             "components": {},
#         }

#     master = device.master_model

#     technical = (
#         getattr(master, "technical_specs", None)
#         if master else None
#     )

#     power_specs = (
#         getattr(master, "power_specs", None)
#         if master else None
#     )

#     latest = {
#         "voltage": number(telemetry.voltage),
#         "current": number(telemetry.current),
#         "power": number(telemetry.active_power),
#         "power_factor": number(telemetry.power_factor),
#         "frequency": number(telemetry.frequency),
#     }

#     recent = get_recent_operating_averages(device)

#     # Prefer recent operating averages for current and power.
#     actual = {
#         "voltage": number(recent["avg_voltage"]) or latest["voltage"],
#         "current": number(recent["avg_current"]) or latest["current"],
#         "power": number(recent["avg_power"]) or latest["power"],
#         "power_factor": (
#             number(recent["avg_power_factor"])
#             if recent["avg_power_factor"] is not None
#             else latest["power_factor"]
#         ),
#         "frequency": (
#             number(recent["avg_frequency"])
#             if recent["avg_frequency"] is not None
#             else latest["frequency"]
#         ),
#     }

#     components = {}
#     reasons = []

#     def add_component(name, score, weight, message, value=None):
#         components[name] = {
#             "score": round(score, 1),
#             "weight": weight,
#             "actual": value,
#             "finding": message,
#         }

#     if message and score < 100:
#         reasons.append(message)

#     components = {}
#     reasons = []

#     def add_component(name, score, weight, message, value=None):
#         components[name] = {
#             "score": round(score, 1),
#             "weight": weight,
#             "actual": value,
#             "finding": message,
#         }

#         if message and score < 100:
#             reasons.append(message)

#         components = {}
#         reasons = []

#     # --------------------------------------------------
#     # 1. VOLTAGE HEALTH - 25%
#     # --------------------------------------------------

#     voltage = actual["voltage"]

#     if voltage is not None and power_specs:
#         minimum = number(power_specs.min_voltage_v)
#         maximum = number(power_specs.max_voltage_v)
#         rated = number(power_specs.rated_voltage_v)

#         if minimum is None and maximum is None and rated:
#             # Configurable fallback around rated voltage.
#             tolerance = float(
#                 getattr(settings, "AC_HEALTH_VOLTAGE_TOLERANCE_PERCENT", 10)
#             ) / 100

#             minimum = rated * (1 - tolerance)
#             maximum = rated * (1 + tolerance)

#         if minimum is not None or maximum is not None:
#             low = minimum if minimum is not None else float("-inf")
#             high = maximum if maximum is not None else float("inf")

#             if low <= voltage <= high:
#                 add_component(
#                     "voltage", 100, 25,
#                     "Voltage is within the model's supported range.",
#                     voltage,
#                 )
#             else:
#                 boundary = low if voltage < low else high
#                 deviation = abs(voltage - boundary) / max(abs(boundary), 1)

#                 score = 70 if deviation <= 0.05 else 35

#                 add_component(
#                     "voltage", score, 25,
#                     f"Voltage deviation detected: {voltage:.1f} V. "
#                     f"Model range: {minimum or 'not specified'}–"
#                     f"{maximum or 'not specified'} V.",
#                     voltage,
#                 )

#     # --------------------------------------------------
#     # 2. CURRENT HEALTH - 20%
#     # --------------------------------------------------

#     rated_current = (
#         number(technical.operating_current_a)
#         if technical else None
#     )

#     # if actual["current"] is not None and rated_current and rated_current > 0:
#     if (
#         telemetry.relay == 1
#         and actual["current"] is not None
#         and rated_current
#         and rated_current > 0
#     ):
#         ratio = actual["current"] / rated_current
#         score = get_score_for_deviation(ratio)

#         message = (
#             "Current is within the expected model reference."
#             if ratio <= 1.10 else
#             f"Current is {ratio:.2f}x the rated reference. "
#             "Investigate if the deviation persists under comparable load."
#         )

#         add_component(
#             "current", score, 20, message, actual["current"]
#         )

#     # --------------------------------------------------
#     # 3. POWER HEALTH - 20%
#     # --------------------------------------------------

#     rated_power = (
#         number(power_specs.rated_input_power_w)
#         if power_specs else None
#     )

#     if actual["power"] is not None and rated_power and rated_power > 0:
#         ratio = actual["power"] / rated_power
#         score = get_score_for_deviation(ratio)

#         maximum_power = (
#             number(power_specs.max_input_power_w)
#             if power_specs else None
#         )

#         if maximum_power and actual["power"] > maximum_power:
#             score = min(score, 35)
#             message = (
#                 f"Actual power {actual['power']:.1f} W exceeds "
#                 f"model maximum input power {maximum_power:.1f} W."
#             )
#         else:
#             message = (
#                 "Power is within the expected rated reference."
#                 if ratio <= 1.10 else
#                 f"Power is {ratio:.2f}x rated input power. "
#                 "Investigate sustained deviation."
#             )

#         add_component(
#             "power", score, 20, message, actual["power"]
#         )

#     # --------------------------------------------------
#     # 4. POWER FACTOR - 10%
#     # --------------------------------------------------

#     reference_pf = (
#         number(power_specs.power_factor)
#         if power_specs else None
#     )

#     pf = actual["power_factor"]

#     if pf is not None and reference_pf is not None and latest["current"] is not None and latest["current"] > 0.2:
#         if pf >= reference_pf - 0.05:
#             score = 100
#             message = "Power factor is near the model reference."
#         elif pf >= reference_pf - 0.15:
#             score = 70
#             message = "Power factor is below the model reference."
#         else:
#             score = 35
#             message = "Significant power factor deviation detected."

#         add_component(
#             "power_factor", score, 10, message, pf
#         )

#     # --------------------------------------------------
#     # 5. FREQUENCY - 10%
#     # --------------------------------------------------

#     reference_frequency = (
#         number(power_specs.frequency_hz)
#         if power_specs else None
#     )

#     frequency = actual["frequency"]

#     if frequency is not None and reference_frequency is not None:
#         difference = abs(frequency - reference_frequency)

#         score = (
#             100 if difference <= 1
#             else 70 if difference <= 2
#             else 35
#         )

#         message = (
#             "Frequency is close to the model reference."
#             if difference <= 1 else
#             f"Frequency deviation: {frequency:.2f} Hz. "
#             f"Model reference: {reference_frequency:.2f} Hz."
#         )

#         add_component(
#             "frequency", score, 10, message, frequency
#         )

#     # --------------------------------------------------
#     # 6. MAINTENANCE - 15%
#     # --------------------------------------------------

#     interval_days = getattr(
#         settings, "AC_MAINTENANCE_INTERVAL_DAYS", None
#     )

#     maintenance_due = False

#     if interval_days and int(interval_days) > 0:
#         reference_date = (
#             device.last_maintenance_date
#             or device.installation_date
#         )

#         if reference_date:
#             days_since = (
#                 timezone.localdate() - reference_date
#             ).days

#             overdue_days = days_since - int(interval_days)

#             if overdue_days <= 0:
#                 score = 100
#                 message = "Maintenance is within the configured interval."
#             elif overdue_days <= 30:
#                 score = 70
#                 maintenance_due = True
#                 message = f"Maintenance is overdue by {overdue_days} days."
#             else:
#                 score = 30
#                 maintenance_due = True
#                 message = f"Maintenance is overdue by {overdue_days} days."

#             add_component(
#                 "maintenance", score, 15, message, days_since
#             )

#     # --------------------------------------------------
#     # FINAL SCORE
#     # --------------------------------------------------

#     total_weight = sum(
#         component["weight"]
#         for component in components.values()
#     )

#     weighted_score = sum(
#         component["score"] * component["weight"]
#         for component in components.values()
#     )

#     health_score = (
#         round(weighted_score / total_weight)
#         if total_weight else None
#     )

#     alarm = int(telemetry.alarm_status or 0)
#     alarm_reported = alarm != 0

#     if alarm_reported:
#         reasons.append(
#             f"Controller alarm reported: code {alarm}. "
#             "Check the controller's alarm-code definition."
#         )

#     health_status = (
#         get_health_status(
#             health_score,
#             maintenance_due=maintenance_due,
#             alarm_reported=alarm_reported,
#         )
#         if health_score is not None else "Insufficient Data"
#     )

#     return {
#         "ac_id": device.ac_id,
#         "device_name": device.device_name,
#         "master_model_id": device.master_model_id,
#         "brand": master.brand.brand_name if master else None,
#         "model": master.model_number if master else None,
#         "health_score": health_score,
#         "health_status": health_status,
#         "data_available": True,
#         "score_coverage_percent": round(total_weight),
#         "maintenance_due": maintenance_due,
#         "alarm_reported": alarm_reported,
#         "alarm_code": alarm,
#         "last_seen": telemetry.device_timestamp.isoformat(),
#         "actual_values": actual,
#         "rated_values": {
#             "current": rated_current,
#             "power": rated_power,
#             "voltage_min": number(power_specs.min_voltage_v) if power_specs else None,
#             "voltage_max": number(power_specs.max_voltage_v) if power_specs else None,
#             "power_factor": reference_pf,
#             "frequency": reference_frequency,
#         },
#         "components": components,
#         "reasons": reasons,
#     }



from datetime import timedelta

from django.conf import settings
from django.db.models import Avg
from django.utils import timezone

from .models import TelemetryAggregate


def number(value):
    if value is None or value == "":
        return None

    try:
        result = float(value)
        return result if result == result and abs(result) != float("inf") else None
    except (TypeError, ValueError):
        return None


def get_score_for_deviation(ratio):
    """
    Starter deviation scoring.
    Ratio = actual / rated reference.
    These are investigation thresholds, not manufacturer fault limits.
    """
    if ratio <= 1.10:
        return 100
    if ratio <= 1.25:
        return 70
    if ratio <= 1.50:
        return 40
    return 10


def get_health_status(score, maintenance_due=False, alarm_reported=False):
    if maintenance_due:
        return "Maintenance Required"

    if alarm_reported:
        return "Abnormal"

    if score >= 85:
        return "Healthy"

    if score >= 70:
        return "Normal"

    if score >= 40:
        return "Abnormal"

    return "Maintenance Required"


def get_recent_operating_averages(device):
    """
    Use the recent 15-minute aggregate readings.
    Prefer readings while the AC relay is ON.
    """
    start = timezone.now() - timedelta(minutes=15)

    rows = TelemetryAggregate.objects.filter(
        device_id=device.ac_id,
        interval_seconds=60,
        bucket_start__gte=start,
        latest_relay=1,
    )

    return rows.aggregate(
        avg_voltage=Avg("avg_voltage"),
        avg_current=Avg("avg_current"),
        avg_power=Avg("avg_power"),
        avg_power_factor=Avg("latest_power_factor"),
        avg_frequency=Avg("latest_frequency"),
    )


def calculate_ac_health(device):
    """
    Calculate health using:
    1. AC Master specifications
    2. Latest telemetry
    3. Recent operating averages
    4. Maintenance information

    Missing data is excluded from the score.
    """

    try:
        telemetry = device.latest_telemetry
    except Exception:
        telemetry = None

    if telemetry is None:
        return {
            "ac_id": device.ac_id,
            "health_score": None,
            "health_status": "Offline / Unknown",
            "data_available": False,
            "score_coverage_percent": 0,
            "reasons": ["No telemetry snapshot available."],
            "components": {},
        }

    stale_seconds = int(
        getattr(settings, "AC_HEALTH_TELEMETRY_STALE_SECONDS", 120)
    )

    age = (
        timezone.now() - telemetry.device_timestamp
    ).total_seconds()

    if age > stale_seconds:
        return {
            "ac_id": device.ac_id,
            "health_score": None,
            "health_status": "Offline / Unknown",
            "data_available": False,
            "score_coverage_percent": 0,
            "last_seen": telemetry.device_timestamp.isoformat(),
            "reasons": [
                "Telemetry is stale. Health cannot be reliably assessed."
            ],
            "components": {},
        }

    master = device.master_model

    technical = (
        getattr(master, "technical_specs", None)
        if master else None
    )

    power_specs = (
        getattr(master, "power_specs", None)
        if master else None
    )

    latest = {
        "voltage": number(telemetry.voltage),
        "current": number(telemetry.current),
        "power": number(telemetry.active_power),
        "power_factor": number(telemetry.power_factor),
        "frequency": number(telemetry.frequency),
    }

    recent = get_recent_operating_averages(device)

    # Prefer recent operating averages for current and power.
    actual = {
        "voltage": number(recent["avg_voltage"]) or latest["voltage"],
        "current": number(recent["avg_current"]) or latest["current"],
        "power": number(recent["avg_power"]) or latest["power"],
        "power_factor": (
            number(recent["avg_power_factor"])
            if recent["avg_power_factor"] is not None
            else latest["power_factor"]
        ),
        "frequency": (
            number(recent["avg_frequency"])
            if recent["avg_frequency"] is not None
            else latest["frequency"]
        ),
    }

    # Initialize result containers before defining add_component.
    components = {}
    reasons = []

    def add_component(name, score, weight, message, value=None):
        components[name] = {
            "score": round(score, 1),
            "weight": weight,
            "actual": value,
            "finding": message,
        }

        if message and score < 100:
            reasons.append(message)

    # --------------------------------------------------
    # 1. VOLTAGE HEALTH - 25%
    # --------------------------------------------------

    voltage = actual["voltage"]

    if voltage is not None and power_specs:
        minimum = number(power_specs.min_voltage_v)
        maximum = number(power_specs.max_voltage_v)
        rated = number(power_specs.rated_voltage_v)

        if minimum is None and maximum is None and rated:
            tolerance = float(
                getattr(settings, "AC_HEALTH_VOLTAGE_TOLERANCE_PERCENT", 10)
            ) / 100

            minimum = rated * (1 - tolerance)
            maximum = rated * (1 + tolerance)

        if minimum is not None or maximum is not None:
            low = minimum if minimum is not None else float("-inf")
            high = maximum if maximum is not None else float("inf")

            if low <= voltage <= high:
                add_component(
                    "voltage",
                    100,
                    25,
                    "Voltage is within the model's supported range.",
                    voltage,
                )
            else:
                boundary = low if voltage < low else high
                deviation = abs(voltage - boundary) / max(abs(boundary), 1)

                score = 70 if deviation <= 0.05 else 35

                add_component(
                    "voltage",
                    score,
                    25,
                    f"Voltage deviation detected: {voltage:.1f} V. "
                    f"Model range: {minimum or 'not specified'}–"
                    f"{maximum or 'not specified'} V.",
                    voltage,
                )

    # --------------------------------------------------
    # 2. CURRENT HEALTH - 20%
    # --------------------------------------------------

    rated_current = (
        number(technical.operating_current_a)
        if technical else None
    )

    if (
        telemetry.relay == 1
        and actual["current"] is not None
        and rated_current
        and rated_current > 0
    ):
        ratio = actual["current"] / rated_current
        score = get_score_for_deviation(ratio)

        message = (
            "Current is within the expected model reference."
            if ratio <= 1.10
            else (
                f"Current is {ratio:.2f}x the rated reference. "
                "Investigate if the deviation persists under comparable load."
            )
        )

        add_component(
            "current", score, 20, message, actual["current"]
        )

    # --------------------------------------------------
    # 3. POWER HEALTH - 20%
    # --------------------------------------------------

    rated_power = (
        number(power_specs.rated_input_power_w)
        if power_specs else None
    )

    if actual["power"] is not None and rated_power and rated_power > 0:
        ratio = actual["power"] / rated_power
        score = get_score_for_deviation(ratio)

        maximum_power = (
            number(power_specs.max_input_power_w)
            if power_specs else None
        )

        if maximum_power and actual["power"] > maximum_power:
            score = min(score, 35)
            message = (
                f"Actual power {actual['power']:.1f} W exceeds "
                f"model maximum input power {maximum_power:.1f} W."
            )
        else:
            message = (
                "Power is within the expected rated reference."
                if ratio <= 1.10
                else (
                    f"Power is {ratio:.2f}x rated input power. "
                    "Investigate sustained deviation."
                )
            )

        add_component(
            "power", score, 20, message, actual["power"]
        )

    # --------------------------------------------------
    # 4. POWER FACTOR - 10%
    # --------------------------------------------------

    reference_pf = (
        number(power_specs.power_factor)
        if power_specs else None
    )

    pf = actual["power_factor"]

    if (
        pf is not None
        and reference_pf is not None
        and latest["current"] is not None
        and latest["current"] > 0.2
    ):
        if pf >= reference_pf - 0.05:
            score = 100
            message = "Power factor is near the model reference."
        elif pf >= reference_pf - 0.15:
            score = 70
            message = "Power factor is below the model reference."
        else:
            score = 35
            message = "Significant power factor deviation detected."

        add_component(
            "power_factor", score, 10, message, pf
        )

    # --------------------------------------------------
    # 5. FREQUENCY - 10%
    # --------------------------------------------------

    reference_frequency = (
        number(power_specs.frequency_hz)
        if power_specs else None
    )

    frequency = actual["frequency"]

    if frequency is not None and reference_frequency is not None:
        difference = abs(frequency - reference_frequency)

        score = (
            100 if difference <= 1
            else 70 if difference <= 2
            else 35
        )

        message = (
            "Frequency is close to the model reference."
            if difference <= 1
            else (
                f"Frequency deviation: {frequency:.2f} Hz. "
                f"Model reference: {reference_frequency:.2f} Hz."
            )
        )

        add_component(
            "frequency", score, 10, message, frequency
        )

    # --------------------------------------------------
    # 6. MAINTENANCE - 15%
    # --------------------------------------------------

    interval_days = getattr(
        settings, "AC_MAINTENANCE_INTERVAL_DAYS", None
    )

    maintenance_due = False

    if interval_days and int(interval_days) > 0:
        reference_date = (
            device.last_maintenance_date
            or device.installation_date
        )

        if reference_date:
            days_since = (
                timezone.localdate() - reference_date
            ).days

            overdue_days = days_since - int(interval_days)

            if overdue_days <= 0:
                score = 100
                message = "Maintenance is within the configured interval."
            elif overdue_days <= 30:
                score = 70
                maintenance_due = True
                message = f"Maintenance is overdue by {overdue_days} days."
            else:
                score = 30
                maintenance_due = True
                message = f"Maintenance is overdue by {overdue_days} days."

            add_component(
                "maintenance", score, 15, message, days_since
            )

    # --------------------------------------------------
    # FINAL SCORE
    # --------------------------------------------------

    total_weight = sum(
        component["weight"]
        for component in components.values()
    )

    weighted_score = sum(
        component["score"] * component["weight"]
        for component in components.values()
    )

    health_score = (
        round(weighted_score / total_weight)
        if total_weight else None
    )

    alarm = int(telemetry.alarm_status or 0)
    alarm_reported = alarm != 0

    if alarm_reported:
        reasons.append(
            f"Controller alarm reported: code {alarm}. "
            "Check the controller's alarm-code definition."
        )

    health_status = (
        get_health_status(
            health_score,
            maintenance_due=maintenance_due,
            alarm_reported=alarm_reported,
        )
        if health_score is not None else "Insufficient Data"
    )

    return {
        "ac_id": device.ac_id,
        "device_name": device.device_name,
        "master_model_id": device.master_model_id,
        "brand": master.brand.brand_name if master else None,
        "model": master.model_number if master else None,
        "health_score": health_score,
        "health_status": health_status,
        "data_available": True,
        "score_coverage_percent": round(total_weight),
        "maintenance_due": maintenance_due,
        "alarm_reported": alarm_reported,
        "alarm_code": alarm,
        "last_seen": telemetry.device_timestamp.isoformat(),
        "actual_values": actual,
        "rated_values": {
            "current": rated_current,
            "power": rated_power,
            "voltage_min": number(power_specs.min_voltage_v) if power_specs else None,
            "voltage_max": number(power_specs.max_voltage_v) if power_specs else None,
            "power_factor": reference_pf,
            "frequency": reference_frequency,
        },
        "components": components,
        "reasons": reasons,
    }
