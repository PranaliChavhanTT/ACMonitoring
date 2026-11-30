# import json
# import logging
# import os
# import random
# import threading
# import time
# from datetime import datetime, timezone

# import paho.mqtt.client as mqtt
# """
# $env:TEST_AC_01_USERNAME="TEST-AC-01"; 
# $env:TEST_AC_01_PASSWORD="TEST-AC-01"
# $env:TEST_AC_02_USERNAME="TEST-AC-02"; 
# $env:TEST_AC_02_PASSWORD="TEST-AC-02"
# $env:TEST_AC_03_USERNAME="TEST-AC-03"; 
# $env:TEST_AC_03_PASSWORD="TEST-AC-03"
# $env:TEST_AC_04_USERNAME="TEST-AC-04"; 
# $env:TEST_AC_04_PASSWORD="TEST-AC-04"
# """

# MQTT_HOST = "3tp.tapasyatech.in"
# MQTT_PORT = 1883
# MQTT_TOPIC = "v1/devices/me/telemetry"
# PUBLISH_INTERVAL = 2


# def _build_device(ac_id):
#     env_key = ac_id.replace("-", "_")
#     return {
#         "ac_id": ac_id,
#         "client_id": ac_id,
#         "username": os.getenv(f"{env_key}_USERNAME", ""),
#         "password": os.getenv(f"{env_key}_PASSWORD", ""),
#     }


# DEVICES = [_build_device(f"TEST-AC-{i:02d}") for i in range(1, 5)]

# # Per-device simulation state.
# device_states = {
#     device["ac_id"]: {
#         "temperature": random.uniform(25, 29),
#         "humidity": random.uniform(45, 60),
#         "energy": random.uniform(100, 500),
#         "voltage": random.uniform(228, 238),
#         "relay": 1,
#     }
#     for device in DEVICES
# }

# # Per-client connection events, keyed by client_id.
# connect_events = {}


# logging.basicConfig(
#     level=logging.INFO,
#     format="%(asctime)s | %(levelname)s | %(message)s",
# )


# # ==========================================================
# # TELEMETRY SIMULATION
# # ==========================================================
# def generate_telemetry(ac_id):
#     state = device_states[ac_id]
#     voltage = round(random.uniform(228, 238), 2)

#     if random.random() < 0.02:
#         state["relay"] = 1 - state["relay"]
#     relay = state["relay"]

#     if relay == 1:
#         current = round(random.uniform(0.45, 1.20), 3)
#         power_factor = round(random.uniform(0.85, 0.98), 2)
#         power = round(voltage * current * power_factor, 2)

#         # power is in watts; energy is cumulative kWh.
#         state["energy"] += (power * PUBLISH_INTERVAL) / 3_600_000
#         state["temperature"] += random.uniform(-0.15, 0.10)
#         state["humidity"] += random.uniform(-0.3, 0.3)
#     else:
#         current = 0
#         power = 0
#         power_factor = 0

#     temperature = round(max(18, min(38, state["temperature"])), 2)
#     humidity = round(max(30, min(85, state["humidity"])), 2)

#     return {
#         "ac_id": ac_id,
#         "indoor_temperature": temperature,
#         "indoor_humidity": humidity,
#         "voltage": voltage,
#         "current": current,
#         "power": power,
#         "energy": round(state["energy"], 5),
#         "frequency": round(random.uniform(49.8, 50.2), 2),
#         "power_factor": power_factor,
#         "alarm_status": 0,
#         "relay": relay,
#         "timestamp": datetime.now(timezone.utc).isoformat(),
#     }


# # ==========================================================
# # MQTT CALLBACKS
# # ==========================================================
# def on_connect(client, userdata, flags, reason_code, properties):
#     ac_id = userdata["ac_id"]
#     if reason_code == 0:
#         logging.info("%s connected successfully to 3TP MQTT", ac_id)
#         connect_events[ac_id].set()
#     else:
#         logging.error("%s MQTT connection failed: %s", ac_id, reason_code)


# def on_disconnect(client, userdata, disconnect_flags, reason_code, properties):
#     logging.warning(
#         "%s disconnected from MQTT: %s", userdata["ac_id"], reason_code
#     )


# # ==========================================================
# # MQTT CLIENT
# # ==========================================================
# def create_mqtt_client(device):
#     ac_id = device["ac_id"]
#     if not device["username"]:
#         raise ValueError(
#             f"MQTT username/token missing for {ac_id}. "
#             "Set its environment variable first."
#         )

#     client = mqtt.Client(
#         mqtt.CallbackAPIVersion.VERSION2,
#         client_id=device["client_id"],
#         protocol=mqtt.MQTTv311,
#     )
#     client.username_pw_set(
#         username=device["username"],
#         password=device["password"] or None,
#     )
#     client.user_data_set({"ac_id": ac_id})
#     client.on_connect = on_connect
#     client.on_disconnect = on_disconnect
#     return client


# # ==========================================================
# # TELEMETRY PUBLISHER
# # ==========================================================
# def publish_device_telemetry(device):
#     ac_id = device["ac_id"]
#     client = create_mqtt_client(device)
#     connect_events[ac_id] = threading.Event()

#     try:
#         logging.info("Connecting device: %s", ac_id)
#         client.connect(MQTT_HOST, MQTT_PORT, keepalive=60)
#         client.loop_start()

#         if not connect_events[ac_id].wait(timeout=15):
#             raise TimeoutError(f"MQTT connection timeout for {ac_id}")

#         while True:
#             telemetry = generate_telemetry(ac_id)
#             payload = {"data": json.dumps(telemetry)}

#             result = client.publish(MQTT_TOPIC, json.dumps(payload), qos=1)
#             result.wait_for_publish(timeout=10)

#             if result.rc == mqtt.MQTT_ERR_SUCCESS:
#                 logging.info(
#                     "%s | Temp: %.2f | Humidity: %.2f | Voltage: %.2f | "
#                     "Current: %.3f | Power: %.2f | Energy: %.5f | Relay: %s",
#                     ac_id,
#                     telemetry["indoor_temperature"],
#                     telemetry["indoor_humidity"],
#                     telemetry["voltage"],
#                     telemetry["current"],
#                     telemetry["power"],
#                     telemetry["energy"],
#                     telemetry["relay"],
#                 )
#             else:
#                 logging.error(
#                     "%s telemetry publish failed: %s", ac_id, result.rc
#                 )

#             time.sleep(PUBLISH_INTERVAL)

#     except Exception as exc:
#         logging.exception("%s simulator error: %s", ac_id, exc)

#     finally:
#         client.loop_stop()
#         client.disconnect()


# # ==========================================================
# # MAIN
# # ==========================================================
# def main():
#     threads = []
#     for device in DEVICES:
#         thread = threading.Thread(
#             target=publish_device_telemetry,
#             args=(device,),
#             daemon=True,
#         )
#         thread.start()
#         threads.append(thread)

#     logging.info("Started simulator for %s devices", len(DEVICES))

#     try:
#         while True:
#             time.sleep(1)
#     except KeyboardInterrupt:
#         logging.info("Stopping AC simulator...")


# if __name__ == "__main__":
#     main()




import json
import logging
import os
import random
import threading
import time
from datetime import datetime, timezone

import paho.mqtt.client as mqtt

'''
$env:TEST_AC_01_USERNAME="TEST-AC-01"
$env:TEST_AC_01_PASSWORD="TEST-AC-01"
$env:TEST_AC_02_USERNAME="TEST-AC-02"
$env:TEST_AC_02_PASSWORD="TEST-AC-02"
$env:TEST_AC_003_USERNAME="TEST-AC-003"
$env:TEST_AC_003_PASSWORD="TEST-AC-003"
$env:TEST_AC_004_USERNAME="TEST-AC-004"
$env:TEST_AC_004_PASSWORD="TEST-AC-004"
'''

MQTT_HOST = "3tp.tapasyatech.in"
MQTT_PORT = 1883
MQTT_TOPIC = "v1/devices/me/telemetry"
RPC_REQUEST_TOPIC = "v1/devices/me/rpc/request/+"
PUBLISH_INTERVAL = 2

DEVICE_IDS = [
    "TEST-AC-01",
    "TEST-AC-02",
    "TEST-AC-003",
    "TEST-AC-004",
]

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s | %(levelname)s | %(message)s",
)

device_states = {}
connect_events = {}


def build_device(ac_id):
    env_key = ac_id.replace("-", "_")

    return {
        "ac_id": ac_id,
        "client_id": ac_id,
        "username": os.getenv(f"{env_key}_USERNAME", ""),
        "password": os.getenv(f"{env_key}_PASSWORD", ""),
    }


DEVICES = [build_device(ac_id) for ac_id in DEVICE_IDS]


for device in DEVICES:
    device_states[device["ac_id"]] = {
        "temperature": random.uniform(25, 29),
        "humidity": random.uniform(45, 60),
        "energy": random.uniform(100, 500),
        "voltage": random.uniform(228, 238),
        "relay": 1,
    }


def generate_telemetry(ac_id):
    state = device_states[ac_id]

    voltage = round(random.uniform(228, 238), 2)
    relay = state["relay"]

    if relay == 1:
        current = round(random.uniform(0.45, 1.20), 3)
        power_factor = round(random.uniform(0.85, 0.98), 2)
        power = round(voltage * current * power_factor, 2)

        state["energy"] += (
            power * PUBLISH_INTERVAL
        ) / 3_600_000

        state["temperature"] += random.uniform(-0.15, 0.10)
        state["humidity"] += random.uniform(-0.3, 0.3)
    else:
        current = 0
        power = 0
        power_factor = 0

    return {
        "ac_id": ac_id,
        "indoor_temperature": round(
            max(18, min(38, state["temperature"])), 2
        ),
        "indoor_humidity": round(
            max(30, min(85, state["humidity"])), 2
        ),
        "voltage": voltage,
        "current": current,
        "power": power,
        "energy": round(state["energy"], 5),
        "frequency": round(random.uniform(49.8, 50.2), 2),
        "power_factor": power_factor,
        "alarm_status": 0,
        "relay": relay,
        "timestamp": datetime.now(timezone.utc).isoformat(),
    }


def on_connect(client, userdata, flags, reason_code, properties):
    ac_id = userdata["ac_id"]

    if reason_code == 0:
        logging.info("%s connected successfully", ac_id)

        connect_events[ac_id].set()

        result, mid = client.subscribe(
            RPC_REQUEST_TOPIC,
            qos=1,
        )

        logging.info(
            "%s RPC subscription result: %s",
            ac_id,
            result,
        )
    else:
        logging.error(
            "%s MQTT connection failed: %s",
            ac_id,
            reason_code,
        )


def on_message(client, userdata, message):
    ac_id = userdata["ac_id"]

    try:
        payload = json.loads(message.payload.decode("utf-8"))

        request_id = message.topic.rsplit("/", 1)[-1]

        method = payload.get("method", "")
        params = payload.get("params")

        logging.info(
            "%s received RPC: method=%s params=%s",
            ac_id,
            method,
            params,
        )

        # Accept common relay-control method names.
        supported_methods = {
            "setRelay",
            "setRelayStatus",
            "setRelayState",
            "setPowerState",
            "setState",
        }

        if method not in supported_methods:
            response = {
                "success": False,
                "message": f"Unsupported method: {method}",
            }
        else:
            value = params

            if isinstance(params, dict):
                value = params.get(
                    "value",
                    params.get(
                        "relay",
                        params.get("state", params.get("status")),
                    ),
                )

            if isinstance(value, str):
                value = value.strip().lower()

                if value in ("on", "true", "1"):
                    relay = 1
                elif value in ("off", "false", "0"):
                    relay = 0
                else:
                    raise ValueError("Invalid relay value")
            elif isinstance(value, bool):
                relay = int(value)
            elif isinstance(value, (int, float)) and value in (0, 1):
                relay = int(value)
            else:
                raise ValueError(
                    f"Unsupported relay parameter: {params}"
                )

            device_states[ac_id]["relay"] = relay

            logging.info(
                "%s relay changed to %s",
                ac_id,
                "ON" if relay else "OFF",
            )

            response = {
                "success": True,
                "relay": relay,
                "status": "ON" if relay else "OFF",
            }

        response_topic = (
            f"v1/devices/me/rpc/response/{request_id}"
        )

        client.publish(
            response_topic,
            json.dumps(response),
            qos=1,
        )

    except Exception:
        logging.exception("%s RPC processing failed", ac_id)


def on_disconnect(
    client,
    userdata,
    disconnect_flags,
    reason_code,
    properties,
):
    logging.warning(
        "%s disconnected: %s",
        userdata["ac_id"],
        reason_code,
    )


def create_mqtt_client(device):
    ac_id = device["ac_id"]

    if not device["username"]:
        raise ValueError(
            f"Username missing for {ac_id}"
        )

    client = mqtt.Client(
        mqtt.CallbackAPIVersion.VERSION2,
        client_id=device["client_id"],
        protocol=mqtt.MQTTv311,
    )

    client.username_pw_set(
        username=device["username"],
        password=device["password"] or None,
    )

    client.user_data_set({"ac_id": ac_id})

    client.on_connect = on_connect
    client.on_message = on_message
    client.on_disconnect = on_disconnect

    return client


def publish_device_telemetry(device):
    ac_id = device["ac_id"]
    client = create_mqtt_client(device)

    connect_events[ac_id] = threading.Event()

    try:
        logging.info("Connecting %s...", ac_id)

        client.connect(
            MQTT_HOST,
            MQTT_PORT,
            keepalive=60,
        )

        client.loop_start()

        if not connect_events[ac_id].wait(timeout=15):
            raise TimeoutError(
                f"Connection timeout: {ac_id}"
            )

        while True:
            telemetry = generate_telemetry(ac_id)

            payload = {
                "data": json.dumps(telemetry)
            }

            result = client.publish(
                MQTT_TOPIC,
                json.dumps(payload),
                qos=1,
            )

            result.wait_for_publish(timeout=10)

            if result.rc == mqtt.MQTT_ERR_SUCCESS:
                logging.info(
                    "%s | Power: %.2f | Relay: %s",
                    ac_id,
                    telemetry["power"],
                    "ON" if telemetry["relay"] else "OFF",
                )
            else:
                logging.error(
                    "%s publish failed: %s",
                    ac_id,
                    result.rc,
                )

            time.sleep(PUBLISH_INTERVAL)

    except Exception:
        logging.exception("%s simulator error", ac_id)

    finally:
        client.loop_stop()
        client.disconnect()


def main():
    threads = []

    for device in DEVICES:
        thread = threading.Thread(
            target=publish_device_telemetry,
            args=(device,),
            daemon=True,
        )

        thread.start()
        threads.append(thread)

    logging.info(
        "Simulator started for %s devices",
        len(DEVICES),
    )

    try:
        while True:
            time.sleep(1)

    except KeyboardInterrupt:
        logging.info("Stopping simulator...")


if __name__ == "__main__":
    main()
