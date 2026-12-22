
# # # # from calendar import monthrange
# # # # from datetime import datetime, timedelta
# # # # from collections import defaultdict
# # # # from statistics import mean, median

# # # # from django.db.models import Avg, Count, Q, Sum

# # # # from django.utils import timezone
# # # # from rest_framework.decorators import api_view, permission_classes
# # # # from rest_framework.permissions import IsAuthenticated
# # # # from rest_framework.response import Response

# # # # from .models import ACDevice, TelemetryAggregate
# # # # from .access_scope import accessible_devices, device_customer
# # # # from .views import filter_by_location

# # # # PARAMETERS = {
# # # #     "energy": {"unit": "kWh", "kind": "sum", "field": "energy_delta", "scale": 0.001},
# # # #     "power": {"unit": "kW", "kind": "average", "field": "avg_power", "count": "power_sample_count"},
# # # #     "voltage": {"unit": "V", "kind": "average", "field": "avg_voltage", "count": "voltage_sample_count"},
# # # #     "current": {"unit": "A", "kind": "average", "field": "avg_current", "count": "current_sample_count"},
# # # #     "temperature": {"unit": "°C", "kind": "average", "field": "avg_temperature", "count": "temperature_sample_count"},
# # # #     "humidity": {"unit": "%", "kind": "average", "field": "avg_humidity", "count": "humidity_sample_count"},
# # # #     "frequency": {"unit": "Hz", "kind": "latest_average", "field": "latest_frequency"},
# # # #     "power_factor": {"unit": "", "kind": "latest_average", "field": "latest_power_factor"},
# # # # }


# # # # def _period_bounds(granularity, year, month, tz):
# # # #     if granularity == "MONTHLY":
# # # #         start = timezone.make_aware(datetime(year, month, 1), tz)
# # # #         if month == 12:
# # # #             end = timezone.make_aware(datetime(year + 1, 1, 1), tz)
# # # #         else:
# # # #             end = timezone.make_aware(datetime(year, month + 1, 1), tz)
# # # #         previous_year, previous_month = (year - 1, 12) if month == 1 else (year, month - 1)
# # # #         previous_start = timezone.make_aware(datetime(previous_year, previous_month, 1), tz)
# # # #         previous_end = start
# # # #         return start, end, previous_start, previous_end

# # # #     start = timezone.make_aware(datetime(year, 1, 1), tz)
# # # #     end = timezone.make_aware(datetime(year + 1, 1, 1), tz)
# # # #     previous_start = timezone.make_aware(datetime(year - 1, 1, 1), tz)
# # # #     return start, end, previous_start, start


# # # # def _device_location(device):
# # # #     branch = device.branch or (device.site.branch if device.site_id and device.site else None)
# # # #     site = device.site if device.site_id else None
# # # #     result = {
# # # #         "device_name": device.device_name or device.ac_id,
# # # #         "ac_id": device.ac_id,
# # # #         "floor_name": site.floor.name if site and site.floor_id else "",
# # # #         "branch_name": branch.name if branch else "",
# # # #         "state_name": "", "district_name": "", "taluka_name": "", "city_name": "",
# # # #         "zone_name": "", "circle_name": "", "region_name": "", "division_name": "",
# # # #     }
# # # #     if not branch:
# # # #         return result
# # # #     if branch.city_id or branch.taluka_id:
# # # #         taluka = branch.city.taluka if branch.city_id else branch.taluka
# # # #         district = taluka.district if taluka_id_exists(taluka) else None
# # # #         state = district.state if district else None
# # # #         result.update({
# # # #             "city_name": branch.city.name if branch.city_id else "",
# # # #             "taluka_name": taluka.name if taluka else "",
# # # #             "district_name": district.name if district else "",
# # # #             "state_name": state.name if state else "",
# # # #         })
# # # #     elif branch.zone_id:
# # # #         result.update({"zone_name": branch.zone.name})
# # # #     elif branch.circle_id:
# # # #         result.update({"circle_name": branch.circle.name, "zone_name": branch.circle.zone.name})
# # # #     elif branch.region_id:
# # # #         region = branch.region
# # # #         zone = region.zone if region.zone_id else (region.circle.zone if region.circle_id else None)
# # # #         levels = (branch.customer.zonal_hierarchy_config or {}).get("levels", []) if branch.customer_id else []
# # # #         result.update({
# # # #             "region_name": region.name,
# # # #             "circle_name": region.circle.name if "circle" in levels and region.circle_id else "",
# # # #             "zone_name": zone.name if zone else "",
# # # #         })
# # # #     elif branch.division_id:
# # # #         division = branch.division
# # # #         region = division.region if division else None
# # # #         circle = region.circle if region and region.circle_id else None
# # # #         zone = region.zone if region and region.zone_id else (circle.zone if circle else None)
# # # #         levels = (branch.customer.zonal_hierarchy_config or {}).get("levels", []) if branch.customer_id else []
# # # #         result.update({
# # # #             "division_name": division.name if division else "",
# # # #             "region_name": region.name if region and "region" in levels else "",
# # # #             "circle_name": circle.name if circle and "circle" in levels else "",
# # # #             "zone_name": zone.name if zone else "",
# # # #         })
# # # #     return result


# # # # def taluka_id_exists(taluka):
# # # #     return bool(taluka and taluka.district_id)


# # # # def _location_label(location, filters):
# # # #     hierarchy = str(filters.get("hierarchy", "GEOGRAPHICAL")).upper()
# # # #     if hierarchy == "ZONAL":
# # # #         chain = [
# # # #             ("zone", "circle_name", "Zone"),
# # # #             ("circle", "region_name", "Circle"),
# # # #             ("region", "division_name", "Region"),
# # # #             ("division", "branch_name", "Division"),
# # # #             ("branch", "floor_name", "Branch"),
# # # #             ("floor", "device_name", "Floor"),
# # # #         ]
# # # #         default_key = "zone_name"
# # # #     else:
# # # #         chain = [
# # # #             ("state", "district_name", "State"),
# # # #             ("district", "taluka_name", "District"),
# # # #             ("taluka", "branch_name", "Taluka"),
# # # #             ("branch", "floor_name", "Branch"),
# # # #             ("floor", "device_name", "Floor"),
# # # #         ]
# # # #         default_key = "state_name"

# # # #     selected_level = None
# # # #     for filter_key, _, _ in chain:
# # # #         if filters.get(filter_key):
# # # #             selected_level = filter_key
# # # #     if selected_level:
# # # #         next_key = next((field for key, field, _ in chain if key == selected_level), "device_name")
# # # #         label = location.get(next_key)
# # # #         if label:
# # # #             return str(label)
# # # #         if selected_level in ("branch", "floor"):
# # # #             return str(location.get("device_name") or location.get("ac_id") or "Unassigned")
# # # #     return str(location.get(default_key) or location.get("branch_name") or location.get("device_name") or "Unassigned")


# # # # def _row_value(row, parameter, tariff):
# # # #     config = PARAMETERS[parameter]
# # # #     if parameter == "energy_cost":
# # # #         return float(row.get("energy_delta") or 0) * 0.001 * tariff, 1.0
# # # #     if config["kind"] == "sum":
# # # #         return float(row.get(config["field"]) or 0) * config.get("scale", 1), 1.0
# # # #     value = row.get(config["field"])
# # # #     if value is None:
# # # #         return None, 0.0
# # # #     if parameter in ("power", "current") and not row.get("latest_relay"):
# # # #         value = 0.0
# # # #     count_field = config.get("count")
# # # #     if count_field:
# # # #         weight = float(row.get(count_field) or row.get("sample_count") or 1)
# # # #     else:
# # # #         weight = 1.0
# # # #     return float(value), weight


# # # # def _new_accumulator():
# # # #     return {"sum": 0.0, "weight": 0.0, "has": False}


# # # # def _add(acc, value, weight, kind):
# # # #     if value is None:
# # # #         return
# # # #     acc["has"] = True
# # # #     if kind == "sum":
# # # #         acc["sum"] += value
# # # #     else:
# # # #         acc["sum"] += value * weight
# # # #         acc["weight"] += weight


# # # # def _finish(acc, kind):
# # # #     if not acc["has"]:
# # # #         return None
# # # #     if kind == "sum":
# # # #         return acc["sum"]
# # # #     return acc["sum"] / acc["weight"] if acc["weight"] else None


# # # # def _bucket_label(local_dt, granularity):
# # # #     if granularity == "MONTHLY":
# # # #         return local_dt.day, f"{local_dt.day:02d}"
# # # #     return local_dt.month, local_dt.strftime("%b")


# # # # @api_view(["GET"])
# # # # @permission_classes([IsAuthenticated])
# # # # def comparison_analytics(request):
# # # #     """Read-only analytics built from existing 60-second TelemetryAggregate rows."""
# # # #     params = request.query_params
# # # #     parameter = str(params.get("parameter", "energy")).strip().lower()
# # # #     granularity = str(params.get("granularity", "MONTHLY")).strip().upper()
# # # #     if parameter not in (*PARAMETERS.keys(), "energy_cost"):
# # # #         return Response({"status": "error", "message": "Unsupported parameter."}, status=400)
# # # #     if granularity not in ("MONTHLY", "YEARLY"):
# # # #         return Response({"status": "error", "message": "granularity must be MONTHLY or YEARLY."}, status=400)

# # # #     try:
# # # #         year = int(params.get("year"))
# # # #         month = int(params.get("month", timezone.localdate().month))
# # # #         if year < 2000 or year > timezone.localdate().year + 1:
# # # #             raise ValueError
# # # #         if granularity == "MONTHLY" and not 1 <= month <= 12:
# # # #             raise ValueError
# # # #         tariff = float(params.get("tariff_per_kwh", 0) or 0)
# # # #         if parameter == "energy_cost" and tariff <= 0:
# # # #             return Response({"status": "error", "message": "tariff_per_kwh must be greater than zero for energy cost."}, status=400)
# # # #     except (TypeError, ValueError):
# # # #         return Response({"status": "error", "message": "Invalid year, month, or tariff."}, status=400)

# # # #     compare_previous = str(params.get("compare_previous", "true")).lower() in ("1", "true", "yes", "on")
# # # #     tz = timezone.get_current_timezone()
# # # #     current_start, current_end, previous_start, previous_end = _period_bounds(granularity, year, month, tz)

# # # #     # Start with role-scoped registered devices. Never trust browser-provided
# # # #     # device/customer identifiers as an authorization boundary.
# # # #     allowed_ids = list(accessible_devices(request.user).values_list("ac_id", flat=True).distinct())
# # # #     if not allowed_ids:
# # # #         return Response({"status": "success", "meta": {"has_data": False}, "summary": {}, "period_comparison": [], "trend": [], "location_comparison": []})

# # # #     # Apply the exact same location-filter semantics as the existing /api/ac-data/ endpoint.
# # # #     filtered_records = filter_by_location([{"ac_id": ac_id} for ac_id in allowed_ids], request)
# # # #     device_ids = [record["ac_id"] for record in filtered_records]
# # # #     if not device_ids:
# # # #         return Response({"status": "success", "meta": {"has_data": False}, "summary": {}, "period_comparison": [], "trend": [], "location_comparison": []})

# # # #     start = previous_start if compare_previous else current_start
# # # #     rows = list(TelemetryAggregate.objects.filter(
# # # #         interval_seconds=60,
# # # #         device_id__in=device_ids,
# # # #         bucket_start__gte=start,
# # # #         bucket_start__lt=current_end,
# # # #     ).values(
# # # #         "device_id", "bucket_start", "sample_count", "energy_delta", "latest_relay",
# # # #         "avg_power", "power_sample_count", "avg_voltage", "voltage_sample_count",
# # # #         "avg_current", "current_sample_count", "avg_temperature", "temperature_sample_count",
# # # #         "avg_humidity", "humidity_sample_count", "latest_frequency", "latest_power_factor",
# # # #     ).order_by("bucket_start"))

# # # #     devices = ACDevice.objects.filter(ac_id__in=device_ids).select_related(
# # # #         "branch__customer", "branch__city__taluka__district__state",
# # # #         "branch__taluka__district__state", "branch__division__region__circle__zone",
# # # #         "site__branch__city__taluka__district__state", "site__branch__taluka__district__state",
# # # #         "site__branch__division__region__circle__zone", "site__floor",
# # # #     )
# # # #     device_locations = {device.ac_id: _device_location(device) for device in devices}

# # # #     kind = "sum" if parameter in ("energy", "energy_cost") else "average"
# # # #     current_total = _new_accumulator()
# # # #     previous_total = _new_accumulator()
# # # #     trend_current = defaultdict(_new_accumulator)
# # # #     trend_previous = defaultdict(_new_accumulator)
# # # #     current_by_location = defaultdict(_new_accumulator)
# # # #     previous_by_location = defaultdict(_new_accumulator)

# # # #     for row in rows:
# # # #         local_dt = timezone.localtime(row["bucket_start"], tz)
# # # #         in_current = current_start <= row["bucket_start"] < current_end
# # # #         in_previous = previous_start <= row["bucket_start"] < previous_end
# # # #         if not in_current and not (compare_previous and in_previous):
# # # #             continue
# # # #         value, weight = _row_value(row, parameter, tariff)
# # # #         if value is None:
# # # #             continue
# # # #         index, label = _bucket_label(local_dt, granularity)
# # # #         location = device_locations.get(row["device_id"], {"device_name": row["device_id"], "ac_id": row["device_id"]})
# # # #         location_label = _location_label(location, params)
# # # #         if in_current:
# # # #             _add(current_total, value, weight, kind)
# # # #             _add(trend_current[index], value, weight, kind)
# # # #             _add(current_by_location[location_label], value, weight, kind)
# # # #         elif in_previous:
# # # #             _add(previous_total, value, weight, kind)
# # # #             _add(trend_previous[index], value, weight, kind)
# # # #             _add(previous_by_location[location_label], value, weight, kind)

# # # #     current_value = _finish(current_total, kind)
# # # #     previous_value = _finish(previous_total, kind) if compare_previous else None
# # # #     difference = (current_value - previous_value) if current_value is not None and previous_value is not None else None
# # # #     percentage = (difference / previous_value * 100) if difference is not None and previous_value not in (0, None) else None

# # # #     max_index = monthrange(year, month)[1] if granularity == "MONTHLY" else 12
# # # #     trend = []
# # # #     for index in range(1, max_index + 1):
# # # #         current = _finish(trend_current[index], kind)
# # # #         previous = _finish(trend_previous[index], kind) if compare_previous else None
# # # #         label = f"{index:02d}" if granularity == "MONTHLY" else datetime(year, index, 1).strftime("%b")
# # # #         trend.append({"label": label, "current": round(current, 4) if current is not None else None,
# # # #                       "previous": round(previous, 4) if previous is not None else None})

# # # #     location_labels = sorted(set(current_by_location) | (set(previous_by_location) if compare_previous else set()))
# # # #     period_comparison = []
# # # #     location_comparison = []
# # # #     for label in location_labels:
# # # #         current = _finish(current_by_location[label], kind)
# # # #         previous = _finish(previous_by_location[label], kind) if compare_previous else None
# # # #         if current is not None or previous is not None:
# # # #             period_comparison.append({"label": label, "current": round(current, 4) if current is not None else 0,
# # # #                                       "previous": round(previous, 4) if previous is not None else 0})
# # # #         if current is not None:
# # # #             location_comparison.append({"label": label, "value": round(current, 4)})

# # # #     # Current month/year may be incomplete. Do not fabricate future zero readings;
# # # #     # the note tells the UI that the selected period is still in progress.
# # # #     now_local = timezone.localtime(timezone.now(), tz)
# # # #     is_incomplete = current_start <= now_local < current_end
# # # #     note = "Selected period is still in progress; future dates have no readings yet." if is_incomplete else ""
# # # #     unit = "₹" if parameter == "energy_cost" else PARAMETERS[parameter]["unit"]

# # # #     return Response({
# # # #         "status": "success",
# # # #         "meta": {
# # # #             "parameter": parameter,
# # # #             "unit": unit,
# # # #             "granularity": granularity,
# # # #             "selected_period": f"{year}-{month:02d}" if granularity == "MONTHLY" else str(year),
# # # #             "previous_period": (f"{(year - 1 if month == 1 else year):04d}-{(12 if month == 1 else month - 1):02d}" if granularity == "MONTHLY" else str(year - 1)) if compare_previous else None,
# # # #             "has_data": current_value is not None,
# # # #             "note": note,
# # # #         },
# # # #         "summary": {
# # # #             "current_value": round(current_value, 4) if current_value is not None else None,
# # # #             "previous_value": round(previous_value, 4) if previous_value is not None else None,
# # # #             "difference": round(difference, 4) if difference is not None else None,
# # # #             "percentage_change": round(percentage, 2) if percentage is not None else None,
# # # #         },
# # # #         "period_comparison": period_comparison,
# # # #         "trend": trend,
# # # #         "location_comparison": location_comparison,
# # # #     })


# # # # @api_view(["GET"])
# # # # @permission_classes([IsAuthenticated])
# # # # def ac_benchmark_analytics(request):
# # # #     """
# # # #     Compare one of the caller's ACs with an anonymous cross-customer cohort.
# # # #     Raw peer device/customer identifiers are never returned.
# # # #     """
# # # #     selected_ref = str(request.query_params.get("device_id", "")).strip()
# # # #     visible_devices = accessible_devices(request.user).select_related(
# # # #         "branch__customer", "site__branch__customer"
# # # #     )

# # # #     # First call returns only the caller's own selectable devices.
# # # #     if not selected_ref:
# # # #         own_devices = []
# # # #         for device in visible_devices.order_by("device_name"):
# # # #             own_devices.append({
# # # #                 "id": device.ac_id,
# # # #                 "label": device.device_name or device.ac_id,
# # # #                 "capacity_ton": device.capacity_ton,
# # # #                 "manufacturer": device.manufacturer or "",
# # # #                 "model_number": device.model_number or "",
# # # #                 "ac_type": device.ac_type or "",
# # # #                 "compressor_technology": device.compressor_technology or "",
# # # #             })
# # # #         return Response({"status": "success", "devices": own_devices})

# # # #     selected = visible_devices.filter(ac_id=selected_ref).first()
# # # #     if not selected:
# # # #         return Response({"status": "error", "message": "Selected AC was not found in your accessible devices."}, status=404)

# # # #     try:
# # # #         year = int(request.query_params.get("year", timezone.localdate().year))
# # # #         month = int(request.query_params.get("month", timezone.localdate().month))
# # # #         if year < 2000 or year > timezone.localdate().year + 1 or not 1 <= month <= 12:
# # # #             raise ValueError
# # # #     except (TypeError, ValueError):
# # # #         return Response({"status": "error", "message": "Invalid month or year."}, status=400)

# # # #     tz = timezone.get_current_timezone()
# # # #     start = timezone.make_aware(datetime(year, month, 1), tz)
# # # #     end = timezone.make_aware(
# # # #         datetime(year + 1, 1, 1) if month == 12 else datetime(year, month + 1, 1), tz
# # # #     )

# # # #     selected_customer = device_customer(selected)
# # # #     if not selected_customer:
# # # #         return Response({"status": "success", "meta": {"has_benchmark": False, "reason": "Selected AC is not assigned to a customer."}})

# # # #     # Cohort matching: same AC type and compressor technology, capacity within
# # # #     # +/- 0.25 ton. Manufacturer/model are retained as product metadata but are
# # # #     # not used as mandatory filters so the peer group can be sufficiently large.
# # # #     capacity = selected.capacity_ton
# # # #     if not capacity or not selected.ac_type or not selected.compressor_technology:
# # # #         return Response({
# # # #             "status": "success",
# # # #             "meta": {"has_benchmark": False, "reason": "Complete capacity, AC type and compressor technology to find comparable ACs."},
# # # #             "selected": {"device_name": selected.device_name, "capacity_ton": capacity},
# # # #         })

# # # #     candidate_devices = ACDevice.objects.select_related(
# # # #         "branch__customer", "site__branch__customer"
# # # #     ).filter(
# # # #         ac_type__iexact=selected.ac_type,
# # # #         compressor_technology__iexact=selected.compressor_technology,
# # # #         capacity_ton__gte=max(0, capacity - 0.25),
# # # #         capacity_ton__lte=capacity + 0.25,
# # # #     ).exclude(pk=selected.pk)

# # # #     # Explicitly exclude every device owned by the selected customer's tenant.
# # # #     peer_ids = []
# # # #     peer_customer_by_device = {}
# # # #     for peer in candidate_devices.iterator():
# # # #         # Tighten matching when the selected AC has these rated values.
# # # #         # Tolerances allow normal model/label variation without mixing very
# # # #         # different electrical/cooling classes.
# # # #         if selected.rated_cooling_capacity_w:
# # # #             if not peer.rated_cooling_capacity_w or abs(peer.rated_cooling_capacity_w - selected.rated_cooling_capacity_w) / selected.rated_cooling_capacity_w > 0.10:
# # # #                 continue
# # # #         if selected.rated_input_power_w:
# # # #             if not peer.rated_input_power_w or abs(peer.rated_input_power_w - selected.rated_input_power_w) / selected.rated_input_power_w > 0.20:
# # # #                 continue
# # # #         owner = device_customer(peer)
# # # #         if owner and owner.pk != selected_customer.pk:
# # # #             peer_ids.append(peer.ac_id)
# # # #             peer_customer_by_device[peer.ac_id] = owner.pk

# # # #     selected_ids = [selected.ac_id]
# # # #     all_ids = selected_ids + peer_ids
# # # #     aggregates = TelemetryAggregate.objects.filter(
# # # #         interval_seconds=60,
# # # #         device_id__in=all_ids,
# # # #         bucket_start__gte=start,
# # # #         bucket_start__lt=end,
# # # #     ).values("device_id").annotate(
# # # #         energy_wh=Sum("energy_delta"),
# # # #         average_power=Avg("avg_power"),
# # # #         average_temperature=Avg("avg_temperature"),
# # # #         average_humidity=Avg("avg_humidity"),
# # # #         operating_minutes=Count("id", filter=Q(latest_relay=1)),
# # # #         sample_minutes=Count("id"),
# # # #     )
# # # #     by_device = {}
# # # #     for row in aggregates:
# # # #         samples = int(row["sample_minutes"] or 0)
# # # #         if samples < 30:
# # # #             continue
# # # #         energy_kwh = float(row["energy_wh"] or 0) / 1000.0
# # # #         operating_hours = float(row["operating_minutes"] or 0) / 60.0
# # # #         by_device[row["device_id"]] = {
# # # #             "energy_kwh": energy_kwh,
# # # #             "average_power_kw": float(row["average_power"] or 0) / 1000.0,
# # # #             "operating_hours": operating_hours,
# # # #             "energy_per_operating_hour": energy_kwh / operating_hours if operating_hours > 0 else None,
# # # #             "average_temperature": float(row["average_temperature"]) if row["average_temperature"] is not None else None,
# # # #             "average_humidity": float(row["average_humidity"]) if row["average_humidity"] is not None else None,
# # # #         }

# # # #     own = by_device.get(selected.ac_id)
# # # #     peer_rows = [by_device[device_id] for device_id in peer_ids if device_id in by_device]
# # # #     contributing_customer_ids = {
# # # #         peer_customer_by_device[device_id] for device_id in peer_ids if device_id in by_device
# # # #     }

# # # #     # Require at least 20 peer devices represented by at least 5 other customers.
# # # #     # This is a conservative product threshold, not a formal anonymity guarantee.
# # # #     if len(peer_rows) < 20 or len(contributing_customer_ids) < 5:
# # # #         return Response({
# # # #             "status": "success",
# # # #             "meta": {
# # # #                 "has_benchmark": False,
# # # #                 "reason": "Not enough comparable AC data yet. Benchmarking requires at least 20 devices from 5 different customers.",
# # # #                 "period": f"{year}-{month:02d}",
# # # #             },
# # # #             "selected": {"device_name": selected.device_name, "capacity_ton": capacity},
# # # #             "own": own,
# # # #         })

# # # #     metric_keys = [
# # # #         "energy_kwh", "average_power_kw", "operating_hours",
# # # #         "energy_per_operating_hour", "average_temperature", "average_humidity",
# # # #     ]
# # # #     benchmark = {}
# # # #     for key in metric_keys:
# # # #         values = [row[key] for row in peer_rows if row.get(key) is not None]
# # # #         benchmark[key] = {
# # # #             "average": round(mean(values), 3) if values else None,
# # # #             "median": round(median(values), 3) if values else None,
# # # #         }

# # # #     specification_fields = {
# # # #         "rated_cooling_capacity_w": "rated_cooling_capacity_w",
# # # #         "rated_input_power_w": "rated_input_power_w",
# # # #         "iseer_rating": "iseer_rating",
# # # #         "bee_star_rating": "bee_star_rating",
# # # #         "bee_label_year": "bee_label_year",
# # # #         "annual_energy_consumption_kwh": "annual_energy_consumption_kwh",
# # # #     }
# # # #     benchmark_specifications = {}
# # # #     contributing_peer_ids = [device_id for device_id in peer_ids if device_id in by_device]
# # # #     contributing_peers = ACDevice.objects.filter(ac_id__in=contributing_peer_ids)
# # # #     for output_key, model_field in specification_fields.items():
# # # #         values = [
# # # #             float(getattr(peer, model_field))
# # # #             for peer in contributing_peers
# # # #             if getattr(peer, model_field) is not None
# # # #         ]
# # # #         benchmark_specifications[output_key] = {
# # # #             "average": round(mean(values), 2) if values else None,
# # # #             "median": round(median(values), 2) if values else None,
# # # #         }

# # # #     return Response({
# # # #         "status": "success",
# # # #         "meta": {
# # # #             "has_benchmark": True,
# # # #             "period": f"{year}-{month:02d}",
# # # #             "peer_group": "Anonymous similar AC units",
# # # #             "peer_count_label": "20+ comparable ACs",
# # # #             "customer_count_label": "5+ customers",
# # # #         },
# # # #         "selected": {
# # # #             "device_name": selected.device_name,
# # # #             "capacity_ton": selected.capacity_ton,
# # # #             "manufacturer": selected.manufacturer or "",
# # # #             "model_number": selected.model_number or "",
# # # #             "ac_type": selected.ac_type or "",
# # # #             "compressor_technology": selected.compressor_technology or "",
# # # #             "rated_cooling_capacity_w": selected.rated_cooling_capacity_w,
# # # #             "rated_input_power_w": selected.rated_input_power_w,
# # # #             "iseer_rating": selected.iseer_rating,
# # # #             "bee_star_rating": selected.bee_star_rating,
# # # #             "bee_label_year": selected.bee_label_year,
# # # #             "annual_energy_consumption_kwh": selected.annual_energy_consumption_kwh,
# # # #         },
# # # #         "own": own,
# # # #         "benchmark": benchmark,
# # # #         "benchmark_specifications": benchmark_specifications,
# # # #         "comparison_metrics": [
# # # #             {"key": key, "own": own.get(key) if own else None, **benchmark[key]}
# # # #             for key in metric_keys
# # # #         ],
# # # #     })



# # # from calendar import monthrange
# # # from datetime import datetime, timedelta
# # # from collections import defaultdict
# # # from statistics import mean, median

# # # from django.db.models import Avg, Count, Q, Sum

# # # from django.utils import timezone
# # # from rest_framework.decorators import api_view, permission_classes
# # # from rest_framework.permissions import IsAuthenticated
# # # from rest_framework.response import Response

# # # from .models import ACDevice, TelemetryAggregate
# # # from .access_scope import accessible_devices, device_customer
# # # from .views import filter_by_location

# # # PARAMETERS = {
# # #     "energy": {"unit": "kWh", "kind": "sum", "field": "energy_delta", "scale": 0.001},
# # #     "power": {"unit": "kW", "kind": "average", "field": "avg_power", "count": "power_sample_count"},
# # #     "voltage": {"unit": "V", "kind": "average", "field": "avg_voltage", "count": "voltage_sample_count"},
# # #     "current": {"unit": "A", "kind": "average", "field": "avg_current", "count": "current_sample_count"},
# # #     "temperature": {"unit": "°C", "kind": "average", "field": "avg_temperature", "count": "temperature_sample_count"},
# # #     "humidity": {"unit": "%", "kind": "average", "field": "avg_humidity", "count": "humidity_sample_count"},
# # #     "frequency": {"unit": "Hz", "kind": "latest_average", "field": "latest_frequency"},
# # #     "power_factor": {"unit": "", "kind": "latest_average", "field": "latest_power_factor"},
# # # }


# # # def _period_bounds(granularity, year, month, tz):
# # #     if granularity == "MONTHLY":
# # #         start = timezone.make_aware(datetime(year, month, 1), tz)
# # #         if month == 12:
# # #             end = timezone.make_aware(datetime(year + 1, 1, 1), tz)
# # #         else:
# # #             end = timezone.make_aware(datetime(year, month + 1, 1), tz)
# # #         previous_year, previous_month = (year - 1, 12) if month == 1 else (year, month - 1)
# # #         previous_start = timezone.make_aware(datetime(previous_year, previous_month, 1), tz)
# # #         previous_end = start
# # #         return start, end, previous_start, previous_end

# # #     start = timezone.make_aware(datetime(year, 1, 1), tz)
# # #     end = timezone.make_aware(datetime(year + 1, 1, 1), tz)
# # #     previous_start = timezone.make_aware(datetime(year - 1, 1, 1), tz)
# # #     return start, end, previous_start, start


# # # def _device_location(device):
# # #     branch = device.branch or (device.site.branch if device.site_id and device.site else None)
# # #     site = device.site if device.site_id else None
# # #     result = {
# # #         "device_name": device.device_name or device.ac_id,
# # #         "ac_id": device.ac_id,
# # #         "floor_name": site.floor.name if site and site.floor_id else "",
# # #         "branch_name": branch.name if branch else "",
# # #         "state_name": "", "district_name": "", "taluka_name": "", "city_name": "",
# # #         "zone_name": "", "circle_name": "", "region_name": "", "division_name": "",
# # #     }
# # #     if not branch:
# # #         return result
# # #     if branch.city_id or branch.taluka_id:
# # #         taluka = branch.city.taluka if branch.city_id else branch.taluka
# # #         district = taluka.district if taluka_id_exists(taluka) else None
# # #         state = district.state if district else None
# # #         result.update({
# # #             "city_name": branch.city.name if branch.city_id else "",
# # #             "taluka_name": taluka.name if taluka else "",
# # #             "district_name": district.name if district else "",
# # #             "state_name": state.name if state else "",
# # #         })
# # #     elif branch.zone_id:
# # #         result.update({"zone_name": branch.zone.name})
# # #     elif branch.circle_id:
# # #         result.update({"circle_name": branch.circle.name, "zone_name": branch.circle.zone.name})
# # #     elif branch.region_id:
# # #         region = branch.region
# # #         zone = region.zone if region.zone_id else (region.circle.zone if region.circle_id else None)
# # #         levels = (branch.customer.zonal_hierarchy_config or {}).get("levels", []) if branch.customer_id else []
# # #         result.update({
# # #             "region_name": region.name,
# # #             "circle_name": region.circle.name if "circle" in levels and region.circle_id else "",
# # #             "zone_name": zone.name if zone else "",
# # #         })
# # #     elif branch.division_id:
# # #         division = branch.division
# # #         region = division.region if division else None
# # #         circle = region.circle if region and region.circle_id else None
# # #         zone = region.zone if region and region.zone_id else (circle.zone if circle else None)
# # #         levels = (branch.customer.zonal_hierarchy_config or {}).get("levels", []) if branch.customer_id else []
# # #         result.update({
# # #             "division_name": division.name if division else "",
# # #             "region_name": region.name if region and "region" in levels else "",
# # #             "circle_name": circle.name if circle and "circle" in levels else "",
# # #             "zone_name": zone.name if zone else "",
# # #         })
# # #     return result


# # # def taluka_id_exists(taluka):
# # #     return bool(taluka and taluka.district_id)


# # # def _location_label(location, filters):
# # #     hierarchy = str(filters.get("hierarchy", "GEOGRAPHICAL")).upper()
# # #     if hierarchy == "ZONAL":
# # #         chain = [
# # #             ("zone", "circle_name", "Zone"),
# # #             ("circle", "region_name", "Circle"),
# # #             ("region", "division_name", "Region"),
# # #             ("division", "branch_name", "Division"),
# # #             ("branch", "floor_name", "Branch"),
# # #             ("floor", "device_name", "Floor"),
# # #         ]
# # #         default_key = "zone_name"
# # #     else:
# # #         chain = [
# # #             ("state", "district_name", "State"),
# # #             ("district", "taluka_name", "District"),
# # #             ("taluka", "branch_name", "Taluka"),
# # #             ("branch", "floor_name", "Branch"),
# # #             ("floor", "device_name", "Floor"),
# # #         ]
# # #         default_key = "state_name"

# # #     selected_level = None
# # #     for filter_key, _, _ in chain:
# # #         if filters.get(filter_key):
# # #             selected_level = filter_key
# # #     if selected_level:
# # #         next_key = next((field for key, field, _ in chain if key == selected_level), "device_name")
# # #         label = location.get(next_key)
# # #         if label:
# # #             return str(label)
# # #         if selected_level in ("branch", "floor"):
# # #             return str(location.get("device_name") or location.get("ac_id") or "Unassigned")
# # #     return str(location.get(default_key) or location.get("branch_name") or location.get("device_name") or "Unassigned")


# # # def _row_value(row, parameter, tariff):
# # #     config = PARAMETERS[parameter]
# # #     if parameter == "energy_cost":
# # #         return float(row.get("energy_delta") or 0) * 0.001 * tariff, 1.0
# # #     if config["kind"] == "sum":
# # #         return float(row.get(config["field"]) or 0) * config.get("scale", 1), 1.0
# # #     value = row.get(config["field"])
# # #     if value is None:
# # #         return None, 0.0
# # #     if parameter in ("power", "current") and not row.get("latest_relay"):
# # #         value = 0.0
# # #     count_field = config.get("count")
# # #     if count_field:
# # #         weight = float(row.get(count_field) or row.get("sample_count") or 1)
# # #     else:
# # #         weight = 1.0
# # #     return float(value), weight


# # # def _new_accumulator():
# # #     return {"sum": 0.0, "weight": 0.0, "has": False}


# # # def _add(acc, value, weight, kind):
# # #     if value is None:
# # #         return
# # #     acc["has"] = True
# # #     if kind == "sum":
# # #         acc["sum"] += value
# # #     else:
# # #         acc["sum"] += value * weight
# # #         acc["weight"] += weight


# # # def _finish(acc, kind):
# # #     if not acc["has"]:
# # #         return None
# # #     if kind == "sum":
# # #         return acc["sum"]
# # #     return acc["sum"] / acc["weight"] if acc["weight"] else None


# # # def _bucket_label(local_dt, granularity):
# # #     if granularity == "MONTHLY":
# # #         return local_dt.day, f"{local_dt.day:02d}"
# # #     return local_dt.month, local_dt.strftime("%b")


# # # @api_view(["GET"])
# # # @permission_classes([IsAuthenticated])
# # # def comparison_analytics(request):
# # #     """Read-only analytics built from existing 60-second TelemetryAggregate rows."""
# # #     params = request.query_params
# # #     parameter = str(params.get("parameter", "energy")).strip().lower()
# # #     granularity = str(params.get("granularity", "MONTHLY")).strip().upper()
# # #     if parameter not in (*PARAMETERS.keys(), "energy_cost"):
# # #         return Response({"status": "error", "message": "Unsupported parameter."}, status=400)
# # #     if granularity not in ("MONTHLY", "YEARLY"):
# # #         return Response({"status": "error", "message": "granularity must be MONTHLY or YEARLY."}, status=400)

# # #     try:
# # #         year = int(params.get("year"))
# # #         month = int(params.get("month", timezone.localdate().month))
# # #         if year < 2000 or year > timezone.localdate().year + 1:
# # #             raise ValueError
# # #         if granularity == "MONTHLY" and not 1 <= month <= 12:
# # #             raise ValueError
# # #         tariff = float(params.get("tariff_per_kwh", 0) or 0)
# # #         if parameter == "energy_cost" and tariff <= 0:
# # #             return Response({"status": "error", "message": "tariff_per_kwh must be greater than zero for energy cost."}, status=400)
# # #     except (TypeError, ValueError):
# # #         return Response({"status": "error", "message": "Invalid year, month, or tariff."}, status=400)

# # #     compare_previous = str(params.get("compare_previous", "true")).lower() in ("1", "true", "yes", "on")
# # #     tz = timezone.get_current_timezone()
# # #     current_start, current_end, previous_start, previous_end = _period_bounds(granularity, year, month, tz)

# # #     # Start with role-scoped registered devices. Never trust browser-provided
# # #     # device/customer identifiers as an authorization boundary.
# # #     allowed_ids = list(accessible_devices(request.user).values_list("ac_id", flat=True).distinct())
# # #     if not allowed_ids:
# # #         return Response({"status": "success", "meta": {"has_data": False}, "summary": {}, "period_comparison": [], "trend": [], "location_comparison": []})

# # #     # Apply the exact same location-filter semantics as the existing /api/ac-data/ endpoint.
# # #     filtered_records = filter_by_location([{"ac_id": ac_id} for ac_id in allowed_ids], request)
# # #     device_ids = [record["ac_id"] for record in filtered_records]
# # #     if not device_ids:
# # #         return Response({"status": "success", "meta": {"has_data": False}, "summary": {}, "period_comparison": [], "trend": [], "location_comparison": []})

# # #     start = previous_start if compare_previous else current_start
# # #     rows = list(TelemetryAggregate.objects.filter(
# # #         interval_seconds=60,
# # #         device_id__in=device_ids,
# # #         bucket_start__gte=start,
# # #         bucket_start__lt=current_end,
# # #     ).values(
# # #         "device_id", "bucket_start", "sample_count", "energy_delta", "latest_relay",
# # #         "avg_power", "power_sample_count", "avg_voltage", "voltage_sample_count",
# # #         "avg_current", "current_sample_count", "avg_temperature", "temperature_sample_count",
# # #         "avg_humidity", "humidity_sample_count", "latest_frequency", "latest_power_factor",
# # #     ).order_by("bucket_start"))

# # #     devices = ACDevice.objects.filter(ac_id__in=device_ids).select_related(
# # #         "branch__customer", "branch__city__taluka__district__state",
# # #         "branch__taluka__district__state", "branch__division__region__circle__zone",
# # #         "site__branch__city__taluka__district__state", "site__branch__taluka__district__state",
# # #         "site__branch__division__region__circle__zone", "site__floor",
# # #     )
# # #     device_locations = {device.ac_id: _device_location(device) for device in devices}

# # #     kind = "sum" if parameter in ("energy", "energy_cost") else "average"
# # #     current_total = _new_accumulator()
# # #     previous_total = _new_accumulator()
# # #     trend_current = defaultdict(_new_accumulator)
# # #     trend_previous = defaultdict(_new_accumulator)
# # #     current_by_location = defaultdict(_new_accumulator)
# # #     previous_by_location = defaultdict(_new_accumulator)

# # #     for row in rows:
# # #         local_dt = timezone.localtime(row["bucket_start"], tz)
# # #         in_current = current_start <= row["bucket_start"] < current_end
# # #         in_previous = previous_start <= row["bucket_start"] < previous_end
# # #         if not in_current and not (compare_previous and in_previous):
# # #             continue
# # #         value, weight = _row_value(row, parameter, tariff)
# # #         if value is None:
# # #             continue
# # #         index, label = _bucket_label(local_dt, granularity)
# # #         location = device_locations.get(row["device_id"], {"device_name": row["device_id"], "ac_id": row["device_id"]})
# # #         location_label = _location_label(location, params)
# # #         if in_current:
# # #             _add(current_total, value, weight, kind)
# # #             _add(trend_current[index], value, weight, kind)
# # #             _add(current_by_location[location_label], value, weight, kind)
# # #         elif in_previous:
# # #             _add(previous_total, value, weight, kind)
# # #             _add(trend_previous[index], value, weight, kind)
# # #             _add(previous_by_location[location_label], value, weight, kind)

# # #     current_value = _finish(current_total, kind)
# # #     previous_value = _finish(previous_total, kind) if compare_previous else None
# # #     difference = (current_value - previous_value) if current_value is not None and previous_value is not None else None
# # #     percentage = (difference / previous_value * 100) if difference is not None and previous_value not in (0, None) else None

# # #     max_index = monthrange(year, month)[1] if granularity == "MONTHLY" else 12
# # #     trend = []
# # #     for index in range(1, max_index + 1):
# # #         current = _finish(trend_current[index], kind)
# # #         previous = _finish(trend_previous[index], kind) if compare_previous else None
# # #         label = f"{index:02d}" if granularity == "MONTHLY" else datetime(year, index, 1).strftime("%b")
# # #         trend.append({"label": label, "current": round(current, 4) if current is not None else None,
# # #                       "previous": round(previous, 4) if previous is not None else None})

# # #     location_labels = sorted(set(current_by_location) | (set(previous_by_location) if compare_previous else set()))
# # #     period_comparison = []
# # #     location_comparison = []
# # #     for label in location_labels:
# # #         current = _finish(current_by_location[label], kind)
# # #         previous = _finish(previous_by_location[label], kind) if compare_previous else None
# # #         if current is not None or previous is not None:
# # #             period_comparison.append({"label": label, "current": round(current, 4) if current is not None else 0,
# # #                                       "previous": round(previous, 4) if previous is not None else 0})
# # #         if current is not None:
# # #             location_comparison.append({"label": label, "value": round(current, 4)})

# # #     # Current month/year may be incomplete. Do not fabricate future zero readings;
# # #     # the note tells the UI that the selected period is still in progress.
# # #     now_local = timezone.localtime(timezone.now(), tz)
# # #     is_incomplete = current_start <= now_local < current_end
# # #     note = "Selected period is still in progress; future dates have no readings yet." if is_incomplete else ""
# # #     unit = "₹" if parameter == "energy_cost" else PARAMETERS[parameter]["unit"]

# # #     return Response({
# # #         "status": "success",
# # #         "meta": {
# # #             "parameter": parameter,
# # #             "unit": unit,
# # #             "granularity": granularity,
# # #             "selected_period": f"{year}-{month:02d}" if granularity == "MONTHLY" else str(year),
# # #             "previous_period": (f"{(year - 1 if month == 1 else year):04d}-{(12 if month == 1 else month - 1):02d}" if granularity == "MONTHLY" else str(year - 1)) if compare_previous else None,
# # #             "has_data": current_value is not None,
# # #             "note": note,
# # #         },
# # #         "summary": {
# # #             "current_value": round(current_value, 4) if current_value is not None else None,
# # #             "previous_value": round(previous_value, 4) if previous_value is not None else None,
# # #             "difference": round(difference, 4) if difference is not None else None,
# # #             "percentage_change": round(percentage, 2) if percentage is not None else None,
# # #         },
# # #         "period_comparison": period_comparison,
# # #         "trend": trend,
# # #         "location_comparison": location_comparison,
# # #     })


# # # @api_view(["GET"])
# # # @permission_classes([IsAuthenticated])
# # # def ac_benchmark_analytics(request):
# # #     """
# # #     Compare one of the caller's ACs with an anonymous cross-customer cohort.
# # #     Raw peer device/customer identifiers are never returned.
# # #     """
# # #     selected_ref = str(request.query_params.get("device_id", "")).strip()
# # #     visible_devices = accessible_devices(request.user).select_related(
# # #         "branch__customer", "site__branch__customer"
# # #     )

# # #     # First call returns only the caller's own selectable devices.
# # #     if not selected_ref:
# # #         own_devices = []
# # #         for device in visible_devices.order_by("device_name"):
# # #             own_devices.append({
# # #                 "id": device.ac_id,
# # #                 "label": device.device_name or device.ac_id,
# # #                 "capacity_ton": device.capacity_ton,
# # #                 "manufacturer": device.manufacturer or "",
# # #                 "model_number": device.model_number or "",
# # #                 "ac_type": device.ac_type or "",
# # #                 "compressor_technology": device.compressor_technology or "",
# # #             })
# # #         return Response({"status": "success", "devices": own_devices})

# # #     selected = visible_devices.filter(ac_id=selected_ref).first()
# # #     if not selected:
# # #         return Response({"status": "error", "message": "Selected AC was not found in your accessible devices."}, status=404)

# # #     try:
# # #         year = int(request.query_params.get("year", timezone.localdate().year))
# # #         month = int(request.query_params.get("month", timezone.localdate().month))
# # #         if year < 2000 or year > timezone.localdate().year + 1 or not 1 <= month <= 12:
# # #             raise ValueError
# # #     except (TypeError, ValueError):
# # #         return Response({"status": "error", "message": "Invalid month or year."}, status=400)

# # #     tz = timezone.get_current_timezone()
# # #     start = timezone.make_aware(datetime(year, month, 1), tz)
# # #     end = timezone.make_aware(
# # #         datetime(year + 1, 1, 1) if month == 12 else datetime(year, month + 1, 1), tz
# # #     )

# # #     selected_customer = device_customer(selected)
# # #     if not selected_customer:
# # #         return Response({"status": "success", "meta": {"has_benchmark": False, "reason": "Selected AC is not assigned to a customer."}})

# # #     # Cohort matching: same AC type and compressor technology, capacity within
# # #     # +/- 0.25 ton. Manufacturer/model are retained as product metadata but are
# # #     # not used as mandatory filters so the peer group can be sufficiently large.
# # #     capacity = selected.capacity_ton
# # #     if not capacity or not selected.ac_type or not selected.compressor_technology:
# # #         return Response({
# # #             "status": "success",
# # #             "meta": {"has_benchmark": False, "reason": "Complete capacity, AC type and compressor technology to find comparable ACs."},
# # #             "selected": {"device_name": selected.device_name, "capacity_ton": capacity},
# # #         })

# # #     candidate_devices = ACDevice.objects.select_related(
# # #         "branch__customer", "site__branch__customer"
# # #     ).filter(
# # #         ac_type__iexact=selected.ac_type,
# # #         compressor_technology__iexact=selected.compressor_technology,
# # #         capacity_ton__gte=max(0, capacity - 0.25),
# # #         capacity_ton__lte=capacity + 0.25,
# # #     ).exclude(pk=selected.pk)

# # #     # Explicitly exclude every device owned by the selected customer's tenant.
# # #     peer_ids = []
# # #     peer_customer_by_device = {}
# # #     for peer in candidate_devices.iterator():
# # #         # Tighten matching when the selected AC has these rated values.
# # #         # Tolerances allow normal model/label variation without mixing very
# # #         # different electrical/cooling classes.
# # #         if selected.rated_cooling_capacity_w:
# # #             if not peer.rated_cooling_capacity_w or abs(peer.rated_cooling_capacity_w - selected.rated_cooling_capacity_w) / selected.rated_cooling_capacity_w > 0.10:
# # #                 continue
# # #         if selected.rated_input_power_w:
# # #             if not peer.rated_input_power_w or abs(peer.rated_input_power_w - selected.rated_input_power_w) / selected.rated_input_power_w > 0.20:
# # #                 continue
# # #         owner = device_customer(peer)
# # #         if owner and owner.pk != selected_customer.pk:
# # #             peer_ids.append(peer.ac_id)
# # #             peer_customer_by_device[peer.ac_id] = owner.pk

# # #     selected_ids = [selected.ac_id]
# # #     all_ids = selected_ids + peer_ids
# # #     aggregates = TelemetryAggregate.objects.filter(
# # #         interval_seconds=60,
# # #         device_id__in=all_ids,
# # #         bucket_start__gte=start,
# # #         bucket_start__lt=end,
# # #     ).values("device_id").annotate(
# # #         energy_wh=Sum("energy_delta"),
# # #         average_power=Avg("avg_power"),
# # #         average_temperature=Avg("avg_temperature"),
# # #         average_humidity=Avg("avg_humidity"),
# # #         operating_minutes=Count("id", filter=Q(latest_relay=1)),
# # #         sample_minutes=Count("id"),
# # #     )
# # #     by_device = {}
# # #     for row in aggregates:
# # #         samples = int(row["sample_minutes"] or 0)
# # #         if samples < 30:
# # #             continue
# # #         energy_kwh = float(row["energy_wh"] or 0) / 1000.0
# # #         operating_hours = float(row["operating_minutes"] or 0) / 60.0
# # #         by_device[row["device_id"]] = {
# # #             "energy_kwh": energy_kwh,
# # #             "average_power_kw": float(row["average_power"] or 0) / 1000.0,
# # #             "operating_hours": operating_hours,
# # #             "energy_per_operating_hour": energy_kwh / operating_hours if operating_hours > 0 else None,
# # #             "average_temperature": float(row["average_temperature"]) if row["average_temperature"] is not None else None,
# # #             "average_humidity": float(row["average_humidity"]) if row["average_humidity"] is not None else None,
# # #         }

# # #     own = by_device.get(selected.ac_id)
# # #     peer_rows = [by_device[device_id] for device_id in peer_ids if device_id in by_device]
# # #     contributing_customer_ids = {
# # #         peer_customer_by_device[device_id] for device_id in peer_ids if device_id in by_device
# # #     }

# # #     # Require at least 20 peer devices represented by at least 5 other customers.
# # #     # This is a conservative product threshold, not a formal anonymity guarantee.
# # #     if len(peer_rows) < 20 or len(contributing_customer_ids) < 5:
# # #         return Response({
# # #             "status": "success",
# # #             "meta": {
# # #                 "has_benchmark": False,
# # #                 "reason": "Not enough comparable AC data yet. Benchmarking requires at least 20 devices from 5 different customers.",
# # #                 "period": f"{year}-{month:02d}",
# # #             },
# # #             "selected": {"device_name": selected.device_name, "capacity_ton": capacity},
# # #             "own": own,
# # #         })

# # #     metric_keys = [
# # #         "energy_kwh", "average_power_kw", "operating_hours",
# # #         "energy_per_operating_hour", "average_temperature", "average_humidity",
# # #     ]
# # #     benchmark = {}
# # #     for key in metric_keys:
# # #         values = [row[key] for row in peer_rows if row.get(key) is not None]
# # #         benchmark[key] = {
# # #             "average": round(mean(values), 3) if values else None,
# # #             "median": round(median(values), 3) if values else None,
# # #         }

# # #     specification_fields = {
# # #         "rated_cooling_capacity_w": "rated_cooling_capacity_w",
# # #         "rated_input_power_w": "rated_input_power_w",
# # #         "iseer_rating": "iseer_rating",
# # #         "bee_star_rating": "bee_star_rating",
# # #         "bee_label_year": "bee_label_year",
# # #         "annual_energy_consumption_kwh": "annual_energy_consumption_kwh",
# # #     }
# # #     benchmark_specifications = {}
# # #     contributing_peer_ids = [device_id for device_id in peer_ids if device_id in by_device]
# # #     contributing_peers = ACDevice.objects.filter(ac_id__in=contributing_peer_ids)
# # #     for output_key, model_field in specification_fields.items():
# # #         values = [
# # #             float(getattr(peer, model_field))
# # #             for peer in contributing_peers
# # #             if getattr(peer, model_field) is not None
# # #         ]
# # #         benchmark_specifications[output_key] = {
# # #             "average": round(mean(values), 2) if values else None,
# # #             "median": round(median(values), 2) if values else None,
# # #         }

# # #     return Response({
# # #         "status": "success",
# # #         "meta": {
# # #             "has_benchmark": True,
# # #             "period": f"{year}-{month:02d}",
# # #             "peer_group": "Anonymous similar AC units",
# # #             "peer_count_label": "20+ comparable ACs",
# # #             "customer_count_label": "5+ customers",
# # #         },
# # #         "selected": {
# # #             "device_name": selected.device_name,
# # #             "capacity_ton": selected.capacity_ton,
# # #             "manufacturer": selected.manufacturer or "",
# # #             "model_number": selected.model_number or "",
# # #             "ac_type": selected.ac_type or "",
# # #             "compressor_technology": selected.compressor_technology or "",
# # #             "rated_cooling_capacity_w": selected.rated_cooling_capacity_w,
# # #             "rated_input_power_w": selected.rated_input_power_w,
# # #             "iseer_rating": selected.iseer_rating,
# # #             "bee_star_rating": selected.bee_star_rating,
# # #             "bee_label_year": selected.bee_label_year,
# # #             "annual_energy_consumption_kwh": selected.annual_energy_consumption_kwh,
# # #         },
# # #         "own": own,
# # #         "benchmark": benchmark,
# # #         "benchmark_specifications": benchmark_specifications,
# # #         "comparison_metrics": [
# # #             {"key": key, "own": own.get(key) if own else None, **benchmark[key]}
# # #             for key in metric_keys
# # #         ],
# # #     })


# # # @api_view(["GET"])
# # # @permission_classes([IsAuthenticated])
# # # def ac_to_ac_comparison(request):
# # #     """Compare selected accessible ACs using product specifications and actual telemetry."""
# # #     raw_ids = str(request.query_params.get("device_ids", "")).strip()
# # #     if not raw_ids:
# # #         devices = accessible_devices(request.user).select_related(
# # #             "branch__customer", "site__branch__customer"
# # #         ).order_by("device_name", "ac_id")
# # #         return Response({
# # #             "status": "success",
# # #             "devices": [{
# # #                 "id": d.ac_id,
# # #                 "label": d.device_name or d.ac_id,
# # #                 "ac_id": d.ac_id,
# # #                 "manufacturer": d.manufacturer or "",
# # #                 "model_number": d.model_number or "",
# # #                 "ac_type": d.ac_type or "",
# # #                 "compressor_technology": d.compressor_technology or "",
# # #                 "capacity_ton": d.capacity_ton,
# # #             } for d in devices]
# # #         })

# # #     ids = list(dict.fromkeys([v.strip() for v in raw_ids.split(",") if v.strip()]))
# # #     if len(ids) < 2 or len(ids) > 6:
# # #         return Response({"status": "error", "message": "Select between 2 and 6 AC units."}, status=400)

# # #     devices = list(accessible_devices(request.user).filter(ac_id__in=ids).select_related(
# # #         "branch__customer", "site__branch__customer"
# # #     ))
# # #     by_id = {d.ac_id: d for d in devices}
# # #     if len(by_id) != len(ids):
# # #         return Response({"status": "error", "message": "One or more selected ACs are unavailable or outside your access."}, status=403)

# # #     try:
# # #         year = int(request.query_params.get("year", timezone.localdate().year))
# # #         month = int(request.query_params.get("month", timezone.localdate().month))
# # #         if year < 2000 or year > timezone.localdate().year + 1 or not 1 <= month <= 12:
# # #             raise ValueError
# # #     except (TypeError, ValueError):
# # #         return Response({"status": "error", "message": "Invalid month or year."}, status=400)

# # #     tz = timezone.get_current_timezone()
# # #     start = timezone.make_aware(datetime(year, month, 1), tz)
# # #     end = timezone.make_aware(
# # #         datetime(year + 1, 1, 1) if month == 12 else datetime(year, month + 1, 1), tz
# # #     )
# # #     aggregates = TelemetryAggregate.objects.filter(
# # #         interval_seconds=60, device_id__in=ids,
# # #         bucket_start__gte=start, bucket_start__lt=end,
# # #     ).values("device_id").annotate(
# # #         energy_wh=Sum("energy_delta"),
# # #         average_power=Avg("avg_power"),
# # #         average_voltage=Avg("avg_voltage"),
# # #         average_current=Avg("avg_current"),
# # #         average_temperature=Avg("avg_temperature"),
# # #         average_humidity=Avg("avg_humidity"),
# # #         operating_minutes=Count("id", filter=Q(latest_relay=1)),
# # #         sample_minutes=Count("id"),
# # #     )
# # #     telemetry = {row["device_id"]: row for row in aggregates}

# # #     result = []
# # #     spec_fields = [
# # #         "manufacturer", "model_number", "ac_type", "compressor_technology",
# # #         "rated_cooling_capacity_w", "rated_input_power_w", "iseer_rating",
# # #         "bee_star_rating", "bee_label_year", "annual_energy_consumption_kwh",
# # #     ]
# # #     for ac_id in ids:
# # #         device = by_id[ac_id]
# # #         row = telemetry.get(ac_id, {})
# # #         energy_kwh = float(row.get("energy_wh") or 0) / 1000
# # #         operating_hours = float(row.get("operating_minutes") or 0) / 60
# # #         result.append({
# # #             "id": device.ac_id,
# # #             "label": device.device_name or device.ac_id,
# # #             "specifications": {key: getattr(device, key) for key in spec_fields},
# # #             "telemetry": {
# # #                 "energy_kwh": round(energy_kwh, 3),
# # #                 "average_power_kw": round(float(row["average_power"]) / 1000, 3) if row.get("average_power") is not None else None,
# # #                 "average_voltage_v": round(float(row["average_voltage"]), 2) if row.get("average_voltage") is not None else None,
# # #                 "average_current_a": round(float(row["average_current"]), 3) if row.get("average_current") is not None else None,
# # #                 "average_temperature_c": round(float(row["average_temperature"]), 2) if row.get("average_temperature") is not None else None,
# # #                 "average_humidity_pct": round(float(row["average_humidity"]), 2) if row.get("average_humidity") is not None else None,
# # #                 "operating_hours": round(operating_hours, 2),
# # #                 "sample_minutes": int(row.get("sample_minutes") or 0),
# # #             },
# # #         })
# # #     return Response({
# # #         "status": "success", "period": f"{year}-{month:02d}",
# # #         "devices": result,
# # #         "note": "Telemetry values are actual recorded averages/totals for the selected month. Different set temperatures and environmental conditions can affect energy comparisons.",
# # #     })



# # from calendar import monthrange
# # from datetime import datetime, timedelta
# # from collections import defaultdict
# # from statistics import mean, median

# # from django.db.models import Avg, Count, Q, Sum

# # from django.utils import timezone
# # from rest_framework.decorators import api_view, permission_classes
# # from rest_framework.permissions import IsAuthenticated
# # from rest_framework.response import Response

# # from .models import ACDevice, TelemetryAggregate
# # from .access_scope import accessible_devices, device_customer
# # from .views import filter_by_location

# # PARAMETERS = {
# #     "energy": {"unit": "kWh", "kind": "sum", "field": "energy_delta", "scale": 0.001},
# #     "power": {"unit": "kW", "kind": "average", "field": "avg_power", "count": "power_sample_count"},
# #     "voltage": {"unit": "V", "kind": "average", "field": "avg_voltage", "count": "voltage_sample_count"},
# #     "current": {"unit": "A", "kind": "average", "field": "avg_current", "count": "current_sample_count"},
# #     "temperature": {"unit": "°C", "kind": "average", "field": "avg_temperature", "count": "temperature_sample_count"},
# #     "humidity": {"unit": "%", "kind": "average", "field": "avg_humidity", "count": "humidity_sample_count"},
# #     "frequency": {"unit": "Hz", "kind": "latest_average", "field": "latest_frequency"},
# #     "power_factor": {"unit": "", "kind": "latest_average", "field": "latest_power_factor"},
# # }


# # def _period_bounds(granularity, year, month, tz):
# #     if granularity == "MONTHLY":
# #         start = timezone.make_aware(datetime(year, month, 1), tz)
# #         if month == 12:
# #             end = timezone.make_aware(datetime(year + 1, 1, 1), tz)
# #         else:
# #             end = timezone.make_aware(datetime(year, month + 1, 1), tz)
# #         previous_year, previous_month = (year - 1, 12) if month == 1 else (year, month - 1)
# #         previous_start = timezone.make_aware(datetime(previous_year, previous_month, 1), tz)
# #         previous_end = start
# #         return start, end, previous_start, previous_end

# #     start = timezone.make_aware(datetime(year, 1, 1), tz)
# #     end = timezone.make_aware(datetime(year + 1, 1, 1), tz)
# #     previous_start = timezone.make_aware(datetime(year - 1, 1, 1), tz)
# #     return start, end, previous_start, start


# # def _device_location(device):
# #     branch = device.branch or (device.site.branch if device.site_id and device.site else None)
# #     site = device.site if device.site_id else None
# #     result = {
# #         "device_name": device.device_name or device.ac_id,
# #         "ac_id": device.ac_id,
# #         "floor_name": site.floor.name if site and site.floor_id else "",
# #         "branch_name": branch.name if branch else "",
# #         "state_name": "", "district_name": "", "taluka_name": "", "city_name": "",
# #         "zone_name": "", "circle_name": "", "region_name": "", "division_name": "",
# #     }
# #     if not branch:
# #         return result
# #     if branch.city_id or branch.taluka_id:
# #         taluka = branch.city.taluka if branch.city_id else branch.taluka
# #         district = taluka.district if taluka_id_exists(taluka) else None
# #         state = district.state if district else None
# #         result.update({
# #             "city_name": branch.city.name if branch.city_id else "",
# #             "taluka_name": taluka.name if taluka else "",
# #             "district_name": district.name if district else "",
# #             "state_name": state.name if state else "",
# #         })
# #     elif branch.zone_id:
# #         result.update({"zone_name": branch.zone.name})
# #     elif branch.circle_id:
# #         result.update({"circle_name": branch.circle.name, "zone_name": branch.circle.zone.name})
# #     elif branch.region_id:
# #         region = branch.region
# #         zone = region.zone if region.zone_id else (region.circle.zone if region.circle_id else None)
# #         levels = (branch.customer.zonal_hierarchy_config or {}).get("levels", []) if branch.customer_id else []
# #         result.update({
# #             "region_name": region.name,
# #             "circle_name": region.circle.name if "circle" in levels and region.circle_id else "",
# #             "zone_name": zone.name if zone else "",
# #         })
# #     elif branch.division_id:
# #         division = branch.division
# #         region = division.region if division else None
# #         circle = region.circle if region and region.circle_id else None
# #         zone = region.zone if region and region.zone_id else (circle.zone if circle else None)
# #         levels = (branch.customer.zonal_hierarchy_config or {}).get("levels", []) if branch.customer_id else []
# #         result.update({
# #             "division_name": division.name if division else "",
# #             "region_name": region.name if region and "region" in levels else "",
# #             "circle_name": circle.name if circle and "circle" in levels else "",
# #             "zone_name": zone.name if zone else "",
# #         })
# #     return result


# # def taluka_id_exists(taluka):
# #     return bool(taluka and taluka.district_id)


# # def _location_label(location, filters):
# #     hierarchy = str(filters.get("hierarchy", "GEOGRAPHICAL")).upper()
# #     if hierarchy == "ZONAL":
# #         chain = [
# #             ("zone", "circle_name", "Zone"),
# #             ("circle", "region_name", "Circle"),
# #             ("region", "division_name", "Region"),
# #             ("division", "branch_name", "Division"),
# #             ("branch", "floor_name", "Branch"),
# #             ("floor", "device_name", "Floor"),
# #         ]
# #         default_key = "zone_name"
# #     else:
# #         chain = [
# #             ("state", "district_name", "State"),
# #             ("district", "taluka_name", "District"),
# #             ("taluka", "branch_name", "Taluka"),
# #             ("branch", "floor_name", "Branch"),
# #             ("floor", "device_name", "Floor"),
# #         ]
# #         default_key = "state_name"

# #     selected_level = None
# #     for filter_key, _, _ in chain:
# #         if filters.get(filter_key):
# #             selected_level = filter_key
# #     if selected_level:
# #         next_key = next((field for key, field, _ in chain if key == selected_level), "device_name")
# #         label = location.get(next_key)
# #         if label:
# #             return str(label)
# #         if selected_level in ("branch", "floor"):
# #             return str(location.get("device_name") or location.get("ac_id") or "Unassigned")
# #     return str(location.get(default_key) or location.get("branch_name") or location.get("device_name") or "Unassigned")


# # def _row_value(row, parameter, tariff):
# #     config = PARAMETERS[parameter]
# #     if parameter == "energy_cost":
# #         return float(row.get("energy_delta") or 0) * 0.001 * tariff, 1.0
# #     if config["kind"] == "sum":
# #         return float(row.get(config["field"]) or 0) * config.get("scale", 1), 1.0
# #     value = row.get(config["field"])
# #     if value is None:
# #         return None, 0.0
# #     if parameter in ("power", "current") and not row.get("latest_relay"):
# #         value = 0.0
# #     count_field = config.get("count")
# #     if count_field:
# #         weight = float(row.get(count_field) or row.get("sample_count") or 1)
# #     else:
# #         weight = 1.0
# #     return float(value), weight


# # def _new_accumulator():
# #     return {"sum": 0.0, "weight": 0.0, "has": False}


# # def _add(acc, value, weight, kind):
# #     if value is None:
# #         return
# #     acc["has"] = True
# #     if kind == "sum":
# #         acc["sum"] += value
# #     else:
# #         acc["sum"] += value * weight
# #         acc["weight"] += weight


# # def _finish(acc, kind):
# #     if not acc["has"]:
# #         return None
# #     if kind == "sum":
# #         return acc["sum"]
# #     return acc["sum"] / acc["weight"] if acc["weight"] else None


# # def _bucket_label(local_dt, granularity):
# #     if granularity == "MONTHLY":
# #         return local_dt.day, f"{local_dt.day:02d}"
# #     return local_dt.month, local_dt.strftime("%b")


# # @api_view(["GET"])
# # @permission_classes([IsAuthenticated])
# # def comparison_analytics(request):
# #     """Read-only analytics built from existing 60-second TelemetryAggregate rows."""
# #     params = request.query_params
# #     parameter = str(params.get("parameter", "energy")).strip().lower()
# #     granularity = str(params.get("granularity", "MONTHLY")).strip().upper()
# #     if parameter not in (*PARAMETERS.keys(), "energy_cost"):
# #         return Response({"status": "error", "message": "Unsupported parameter."}, status=400)
# #     if granularity not in ("MONTHLY", "YEARLY"):
# #         return Response({"status": "error", "message": "granularity must be MONTHLY or YEARLY."}, status=400)

# #     try:
# #         year = int(params.get("year"))
# #         month = int(params.get("month", timezone.localdate().month))
# #         if year < 2000 or year > timezone.localdate().year + 1:
# #             raise ValueError
# #         if granularity == "MONTHLY" and not 1 <= month <= 12:
# #             raise ValueError
# #         tariff = float(params.get("tariff_per_kwh", 0) or 0)
# #         if parameter == "energy_cost" and tariff <= 0:
# #             return Response({"status": "error", "message": "tariff_per_kwh must be greater than zero for energy cost."}, status=400)
# #     except (TypeError, ValueError):
# #         return Response({"status": "error", "message": "Invalid year, month, or tariff."}, status=400)

# #     compare_previous = str(params.get("compare_previous", "true")).lower() in ("1", "true", "yes", "on")
# #     tz = timezone.get_current_timezone()
# #     current_start, current_end, previous_start, previous_end = _period_bounds(granularity, year, month, tz)

# #     # Start with role-scoped registered devices. Never trust browser-provided
# #     # device/customer identifiers as an authorization boundary.
# #     allowed_ids = list(accessible_devices(request.user).values_list("ac_id", flat=True).distinct())
# #     if not allowed_ids:
# #         return Response({"status": "success", "meta": {"has_data": False}, "summary": {}, "period_comparison": [], "trend": [], "location_comparison": []})

# #     # Apply the exact same location-filter semantics as the existing /api/ac-data/ endpoint.
# #     filtered_records = filter_by_location([{"ac_id": ac_id} for ac_id in allowed_ids], request)
# #     device_ids = [record["ac_id"] for record in filtered_records]
# #     if not device_ids:
# #         return Response({"status": "success", "meta": {"has_data": False}, "summary": {}, "period_comparison": [], "trend": [], "location_comparison": []})

# #     start = previous_start if compare_previous else current_start
# #     rows = list(TelemetryAggregate.objects.filter(
# #         interval_seconds=60,
# #         device_id__in=device_ids,
# #         bucket_start__gte=start,
# #         bucket_start__lt=current_end,
# #     ).values(
# #         "device_id", "bucket_start", "sample_count", "energy_delta", "latest_relay",
# #         "avg_power", "power_sample_count", "avg_voltage", "voltage_sample_count",
# #         "avg_current", "current_sample_count", "avg_temperature", "temperature_sample_count",
# #         "avg_humidity", "humidity_sample_count", "latest_frequency", "latest_power_factor",
# #     ).order_by("bucket_start"))

# #     devices = ACDevice.objects.filter(ac_id__in=device_ids).select_related(
# #         "branch__customer", "branch__city__taluka__district__state",
# #         "branch__taluka__district__state", "branch__division__region__circle__zone",
# #         "site__branch__city__taluka__district__state", "site__branch__taluka__district__state",
# #         "site__branch__division__region__circle__zone", "site__floor",
# #     )
# #     device_locations = {device.ac_id: _device_location(device) for device in devices}

# #     kind = "sum" if parameter in ("energy", "energy_cost") else "average"
# #     current_total = _new_accumulator()
# #     previous_total = _new_accumulator()
# #     trend_current = defaultdict(_new_accumulator)
# #     trend_previous = defaultdict(_new_accumulator)
# #     current_by_location = defaultdict(_new_accumulator)
# #     previous_by_location = defaultdict(_new_accumulator)

# #     for row in rows:
# #         local_dt = timezone.localtime(row["bucket_start"], tz)
# #         in_current = current_start <= row["bucket_start"] < current_end
# #         in_previous = previous_start <= row["bucket_start"] < previous_end
# #         if not in_current and not (compare_previous and in_previous):
# #             continue
# #         value, weight = _row_value(row, parameter, tariff)
# #         if value is None:
# #             continue
# #         index, label = _bucket_label(local_dt, granularity)
# #         location = device_locations.get(row["device_id"], {"device_name": row["device_id"], "ac_id": row["device_id"]})
# #         location_label = _location_label(location, params)
# #         if in_current:
# #             _add(current_total, value, weight, kind)
# #             _add(trend_current[index], value, weight, kind)
# #             _add(current_by_location[location_label], value, weight, kind)
# #         elif in_previous:
# #             _add(previous_total, value, weight, kind)
# #             _add(trend_previous[index], value, weight, kind)
# #             _add(previous_by_location[location_label], value, weight, kind)

# #     current_value = _finish(current_total, kind)
# #     previous_value = _finish(previous_total, kind) if compare_previous else None
# #     difference = (current_value - previous_value) if current_value is not None and previous_value is not None else None
# #     percentage = (difference / previous_value * 100) if difference is not None and previous_value not in (0, None) else None

# #     max_index = monthrange(year, month)[1] if granularity == "MONTHLY" else 12
# #     trend = []
# #     for index in range(1, max_index + 1):
# #         current = _finish(trend_current[index], kind)
# #         previous = _finish(trend_previous[index], kind) if compare_previous else None
# #         label = f"{index:02d}" if granularity == "MONTHLY" else datetime(year, index, 1).strftime("%b")
# #         trend.append({"label": label, "current": round(current, 4) if current is not None else None,
# #                       "previous": round(previous, 4) if previous is not None else None})

# #     location_labels = sorted(set(current_by_location) | (set(previous_by_location) if compare_previous else set()))
# #     period_comparison = []
# #     location_comparison = []
# #     for label in location_labels:
# #         current = _finish(current_by_location[label], kind)
# #         previous = _finish(previous_by_location[label], kind) if compare_previous else None
# #         if current is not None or previous is not None:
# #             period_comparison.append({"label": label, "current": round(current, 4) if current is not None else 0,
# #                                       "previous": round(previous, 4) if previous is not None else 0})
# #         if current is not None:
# #             location_comparison.append({"label": label, "value": round(current, 4)})

# #     # Current month/year may be incomplete. Do not fabricate future zero readings;
# #     # the note tells the UI that the selected period is still in progress.
# #     now_local = timezone.localtime(timezone.now(), tz)
# #     is_incomplete = current_start <= now_local < current_end
# #     note = "Selected period is still in progress; future dates have no readings yet." if is_incomplete else ""
# #     unit = "₹" if parameter == "energy_cost" else PARAMETERS[parameter]["unit"]

# #     return Response({
# #         "status": "success",
# #         "meta": {
# #             "parameter": parameter,
# #             "unit": unit,
# #             "granularity": granularity,
# #             "selected_period": f"{year}-{month:02d}" if granularity == "MONTHLY" else str(year),
# #             "previous_period": (f"{(year - 1 if month == 1 else year):04d}-{(12 if month == 1 else month - 1):02d}" if granularity == "MONTHLY" else str(year - 1)) if compare_previous else None,
# #             "has_data": current_value is not None,
# #             "note": note,
# #         },
# #         "summary": {
# #             "current_value": round(current_value, 4) if current_value is not None else None,
# #             "previous_value": round(previous_value, 4) if previous_value is not None else None,
# #             "difference": round(difference, 4) if difference is not None else None,
# #             "percentage_change": round(percentage, 2) if percentage is not None else None,
# #         },
# #         "period_comparison": period_comparison,
# #         "trend": trend,
# #         "location_comparison": location_comparison,
# #     })


# # @api_view(["GET"])
# # @permission_classes([IsAuthenticated])
# # def ac_benchmark_analytics(request):
# #     """
# #     Compare one of the caller's ACs with an anonymous cross-customer cohort.
# #     Raw peer device/customer identifiers are never returned.
# #     """
# #     selected_ref = str(request.query_params.get("device_id", "")).strip()
# #     visible_devices = accessible_devices(request.user).select_related(
# #         "branch__customer", "site__branch__customer"
# #     )

# #     # First call returns only the caller's own selectable devices.
# #     if not selected_ref:
# #         own_devices = []
# #         for device in visible_devices.order_by("device_name"):
# #             own_devices.append({
# #                 "id": device.ac_id,
# #                 "label": device.device_name or device.ac_id,
# #                 "capacity_ton": device.capacity_ton,
# #                 "manufacturer": device.manufacturer or "",
# #                 "model_number": device.model_number or "",
# #                 "ac_type": device.ac_type or "",
# #                 "compressor_technology": device.compressor_technology or "",
# #             })
# #         return Response({"status": "success", "devices": own_devices})

# #     selected = visible_devices.filter(ac_id=selected_ref).first()
# #     if not selected:
# #         return Response({"status": "error", "message": "Selected AC was not found in your accessible devices."}, status=404)

# #     try:
# #         year = int(request.query_params.get("year", timezone.localdate().year))
# #         month = int(request.query_params.get("month", timezone.localdate().month))
# #         if year < 2000 or year > timezone.localdate().year + 1 or not 1 <= month <= 12:
# #             raise ValueError
# #     except (TypeError, ValueError):
# #         return Response({"status": "error", "message": "Invalid month or year."}, status=400)

# #     tz = timezone.get_current_timezone()
# #     start = timezone.make_aware(datetime(year, month, 1), tz)
# #     end = timezone.make_aware(
# #         datetime(year + 1, 1, 1) if month == 12 else datetime(year, month + 1, 1), tz
# #     )

# #     selected_customer = device_customer(selected)
# #     if not selected_customer:
# #         return Response({"status": "success", "meta": {"has_benchmark": False, "reason": "Selected AC is not assigned to a customer."}})

# #     # Cohort matching: same AC type and compressor technology, capacity within
# #     # +/- 0.25 ton. Manufacturer/model are retained as product metadata but are
# #     # not used as mandatory filters so the peer group can be sufficiently large.
# #     capacity = selected.capacity_ton
# #     if not capacity or not selected.ac_type or not selected.compressor_technology:
# #         return Response({
# #             "status": "success",
# #             "meta": {"has_benchmark": False, "reason": "Complete capacity, AC type and compressor technology to find comparable ACs."},
# #             "selected": {"device_name": selected.device_name, "capacity_ton": capacity},
# #         })

# #     candidate_devices = ACDevice.objects.select_related(
# #         "branch__customer", "site__branch__customer"
# #     ).filter(
# #         ac_type__iexact=selected.ac_type,
# #         compressor_technology__iexact=selected.compressor_technology,
# #         capacity_ton__gte=max(0, capacity - 0.25),
# #         capacity_ton__lte=capacity + 0.25,
# #     ).exclude(pk=selected.pk)

# #     # Explicitly exclude every device owned by the selected customer's tenant.
# #     peer_ids = []
# #     peer_customer_by_device = {}
# #     for peer in candidate_devices.iterator():
# #         # Tighten matching when the selected AC has these rated values.
# #         # Tolerances allow normal model/label variation without mixing very
# #         # different electrical/cooling classes.
# #         if selected.rated_cooling_capacity_w:
# #             if not peer.rated_cooling_capacity_w or abs(peer.rated_cooling_capacity_w - selected.rated_cooling_capacity_w) / selected.rated_cooling_capacity_w > 0.10:
# #                 continue
# #         if selected.rated_input_power_w:
# #             if not peer.rated_input_power_w or abs(peer.rated_input_power_w - selected.rated_input_power_w) / selected.rated_input_power_w > 0.20:
# #                 continue
# #         owner = device_customer(peer)
# #         if owner and owner.pk != selected_customer.pk:
# #             peer_ids.append(peer.ac_id)
# #             peer_customer_by_device[peer.ac_id] = owner.pk

# #     selected_ids = [selected.ac_id]
# #     all_ids = selected_ids + peer_ids
# #     aggregates = TelemetryAggregate.objects.filter(
# #         interval_seconds=60,
# #         device_id__in=all_ids,
# #         bucket_start__gte=start,
# #         bucket_start__lt=end,
# #     ).values("device_id").annotate(
# #         energy_wh=Sum("energy_delta"),
# #         average_power=Avg("avg_power"),
# #         average_temperature=Avg("avg_temperature"),
# #         average_humidity=Avg("avg_humidity"),
# #         operating_minutes=Count("id", filter=Q(latest_relay=1)),
# #         sample_minutes=Count("id"),
# #     )
# #     by_device = {}
# #     for row in aggregates:
# #         samples = int(row["sample_minutes"] or 0)
# #         if samples < 30:
# #             continue
# #         energy_kwh = float(row["energy_wh"] or 0) / 1000.0
# #         operating_hours = float(row["operating_minutes"] or 0) / 60.0
# #         by_device[row["device_id"]] = {
# #             "energy_kwh": energy_kwh,
# #             "average_power_kw": float(row["average_power"] or 0) / 1000.0,
# #             "operating_hours": operating_hours,
# #             "energy_per_operating_hour": energy_kwh / operating_hours if operating_hours > 0 else None,
# #             "average_temperature": float(row["average_temperature"]) if row["average_temperature"] is not None else None,
# #             "average_humidity": float(row["average_humidity"]) if row["average_humidity"] is not None else None,
# #         }

# #     own = by_device.get(selected.ac_id)
# #     peer_rows = [by_device[device_id] for device_id in peer_ids if device_id in by_device]
# #     contributing_customer_ids = {
# #         peer_customer_by_device[device_id] for device_id in peer_ids if device_id in by_device
# #     }

# #     # Require at least 20 peer devices represented by at least 5 other customers.
# #     # This is a conservative product threshold, not a formal anonymity guarantee.
# #     if len(peer_rows) < 20 or len(contributing_customer_ids) < 5:
# #         return Response({
# #             "status": "success",
# #             "meta": {
# #                 "has_benchmark": False,
# #                 "reason": "Not enough comparable AC data yet. Benchmarking requires at least 20 devices from 5 different customers.",
# #                 "period": f"{year}-{month:02d}",
# #             },
# #             "selected": {"device_name": selected.device_name, "capacity_ton": capacity},
# #             "own": own,
# #         })

# #     metric_keys = [
# #         "energy_kwh", "average_power_kw", "operating_hours",
# #         "energy_per_operating_hour", "average_temperature", "average_humidity",
# #     ]
# #     benchmark = {}
# #     for key in metric_keys:
# #         values = [row[key] for row in peer_rows if row.get(key) is not None]
# #         benchmark[key] = {
# #             "average": round(mean(values), 3) if values else None,
# #             "median": round(median(values), 3) if values else None,
# #         }

# #     specification_fields = {
# #         "rated_cooling_capacity_w": "rated_cooling_capacity_w",
# #         "rated_input_power_w": "rated_input_power_w",
# #         "iseer_rating": "iseer_rating",
# #         "bee_star_rating": "bee_star_rating",
# #         "bee_label_year": "bee_label_year",
# #         "annual_energy_consumption_kwh": "annual_energy_consumption_kwh",
# #     }
# #     benchmark_specifications = {}
# #     contributing_peer_ids = [device_id for device_id in peer_ids if device_id in by_device]
# #     contributing_peers = ACDevice.objects.filter(ac_id__in=contributing_peer_ids)
# #     for output_key, model_field in specification_fields.items():
# #         values = [
# #             float(getattr(peer, model_field))
# #             for peer in contributing_peers
# #             if getattr(peer, model_field) is not None
# #         ]
# #         benchmark_specifications[output_key] = {
# #             "average": round(mean(values), 2) if values else None,
# #             "median": round(median(values), 2) if values else None,
# #         }

# #     return Response({
# #         "status": "success",
# #         "meta": {
# #             "has_benchmark": True,
# #             "period": f"{year}-{month:02d}",
# #             "peer_group": "Anonymous similar AC units",
# #             "peer_count_label": "20+ comparable ACs",
# #             "customer_count_label": "5+ customers",
# #         },
# #         "selected": {
# #             "device_name": selected.device_name,
# #             "capacity_ton": selected.capacity_ton,
# #             "manufacturer": selected.manufacturer or "",
# #             "model_number": selected.model_number or "",
# #             "ac_type": selected.ac_type or "",
# #             "compressor_technology": selected.compressor_technology or "",
# #             "rated_cooling_capacity_w": selected.rated_cooling_capacity_w,
# #             "rated_input_power_w": selected.rated_input_power_w,
# #             "iseer_rating": selected.iseer_rating,
# #             "bee_star_rating": selected.bee_star_rating,
# #             "bee_label_year": selected.bee_label_year,
# #             "annual_energy_consumption_kwh": selected.annual_energy_consumption_kwh,
# #         },
# #         "own": own,
# #         "benchmark": benchmark,
# #         "benchmark_specifications": benchmark_specifications,
# #         "comparison_metrics": [
# #             {"key": key, "own": own.get(key) if own else None, **benchmark[key]}
# #             for key in metric_keys
# #         ],
# #     })


# # @api_view(["GET"])
# # @permission_classes([IsAuthenticated])
# # def ac_to_ac_comparison(request):
# #     """Compare selected accessible ACs using product specifications and actual telemetry."""
# #     raw_ids = str(request.query_params.get("device_ids", "")).strip()
# #     if not raw_ids:
# #         devices = accessible_devices(request.user).select_related(
# #             "branch__customer", "site__branch__customer"
# #         ).order_by("device_name", "ac_id")
# #         return Response({
# #             "status": "success",
# #             "devices": [{
# #                 "id": d.ac_id,
# #                 "label": d.device_name or d.ac_id,
# #                 "ac_id": d.ac_id,
# #                 "manufacturer": d.manufacturer or "",
# #                 "model_number": d.model_number or "",
# #                 "ac_type": d.ac_type or "",
# #                 "compressor_technology": d.compressor_technology or "",
# #                 "capacity_ton": d.capacity_ton,
# #             } for d in devices]
# #         })

# #     ids = list(dict.fromkeys([v.strip() for v in raw_ids.split(",") if v.strip()]))
# #     if len(ids) < 2 or len(ids) > 6:
# #         return Response({"status": "error", "message": "Select between 2 and 6 AC units."}, status=400)

# #     devices = list(accessible_devices(request.user).filter(ac_id__in=ids).select_related(
# #         "branch__customer", "site__branch__customer"
# #     ))
# #     by_id = {d.ac_id: d for d in devices}
# #     if len(by_id) != len(ids):
# #         return Response({"status": "error", "message": "One or more selected ACs are unavailable or outside your access."}, status=403)

# #     try:
# #         year = int(request.query_params.get("year", timezone.localdate().year))
# #         month = int(request.query_params.get("month", timezone.localdate().month))
# #         if year < 2000 or year > timezone.localdate().year + 1 or not 1 <= month <= 12:
# #             raise ValueError
# #     except (TypeError, ValueError):
# #         return Response({"status": "error", "message": "Invalid month or year."}, status=400)

# #     tz = timezone.get_current_timezone()
# #     start = timezone.make_aware(datetime(year, month, 1), tz)
# #     end = timezone.make_aware(
# #         datetime(year + 1, 1, 1) if month == 12 else datetime(year, month + 1, 1), tz
# #     )
# #     aggregates = TelemetryAggregate.objects.filter(
# #         interval_seconds=60, device_id__in=ids,
# #         bucket_start__gte=start, bucket_start__lt=end,
# #     ).values("device_id").annotate(
# #         energy_wh=Sum("energy_delta"),
# #         average_power=Avg("avg_power"),
# #         average_voltage=Avg("avg_voltage"),
# #         average_current=Avg("avg_current"),
# #         average_temperature=Avg("avg_temperature"),
# #         average_humidity=Avg("avg_humidity"),
# #         operating_minutes=Count("id", filter=Q(latest_relay=1)),
# #         sample_minutes=Count("id"),
# #     )
# #     telemetry = {row["device_id"]: row for row in aggregates}

# #     result = []
# #     spec_fields = [
# #         "manufacturer", "model_number", "ac_type", "compressor_technology",
# #         "rated_cooling_capacity_w", "rated_input_power_w", "iseer_rating",
# #         "bee_star_rating", "bee_label_year", "annual_energy_consumption_kwh",
# #     ]
# #     for ac_id in ids:
# #         device = by_id[ac_id]
# #         row = telemetry.get(ac_id, {})
# #         energy_kwh = float(row.get("energy_wh") or 0) / 1000
# #         operating_hours = float(row.get("operating_minutes") or 0) / 60
# #         result.append({
# #             "id": device.ac_id,
# #             "label": device.device_name or device.ac_id,
# #             "specifications": {key: getattr(device, key) for key in spec_fields},
# #             "telemetry": {
# #                 "energy_kwh": round(energy_kwh, 3),
# #                 "average_power_kw": round(float(row["average_power"]) / 1000, 3) if row.get("average_power") is not None else None,
# #                 "average_voltage_v": round(float(row["average_voltage"]), 2) if row.get("average_voltage") is not None else None,
# #                 "average_current_a": round(float(row["average_current"]), 3) if row.get("average_current") is not None else None,
# #                 "average_temperature_c": round(float(row["average_temperature"]), 2) if row.get("average_temperature") is not None else None,
# #                 "average_humidity_pct": round(float(row["average_humidity"]), 2) if row.get("average_humidity") is not None else None,
# #                 "operating_hours": round(operating_hours, 2),
# #                 "sample_minutes": int(row.get("sample_minutes") or 0),
# #             },
# #         })
# #     return Response({
# #         "status": "success", "period": f"{year}-{month:02d}",
# #         "devices": result,
# #         "note": "Telemetry values are actual recorded averages/totals for the selected month. Different set temperatures and environmental conditions can affect energy comparisons.",
# #     })


# # # ---------------------------------------------------------------------------
# # # Anonymous multi-tenant AC benchmarking
# # # ---------------------------------------------------------------------------
# # from datetime import timedelta as _benchmark_timedelta
# # from django.db.models import Avg as _BAvg, Count as _BCount, Sum as _BSum, Q as _BQ
# # from rest_framework.decorators import api_view as _api_view, permission_classes as _permission_classes
# # from rest_framework.permissions import IsAuthenticated as _IsAuthenticated
# # from rest_framework.response import Response as _Response
# # from .models import ACDevice as _ACDevice, TelemetryAggregate as _TelemetryAggregate, Role as _Role
# # from .access_scope import accessible_devices as _accessible_devices, device_customer as _device_customer


# # @_api_view(["GET"])
# # @_permission_classes([_IsAuthenticated])
# # def anonymous_ac_benchmarks(request):
# #     """
# #     Privacy-safe aggregate benchmarks. The API never returns customer/owner/
# #     branch/device identifiers. Cross-customer customer-group comparisons are
# #     limited to organization super admins; other roles are scoped to their own
# #     accessible devices and cannot request the customer grouping.
# #     """
# #     user = request.user
# #     mode = str(request.query_params.get("mode", "brand")).lower()
# #     metric = str(request.query_params.get("metric", "health_score")).lower()
# #     period = str(request.query_params.get("period", "30d")).lower()
# #     capacity_filter = str(request.query_params.get("capacity", "all")).lower()
# #     ac_type = str(request.query_params.get("ac_type", "all")).lower()
# #     compressor = str(request.query_params.get("compressor", "all")).lower()

# #     if mode not in {"customer", "brand", "model", "industry"}:
# #         return _Response({"detail": "Unsupported benchmark mode."}, status=400)
# #     if metric not in {"health_score", "abnormal_rate", "energy_per_ton_hour", "avg_power", "alert_rate", "maintenance_rate", "availability"}:
# #         return _Response({"detail": "Unsupported benchmark metric."}, status=400)
# #     period_days = {"7d": 7, "30d": 30, "90d": 90, "365d": 365}.get(period)
# #     if not period_days:
# #         return _Response({"detail": "Unsupported benchmark period."}, status=400)

# #     is_platform_admin = user.role == _Role.ORG_SUPER_ADMIN
# #     if mode == "customer" and not is_platform_admin:
# #         return _Response({"detail": "Customer-wise cross-customer benchmarking is restricted to platform administrators."}, status=403)

# #     # Organization super admins can compare only within their own organization.
# #     if is_platform_admin:
# #         devices_qs = _ACDevice.objects.filter(
# #             branch__customer__organization_id=user.organization_id
# #         ).select_related("branch__customer", "site__branch__customer")
# #     else:
# #         devices_qs = _accessible_devices(user).select_related(
# #             "branch__customer", "site__branch__customer"
# #         )

# #     if ac_type != "all":
# #         devices_qs = devices_qs.filter(ac_type__iexact=ac_type)
# #     if compressor != "all":
# #         compressor_value = "INVERTER" if compressor == "inverter" else "NON_INVERTER"
# #         devices_qs = devices_qs.filter(compressor_technology__iexact=compressor_value)

# #     if capacity_filter != "all":
# #         if capacity_filter == "2.3+":
# #             devices_qs = devices_qs.filter(capacity_ton__gte=2.3)
# #         else:
# #             try:
# #                 low, high = [float(v) for v in capacity_filter.split("-", 1)]
# #                 devices_qs = devices_qs.filter(capacity_ton__gte=low, capacity_ton__lte=high)
# #             except (TypeError, ValueError):
# #                 return _Response({"detail": "Invalid capacity filter."}, status=400)

# #     device_rows = list(devices_qs.distinct())
# #     if not device_rows:
# #         return _Response({"results": [], "viewer_role": user.role, "meta": {"min_cohort_size": 10, "suppressed_count": 0}})

# #     now = timezone.now()
# #     start = now - _benchmark_timedelta(days=period_days)
# #     ids = [d.ac_id for d in device_rows]
# #     aggregates = _TelemetryAggregate.objects.filter(
# #         device_id__in=ids, interval_seconds=60, bucket_start__gte=start, bucket_start__lte=now
# #     ).values("device_id").annotate(
# #         avg_power_w=_BAvg("avg_power"),
# #         avg_voltage_v=_BAvg("avg_voltage"),
# #         avg_pf=_BAvg("latest_power_factor"),
# #         avg_frequency=_BAvg("latest_frequency"),
# #         energy_wh=_BSum("energy_delta"),
# #         operating_minutes=_BCount("id", filter=_BQ(latest_relay=1)),
# #         samples=_BCount("id"),
# #         alarm_minutes=_BCount("id", filter=_BQ(latest_alarm_status__gt=0)),
# #     )
# #     telem = {r["device_id"]: r for r in aggregates}

# #     groups = {}
# #     for device in device_rows:
# #         customer = _device_customer(device)
# #         if mode == "customer":
# #             # Stable opaque grouping label; customer identity never leaves server.
# #             key = ("customer", customer.pk if customer else None)
# #         elif mode == "brand":
# #             key = ("brand", (device.manufacturer or "").strip().casefold())
# #         elif mode == "model":
# #             key = ("model", (device.manufacturer or "").strip().casefold(),
# #                    (device.model_number or "").strip().casefold(),
# #                    round(float(device.capacity_ton), 1) if device.capacity_ton is not None else None,
# #                    (device.ac_type or "").strip().casefold(),
# #                    (device.compressor_technology or "").strip().casefold())
# #         else:
# #             key = ("industry", "all")
# #         if not key[-1] and mode in {"brand", "model"}:
# #             continue
# #         groups.setdefault(key, []).append((device, telem.get(device.ac_id, {}), customer))

# #     min_cohort = 10
# #     results = []
# #     suppressed = 0
# #     for index, (key, members) in enumerate(groups.items(), start=1):
# #         # Enforce cohort floor before computing or returning any values.
# #         if len(members) < min_cohort:
# #             suppressed += 1
# #             continue
# #         readings = [row for _, row, _ in members if row.get("samples")]
# #         if not readings:
# #             suppressed += 1
# #             continue
# #         abnormal_devices = 0
# #         alert_devices = 0
# #         maint_devices = 0
# #         health_scores = []
# #         powers = []
# #         energy_intensity = []
# #         avail_values = []
# #         for device, row, _customer in members:
# #             if not row.get("samples"):
# #                 continue
# #             voltage = row.get("avg_voltage_v")
# #             pf = row.get("avg_pf")
# #             frequency = row.get("avg_frequency")
# #             reasons = int(voltage is not None and not 207 <= float(voltage) <= 253)
# #             reasons += int(pf is not None and float(pf) < 0.8)
# #             reasons += int(frequency is not None and not 49 <= float(frequency) <= 51)
# #             abnormal_devices += int(reasons > 0)
# #             alert_devices += int((row.get("alarm_minutes") or 0) > 0)
# #             maint_devices += int(bool(device.last_maintenance_date and (now.date() - device.last_maintenance_date).days > 180))
# #             score = max(0, 100 - reasons * 20 - (20 if (row.get("alarm_minutes") or 0) else 0))
# #             health_scores.append(score)
# #             if row.get("avg_power_w") is not None:
# #                 powers.append(float(row["avg_power_w"]))
# #             hours = float(row.get("operating_minutes") or 0) / 60
# #             kwh = float(row.get("energy_wh") or 0) / 1000
# #             if hours > 0 and device.capacity_ton and device.capacity_ton > 0:
# #                 energy_intensity.append(kwh / (hours * float(device.capacity_ton)))
# #             avail_values.append(min(100, float(row.get("samples") or 0) / max(1, period_days * 24 * 60) * 100))

# #         denominator = len(members)
# #         values = {
# #             "health_score": (sum(health_scores) / len(health_scores)) if health_scores else None,
# #             "abnormal_rate": abnormal_devices / denominator * 100,
# #             "energy_per_ton_hour": (sum(energy_intensity) / len(energy_intensity)) if energy_intensity else None,
# #             "avg_power": (sum(powers) / len(powers)) if powers else None,
# #             "alert_rate": alert_devices / denominator * 100,
# #             "maintenance_rate": maint_devices / denominator * 100,
# #             "availability": (sum(avail_values) / len(avail_values)) if avail_values else None,
# #         }
# #         value = values.get(metric)
# #         if value is None:
# #             suppressed += 1
# #             continue

        
# #         if mode == "customer":
# #             label = f"Customer Group {len(results) + 1:02d}"

# #         elif mode == "brand":
# #             first_device = members[0][0]
# #             master_model = getattr(first_device, "master_model", None)
# #             master_brand = getattr(master_model, "brand", None) if master_model else None

# #             label = (
# #                 getattr(master_brand, "brand_name", None)
# #                 or first_device.manufacturer
# #                 or f"Brand Group {len(results) + 1:02d}"
# #             )

# #         elif mode == "model":
# #             first_device = members[0][0]
# #             master_model = getattr(first_device, "master_model", None)

# #             if master_model:
# #                 brand = getattr(master_model, "brand", None)
# #                 brand_name = getattr(brand, "brand_name", "") if brand else ""
# #                 model_number = getattr(master_model, "model_number", "")
# #             else:
# #                 brand_name = first_device.manufacturer or ""
# #                 model_number = first_device.model_number or ""

# #             label = (
# #                 f"{brand_name} {model_number}".strip()
# #                 or f"Model Group {len(results) + 1:02d}"
# #             )

# #         else:
# #             label = "Industry benchmark"


# #         results.append({
# #             "label": label,
# #             "value": round(float(value), 3),
# #             "device_count": len(members),
# #             "coverage_pct": round(len(readings) / denominator * 100, 1),
# #             "period_label": period,
# #         })

# #     # Return only aggregates and coarse group labels. No IDs, names, locations,
# #     # ownership fields, raw readings or individual-device details.
# #     return _Response({
# #         "results": results,
# #         "viewer_role": user.role,
# #         "meta": {
# #             "min_cohort_size": min_cohort,
# #             "suppressed_count": suppressed,
# #             "generated_at": now.isoformat(),
# #             "period_days": period_days,
# #         },
# #     })


# from calendar import monthrange
# from datetime import datetime, timedelta
# from collections import defaultdict
# from statistics import mean, median

# from django.db.models import Avg, Count, Q, Sum

# from django.utils import timezone
# from rest_framework.decorators import api_view, permission_classes
# from rest_framework.permissions import IsAuthenticated
# from rest_framework.response import Response

# from .models import ACDevice, TelemetryAggregate
# from .access_scope import accessible_devices, device_customer
# from .views import filter_by_location

# PARAMETERS = {
#     "energy": {"unit": "kWh", "kind": "sum", "field": "energy_delta", "scale": 0.001},
#     "power": {"unit": "kW", "kind": "average", "field": "avg_power", "count": "power_sample_count"},
#     "voltage": {"unit": "V", "kind": "average", "field": "avg_voltage", "count": "voltage_sample_count"},
#     "current": {"unit": "A", "kind": "average", "field": "avg_current", "count": "current_sample_count"},
#     "temperature": {"unit": "°C", "kind": "average", "field": "avg_temperature", "count": "temperature_sample_count"},
#     "humidity": {"unit": "%", "kind": "average", "field": "avg_humidity", "count": "humidity_sample_count"},
#     "frequency": {"unit": "Hz", "kind": "latest_average", "field": "latest_frequency"},
#     "power_factor": {"unit": "", "kind": "latest_average", "field": "latest_power_factor"},
# }


# def _period_bounds(granularity, year, month, tz):
#     if granularity == "MONTHLY":
#         start = timezone.make_aware(datetime(year, month, 1), tz)
#         if month == 12:
#             end = timezone.make_aware(datetime(year + 1, 1, 1), tz)
#         else:
#             end = timezone.make_aware(datetime(year, month + 1, 1), tz)
#         previous_year, previous_month = (year - 1, 12) if month == 1 else (year, month - 1)
#         previous_start = timezone.make_aware(datetime(previous_year, previous_month, 1), tz)
#         previous_end = start
#         return start, end, previous_start, previous_end

#     start = timezone.make_aware(datetime(year, 1, 1), tz)
#     end = timezone.make_aware(datetime(year + 1, 1, 1), tz)
#     previous_start = timezone.make_aware(datetime(year - 1, 1, 1), tz)
#     return start, end, previous_start, start


# def _device_location(device):
#     branch = device.branch or (device.site.branch if device.site_id and device.site else None)
#     site = device.site if device.site_id else None
#     result = {
#         "device_name": device.device_name or device.ac_id,
#         "ac_id": device.ac_id,
#         "floor_name": site.floor.name if site and site.floor_id else "",
#         "branch_name": branch.name if branch else "",
#         "state_name": "", "district_name": "", "taluka_name": "", "city_name": "",
#         "zone_name": "", "circle_name": "", "region_name": "", "division_name": "",
#     }
#     if not branch:
#         return result
#     if branch.city_id or branch.taluka_id:
#         taluka = branch.city.taluka if branch.city_id else branch.taluka
#         district = taluka.district if taluka_id_exists(taluka) else None
#         state = district.state if district else None
#         result.update({
#             "city_name": branch.city.name if branch.city_id else "",
#             "taluka_name": taluka.name if taluka else "",
#             "district_name": district.name if district else "",
#             "state_name": state.name if state else "",
#         })
#     elif branch.zone_id:
#         result.update({"zone_name": branch.zone.name})
#     elif branch.circle_id:
#         result.update({"circle_name": branch.circle.name, "zone_name": branch.circle.zone.name})
#     elif branch.region_id:
#         region = branch.region
#         zone = region.zone if region.zone_id else (region.circle.zone if region.circle_id else None)
#         levels = (branch.customer.zonal_hierarchy_config or {}).get("levels", []) if branch.customer_id else []
#         result.update({
#             "region_name": region.name,
#             "circle_name": region.circle.name if "circle" in levels and region.circle_id else "",
#             "zone_name": zone.name if zone else "",
#         })
#     elif branch.division_id:
#         division = branch.division
#         region = division.region if division else None
#         circle = region.circle if region and region.circle_id else None
#         zone = region.zone if region and region.zone_id else (circle.zone if circle else None)
#         levels = (branch.customer.zonal_hierarchy_config or {}).get("levels", []) if branch.customer_id else []
#         result.update({
#             "division_name": division.name if division else "",
#             "region_name": region.name if region and "region" in levels else "",
#             "circle_name": circle.name if circle and "circle" in levels else "",
#             "zone_name": zone.name if zone else "",
#         })
#     return result


# def taluka_id_exists(taluka):
#     return bool(taluka and taluka.district_id)


# def _location_label(location, filters):
#     hierarchy = str(filters.get("hierarchy", "GEOGRAPHICAL")).upper()
#     if hierarchy == "ZONAL":
#         chain = [
#             ("zone", "circle_name", "Zone"),
#             ("circle", "region_name", "Circle"),
#             ("region", "division_name", "Region"),
#             ("division", "branch_name", "Division"),
#             ("branch", "floor_name", "Branch"),
#             ("floor", "device_name", "Floor"),
#         ]
#         default_key = "zone_name"
#     else:
#         chain = [
#             ("state", "district_name", "State"),
#             ("district", "taluka_name", "District"),
#             ("taluka", "branch_name", "Taluka"),
#             ("branch", "floor_name", "Branch"),
#             ("floor", "device_name", "Floor"),
#         ]
#         default_key = "state_name"

#     selected_level = None
#     for filter_key, _, _ in chain:
#         if filters.get(filter_key):
#             selected_level = filter_key
#     if selected_level:
#         next_key = next((field for key, field, _ in chain if key == selected_level), "device_name")
#         label = location.get(next_key)
#         if label:
#             return str(label)
#         if selected_level in ("branch", "floor"):
#             return str(location.get("device_name") or location.get("ac_id") or "Unassigned")
#     return str(location.get(default_key) or location.get("branch_name") or location.get("device_name") or "Unassigned")


# def _row_value(row, parameter, tariff):
#     config = PARAMETERS[parameter]
#     if parameter == "energy_cost":
#         return float(row.get("energy_delta") or 0) * 0.001 * tariff, 1.0
#     if config["kind"] == "sum":
#         return float(row.get(config["field"]) or 0) * config.get("scale", 1), 1.0
#     value = row.get(config["field"])
#     if value is None:
#         return None, 0.0
#     if parameter in ("power", "current") and not row.get("latest_relay"):
#         value = 0.0
#     count_field = config.get("count")
#     if count_field:
#         weight = float(row.get(count_field) or row.get("sample_count") or 1)
#     else:
#         weight = 1.0
#     return float(value), weight


# def _new_accumulator():
#     return {"sum": 0.0, "weight": 0.0, "has": False}


# def _add(acc, value, weight, kind):
#     if value is None:
#         return
#     acc["has"] = True
#     if kind == "sum":
#         acc["sum"] += value
#     else:
#         acc["sum"] += value * weight
#         acc["weight"] += weight


# def _finish(acc, kind):
#     if not acc["has"]:
#         return None
#     if kind == "sum":
#         return acc["sum"]
#     return acc["sum"] / acc["weight"] if acc["weight"] else None


# def _bucket_label(local_dt, granularity):
#     if granularity == "MONTHLY":
#         return local_dt.day, f"{local_dt.day:02d}"
#     return local_dt.month, local_dt.strftime("%b")


# @api_view(["GET"])
# @permission_classes([IsAuthenticated])
# def comparison_analytics(request):
#     """Read-only analytics built from existing 60-second TelemetryAggregate rows."""
#     params = request.query_params
#     parameter = str(params.get("parameter", "energy")).strip().lower()
#     granularity = str(params.get("granularity", "MONTHLY")).strip().upper()
#     if parameter not in (*PARAMETERS.keys(), "energy_cost"):
#         return Response({"status": "error", "message": "Unsupported parameter."}, status=400)
#     if granularity not in ("MONTHLY", "YEARLY"):
#         return Response({"status": "error", "message": "granularity must be MONTHLY or YEARLY."}, status=400)

#     try:
#         year = int(params.get("year"))
#         month = int(params.get("month", timezone.localdate().month))
#         if year < 2000 or year > timezone.localdate().year + 1:
#             raise ValueError
#         if granularity == "MONTHLY" and not 1 <= month <= 12:
#             raise ValueError
#         tariff = float(params.get("tariff_per_kwh", 0) or 0)
#         if parameter == "energy_cost" and tariff <= 0:
#             return Response({"status": "error", "message": "tariff_per_kwh must be greater than zero for energy cost."}, status=400)
#     except (TypeError, ValueError):
#         return Response({"status": "error", "message": "Invalid year, month, or tariff."}, status=400)

#     compare_previous = str(params.get("compare_previous", "true")).lower() in ("1", "true", "yes", "on")
#     tz = timezone.get_current_timezone()
#     current_start, current_end, previous_start, previous_end = _period_bounds(granularity, year, month, tz)

#     # Start with role-scoped registered devices. Never trust browser-provided
#     # device/customer identifiers as an authorization boundary.
#     allowed_ids = list(accessible_devices(request.user).values_list("ac_id", flat=True).distinct())
#     if not allowed_ids:
#         return Response({"status": "success", "meta": {"has_data": False}, "summary": {}, "period_comparison": [], "trend": [], "location_comparison": []})

#     # Apply the exact same location-filter semantics as the existing /api/ac-data/ endpoint.
#     filtered_records = filter_by_location([{"ac_id": ac_id} for ac_id in allowed_ids], request)
#     device_ids = [record["ac_id"] for record in filtered_records]
#     if not device_ids:
#         return Response({"status": "success", "meta": {"has_data": False}, "summary": {}, "period_comparison": [], "trend": [], "location_comparison": []})

#     start = previous_start if compare_previous else current_start
#     rows = list(TelemetryAggregate.objects.filter(
#         interval_seconds=60,
#         device_id__in=device_ids,
#         bucket_start__gte=start,
#         bucket_start__lt=current_end,
#     ).values(
#         "device_id", "bucket_start", "sample_count", "energy_delta", "latest_relay",
#         "avg_power", "power_sample_count", "avg_voltage", "voltage_sample_count",
#         "avg_current", "current_sample_count", "avg_temperature", "temperature_sample_count",
#         "avg_humidity", "humidity_sample_count", "latest_frequency", "latest_power_factor",
#     ).order_by("bucket_start"))

#     devices = ACDevice.objects.filter(ac_id__in=device_ids).select_related(
#         "branch__customer", "branch__city__taluka__district__state",
#         "branch__taluka__district__state", "branch__division__region__circle__zone",
#         "site__branch__city__taluka__district__state", "site__branch__taluka__district__state",
#         "site__branch__division__region__circle__zone", "site__floor",
#     )
#     device_locations = {device.ac_id: _device_location(device) for device in devices}

#     kind = "sum" if parameter in ("energy", "energy_cost") else "average"
#     current_total = _new_accumulator()
#     previous_total = _new_accumulator()
#     trend_current = defaultdict(_new_accumulator)
#     trend_previous = defaultdict(_new_accumulator)
#     current_by_location = defaultdict(_new_accumulator)
#     previous_by_location = defaultdict(_new_accumulator)

#     for row in rows:
#         local_dt = timezone.localtime(row["bucket_start"], tz)
#         in_current = current_start <= row["bucket_start"] < current_end
#         in_previous = previous_start <= row["bucket_start"] < previous_end
#         if not in_current and not (compare_previous and in_previous):
#             continue
#         value, weight = _row_value(row, parameter, tariff)
#         if value is None:
#             continue
#         index, label = _bucket_label(local_dt, granularity)
#         location = device_locations.get(row["device_id"], {"device_name": row["device_id"], "ac_id": row["device_id"]})
#         location_label = _location_label(location, params)
#         if in_current:
#             _add(current_total, value, weight, kind)
#             _add(trend_current[index], value, weight, kind)
#             _add(current_by_location[location_label], value, weight, kind)
#         elif in_previous:
#             _add(previous_total, value, weight, kind)
#             _add(trend_previous[index], value, weight, kind)
#             _add(previous_by_location[location_label], value, weight, kind)

#     current_value = _finish(current_total, kind)
#     previous_value = _finish(previous_total, kind) if compare_previous else None
#     difference = (current_value - previous_value) if current_value is not None and previous_value is not None else None
#     percentage = (difference / previous_value * 100) if difference is not None and previous_value not in (0, None) else None

#     max_index = monthrange(year, month)[1] if granularity == "MONTHLY" else 12
#     trend = []
#     for index in range(1, max_index + 1):
#         current = _finish(trend_current[index], kind)
#         previous = _finish(trend_previous[index], kind) if compare_previous else None
#         label = f"{index:02d}" if granularity == "MONTHLY" else datetime(year, index, 1).strftime("%b")
#         trend.append({"label": label, "current": round(current, 4) if current is not None else None,
#                       "previous": round(previous, 4) if previous is not None else None})

#     location_labels = sorted(set(current_by_location) | (set(previous_by_location) if compare_previous else set()))
#     period_comparison = []
#     location_comparison = []
#     for label in location_labels:
#         current = _finish(current_by_location[label], kind)
#         previous = _finish(previous_by_location[label], kind) if compare_previous else None
#         if current is not None or previous is not None:
#             period_comparison.append({"label": label, "current": round(current, 4) if current is not None else 0,
#                                       "previous": round(previous, 4) if previous is not None else 0})
#         if current is not None:
#             location_comparison.append({"label": label, "value": round(current, 4)})

#     # Current month/year may be incomplete. Do not fabricate future zero readings;
#     # the note tells the UI that the selected period is still in progress.
#     now_local = timezone.localtime(timezone.now(), tz)
#     is_incomplete = current_start <= now_local < current_end
#     note = "Selected period is still in progress; future dates have no readings yet." if is_incomplete else ""
#     unit = "₹" if parameter == "energy_cost" else PARAMETERS[parameter]["unit"]

#     return Response({
#         "status": "success",
#         "meta": {
#             "parameter": parameter,
#             "unit": unit,
#             "granularity": granularity,
#             "selected_period": f"{year}-{month:02d}" if granularity == "MONTHLY" else str(year),
#             "previous_period": (f"{(year - 1 if month == 1 else year):04d}-{(12 if month == 1 else month - 1):02d}" if granularity == "MONTHLY" else str(year - 1)) if compare_previous else None,
#             "has_data": current_value is not None,
#             "note": note,
#         },
#         "summary": {
#             "current_value": round(current_value, 4) if current_value is not None else None,
#             "previous_value": round(previous_value, 4) if previous_value is not None else None,
#             "difference": round(difference, 4) if difference is not None else None,
#             "percentage_change": round(percentage, 2) if percentage is not None else None,
#         },
#         "period_comparison": period_comparison,
#         "trend": trend,
#         "location_comparison": location_comparison,
#     })


# @api_view(["GET"])
# @permission_classes([IsAuthenticated])
# def ac_benchmark_analytics(request):
#     """
#     Compare one of the caller's ACs with an anonymous cross-customer cohort.
#     Raw peer device/customer identifiers are never returned.
#     """
#     selected_ref = str(request.query_params.get("device_id", "")).strip()
#     visible_devices = accessible_devices(request.user).select_related(
#         "branch__customer", "site__branch__customer"
#     )

#     # First call returns only the caller's own selectable devices.
#     if not selected_ref:
#         own_devices = []
#         for device in visible_devices.order_by("device_name"):
#             own_devices.append({
#                 "id": device.ac_id,
#                 "label": device.device_name or device.ac_id,
#                 "capacity_ton": device.capacity_ton,
#                 "manufacturer": device.manufacturer or "",
#                 "model_number": device.model_number or "",
#                 "ac_type": device.ac_type or "",
#                 "compressor_technology": device.compressor_technology or "",
#             })
#         return Response({"status": "success", "devices": own_devices})

#     selected = visible_devices.filter(ac_id=selected_ref).first()
#     if not selected:
#         return Response({"status": "error", "message": "Selected AC was not found in your accessible devices."}, status=404)

#     try:
#         year = int(request.query_params.get("year", timezone.localdate().year))
#         month = int(request.query_params.get("month", timezone.localdate().month))
#         if year < 2000 or year > timezone.localdate().year + 1 or not 1 <= month <= 12:
#             raise ValueError
#     except (TypeError, ValueError):
#         return Response({"status": "error", "message": "Invalid month or year."}, status=400)

#     tz = timezone.get_current_timezone()
#     start = timezone.make_aware(datetime(year, month, 1), tz)
#     end = timezone.make_aware(
#         datetime(year + 1, 1, 1) if month == 12 else datetime(year, month + 1, 1), tz
#     )

#     selected_customer = device_customer(selected)
#     if not selected_customer:
#         return Response({"status": "success", "meta": {"has_benchmark": False, "reason": "Selected AC is not assigned to a customer."}})

#     # Cohort matching: same AC type and compressor technology, capacity within
#     # +/- 0.25 ton. Manufacturer/model are retained as product metadata but are
#     # not used as mandatory filters so the peer group can be sufficiently large.
#     capacity = selected.capacity_ton
#     if not capacity or not selected.ac_type or not selected.compressor_technology:
#         return Response({
#             "status": "success",
#             "meta": {"has_benchmark": False, "reason": "Complete capacity, AC type and compressor technology to find comparable ACs."},
#             "selected": {"device_name": selected.device_name, "capacity_ton": capacity},
#         })

#     candidate_devices = ACDevice.objects.select_related(
#         "branch__customer", "site__branch__customer"
#     ).filter(
#         ac_type__iexact=selected.ac_type,
#         compressor_technology__iexact=selected.compressor_technology,
#         capacity_ton__gte=max(0, capacity - 0.25),
#         capacity_ton__lte=capacity + 0.25,
#     ).exclude(pk=selected.pk)

#     # Explicitly exclude every device owned by the selected customer's tenant.
#     peer_ids = []
#     peer_customer_by_device = {}
#     for peer in candidate_devices.iterator():
#         # Tighten matching when the selected AC has these rated values.
#         # Tolerances allow normal model/label variation without mixing very
#         # different electrical/cooling classes.
#         if selected.rated_cooling_capacity_w:
#             if not peer.rated_cooling_capacity_w or abs(peer.rated_cooling_capacity_w - selected.rated_cooling_capacity_w) / selected.rated_cooling_capacity_w > 0.10:
#                 continue
#         if selected.rated_input_power_w:
#             if not peer.rated_input_power_w or abs(peer.rated_input_power_w - selected.rated_input_power_w) / selected.rated_input_power_w > 0.20:
#                 continue
#         owner = device_customer(peer)
#         if owner and owner.pk != selected_customer.pk:
#             peer_ids.append(peer.ac_id)
#             peer_customer_by_device[peer.ac_id] = owner.pk

#     selected_ids = [selected.ac_id]
#     all_ids = selected_ids + peer_ids
#     aggregates = TelemetryAggregate.objects.filter(
#         interval_seconds=60,
#         device_id__in=all_ids,
#         bucket_start__gte=start,
#         bucket_start__lt=end,
#     ).values("device_id").annotate(
#         energy_wh=Sum("energy_delta"),
#         average_power=Avg("avg_power"),
#         average_temperature=Avg("avg_temperature"),
#         average_humidity=Avg("avg_humidity"),
#         operating_minutes=Count("id", filter=Q(latest_relay=1)),
#         sample_minutes=Count("id"),
#     )
#     by_device = {}
#     for row in aggregates:
#         samples = int(row["sample_minutes"] or 0)
#         if samples < 30:
#             continue
#         energy_kwh = float(row["energy_wh"] or 0) / 1000.0
#         operating_hours = float(row["operating_minutes"] or 0) / 60.0
#         by_device[row["device_id"]] = {
#             "energy_kwh": energy_kwh,
#             "average_power_kw": float(row["average_power"] or 0) / 1000.0,
#             "operating_hours": operating_hours,
#             "energy_per_operating_hour": energy_kwh / operating_hours if operating_hours > 0 else None,
#             "average_temperature": float(row["average_temperature"]) if row["average_temperature"] is not None else None,
#             "average_humidity": float(row["average_humidity"]) if row["average_humidity"] is not None else None,
#         }

#     own = by_device.get(selected.ac_id)
#     peer_rows = [by_device[device_id] for device_id in peer_ids if device_id in by_device]
#     contributing_customer_ids = {
#         peer_customer_by_device[device_id] for device_id in peer_ids if device_id in by_device
#     }

#     # Require at least 20 peer devices represented by at least 5 other customers.
#     # This is a conservative product threshold, not a formal anonymity guarantee.
#     if len(peer_rows) < 20 or len(contributing_customer_ids) < 5:
#         return Response({
#             "status": "success",
#             "meta": {
#                 "has_benchmark": False,
#                 "reason": "Not enough comparable AC data yet. Benchmarking requires at least 20 devices from 5 different customers.",
#                 "period": f"{year}-{month:02d}",
#             },
#             "selected": {"device_name": selected.device_name, "capacity_ton": capacity},
#             "own": own,
#         })

#     metric_keys = [
#         "energy_kwh", "average_power_kw", "operating_hours",
#         "energy_per_operating_hour", "average_temperature", "average_humidity",
#     ]
#     benchmark = {}
#     for key in metric_keys:
#         values = [row[key] for row in peer_rows if row.get(key) is not None]
#         benchmark[key] = {
#             "average": round(mean(values), 3) if values else None,
#             "median": round(median(values), 3) if values else None,
#         }

#     specification_fields = {
#         "rated_cooling_capacity_w": "rated_cooling_capacity_w",
#         "rated_input_power_w": "rated_input_power_w",
#         "iseer_rating": "iseer_rating",
#         "bee_star_rating": "bee_star_rating",
#         "bee_label_year": "bee_label_year",
#         "annual_energy_consumption_kwh": "annual_energy_consumption_kwh",
#     }
#     benchmark_specifications = {}
#     contributing_peer_ids = [device_id for device_id in peer_ids if device_id in by_device]
#     contributing_peers = ACDevice.objects.filter(ac_id__in=contributing_peer_ids)
#     for output_key, model_field in specification_fields.items():
#         values = [
#             float(getattr(peer, model_field))
#             for peer in contributing_peers
#             if getattr(peer, model_field) is not None
#         ]
#         benchmark_specifications[output_key] = {
#             "average": round(mean(values), 2) if values else None,
#             "median": round(median(values), 2) if values else None,
#         }

#     return Response({
#         "status": "success",
#         "meta": {
#             "has_benchmark": True,
#             "period": f"{year}-{month:02d}",
#             "peer_group": "Anonymous similar AC units",
#             "peer_count_label": "20+ comparable ACs",
#             "customer_count_label": "5+ customers",
#         },
#         "selected": {
#             "device_name": selected.device_name,
#             "capacity_ton": selected.capacity_ton,
#             "manufacturer": selected.manufacturer or "",
#             "model_number": selected.model_number or "",
#             "ac_type": selected.ac_type or "",
#             "compressor_technology": selected.compressor_technology or "",
#             "rated_cooling_capacity_w": selected.rated_cooling_capacity_w,
#             "rated_input_power_w": selected.rated_input_power_w,
#             "iseer_rating": selected.iseer_rating,
#             "bee_star_rating": selected.bee_star_rating,
#             "bee_label_year": selected.bee_label_year,
#             "annual_energy_consumption_kwh": selected.annual_energy_consumption_kwh,
#         },
#         "own": own,
#         "benchmark": benchmark,
#         "benchmark_specifications": benchmark_specifications,
#         "comparison_metrics": [
#             {"key": key, "own": own.get(key) if own else None, **benchmark[key]}
#             for key in metric_keys
#         ],
#     })


# @api_view(["GET"])
# @permission_classes([IsAuthenticated])
# def ac_to_ac_comparison(request):
#     """Compare selected accessible ACs using product specifications and actual telemetry."""
#     raw_ids = str(request.query_params.get("device_ids", "")).strip()
#     if not raw_ids:
#         devices = accessible_devices(request.user).select_related(
#             "branch__customer", "site__branch__customer"
#         ).order_by("device_name", "ac_id")
#         return Response({
#             "status": "success",
#             "devices": [{
#                 "id": d.ac_id,
#                 "label": d.device_name or d.ac_id,
#                 "ac_id": d.ac_id,
#                 "manufacturer": d.manufacturer or "",
#                 "model_number": d.model_number or "",
#                 "ac_type": d.ac_type or "",
#                 "compressor_technology": d.compressor_technology or "",
#                 "capacity_ton": d.capacity_ton,
#             } for d in devices]
#         })

#     ids = list(dict.fromkeys([v.strip() for v in raw_ids.split(",") if v.strip()]))
#     if len(ids) < 2 or len(ids) > 6:
#         return Response({"status": "error", "message": "Select between 2 and 6 AC units."}, status=400)

#     devices = list(accessible_devices(request.user).filter(ac_id__in=ids).select_related(
#         "branch__customer", "site__branch__customer"
#     ))
#     by_id = {d.ac_id: d for d in devices}
#     if len(by_id) != len(ids):
#         return Response({"status": "error", "message": "One or more selected ACs are unavailable or outside your access."}, status=403)

#     try:
#         year = int(request.query_params.get("year", timezone.localdate().year))
#         month = int(request.query_params.get("month", timezone.localdate().month))
#         if year < 2000 or year > timezone.localdate().year + 1 or not 1 <= month <= 12:
#             raise ValueError
#     except (TypeError, ValueError):
#         return Response({"status": "error", "message": "Invalid month or year."}, status=400)

#     tz = timezone.get_current_timezone()
#     start = timezone.make_aware(datetime(year, month, 1), tz)
#     end = timezone.make_aware(
#         datetime(year + 1, 1, 1) if month == 12 else datetime(year, month + 1, 1), tz
#     )
#     aggregates = TelemetryAggregate.objects.filter(
#         interval_seconds=60, device_id__in=ids,
#         bucket_start__gte=start, bucket_start__lt=end,
#     ).values("device_id").annotate(
#         energy_wh=Sum("energy_delta"),
#         average_power=Avg("avg_power"),
#         average_voltage=Avg("avg_voltage"),
#         average_current=Avg("avg_current"),
#         average_temperature=Avg("avg_temperature"),
#         average_humidity=Avg("avg_humidity"),
#         operating_minutes=Count("id", filter=Q(latest_relay=1)),
#         sample_minutes=Count("id"),
#     )
#     telemetry = {row["device_id"]: row for row in aggregates}

#     result = []
#     spec_fields = [
#         "manufacturer", "model_number", "ac_type", "compressor_technology",
#         "rated_cooling_capacity_w", "rated_input_power_w", "iseer_rating",
#         "bee_star_rating", "bee_label_year", "annual_energy_consumption_kwh",
#     ]
#     for ac_id in ids:
#         device = by_id[ac_id]
#         row = telemetry.get(ac_id, {})
#         energy_kwh = float(row.get("energy_wh") or 0) / 1000
#         operating_hours = float(row.get("operating_minutes") or 0) / 60
#         result.append({
#             "id": device.ac_id,
#             "label": device.device_name or device.ac_id,
#             "specifications": {key: getattr(device, key) for key in spec_fields},
#             "telemetry": {
#                 "energy_kwh": round(energy_kwh, 3),
#                 "average_power_kw": round(float(row["average_power"]) / 1000, 3) if row.get("average_power") is not None else None,
#                 "average_voltage_v": round(float(row["average_voltage"]), 2) if row.get("average_voltage") is not None else None,
#                 "average_current_a": round(float(row["average_current"]), 3) if row.get("average_current") is not None else None,
#                 "average_temperature_c": round(float(row["average_temperature"]), 2) if row.get("average_temperature") is not None else None,
#                 "average_humidity_pct": round(float(row["average_humidity"]), 2) if row.get("average_humidity") is not None else None,
#                 "operating_hours": round(operating_hours, 2),
#                 "sample_minutes": int(row.get("sample_minutes") or 0),
#             },
#         })
#     return Response({
#         "status": "success", "period": f"{year}-{month:02d}",
#         "devices": result,
#         "note": "Telemetry values are actual recorded averages/totals for the selected month. Different set temperatures and environmental conditions can affect energy comparisons.",
#     })


# # ---------------------------------------------------------------------------
# # Anonymous multi-tenant AC benchmarking
# # ---------------------------------------------------------------------------
# from datetime import timedelta as _benchmark_timedelta
# from django.db.models import Avg as _BAvg, Count as _BCount, Sum as _BSum, Q as _BQ
# from rest_framework.decorators import api_view as _api_view, permission_classes as _permission_classes
# from rest_framework.permissions import IsAuthenticated as _IsAuthenticated
# from rest_framework.response import Response as _Response
# from .models import ACDevice as _ACDevice, TelemetryAggregate as _TelemetryAggregate, Role as _Role
# from .access_scope import accessible_devices as _accessible_devices, device_customer as _device_customer


# @_api_view(["GET"])
# @_permission_classes([_IsAuthenticated])
# def anonymous_ac_benchmarks(request):
#     """
#     Privacy-safe aggregate benchmarks. The API never returns customer/owner/
#     branch/device identifiers. Cross-customer customer-group comparisons are
#     limited to organization super admins; other roles are scoped to their own
#     accessible devices and cannot request the customer grouping.
#     """
#     user = request.user
#     mode = str(request.query_params.get("mode", "brand")).lower()
#     metric = str(request.query_params.get("metric", "health_score")).lower()
#     period = str(request.query_params.get("period", "30d")).lower()
#     capacity_filter = str(request.query_params.get("capacity", "all")).lower()
#     ac_type = str(request.query_params.get("ac_type", "all")).lower()
#     compressor = str(request.query_params.get("compressor", "all")).lower()

#     if mode not in {"customer", "brand", "model", "industry"}:
#         return _Response({"detail": "Unsupported benchmark mode."}, status=400)
#     if metric not in {"health_score", "abnormal_rate", "energy_per_ton_hour", "avg_power", "alert_rate", "maintenance_rate", "availability"}:
#         return _Response({"detail": "Unsupported benchmark metric."}, status=400)
#     period_days = {"7d": 7, "30d": 30, "90d": 90, "365d": 365}.get(period)
#     if not period_days:
#         return _Response({"detail": "Unsupported benchmark period."}, status=400)

#     is_platform_admin = user.role == _Role.ORG_SUPER_ADMIN
#     if mode == "customer" and not is_platform_admin:
#         return _Response({"detail": "Customer-wise cross-customer benchmarking is restricted to platform administrators."}, status=403)

#     # Organization super admins can compare only within their own organization.
#     if is_platform_admin:
#         devices_qs = _ACDevice.objects.filter(
#             branch__customer__organization_id=user.organization_id
#         ).select_related("branch__customer", "site__branch__customer")
#     else:
#         devices_qs = _accessible_devices(user).select_related(
#             "branch__customer", "site__branch__customer"
#         )

#     # Main Analytics dashboard filters. These are applied only after the
#     # user's normal access scope has been enforced above.
#     selected_filters = {
#         key: str(request.query_params.get(key, "")).strip()
#         for key in (
#             "customer", "country", "state", "district", "taluka", "city",
#             "zone", "circle", "region", "division", "branch",
#             "building", "floor", "room", "manufacturer", "model_number",
#         )
#     }
#     selected_filters = {key: value for key, value in selected_filters.items() if value}

#     if selected_filters.get("customer"):
#         devices_qs = devices_qs.filter(branch__customer__company__iexact=selected_filters["customer"])
#     if selected_filters.get("branch"):
#         devices_qs = devices_qs.filter(branch__name__iexact=selected_filters["branch"])
#     if selected_filters.get("building"):
#         devices_qs = devices_qs.filter(building__name__iexact=selected_filters["building"])
#     if selected_filters.get("floor"):
#         devices_qs = devices_qs.filter(floor__name__iexact=selected_filters["floor"])
#     if selected_filters.get("room"):
#         devices_qs = devices_qs.filter(room__name__iexact=selected_filters["room"])
#     if selected_filters.get("district"):
#         devices_qs = devices_qs.filter(branch__city__taluka__district__name__iexact=selected_filters["district"])
#     if selected_filters.get("taluka"):
#         devices_qs = devices_qs.filter(branch__taluka__name__iexact=selected_filters["taluka"])
#     if selected_filters.get("city"):
#         devices_qs = devices_qs.filter(
#             _BQ(branch__city__name__iexact=selected_filters["city"]) |
#             _BQ(branch__geographic_city__name__iexact=selected_filters["city"])
#         )
#     if selected_filters.get("state"):
#         devices_qs = devices_qs.filter(
#             _BQ(branch__city__taluka__district__state__name__iexact=selected_filters["state"]) |
#             _BQ(branch__geographic_state__name__iexact=selected_filters["state"])
#         )
#     if selected_filters.get("country"):
#         devices_qs = devices_qs.filter(
#             _BQ(branch__city__taluka__district__state__country__name__iexact=selected_filters["country"]) |
#             _BQ(branch__zone__country__name__iexact=selected_filters["country"])
#         )
#     if selected_filters.get("zone"):
#         devices_qs = devices_qs.filter(branch__zone__name__iexact=selected_filters["zone"])
#     if selected_filters.get("circle"):
#         devices_qs = devices_qs.filter(branch__circle__name__iexact=selected_filters["circle"])
#     if selected_filters.get("region"):
#         devices_qs = devices_qs.filter(branch__region__name__iexact=selected_filters["region"])
#     if selected_filters.get("division"):
#         devices_qs = devices_qs.filter(branch__division__name__iexact=selected_filters["division"])
#     if selected_filters.get("manufacturer"):
#         devices_qs = devices_qs.filter(manufacturer__iexact=selected_filters["manufacturer"])
#     if selected_filters.get("model_number"):
#         devices_qs = devices_qs.filter(model_number__iexact=selected_filters["model_number"])

#     if ac_type != "all":
#         devices_qs = devices_qs.filter(ac_type__iexact=ac_type)
#     if compressor != "all":
#         compressor_value = "INVERTER" if compressor == "inverter" else "NON_INVERTER"
#         devices_qs = devices_qs.filter(compressor_technology__iexact=compressor_value)

#     if capacity_filter != "all":
#         if capacity_filter == "2.3+":
#             devices_qs = devices_qs.filter(capacity_ton__gte=2.3)
#         else:
#             try:
#                 low, high = [float(v) for v in capacity_filter.split("-", 1)]
#                 devices_qs = devices_qs.filter(capacity_ton__gte=low, capacity_ton__lte=high)
#             except (TypeError, ValueError):
#                 return _Response({"detail": "Invalid capacity filter."}, status=400)

#     device_rows = list(devices_qs.distinct())
#     if not device_rows:
#         return _Response({"results": [], "viewer_role": user.role, "meta": {"min_cohort_size": 10, "suppressed_count": 0}})

#     now = timezone.now()
#     start = now - _benchmark_timedelta(days=period_days)
#     ids = [d.ac_id for d in device_rows]
#     aggregates = _TelemetryAggregate.objects.filter(
#         device_id__in=ids, interval_seconds=60, bucket_start__gte=start, bucket_start__lte=now
#     ).values("device_id").annotate(
#         avg_power_w=_BAvg("avg_power"),
#         avg_voltage_v=_BAvg("avg_voltage"),
#         avg_pf=_BAvg("latest_power_factor"),
#         avg_frequency=_BAvg("latest_frequency"),
#         energy_wh=_BSum("energy_delta"),
#         operating_minutes=_BCount("id", filter=_BQ(latest_relay=1)),
#         samples=_BCount("id"),
#         alarm_minutes=_BCount("id", filter=_BQ(latest_alarm_status__gt=0)),
#     )
#     telem = {r["device_id"]: r for r in aggregates}

#     groups = {}
#     for device in device_rows:
#         customer = _device_customer(device)
#         if selected_filters:
#             # One combined result for the complete selected dashboard scope.
#             key = ("selected_scope", "selected_scope")
#         elif mode == "customer":
#             # Stable opaque grouping label; customer identity never leaves server.
#             key = ("customer", customer.pk if customer else None)
#         elif mode == "brand":
#             key = ("brand", (device.manufacturer or "").strip().casefold())
#         elif mode == "model":
#             key = ("model", (device.manufacturer or "").strip().casefold(),
#                    (device.model_number or "").strip().casefold(),
#                    round(float(device.capacity_ton), 1) if device.capacity_ton is not None else None,
#                    (device.ac_type or "").strip().casefold(),
#                    (device.compressor_technology or "").strip().casefold())
#         else:
#             key = ("industry", "all")
#         if not key[-1] and mode in {"brand", "model"}:
#             continue
#         groups.setdefault(key, []).append((device, telem.get(device.ac_id, {}), customer))

#     min_cohort = 10
#     results = []
#     suppressed = 0
#     for index, (key, members) in enumerate(groups.items(), start=1):
#         # Enforce cohort floor before computing or returning any values.
#         if len(members) < min_cohort:
#             suppressed += 1
#             continue
#         readings = [row for _, row, _ in members if row.get("samples")]
#         if not readings:
#             suppressed += 1
#             continue
#         abnormal_devices = 0
#         alert_devices = 0
#         maint_devices = 0
#         health_scores = []
#         powers = []
#         energy_intensity = []
#         avail_values = []
#         for device, row, _customer in members:
#             if not row.get("samples"):
#                 continue
#             voltage = row.get("avg_voltage_v")
#             pf = row.get("avg_pf")
#             frequency = row.get("avg_frequency")
#             reasons = int(voltage is not None and not 207 <= float(voltage) <= 253)
#             reasons += int(pf is not None and float(pf) < 0.8)
#             reasons += int(frequency is not None and not 49 <= float(frequency) <= 51)
#             abnormal_devices += int(reasons > 0)
#             alert_devices += int((row.get("alarm_minutes") or 0) > 0)
#             maint_devices += int(bool(device.last_maintenance_date and (now.date() - device.last_maintenance_date).days > 180))
#             score = max(0, 100 - reasons * 20 - (20 if (row.get("alarm_minutes") or 0) else 0))
#             health_scores.append(score)
#             if row.get("avg_power_w") is not None:
#                 powers.append(float(row["avg_power_w"]))
#             hours = float(row.get("operating_minutes") or 0) / 60
#             kwh = float(row.get("energy_wh") or 0) / 1000
#             if hours > 0 and device.capacity_ton and device.capacity_ton > 0:
#                 energy_intensity.append(kwh / (hours * float(device.capacity_ton)))
#             avail_values.append(min(100, float(row.get("samples") or 0) / max(1, period_days * 24 * 60) * 100))

#         denominator = len(members)
#         values = {
#             "health_score": (sum(health_scores) / len(health_scores)) if health_scores else None,
#             "abnormal_rate": abnormal_devices / denominator * 100,
#             "energy_per_ton_hour": (sum(energy_intensity) / len(energy_intensity)) if energy_intensity else None,
#             "avg_power": (sum(powers) / len(powers)) if powers else None,
#             "alert_rate": alert_devices / denominator * 100,
#             "maintenance_rate": maint_devices / denominator * 100,
#             "availability": (sum(avail_values) / len(avail_values)) if avail_values else None,
#         }
#         value = values.get(metric)
#         if value is None:
#             suppressed += 1
#             continue

        
#         if selected_filters:
#             label = "Selected dashboard group"
#         elif mode == "customer":
#             label = f"Customer Group {len(results) + 1:02d}"

#         elif mode == "brand":
#             first_device = members[0][0]
#             master_model = getattr(first_device, "master_model", None)
#             master_brand = getattr(master_model, "brand", None) if master_model else None

#             label = (
#                 getattr(master_brand, "brand_name", None)
#                 or first_device.manufacturer
#                 or f"Brand Group {len(results) + 1:02d}"
#             )

#         elif mode == "model":
#             first_device = members[0][0]
#             master_model = getattr(first_device, "master_model", None)

#             if master_model:
#                 brand = getattr(master_model, "brand", None)
#                 brand_name = getattr(brand, "brand_name", "") if brand else ""
#                 model_number = getattr(master_model, "model_number", "")
#             else:
#                 brand_name = first_device.manufacturer or ""
#                 model_number = first_device.model_number or ""

#             label = (
#                 f"{brand_name} {model_number}".strip()
#                 or f"Model Group {len(results) + 1:02d}"
#             )

#         else:
#             label = "Industry benchmark"


#         results.append({
#             "label": label,
#             "value": round(float(value), 3),
#             "device_count": len(members),
#             "coverage_pct": round(len(readings) / denominator * 100, 1),
#             "period_label": period,
#         })

#     # Return only aggregates and coarse group labels. No IDs, names, locations,
#     # ownership fields, raw readings or individual-device details.
#     return _Response({
#         "results": results,
#         "viewer_role": user.role,
#         "meta": {
#             "min_cohort_size": min_cohort,
#             "suppressed_count": suppressed,
#             "generated_at": now.isoformat(),
#             "period_days": period_days,
#             "applied_filter_dimensions": sorted(selected_filters.keys()),
#         },
#     })


from calendar import monthrange
from datetime import datetime, timedelta
from collections import defaultdict
from statistics import mean, median

from django.db.models import Avg, Count, Q, Sum

from django.utils import timezone
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from .models import ACDevice, TelemetryAggregate
from .access_scope import accessible_devices, device_customer
from .views import filter_by_location

from datetime import timedelta as _benchmark_timedelta
from django.db.models import Avg as _BAvg, Count as _BCount, Sum as _BSum, Max as _BMax, Q as _BQ
from rest_framework.decorators import api_view as _api_view, permission_classes as _permission_classes
from rest_framework.permissions import IsAuthenticated as _IsAuthenticated
from rest_framework.response import Response as _Response
from .models import ACDevice as _ACDevice, TelemetryAggregate as _TelemetryAggregate, Role as _Role
from .access_scope import accessible_devices as _accessible_devices, device_customer as _device_customer

PARAMETERS = {
    "energy": {"unit": "kWh", "kind": "sum", "field": "energy_delta", "scale": 0.001},
    "power": {"unit": "kW", "kind": "average", "field": "avg_power", "count": "power_sample_count"},
    "voltage": {"unit": "V", "kind": "average", "field": "avg_voltage", "count": "voltage_sample_count"},
    "current": {"unit": "A", "kind": "average", "field": "avg_current", "count": "current_sample_count"},
    "temperature": {"unit": "°C", "kind": "average", "field": "avg_temperature", "count": "temperature_sample_count"},
    "humidity": {"unit": "%", "kind": "average", "field": "avg_humidity", "count": "humidity_sample_count"},
    "frequency": {"unit": "Hz", "kind": "latest_average", "field": "latest_frequency"},
    "power_factor": {"unit": "", "kind": "latest_average", "field": "latest_power_factor"},
}


def _period_bounds(granularity, year, month, tz):
    if granularity == "MONTHLY":
        start = timezone.make_aware(datetime(year, month, 1), tz)
        if month == 12:
            end = timezone.make_aware(datetime(year + 1, 1, 1), tz)
        else:
            end = timezone.make_aware(datetime(year, month + 1, 1), tz)
        previous_year, previous_month = (year - 1, 12) if month == 1 else (year, month - 1)
        previous_start = timezone.make_aware(datetime(previous_year, previous_month, 1), tz)
        previous_end = start
        return start, end, previous_start, previous_end

    start = timezone.make_aware(datetime(year, 1, 1), tz)
    end = timezone.make_aware(datetime(year + 1, 1, 1), tz)
    previous_start = timezone.make_aware(datetime(year - 1, 1, 1), tz)
    return start, end, previous_start, start


def _device_location(device):
    branch = device.branch or (device.site.branch if device.site_id and device.site else None)
    site = device.site if device.site_id else None
    result = {
        "device_name": device.device_name or device.ac_id,
        "ac_id": device.ac_id,
        "floor_name": site.floor.name if site and site.floor_id else "",
        "branch_name": branch.name if branch else "",
        "state_name": "", "district_name": "", "taluka_name": "", "city_name": "",
        "zone_name": "", "circle_name": "", "region_name": "", "division_name": "",
    }
    if not branch:
        return result
    if branch.city_id or branch.taluka_id:
        taluka = branch.city.taluka if branch.city_id else branch.taluka
        district = taluka.district if taluka_id_exists(taluka) else None
        state = district.state if district else None
        result.update({
            "city_name": branch.city.name if branch.city_id else "",
            "taluka_name": taluka.name if taluka else "",
            "district_name": district.name if district else "",
            "state_name": state.name if state else "",
        })
    elif branch.zone_id:
        result.update({"zone_name": branch.zone.name})
    elif branch.circle_id:
        result.update({"circle_name": branch.circle.name, "zone_name": branch.circle.zone.name})
    elif branch.region_id:
        region = branch.region
        zone = region.zone if region.zone_id else (region.circle.zone if region.circle_id else None)
        levels = (branch.customer.zonal_hierarchy_config or {}).get("levels", []) if branch.customer_id else []
        result.update({
            "region_name": region.name,
            "circle_name": region.circle.name if "circle" in levels and region.circle_id else "",
            "zone_name": zone.name if zone else "",
        })
    elif branch.division_id:
        division = branch.division
        region = division.region if division else None
        circle = region.circle if region and region.circle_id else None
        zone = region.zone if region and region.zone_id else (circle.zone if circle else None)
        levels = (branch.customer.zonal_hierarchy_config or {}).get("levels", []) if branch.customer_id else []
        result.update({
            "division_name": division.name if division else "",
            "region_name": region.name if region and "region" in levels else "",
            "circle_name": circle.name if circle and "circle" in levels else "",
            "zone_name": zone.name if zone else "",
        })
    return result


def taluka_id_exists(taluka):
    return bool(taluka and taluka.district_id)


def _location_label(location, filters):
    hierarchy = str(filters.get("hierarchy", "GEOGRAPHICAL")).upper()
    if hierarchy == "ZONAL":
        chain = [
            ("zone", "circle_name", "Zone"),
            ("circle", "region_name", "Circle"),
            ("region", "division_name", "Region"),
            ("division", "branch_name", "Division"),
            ("branch", "floor_name", "Branch"),
            ("floor", "device_name", "Floor"),
        ]
        default_key = "zone_name"
    else:
        chain = [
            ("state", "district_name", "State"),
            ("district", "taluka_name", "District"),
            ("taluka", "branch_name", "Taluka"),
            ("branch", "floor_name", "Branch"),
            ("floor", "device_name", "Floor"),
        ]
        default_key = "state_name"

    selected_level = None
    for filter_key, _, _ in chain:
        if filters.get(filter_key):
            selected_level = filter_key
    if selected_level:
        next_key = next((field for key, field, _ in chain if key == selected_level), "device_name")
        label = location.get(next_key)
        if label:
            return str(label)
        if selected_level in ("branch", "floor"):
            return str(location.get("device_name") or location.get("ac_id") or "Unassigned")
    return str(location.get(default_key) or location.get("branch_name") or location.get("device_name") or "Unassigned")


def _row_value(row, parameter, tariff):
    config = PARAMETERS[parameter]
    if parameter == "energy_cost":
        return float(row.get("energy_delta") or 0) * 0.001 * tariff, 1.0
    if config["kind"] == "sum":
        return float(row.get(config["field"]) or 0) * config.get("scale", 1), 1.0
    value = row.get(config["field"])
    if value is None:
        return None, 0.0
    if parameter in ("power", "current") and not row.get("latest_relay"):
        value = 0.0
    count_field = config.get("count")
    if count_field:
        weight = float(row.get(count_field) or row.get("sample_count") or 1)
    else:
        weight = 1.0
    return float(value), weight


def _new_accumulator():
    return {"sum": 0.0, "weight": 0.0, "has": False}


def _add(acc, value, weight, kind):
    if value is None:
        return
    acc["has"] = True
    if kind == "sum":
        acc["sum"] += value
    else:
        acc["sum"] += value * weight
        acc["weight"] += weight


def _finish(acc, kind):
    if not acc["has"]:
        return None
    if kind == "sum":
        return acc["sum"]
    return acc["sum"] / acc["weight"] if acc["weight"] else None


def _bucket_label(local_dt, granularity):
    if granularity == "MONTHLY":
        return local_dt.day, f"{local_dt.day:02d}"
    return local_dt.month, local_dt.strftime("%b")


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def comparison_analytics(request):
    """Read-only analytics built from existing 60-second TelemetryAggregate rows."""
    params = request.query_params
    parameter = str(params.get("parameter", "energy")).strip().lower()
    granularity = str(params.get("granularity", "MONTHLY")).strip().upper()
    if parameter not in (*PARAMETERS.keys(), "energy_cost"):
        return Response({"status": "error", "message": "Unsupported parameter."}, status=400)
    if granularity not in ("MONTHLY", "YEARLY"):
        return Response({"status": "error", "message": "granularity must be MONTHLY or YEARLY."}, status=400)

    try:
        year = int(params.get("year"))
        month = int(params.get("month", timezone.localdate().month))
        if year < 2000 or year > timezone.localdate().year + 1:
            raise ValueError
        if granularity == "MONTHLY" and not 1 <= month <= 12:
            raise ValueError
        tariff = float(params.get("tariff_per_kwh", 0) or 0)
        if parameter == "energy_cost" and tariff <= 0:
            return Response({"status": "error", "message": "tariff_per_kwh must be greater than zero for energy cost."}, status=400)
    except (TypeError, ValueError):
        return Response({"status": "error", "message": "Invalid year, month, or tariff."}, status=400)

    compare_previous = str(params.get("compare_previous", "true")).lower() in ("1", "true", "yes", "on")
    tz = timezone.get_current_timezone()
    current_start, current_end, previous_start, previous_end = _period_bounds(granularity, year, month, tz)

    # Start with role-scoped registered devices. Never trust browser-provided
    # device/customer identifiers as an authorization boundary.
    allowed_ids = list(accessible_devices(request.user).values_list("ac_id", flat=True).distinct())
    if not allowed_ids:
        return Response({"status": "success", "meta": {"has_data": False}, "summary": {}, "period_comparison": [], "trend": [], "location_comparison": []})

    # Apply the exact same location-filter semantics as the existing /api/ac-data/ endpoint.
    filtered_records = filter_by_location([{"ac_id": ac_id} for ac_id in allowed_ids], request)
    device_ids = [record["ac_id"] for record in filtered_records]
    if not device_ids:
        return Response({"status": "success", "meta": {"has_data": False}, "summary": {}, "period_comparison": [], "trend": [], "location_comparison": []})

    start = previous_start if compare_previous else current_start
    rows = list(TelemetryAggregate.objects.filter(
        interval_seconds=60,
        device_id__in=device_ids,
        bucket_start__gte=start,
        bucket_start__lt=current_end,
    ).values(
        "device_id", "bucket_start", "sample_count", "energy_delta", "latest_relay",
        "avg_power", "power_sample_count", "avg_voltage", "voltage_sample_count",
        "avg_current", "current_sample_count", "avg_temperature", "temperature_sample_count",
        "avg_humidity", "humidity_sample_count", "latest_frequency", "latest_power_factor",
    ).order_by("bucket_start"))

    devices = ACDevice.objects.filter(ac_id__in=device_ids).select_related(
        "branch__customer", "branch__city__taluka__district__state",
        "branch__taluka__district__state", "branch__division__region__circle__zone",
        "site__branch__city__taluka__district__state", "site__branch__taluka__district__state",
        "site__branch__division__region__circle__zone", "site__floor",
    )
    device_locations = {device.ac_id: _device_location(device) for device in devices}

    kind = "sum" if parameter in ("energy", "energy_cost") else "average"
    current_total = _new_accumulator()
    previous_total = _new_accumulator()
    trend_current = defaultdict(_new_accumulator)
    trend_previous = defaultdict(_new_accumulator)
    current_by_location = defaultdict(_new_accumulator)
    previous_by_location = defaultdict(_new_accumulator)

    for row in rows:
        local_dt = timezone.localtime(row["bucket_start"], tz)
        in_current = current_start <= row["bucket_start"] < current_end
        in_previous = previous_start <= row["bucket_start"] < previous_end
        if not in_current and not (compare_previous and in_previous):
            continue
        value, weight = _row_value(row, parameter, tariff)
        if value is None:
            continue
        index, label = _bucket_label(local_dt, granularity)
        location = device_locations.get(row["device_id"], {"device_name": row["device_id"], "ac_id": row["device_id"]})
        location_label = _location_label(location, params)
        if in_current:
            _add(current_total, value, weight, kind)
            _add(trend_current[index], value, weight, kind)
            _add(current_by_location[location_label], value, weight, kind)
        elif in_previous:
            _add(previous_total, value, weight, kind)
            _add(trend_previous[index], value, weight, kind)
            _add(previous_by_location[location_label], value, weight, kind)

    current_value = _finish(current_total, kind)
    previous_value = _finish(previous_total, kind) if compare_previous else None
    difference = (current_value - previous_value) if current_value is not None and previous_value is not None else None
    percentage = (difference / previous_value * 100) if difference is not None and previous_value not in (0, None) else None

    max_index = monthrange(year, month)[1] if granularity == "MONTHLY" else 12
    trend = []
    for index in range(1, max_index + 1):
        current = _finish(trend_current[index], kind)
        previous = _finish(trend_previous[index], kind) if compare_previous else None
        label = f"{index:02d}" if granularity == "MONTHLY" else datetime(year, index, 1).strftime("%b")
        trend.append({"label": label, "current": round(current, 4) if current is not None else None,
                      "previous": round(previous, 4) if previous is not None else None})

    location_labels = sorted(set(current_by_location) | (set(previous_by_location) if compare_previous else set()))
    period_comparison = []
    location_comparison = []
    for label in location_labels:
        current = _finish(current_by_location[label], kind)
        previous = _finish(previous_by_location[label], kind) if compare_previous else None
        if current is not None or previous is not None:
            period_comparison.append({"label": label, "current": round(current, 4) if current is not None else 0,
                                      "previous": round(previous, 4) if previous is not None else 0})
        if current is not None:
            location_comparison.append({"label": label, "value": round(current, 4)})

    # Current month/year may be incomplete. Do not fabricate future zero readings;
    # the note tells the UI that the selected period is still in progress.
    now_local = timezone.localtime(timezone.now(), tz)
    is_incomplete = current_start <= now_local < current_end
    note = "Selected period is still in progress; future dates have no readings yet." if is_incomplete else ""
    unit = "₹" if parameter == "energy_cost" else PARAMETERS[parameter]["unit"]

    return Response({
        "status": "success",
        "meta": {
            "parameter": parameter,
            "unit": unit,
            "granularity": granularity,
            "selected_period": f"{year}-{month:02d}" if granularity == "MONTHLY" else str(year),
            "previous_period": (f"{(year - 1 if month == 1 else year):04d}-{(12 if month == 1 else month - 1):02d}" if granularity == "MONTHLY" else str(year - 1)) if compare_previous else None,
            "has_data": current_value is not None,
            "note": note,
        },
        "summary": {
            "current_value": round(current_value, 4) if current_value is not None else None,
            "previous_value": round(previous_value, 4) if previous_value is not None else None,
            "difference": round(difference, 4) if difference is not None else None,
            "percentage_change": round(percentage, 2) if percentage is not None else None,
        },
        "period_comparison": period_comparison,
        "trend": trend,
        "location_comparison": location_comparison,
    })


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def ac_benchmark_analytics(request):
    """
    Compare one of the caller's ACs with an anonymous cross-customer cohort.
    Raw peer device/customer identifiers are never returned.
    """
    selected_ref = str(request.query_params.get("device_id", "")).strip()
    visible_devices = accessible_devices(request.user).select_related(
        "branch__customer", "site__branch__customer"
    )

    # First call returns only the caller's own selectable devices.
    if not selected_ref:
        own_devices = []
        for device in visible_devices.order_by("device_name"):
            own_devices.append({
                "id": device.ac_id,
                "label": device.device_name or device.ac_id,
                "capacity_ton": device.capacity_ton,
                "manufacturer": device.manufacturer or "",
                "model_number": device.model_number or "",
                "ac_type": device.ac_type or "",
                "compressor_technology": device.compressor_technology or "",
            })
        return Response({"status": "success", "devices": own_devices})

    selected = visible_devices.filter(ac_id=selected_ref).first()
    if not selected:
        return Response({"status": "error", "message": "Selected AC was not found in your accessible devices."}, status=404)

    try:
        year = int(request.query_params.get("year", timezone.localdate().year))
        month = int(request.query_params.get("month", timezone.localdate().month))
        if year < 2000 or year > timezone.localdate().year + 1 or not 1 <= month <= 12:
            raise ValueError
    except (TypeError, ValueError):
        return Response({"status": "error", "message": "Invalid month or year."}, status=400)

    tz = timezone.get_current_timezone()
    start = timezone.make_aware(datetime(year, month, 1), tz)
    end = timezone.make_aware(
        datetime(year + 1, 1, 1) if month == 12 else datetime(year, month + 1, 1), tz
    )

    selected_customer = device_customer(selected)
    if not selected_customer:
        return Response({"status": "success", "meta": {"has_benchmark": False, "reason": "Selected AC is not assigned to a customer."}})

    # Cohort matching: same AC type and compressor technology, capacity within
    # +/- 0.25 ton. Manufacturer/model are retained as product metadata but are
    # not used as mandatory filters so the peer group can be sufficiently large.
    capacity = selected.capacity_ton
    if not capacity or not selected.ac_type or not selected.compressor_technology:
        return Response({
            "status": "success",
            "meta": {"has_benchmark": False, "reason": "Complete capacity, AC type and compressor technology to find comparable ACs."},
            "selected": {"device_name": selected.device_name, "capacity_ton": capacity},
        })

    candidate_devices = ACDevice.objects.select_related(
        "branch__customer", "site__branch__customer"
    ).filter(
        ac_type__iexact=selected.ac_type,
        compressor_technology__iexact=selected.compressor_technology,
        capacity_ton__gte=max(0, capacity - 0.25),
        capacity_ton__lte=capacity + 0.25,
    ).exclude(pk=selected.pk)

    # Explicitly exclude every device owned by the selected customer's tenant.
    peer_ids = []
    peer_customer_by_device = {}
    for peer in candidate_devices.iterator():
        # Tighten matching when the selected AC has these rated values.
        # Tolerances allow normal model/label variation without mixing very
        # different electrical/cooling classes.
        if selected.rated_cooling_capacity_w:
            if not peer.rated_cooling_capacity_w or abs(peer.rated_cooling_capacity_w - selected.rated_cooling_capacity_w) / selected.rated_cooling_capacity_w > 0.10:
                continue
        if selected.rated_input_power_w:
            if not peer.rated_input_power_w or abs(peer.rated_input_power_w - selected.rated_input_power_w) / selected.rated_input_power_w > 0.20:
                continue
        owner = device_customer(peer)
        if owner and owner.pk != selected_customer.pk:
            peer_ids.append(peer.ac_id)
            peer_customer_by_device[peer.ac_id] = owner.pk

    selected_ids = [selected.ac_id]
    all_ids = selected_ids + peer_ids
    aggregates = TelemetryAggregate.objects.filter(
        interval_seconds=60,
        device_id__in=all_ids,
        bucket_start__gte=start,
        bucket_start__lt=end,
    ).values("device_id").annotate(
        energy_wh=Sum("energy_delta"),
        average_power=Avg("avg_power"),
        average_temperature=Avg("avg_temperature"),
        average_humidity=Avg("avg_humidity"),
        operating_minutes=Count("id", filter=Q(latest_relay=1)),
        sample_minutes=Count("id"),
    )
    by_device = {}
    for row in aggregates:
        samples = int(row["sample_minutes"] or 0)
        if samples < 30:
            continue
        energy_kwh = float(row["energy_wh"] or 0) / 1000.0
        operating_hours = float(row["operating_minutes"] or 0) / 60.0
        by_device[row["device_id"]] = {
            "energy_kwh": energy_kwh,
            "average_power_kw": float(row["average_power"] or 0) / 1000.0,
            "operating_hours": operating_hours,
            "energy_per_operating_hour": energy_kwh / operating_hours if operating_hours > 0 else None,
            "average_temperature": float(row["average_temperature"]) if row["average_temperature"] is not None else None,
            "average_humidity": float(row["average_humidity"]) if row["average_humidity"] is not None else None,
        }

    own = by_device.get(selected.ac_id)
    peer_rows = [by_device[device_id] for device_id in peer_ids if device_id in by_device]
    contributing_customer_ids = {
        peer_customer_by_device[device_id] for device_id in peer_ids if device_id in by_device
    }

    # Require at least 20 peer devices represented by at least 5 other customers.
    # This is a conservative product threshold, not a formal anonymity guarantee.
    if len(peer_rows) < 20 or len(contributing_customer_ids) < 5:
        return Response({
            "status": "success",
            "meta": {
                "has_benchmark": False,
                "reason": "Not enough comparable AC data yet. Benchmarking requires at least 20 devices from 5 different customers.",
                "period": f"{year}-{month:02d}",
            },
            "selected": {"device_name": selected.device_name, "capacity_ton": capacity},
            "own": own,
        })

    metric_keys = [
        "energy_kwh", "average_power_kw", "operating_hours",
        "energy_per_operating_hour", "average_temperature", "average_humidity",
    ]
    benchmark = {}
    for key in metric_keys:
        values = [row[key] for row in peer_rows if row.get(key) is not None]
        benchmark[key] = {
            "average": round(mean(values), 3) if values else None,
            "median": round(median(values), 3) if values else None,
        }

    specification_fields = {
        "rated_cooling_capacity_w": "rated_cooling_capacity_w",
        "rated_input_power_w": "rated_input_power_w",
        "iseer_rating": "iseer_rating",
        "bee_star_rating": "bee_star_rating",
        "bee_label_year": "bee_label_year",
        "annual_energy_consumption_kwh": "annual_energy_consumption_kwh",
    }
    benchmark_specifications = {}
    contributing_peer_ids = [device_id for device_id in peer_ids if device_id in by_device]
    contributing_peers = ACDevice.objects.filter(ac_id__in=contributing_peer_ids)
    for output_key, model_field in specification_fields.items():
        values = [
            float(getattr(peer, model_field))
            for peer in contributing_peers
            if getattr(peer, model_field) is not None
        ]
        benchmark_specifications[output_key] = {
            "average": round(mean(values), 2) if values else None,
            "median": round(median(values), 2) if values else None,
        }

    return Response({
        "status": "success",
        "meta": {
            "has_benchmark": True,
            "period": f"{year}-{month:02d}",
            "peer_group": "Anonymous similar AC units",
            "peer_count_label": "20+ comparable ACs",
            "customer_count_label": "5+ customers",
        },
        "selected": {
            "device_name": selected.device_name,
            "capacity_ton": selected.capacity_ton,
            "manufacturer": selected.manufacturer or "",
            "model_number": selected.model_number or "",
            "ac_type": selected.ac_type or "",
            "compressor_technology": selected.compressor_technology or "",
            "rated_cooling_capacity_w": selected.rated_cooling_capacity_w,
            "rated_input_power_w": selected.rated_input_power_w,
            "iseer_rating": selected.iseer_rating,
            "bee_star_rating": selected.bee_star_rating,
            "bee_label_year": selected.bee_label_year,
            "annual_energy_consumption_kwh": selected.annual_energy_consumption_kwh,
        },
        "own": own,
        "benchmark": benchmark,
        "benchmark_specifications": benchmark_specifications,
        "comparison_metrics": [
            {"key": key, "own": own.get(key) if own else None, **benchmark[key]}
            for key in metric_keys
        ],
    })


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def ac_to_ac_comparison(request):
    """Compare selected accessible ACs using product specifications and actual telemetry."""
    raw_ids = str(request.query_params.get("device_ids", "")).strip()
    if not raw_ids:
        devices = accessible_devices(request.user).select_related(
            "branch__customer", "site__branch__customer"
        ).order_by("device_name", "ac_id")
        return Response({
            "status": "success",
            "devices": [{
                "id": d.ac_id,
                "label": d.device_name or d.ac_id,
                "ac_id": d.ac_id,
                "manufacturer": d.manufacturer or "",
                "model_number": d.model_number or "",
                "ac_type": d.ac_type or "",
                "compressor_technology": d.compressor_technology or "",
                "capacity_ton": d.capacity_ton,
            } for d in devices]
        })

    ids = list(dict.fromkeys([v.strip() for v in raw_ids.split(",") if v.strip()]))
    if len(ids) < 2 or len(ids) > 6:
        return Response({"status": "error", "message": "Select between 2 and 6 AC units."}, status=400)

    devices = list(accessible_devices(request.user).filter(ac_id__in=ids).select_related(
        "branch__customer", "site__branch__customer"
    ))
    by_id = {d.ac_id: d for d in devices}
    if len(by_id) != len(ids):
        return Response({"status": "error", "message": "One or more selected ACs are unavailable or outside your access."}, status=403)

    try:
        year = int(request.query_params.get("year", timezone.localdate().year))
        month = int(request.query_params.get("month", timezone.localdate().month))
        if year < 2000 or year > timezone.localdate().year + 1 or not 1 <= month <= 12:
            raise ValueError
    except (TypeError, ValueError):
        return Response({"status": "error", "message": "Invalid month or year."}, status=400)

    tz = timezone.get_current_timezone()
    start = timezone.make_aware(datetime(year, month, 1), tz)
    end = timezone.make_aware(
        datetime(year + 1, 1, 1) if month == 12 else datetime(year, month + 1, 1), tz
    )
    aggregates = TelemetryAggregate.objects.filter(
        interval_seconds=60, device_id__in=ids,
        bucket_start__gte=start, bucket_start__lt=end,
    ).values("device_id").annotate(
        energy_wh=Sum("energy_delta"),
        average_power=Avg("avg_power"),
        average_voltage=Avg("avg_voltage"),
        average_current=Avg("avg_current"),
        average_temperature=Avg("avg_temperature"),
        average_humidity=Avg("avg_humidity"),
        operating_minutes=Count("id", filter=Q(latest_relay=1)),
        sample_minutes=Count("id"),
    )
    telemetry = {row["device_id"]: row for row in aggregates}

    result = []
    spec_fields = [
        "manufacturer", "model_number", "ac_type", "compressor_technology",
        "rated_cooling_capacity_w", "rated_input_power_w", "iseer_rating",
        "bee_star_rating", "bee_label_year", "annual_energy_consumption_kwh",
    ]
    for ac_id in ids:
        device = by_id[ac_id]
        row = telemetry.get(ac_id, {})
        energy_kwh = float(row.get("energy_wh") or 0) / 1000
        operating_hours = float(row.get("operating_minutes") or 0) / 60
        result.append({
            "id": device.ac_id,
            "label": device.device_name or device.ac_id,
            "specifications": {key: getattr(device, key) for key in spec_fields},
            "telemetry": {
                "energy_kwh": round(energy_kwh, 3),
                "average_power_kw": round(float(row["average_power"]) / 1000, 3) if row.get("average_power") is not None else None,
                "average_voltage_v": round(float(row["average_voltage"]), 2) if row.get("average_voltage") is not None else None,
                "average_current_a": round(float(row["average_current"]), 3) if row.get("average_current") is not None else None,
                "average_temperature_c": round(float(row["average_temperature"]), 2) if row.get("average_temperature") is not None else None,
                "average_humidity_pct": round(float(row["average_humidity"]), 2) if row.get("average_humidity") is not None else None,
                "operating_hours": round(operating_hours, 2),
                "sample_minutes": int(row.get("sample_minutes") or 0),
            },
        })
    return Response({
        "status": "success", "period": f"{year}-{month:02d}",
        "devices": result,
        "note": "Telemetry values are actual recorded averages/totals for the selected month. Different set temperatures and environmental conditions can affect energy comparisons.",
    })


# Anonymous multi-tenant AC benchmarking
@_api_view(["GET"])
@_permission_classes([_IsAuthenticated])
def anonymous_ac_benchmarks(request):
    """
    Privacy-safe aggregate benchmarks. The API never returns customer/owner/
    branch/device identifiers. Cross-customer customer-group comparisons are
    limited to organization super admins; other roles are scoped to their own
    accessible devices and cannot request the customer grouping.
    """
    user = request.user
    mode = str(request.query_params.get("mode", "brand")).lower()
    metric = str(request.query_params.get("metric", "health_score")).lower()
    period = str(request.query_params.get("period", "30d")).lower()
    capacity_filter = str(request.query_params.get("capacity", "all")).lower()
    ac_type = str(request.query_params.get("ac_type", "all")).lower()
    compressor = str(request.query_params.get("compressor", "all")).lower()

    if mode not in {"customer", "brand", "model", "branch", "capacity", "compressor", "industry"}:
        return _Response({"detail": "Unsupported benchmark mode."}, status=400)
    if metric not in {"health_score", "abnormal_rate", "energy_per_ton_hour", "avg_power", "alert_rate", "maintenance_rate", "availability"}:
        return _Response({"detail": "Unsupported benchmark metric."}, status=400)
    period_days = {"7d": 7, "30d": 30, "90d": 90, "365d": 365}.get(period)
    if not period_days:
        return _Response({"detail": "Unsupported benchmark period."}, status=400)

    is_platform_admin = user.role == _Role.ORG_SUPER_ADMIN
    if mode == "customer" and not is_platform_admin:
        return _Response({"detail": "Customer-wise cross-customer benchmarking is restricted to platform administrators."}, status=403)

    # Organization super admins can compare only within their own organization.
    if is_platform_admin:
        devices_qs = _ACDevice.objects.filter(
            branch__customer__organization_id=user.organization_id
        ).select_related("branch__customer", "site__branch__customer", "master_model", "master_model__brand")
    else:
        devices_qs = _accessible_devices(user).select_related(
            "branch__customer", "site__branch__customer", "master_model", "master_model__brand",
        )

    # Main Analytics dashboard filters. These are applied only after the
    # user's normal access scope has been enforced above.
    selected_filters = {
        key: str(request.query_params.get(key, "")).strip()
        for key in (
            "customer", "country", "state", "district", "taluka", "city",
            "zone", "circle", "region", "division", "branch",
            "building", "floor", "room", "manufacturer", "model_number",
        )
    }
    selected_filters = {key: value for key, value in selected_filters.items() if value}

    if selected_filters.get("customer"):
        devices_qs = devices_qs.filter(branch__customer__company__iexact=selected_filters["customer"])
    if selected_filters.get("branch"):
        devices_qs = devices_qs.filter(branch__name__iexact=selected_filters["branch"])
    if selected_filters.get("building"):
        devices_qs = devices_qs.filter(building__name__iexact=selected_filters["building"])
    if selected_filters.get("floor"):
        devices_qs = devices_qs.filter(floor__name__iexact=selected_filters["floor"])
    if selected_filters.get("room"):
        devices_qs = devices_qs.filter(room__name__iexact=selected_filters["room"])
    if selected_filters.get("district"):
        devices_qs = devices_qs.filter(branch__city__taluka__district__name__iexact=selected_filters["district"])
    if selected_filters.get("taluka"):
        devices_qs = devices_qs.filter(branch__taluka__name__iexact=selected_filters["taluka"])
    if selected_filters.get("city"):
        devices_qs = devices_qs.filter(
            _BQ(branch__city__name__iexact=selected_filters["city"]) |
            _BQ(branch__geographic_city__name__iexact=selected_filters["city"])
        )
    if selected_filters.get("state"):
        devices_qs = devices_qs.filter(
            _BQ(branch__city__taluka__district__state__name__iexact=selected_filters["state"]) |
            _BQ(branch__geographic_state__name__iexact=selected_filters["state"])
        )    

    # ---------------------------------------------------------
    # HIERARCHY FILTERS
    # Supports direct and nested ZONAL hierarchy relationships.
    # Does not modify or duplicate hierarchy records.
    # ---------------------------------------------------------

    if selected_filters.get("country"):
        country = selected_filters["country"]

        devices_qs = devices_qs.filter(
            _BQ(
                branch__city__taluka__district__state__country__name__iexact=country
            )
            | _BQ(
                branch__zone__country__name__iexact=country
            )
            | _BQ(
                branch__circle__zone__country__name__iexact=country
            )
            | _BQ(
                branch__region__zone__country__name__iexact=country
            )
            | _BQ(
                branch__region__circle__zone__country__name__iexact=country
            )
            | _BQ(
                branch__division__region__zone__country__name__iexact=country
            )
            | _BQ(
                branch__division__region__circle__zone__country__name__iexact=country
            )
        )

    if selected_filters.get("zone"):
        zone = selected_filters["zone"]

        devices_qs = devices_qs.filter(
            _BQ(branch__zone__name__iexact=zone)
            | _BQ(branch__circle__zone__name__iexact=zone)
            | _BQ(branch__region__zone__name__iexact=zone)
            | _BQ(branch__region__circle__zone__name__iexact=zone)
            | _BQ(branch__division__region__zone__name__iexact=zone)
            | _BQ(branch__division__region__circle__zone__name__iexact=zone)
        )

    if selected_filters.get("circle"):
        circle = selected_filters["circle"]

        devices_qs = devices_qs.filter(
            _BQ(branch__circle__name__iexact=circle)
            | _BQ(branch__region__circle__name__iexact=circle)
            | _BQ(branch__division__region__circle__name__iexact=circle)
        )

    if selected_filters.get("region"):
        region = selected_filters["region"]

        devices_qs = devices_qs.filter(
            _BQ(branch__region__name__iexact=region)
            | _BQ(branch__division__region__name__iexact=region)
        )


    if selected_filters.get("zone"):
        devices_qs = devices_qs.filter(branch__zone__name__iexact=selected_filters["zone"])
    if selected_filters.get("circle"):
        devices_qs = devices_qs.filter(branch__circle__name__iexact=selected_filters["circle"])
    if selected_filters.get("region"):
        devices_qs = devices_qs.filter(branch__region__name__iexact=selected_filters["region"])
    if selected_filters.get("division"):
        devices_qs = devices_qs.filter(branch__division__name__iexact=selected_filters["division"])
    if selected_filters.get("manufacturer"):
        devices_qs = devices_qs.filter(manufacturer__iexact=selected_filters["manufacturer"])
    if selected_filters.get("model_number"):
        devices_qs = devices_qs.filter(model_number__iexact=selected_filters["model_number"])

    if ac_type != "all":
        devices_qs = devices_qs.filter(ac_type__iexact=ac_type)
    if compressor != "all":
        compressor_value = "INVERTER" if compressor == "inverter" else "NON_INVERTER"
        devices_qs = devices_qs.filter(compressor_technology__iexact=compressor_value)

    if capacity_filter != "all":
        if capacity_filter == "2.3+":
            devices_qs = devices_qs.filter(capacity_ton__gte=2.3)
        else:
            try:
                low, high = [float(v) for v in capacity_filter.split("-", 1)]
                devices_qs = devices_qs.filter(capacity_ton__gte=low, capacity_ton__lte=high)
            except (TypeError, ValueError):
                return _Response({"detail": "Invalid capacity filter."}, status=400)

    device_rows = list(devices_qs.distinct())
    if not device_rows:
        return _Response({"results": [], "viewer_role": user.role, "meta": {"min_cohort_size": 10, "suppressed_count": 0}})

    now = timezone.now()
    start = now - _benchmark_timedelta(days=period_days)
    ids = [d.ac_id for d in device_rows]
    aggregates = _TelemetryAggregate.objects.filter(
        device_id__in=ids, interval_seconds=60, bucket_start__gte=start, bucket_start__lte=now
    ).values("device_id").annotate(
        avg_power_w=_BAvg("avg_power"),
        max_power_w=_BMax("max_power"),
        avg_voltage_v=_BAvg("avg_voltage"),
        max_voltage_v=_BMax("max_voltage"),
        avg_current_a=_BAvg("avg_current"),
        max_current_a=_BMax("avg_current"),
        avg_pf=_BAvg("latest_power_factor"),
        avg_frequency=_BAvg("latest_frequency"),
        energy_wh=_BSum("energy_delta"),
        operating_minutes=_BCount("id", filter=_BQ(latest_relay=1)),
        samples=_BCount("id"),
        alarm_minutes=_BCount("id", filter=_BQ(latest_alarm_status__gt=0)),
    )
    telem = {r["device_id"]: r for r in aggregates}

    groups = {}

    for device in device_rows:
        customer = _device_customer(device)

        # Prefer AC Master DB information.
        master_model = getattr(device, "master_model", None)
        master_brand = (
            getattr(master_model, "brand", None)
            if master_model else None
        )

        brand_name = (
            getattr(master_brand, "brand_name", None)
            or getattr(device, "manufacturer", None)
            or ""
        ).strip()

        model_number = (
            getattr(master_model, "model_number", None)
            if master_model else None
        ) or getattr(device, "model_number", None) or ""

        model_name = (
            getattr(master_model, "model_name", None)
            if master_model else None
        ) or model_number

        capacity = (
            round(float(device.capacity_ton), 1)
            if device.capacity_ton is not None else None
        )

        device_type = (device.ac_type or "").strip().casefold()
        compressor_type = (
            device.compressor_technology or ""
        ).strip().casefold()

        if mode == "customer":
            key = ("customer", customer.pk if customer else None)

        elif mode == "brand":
            if not brand_name:
                continue
            key = ("brand", brand_name.casefold())

        elif mode == "model":
            if not model_number:
                continue

            key = (
                "model",
                brand_name.casefold(),
                model_number.strip().casefold(),
                capacity,
                device_type,
                compressor_type,
            )

        elif mode == "branch":
            branch = getattr(device, "branch", None)
            key = ("branch", getattr(branch, "pk", None))

        elif mode == "capacity":
            if capacity is None:
                continue
            key = ("capacity", capacity)

        elif mode == "compressor":
            if not compressor_type:
                continue
            key = ("compressor", compressor_type)

        else:
            key = ("industry", "all")

        groups.setdefault(key, []).append(
            (device, telem.get(device.ac_id, {}), customer)
        )

        # Debug only after groups has been populated.
        print("BENCHMARK DEBUG")
        print("Selected devices:", len(device_rows))
        print("Devices with telemetry:", len(telem))
        print("Total groups:", len(groups))
        print("Group sizes:", {
            str(key): len(value)
            for key, value in groups.items()
        })


    min_cohort = 10
    results = []
    suppressed = 0
    for index, (key, members) in enumerate(groups.items(), start=1):
        print("\n========== BENCHMARK GROUP DEBUG ==========")
        print("Mode:", mode)
        print("Group:", key)
        print("Total devices:", len(members))
        print(
            "Devices with telemetry:",
            sum(1 for _, row, _ in members if row.get("samples"))
        )
        print("Minimum cohort:", min_cohort)

        # Enforce cohort floor before computing or returning any values.
        if len(members) < min_cohort:
            print("SUPPRESSED: Below minimum cohort size")
            suppressed += 1
            continue
        readings = [row for _, row, _ in members if row.get("samples")]
        if not readings:
            print("SUPPRESSED: No telemetry readings in selected period")
            suppressed += 1
            continue
        abnormal_devices = 0
        alert_devices = 0
        maint_devices = 0
        health_scores = []
        powers = []
        energy_intensity = []
        avail_values = []
        device_voltage_peaks = []
        device_current_peaks = []
        device_power_peaks = []
        device_energy_wh = []
        low_pf_devices = 0
        high_voltage_devices = 0
        low_voltage_devices = 0
        for device, row, _customer in members:
            if not row.get("samples"):
                continue
            voltage = row.get("avg_voltage_v")
            voltage_peak = row.get("max_voltage_v")
            current_peak = row.get("max_current_a")
            power_peak = row.get("max_power_w")
            if voltage_peak is not None:
                device_voltage_peaks.append(float(voltage_peak))
                high_voltage_devices += int(float(voltage_peak) > 240)
                low_voltage_devices += int(float(voltage_peak) < 234)
            if current_peak is not None:
                device_current_peaks.append(float(current_peak))
            if power_peak is not None:
                device_power_peaks.append(float(power_peak))
            device_energy_wh.append(float(row.get("energy_wh") or 0))
            pf = row.get("avg_pf")
            low_pf_devices += int(pf is not None and float(pf) < 0.8)
            frequency = row.get("avg_frequency")
            reasons = int(voltage is not None and not 207 <= float(voltage) <= 253)
            reasons += int(pf is not None and float(pf) < 0.8)
            reasons += int(frequency is not None and not 49 <= float(frequency) <= 51)
            abnormal_devices += int(reasons > 0)
            alert_devices += int((row.get("alarm_minutes") or 0) > 0)
            maint_devices += int(bool(device.last_maintenance_date and (now.date() - device.last_maintenance_date).days > 180))
            score = max(0, 100 - reasons * 20 - (20 if (row.get("alarm_minutes") or 0) else 0))
            health_scores.append(score)
            if row.get("avg_power_w") is not None:
                powers.append(float(row["avg_power_w"]))
            hours = float(row.get("operating_minutes") or 0) / 60
            kwh = float(row.get("energy_wh") or 0) / 1000
            if hours > 0 and device.capacity_ton and device.capacity_ton > 0:
                energy_intensity.append(kwh / (hours * float(device.capacity_ton)))
            avail_values.append(min(100, float(row.get("samples") or 0) / max(1, period_days * 24 * 60) * 100))

        denominator = len(members)
        values = {
            "health_score": (sum(health_scores) / len(health_scores)) if health_scores else None,
            "abnormal_rate": abnormal_devices / denominator * 100,
            "energy_per_ton_hour": (sum(energy_intensity) / len(energy_intensity)) if energy_intensity else None,
            "avg_power": (sum(powers) / len(powers)) if powers else None,
            "alert_rate": alert_devices / denominator * 100,
            "maintenance_rate": maint_devices / denominator * 100,
            "availability": (sum(avail_values) / len(avail_values)) if avail_values else None,
        }
        value = values.get(metric)
        if value is None:
            print("SUPPRESSED: Selected metric has no calculated value")
            print("Metric:", metric)
            print("Calculated values:", values)
            suppressed += 1
            continue

        
        if mode == "customer":
            label = f"Customer Group {len(results) + 1:02d}"

        elif mode == "brand":
            first_device = members[0][0]
            master_model = getattr(first_device, "master_model", None)
            master_brand = getattr(master_model, "brand", None) if master_model else None

            label = (
                getattr(master_brand, "brand_name", None)
                or first_device.manufacturer
                or f"Brand Group {len(results) + 1:02d}"
            )

        elif mode == "model":
            first_device = members[0][0]
            master_model = getattr(first_device, "master_model", None)

            if master_model:
                brand = getattr(master_model, "brand", None)
                brand_name = getattr(brand, "brand_name", "") if brand else ""
                model_number = getattr(master_model, "model_number", "")
            else:
                brand_name = first_device.manufacturer or ""
                model_number = first_device.model_number or ""

            label = (
                f"{brand_name} {model_number}".strip()
                or f"Model Group {len(results) + 1:02d}"
            )

        elif mode == "branch":
            label = f"Branch Group {len(results) + 1:02d}"
        elif mode == "capacity":
            label = f"{key[1]} ton" if key[1] is not None else "Unspecified capacity"
        elif mode == "compressor":
            label = str(key[1]).replace("_", " ").title() or "Unspecified compressor"
        else:
            label = "Industry benchmark"

        operational = {
            "highest_voltage_v": round(max(device_voltage_peaks), 2) if device_voltage_peaks else None,
            "lowest_voltage_v": round(min(device_voltage_peaks), 2) if device_voltage_peaks else None,
            "high_voltage_ac_count": high_voltage_devices,
            "low_voltage_ac_count": low_voltage_devices,
            "highest_current_a": round(max(device_current_peaks), 2) if device_current_peaks else None,
            "average_current_peak_a": round(sum(device_current_peaks) / len(device_current_peaks), 2) if device_current_peaks else None,
            "highest_power_w": round(max(device_power_peaks), 2) if device_power_peaks else None,
            "low_power_factor_ac_count": low_pf_devices,
            "energy_kwh": round(sum(device_energy_wh) / 1000, 3),
            "alert_ac_count": alert_devices,
            "abnormal_ac_count": abnormal_devices,
        }

        results.append({
            "label": label,
            "value": round(float(value), 3),
            "device_count": len(members),
            "coverage_pct": round(len(readings) / denominator * 100, 1),
            "period_label": period,
            "operational": operational,
        })

    # Return only aggregates and coarse group labels. No IDs, names, locations,
    # ownership fields, raw readings or individual-device details.
    return _Response({
        "results": results,
        "viewer_role": user.role,
        "meta": {
            "min_cohort_size": min_cohort,
            "suppressed_count": suppressed,
            "generated_at": now.isoformat(),
            "period_days": period_days,
            "applied_filter_dimensions": sorted(selected_filters.keys()),
        },
    })
