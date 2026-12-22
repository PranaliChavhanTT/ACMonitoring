"""
Fleet comparison: customers / brands / models / branches against each other,
using actual telemetry next to the manufacturer's (AC master) figures.

Only devices returned by accessible_devices(user) are ever used, so nobody sees
data outside their own scope. Customer-wise comparison is for the organization
super admin only.
"""
from datetime import timedelta

from django.db.models import Avg, Count, Q, Sum
from django.utils import timezone
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from .access_scope import accessible_devices
from .models import CustomerDeviceMapping, Role, TelemetryAggregate

PERIOD_DAYS = {"7d": 7, "30d": 30, "90d": 90, "365d": 365}
GROUPS = {"customer", "brand", "model", "branch"}

# A minute counts as "running" only when the AC is really drawing load, so idle
# and switched-off minutes do not pull the averages down.
RUNNING = Q(avg_current__gt=0.5) | Q(avg_power__gt=100)


def _num(value):
    try:
        value = float(value)
    except (TypeError, ValueError):
        return None
    return value if value > 0 else None


def _mean(values):
    values = [v for v in values if v is not None]
    return round(sum(values) / len(values), 3) if values else None


def _compressor(text, inverter_flag=None):
    text = (text or "").lower().replace("-", "").replace("_", "").replace(" ", "")
    if "inverter" in text:
        return "non_inverter" if "noninverter" in text else "inverter"
    if "fixed" in text:
        return "non_inverter"
    if inverter_flag is None:
        return ""
    return "inverter" if inverter_flag else "non_inverter"


def _specs(device):
    """Company figures: value on the device first, otherwise the AC master."""
    model = device.master_model
    tech = getattr(model, "technical_specs", None) if model else None
    power = getattr(model, "power_specs", None) if model else None
    labels = list(model.label_history.all()) if model else []
    labels.sort(key=lambda row: row.label_year, reverse=True)
    label_iseer = next((row.iseer_rating for row in labels if row.iseer_rating), None)

    brand = (model.brand.brand_name if model else device.manufacturer or "").strip()
    model_number = (model.model_number if model else device.model_number or "").strip()
    return {
        "brand": brand,
        "model": model_number,
        "ac_type": (device.ac_type or (model.ac_type if model else "") or "").strip(),
        "compressor": _compressor(
            device.compressor_technology or (tech.compressor_technology if tech else ""),
            model.inverter_technology if model else None,
        ),
        "ton": _num(device.capacity_ton) or _num(tech.capacity_ton if tech else None),
        "rated_current_a": _num(tech.operating_current_a if tech else None),
        "rated_power_w": _num(device.rated_input_power_w)
        or _num(power.rated_input_power_w if power else None),
        "iseer": _num(device.iseer_rating) or _num(label_iseer),
    }


def _customers_by_device(devices):
    """Same rule as device_customer(), but with one query for all devices."""
    result = {}
    mappings = (
        CustomerDeviceMapping.objects.select_related("customer")
        .filter(device__in=[d.pk for d in devices], is_active=True)
        .order_by("-updated_at")
    )
    for mapping in mappings:
        result.setdefault(mapping.device_id, mapping.customer)
    for device in devices:
        if device.pk in result:
            continue
        branch = device.branch or (device.site.branch if device.site else None)
        result[device.pk] = branch.customer if branch else None
    return result


def _telemetry(ac_ids, start, end):
    rows = (
        TelemetryAggregate.objects.filter(
            device_id__in=ac_ids, interval_seconds=60,
            bucket_start__gte=start, bucket_start__lte=end,
        )
        .values("device_id")
        .annotate(
            samples=Count("id"),
            running_minutes=Count("id", filter=RUNNING),
            current_a=Avg("avg_current", filter=RUNNING),
            power_w=Avg("avg_power", filter=RUNNING),
            energy_wh=Sum("energy_delta"),
            alarm_minutes=Count("id", filter=Q(latest_alarm_status__gt=0)),
        )
        .order_by()
    )
    return {row["device_id"]: row for row in rows}


def _device_result(device, specs, row):
    current = _num(row.get("current_a"))
    power = _num(row.get("power_w"))
    hours = (row.get("running_minutes") or 0) / 60
    kwh = (row.get("energy_wh") or 0) / 1000
    ton = specs["ton"]

    # Actual load against the company rating: current if the master has a rated
    # current, otherwise power against rated input power.
    load_pct = basis = None
    if current and specs["rated_current_a"]:
        load_pct, basis = current / specs["rated_current_a"] * 100, "current"
    elif power and specs["rated_power_w"]:
        load_pct, basis = power / specs["rated_power_w"] * 100, "power"

    return {
        "ac_id": device.ac_id,
        "name": device.device_name or device.ac_id,
        "brand": specs["brand"],
        "model": specs["model"],
        "ton": ton,
        "has_data": hours > 0,
        "current_a": current,
        "current_per_ton": current / ton if current and ton else None,
        "power_w": power,
        "rated_current_a": specs["rated_current_a"],
        "rated_power_w": specs["rated_power_w"],
        "load_pct": load_pct,
        "load_basis": basis,
        "iseer": specs["iseer"],
        "running_hours": round(hours, 2),
        "energy_kwh": round(kwh, 3),
        "kwh_per_ton_hour": kwh / (hours * ton) if hours and kwh > 0 and ton else None,
        "alarm": bool(row.get("alarm_minutes")),
    }


def _summarise(label, members):
    with_data = [m for m in members if m["has_data"]]
    group = {
        "label": label,
        "device_count": len(members),
        "data_count": len(with_data),
        "rated_count": sum(1 for m in with_data if m["load_pct"] is not None),
        "running_hours": round(sum(m["running_hours"] for m in with_data), 1),
        "energy_kwh": round(sum(m["energy_kwh"] for m in with_data), 2),
        "alarm_count": sum(1 for m in with_data if m["alarm"]),
        # Company ratings describe the hardware, so they do not need telemetry.
        "rated_current_a": _mean(m["rated_current_a"] for m in members),
        "rated_power_w": _mean(m["rated_power_w"] for m in members),
        "iseer": _mean(m["iseer"] for m in members),
        "devices": members,
    }
    # Each AC has equal weight, however long it was running.
    for key in ("current_a", "current_per_ton", "power_w", "load_pct", "kwh_per_ton_hour"):
        group[key] = _mean(m[key] for m in with_data)
    return group


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def anonymous_ac_benchmarks(request):
    """GET /analytics/benchmarks/ (name kept so existing imports still work)."""
    params = request.query_params
    is_admin = request.user.role == Role.ORG_SUPER_ADMIN
    group_by = params.get("group_by") or ("customer" if is_admin else "brand")
    period = params.get("period", "30d")
    capacity = params.get("capacity", "all")
    ac_type = params.get("ac_type", "all").lower()
    compressor = params.get("compressor", "all").lower()
    customer_id = params.get("customer", "all")
    brand_filter = params.get("brand", "all").casefold()

    if group_by not in GROUPS:
        return Response({"detail": "Unsupported comparison type."}, status=400)
    if period not in PERIOD_DAYS:
        return Response({"detail": "Unsupported period."}, status=400)
    if group_by == "customer" and not is_admin:
        return Response({"detail": "Customer comparison is only for the organization admin."}, status=403)

    low = high = None
    if capacity != "all":
        try:
            if capacity.endswith("+"):
                low = float(capacity[:-1])
            else:
                low, high = (float(v) for v in capacity.split("-", 1))
        except ValueError:
            return Response({"detail": "Invalid capacity filter."}, status=400)

    devices = list(
        accessible_devices(request.user)
        .select_related(
            "branch__customer", "site__branch__customer", "master_model__brand",
            "master_model__technical_specs", "master_model__power_specs",
        )
        .prefetch_related("master_model__label_history")
    )
    customers = _customers_by_device(devices)
    specs = {d.pk: _specs(d) for d in devices}

    customer_options = sorted(
        {(str(c.pk), c.company) for c in customers.values() if c}, key=lambda c: c[1].lower()
    ) if is_admin else []
    brand_options = sorted(
        {s["brand"].casefold(): s["brand"] for s in specs.values() if s["brand"]}.values(),
        key=str.casefold,
    )

    selected = []
    for device in devices:
        s, customer = specs[device.pk], customers.get(device.pk)
        if is_admin and customer_id != "all" and (not customer or str(customer.pk) != customer_id):
            continue
        if brand_filter != "all" and s["brand"].casefold() != brand_filter:
            continue
        if ac_type != "all" and not s["ac_type"].lower().startswith(ac_type[:4]):
            continue
        if compressor != "all" and s["compressor"] != compressor:
            continue
        if low is not None and (s["ton"] is None or s["ton"] < low or (high is not None and s["ton"] > high)):
            continue
        selected.append(device)

    now = timezone.now()
    telemetry = _telemetry([d.ac_id for d in selected], now - timedelta(days=PERIOD_DAYS[period]), now)

    groups = {}
    for device in selected:
        s, customer = specs[device.pk], customers.get(device.pk)
        branch = device.branch or (device.site.branch if device.site else None)
        if group_by == "customer":
            key, label = (customer.pk, customer.company) if customer else (None, "Unassigned")
        elif group_by == "branch":
            key, label = (branch.pk, str(getattr(branch, "name", branch))) if branch else (None, "Unassigned")
        elif group_by == "brand":
            key, label = s["brand"].casefold(), s["brand"] or "Brand not set"
        else:
            key = (s["brand"].casefold(), s["model"].casefold())
            label = f'{s["brand"]} {s["model"]}'.strip() if s["model"] else "Model not set"
        entry = groups.setdefault(key, (label, []))
        entry[1].append(_device_result(device, s, telemetry.get(device.ac_id, {})))

    return Response({
        "results": [_summarise(label, members) for label, members in groups.values()],
        "viewer_role": request.user.role,
        "group_by": group_by,
        "options": {
            "customers": [{"id": i, "name": n} for i, n in customer_options],
            "brands": brand_options,
        },
        "meta": {
            "generated_at": now.isoformat(),
            "device_count": len(selected),
            "simulated_count": sum(1 for d in selected if d.is_simulated),
        },
    })
