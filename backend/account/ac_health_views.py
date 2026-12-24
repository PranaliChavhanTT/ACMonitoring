
# backend/account/ac_health_views.py

from django.db.models import Prefetch

from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from .access_scope import accessible_devices
from .ac_health import calculate_ac_health


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def ac_health_list(request):

    devices = (
        accessible_devices(request.user)
        # .filter(master_model__isnull=False)
        .select_related(
            "branch",
            "master_model",
            "master_model__brand",
            "master_model__technical_specs",
            "master_model__power_specs",
            "latest_telemetry",
        )
    )

    selected_ac = request.query_params.get("ac_id")

    if selected_ac:
        devices = devices.filter(ac_id=selected_ac)

    results = []

    for device in devices.iterator():

        health = calculate_ac_health(device)

        try:
            telemetry = device.latest_telemetry

            telemetry_data = {
                "voltage": telemetry.voltage,
                "current": telemetry.current,
                "active_power": telemetry.active_power,
                "energy_consumption": telemetry.energy_consumption,
                "frequency": telemetry.frequency,
                "power_factor": telemetry.power_factor,
                "temperature": telemetry.temperature,
                "humidity": telemetry.humidity,
                "alarm_status": telemetry.alarm_status,
                "relay": telemetry.relay,
                # "timestamp": telemetry.device_timestamp.isoformat(),
                "timestamp": (
                    telemetry.device_timestamp.isoformat()
                    if telemetry.device_timestamp else None
                ),
            }

        except Exception:
            telemetry_data = None

        results.append({
            **health,
            "branch_name": (
                device.branch.name if device.branch else None
            ),
            "telemetry": telemetry_data,
            "maintenance": {
                "installation_date": (
                    device.installation_date.isoformat()
                    if device.installation_date else None
                ),
                "last_maintenance_date": (
                    device.last_maintenance_date.isoformat()
                    if device.last_maintenance_date else None
                ),
            },
        })

    return Response({
        "status": "success",
        "count": len(results),
        "results": results,
    })
