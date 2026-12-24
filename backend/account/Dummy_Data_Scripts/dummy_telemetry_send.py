# """
# AC Monitoring dummy telemetry publisher — SINGLE SCRIPT for all 70 DUMMY-AC devices.

# create_devices.py created DUMMY-AC-001 .. DUMMY-AC-070 with MQTT_BASIC credentials
# where clientId = username = password = device name. So we generate the device list
# directly — no devices.json needed.

# Publishes the SAME 11 telemetry fields as the real AC device:
#     ac_id, indoor_temperature, indoor_humidity, voltage, current,
#     power, energy, frequency, power_factor, alarm_status, relay

# Units:
#     power  = kW
#     energy = Wh (cumulative meter-style counter)
#     temperature = Celsius
#     humidity = percent

# Usage:
#     python send_telemetry_dummy.py                    # all 70 devices, 30s interval, random scenarios
#     python send_telemetry_dummy.py --count 5          # only first 5 devices
#     python send_telemetry_dummy.py --scenario 3       # force every device into scenario 3
#     python send_telemetry_dummy.py --interval 10      # 10s between readings
#     python send_telemetry_dummy.py --duration 5       # auto-stop after 5 minutes
#     python send_telemetry_dummy.py --all-on           # never send relay=0
#     python send_telemetry_dummy.py --switch-every 10  # new scenario every 10 readings
# """

# import argparse
# import json
# import logging
# import random
# import threading
# import time

# import paho.mqtt.client as mqtt


# MQTT_HOST = "3tp.tapasyatech.in"
# MQTT_PORT = 1883
# MQTT_TOPIC = "v1/devices/me/telemetry"
# RPC_REQUEST_TOPIC = "v1/devices/me/rpc/request/+"

# # ─── Device generation ──────────────────────────────────────────────────
# # Must match create_devices.py: DUMMY-AC-001 .. DUMMY-AC-070
# NUM_DEVICES = 70
# NAME_PREFIX = "DUMMY-AC-"

# def build_devices():
#     """MQTT_BASIC credentials: clientId = userName = password = device name."""
#     return [
#         {
#             "ac_id": name,
#             "client_id": name,
#             "username": name,
#             "password": name,
#         }
#         for name in (f"{NAME_PREFIX}{i:03d}" for i in range(1, NUM_DEVICES + 1))
#     ]
# # ────────────────────────────────────────────────────────────────────────


# SCENARIOS = {
#     1: {
#         "name": "Best condition",
#         "weight": 20,
#         "voltage": (236.0, 240.0),
#         "current": (2.0, 4.0),
#         "pf": (0.90, 0.99),
#         "frequency_bands": [(49.8, 50.2)],
#         "power_kw": (0.425, 0.950),
#         "energy_kwh_day": (0.5, 2.0),
#         "alarm": 0,
#         "relay_values": [1],
#     },
#     2: {
#         "name": "Average condition",
#         "weight": 30,
#         "voltage": (234.0, 240.0),
#         "current": (4.0, 6.0),
#         "pf": (0.85, 0.95),
#         "frequency_bands": [(49.5, 50.5)],
#         "power_kw": (0.800, 1.370),
#         "energy_kwh_day": (2.0, 4.0),
#         "alarm": 0,
#         "relay_values": [1],
#     },
#     3: {
#         "name": "High load",
#         "weight": 20,
#         "voltage": (234.0, 240.0),
#         "current": (6.0, 9.0),
#         "pf": (0.82, 0.93),
#         "frequency_bands": [(49.5, 50.5)],
#         "power_kw": (1.150, 2.000),
#         "energy_kwh_day": (4.0, 7.0),
#         "alarm": 0,
#         "relay_values": [1],
#     },
#     4: {
#         "name": "Low power factor",
#         "weight": 10,
#         "voltage": (234.0, 240.0),
#         "current": (4.0, 8.0),
#         "pf": (0.50, 0.79),
#         "frequency_bands": [(49.5, 50.5)],
#         "power_kw": (0.470, 1.510),
#         "energy_kwh_day": (2.0, 5.0),
#         "alarm": 1,
#         "relay_values": [1],
#     },
#     5: {
#         "name": "Undervoltage",
#         "weight": 10,
#         "voltage": (210.0, 233.0),
#         "current": (4.0, 8.0),
#         "pf": (0.75, 0.90),
#         "frequency_bands": [(49.0, 51.0)],
#         "power_kw": (0.630, 1.680),
#         "energy_kwh_day": (2.0, 5.0),
#         "alarm": 1,
#         "relay_values": [1],
#     },
#     6: {
#         "name": "Overvoltage / frequency abnormality",
#         "weight": 10,
#         "voltage": (241.0, 250.0),
#         "current": (3.0, 7.0),
#         "pf": (0.70, 0.90),
#         "frequency_bands": [(45.0, 48.0), (51.0, 55.0)],
#         "power_kw": (0.500, 1.575),
#         "energy_kwh_day": (1.0, 5.0),
#         "alarm": 1,
#         "relay_values": [0, 1],
#     },
# }

# INDOOR_TEMPERATURE_RANGE = (15.0, 40.0)
# INDOOR_HUMIDITY_RANGE = (30.0, 80.0)

# KEEP_LOAD_VALUES_WHEN_RELAY_OFF = True

# logging.basicConfig(
#     level=logging.INFO,
#     format="%(asctime)s | %(levelname)s | %(message)s",
# )

# stop_event = threading.Event()


# def pick_scenario(forced=None, all_on=False):
#     if forced is not None:
#         return forced

#     available_ids = list(SCENARIOS)

#     if all_on:
#         available_ids = [
#             sid for sid in available_ids
#             if 0 not in SCENARIOS[sid]["relay_values"]
#         ]

#     weights = [SCENARIOS[i]["weight"] for i in available_ids]
#     return random.choices(available_ids, weights=weights, k=1)[0]


# class DeviceSim:
#     def __init__(self, info, forced, interval, switch_every, all_on=False):
#         self.info = info
#         self.ac_id = str(info["ac_id"])
#         self.forced = forced
#         self.interval = interval
#         self.switch_every = max(1, switch_every)
#         self.all_on = all_on

#         self.scenario_id = pick_scenario(forced, all_on)
#         self.rpc_relay = 1
#         self.ticks = 0
#         self.connected = threading.Event()

#         self.energy_wh = random.uniform(3000.0, 10000.0)

#     def next_telemetry(self):
#         self.ticks += 1

#         if (
#             self.forced is None
#             and self.ticks > 1
#             and self.ticks % self.switch_every == 0
#         ):
#             self.scenario_id = pick_scenario(None, self.all_on)

#         scenario = SCENARIOS[self.scenario_id]

#         voltage = random.uniform(*scenario["voltage"])
#         current = random.uniform(*scenario["current"])
#         power_factor = random.uniform(*scenario["pf"])

#         frequency_range = random.choice(scenario["frequency_bands"])
#         frequency = random.uniform(*frequency_range)

#         calculated_power_kw = voltage * current * power_factor / 1000.0
#         min_power_kw, max_power_kw = scenario["power_kw"]
#         power_kw = max(min_power_kw, min(max_power_kw, calculated_power_kw))

#         target_kwh_per_day = random.uniform(*scenario["energy_kwh_day"])
#         target_wh_per_day = target_kwh_per_day * 1000.0
#         self.energy_wh += target_wh_per_day * (self.interval / 86400.0)

#         indoor_temperature = random.uniform(*INDOOR_TEMPERATURE_RANGE)
#         indoor_humidity = random.uniform(*INDOOR_HUMIDITY_RANGE)

#         if scenario["relay_values"] == [1]:
#             relay = self.rpc_relay
#         else:
#             relay = 1 if self.all_on else random.choice(scenario["relay_values"])

#         if relay == 0 and not KEEP_LOAD_VALUES_WHEN_RELAY_OFF:
#             current = 0.0
#             power_kw = 0.0
#             power_factor = 0.0

#         return {
#             "ac_id": self.ac_id,
#             "indoor_temperature": round(indoor_temperature, 2),
#             "indoor_humidity": round(indoor_humidity, 2),
#             "voltage": round(voltage, 2),
#             "current": round(current, 3),
#             "power": round(power_kw, 3),
#             "energy": round(self.energy_wh, 2),
#             "frequency": round(frequency, 2),
#             "power_factor": round(power_factor, 2),
#             "alarm_status": int(scenario["alarm"]),
#             "relay": int(relay),
#         }

#     def on_connect(self, client, userdata, flags, reason_code, properties):
#         if reason_code == 0:
#             logging.info("%s connected", self.ac_id)
#             client.subscribe(RPC_REQUEST_TOPIC, qos=1)
#             self.connected.set()
#         else:
#             logging.error("%s connect failed: %s", self.ac_id, reason_code)

#     def on_disconnect(self, client, userdata, flags, reason_code, properties):
#         self.connected.clear()
#         if not stop_event.is_set():
#             logging.warning(
#                 "%s disconnected: %s (auto-reconnect enabled)",
#                 self.ac_id,
#                 reason_code,
#             )

#     def on_message(self, client, userdata, message):
#         try:
#             payload = json.loads(message.payload.decode("utf-8"))
#             request_id = message.topic.rsplit("/", 1)[-1]
#             method = payload.get("method", "")
#             params = payload.get("params")

#             supported_methods = {
#                 "setRelay", "setRelayStatus", "setRelayState",
#                 "setPowerState", "setState",
#             }

#             if method not in supported_methods:
#                 response = {
#                     "success": False,
#                     "message": f"Unsupported method: {method}",
#                 }
#             else:
#                 value = params
#                 if isinstance(params, dict):
#                     value = params.get(
#                         "value",
#                         params.get(
#                             "relay",
#                             params.get("state", params.get("status")),
#                         ),
#                     )

#                 if isinstance(value, str):
#                     n = value.strip().lower()
#                     if n in ("on", "true", "1"):
#                         relay = 1
#                     elif n in ("off", "false", "0"):
#                         relay = 0
#                     else:
#                         raise ValueError("Invalid relay value")
#                 elif isinstance(value, bool):
#                     relay = int(value)
#                 elif isinstance(value, (int, float)) and value in (0, 1):
#                     relay = int(value)
#                 else:
#                     raise ValueError(f"Unsupported relay parameter: {params}")

#                 self.rpc_relay = relay
#                 logging.info(
#                     "%s relay command -> %s",
#                     self.ac_id, "ON" if relay else "OFF",
#                 )
#                 response = {
#                     "success": True,
#                     "relay": relay,
#                     "status": "ON" if relay else "OFF",
#                 }

#             client.publish(
#                 f"v1/devices/me/rpc/response/{request_id}",
#                 json.dumps(response),
#                 qos=1,
#             )
#         except Exception:
#             logging.exception("%s RPC failed", self.ac_id)

#     def run(self):
#         client = mqtt.Client(
#             mqtt.CallbackAPIVersion.VERSION2,
#             client_id=self.info["client_id"],
#             protocol=mqtt.MQTTv311,
#         )

#         client.username_pw_set(
#             self.info["username"],
#             self.info.get("password") or None,
#         )
#         client.on_connect = self.on_connect
#         client.on_disconnect = self.on_disconnect
#         client.on_message = self.on_message
#         client.reconnect_delay_set(min_delay=1, max_delay=30)

#         try:
#             # Stagger device startup so 70 connections don't hammer the broker at once.
#             if stop_event.wait(random.uniform(0, self.interval)):
#                 return

#             client.connect(MQTT_HOST, MQTT_PORT, keepalive=60)
#             client.loop_start()

#             if not self.connected.wait(timeout=20):
#                 logging.error("%s connection timeout", self.ac_id)
#                 return

#             while not stop_event.is_set():
#                 if self.connected.is_set():
#                     telemetry = self.next_telemetry()

#                     publish_result = client.publish(
#                         MQTT_TOPIC,
#                         json.dumps({"data": json.dumps(telemetry)}),
#                         qos=1,
#                     )
#                     publish_result.wait_for_publish(timeout=10)

#                     logging.info(
#                         "%s | scenario=%d (%s) | V=%.1fV I=%.2fA "
#                         "P=%.3fkW E=%.2fWh PF=%.2f alarm=%d relay=%d",
#                         self.ac_id,
#                         self.scenario_id,
#                         SCENARIOS[self.scenario_id]["name"],
#                         telemetry["voltage"],
#                         telemetry["current"],
#                         telemetry["power"],
#                         telemetry["energy"],
#                         telemetry["power_factor"],
#                         telemetry["alarm_status"],
#                         telemetry["relay"],
#                     )

#                 stop_event.wait(self.interval)

#         except Exception:
#             logging.exception("%s simulator error", self.ac_id)
#         finally:
#             client.loop_stop()
#             client.disconnect()


# def main():
#     parser = argparse.ArgumentParser(
#         description="Send dummy AC telemetry for all DUMMY-AC-001..070 devices."
#     )
#     parser.add_argument(
#         "--count", type=int, default=0,
#         help="only use the first N devices (default: all 70)",
#     )
#     parser.add_argument(
#         "--interval", type=int, default=30,
#         help="seconds between readings per device (default: 30)",
#     )
#     parser.add_argument(
#         "--scenario", type=int, choices=SCENARIOS.keys(), default=None,
#         help="force every device into scenario 1-6",
#     )
#     parser.add_argument(
#         "--duration", type=float, default=0,
#         help="stop after N minutes (default: run until Ctrl+C)",
#     )
#     parser.add_argument(
#         "--switch-every", type=int, default=20,
#         help="in random mode, change scenario every N readings",
#     )
#     parser.add_argument(
#         "--all-on", action="store_true",
#         help="exclude scenario 6's relay=0 readings",
#     )

#     args = parser.parse_args()

#     if args.interval < 1:
#         parser.error("--interval must be at least 1 second")
#     if args.count < 0:
#         parser.error("--count cannot be negative")
#     if args.switch_every < 1:
#         parser.error("--switch-every must be at least 1")

#     devices = build_devices()
#     if args.count:
#         devices = devices[:args.count]

#     sims = [
#         DeviceSim(
#             info=device,
#             forced=args.scenario,
#             interval=args.interval,
#             switch_every=args.switch_every,
#             all_on=args.all_on,
#         )
#         for device in devices
#     ]

#     threads = [
#         threading.Thread(target=sim.run, name=sim.ac_id, daemon=True)
#         for sim in sims
#     ]

#     for thread in threads:
#         thread.start()

#     logging.info(
#         "Started telemetry for %d devices | interval=%ds | scenario=%s",
#         len(sims),
#         args.interval,
#         args.scenario if args.scenario is not None else "random mix",
#     )

#     try:
#         end_time = time.time() + args.duration * 60 if args.duration else None
#         while not stop_event.is_set():
#             if end_time is not None and time.time() >= end_time:
#                 break
#             time.sleep(1)
#     except KeyboardInterrupt:
#         logging.info("Ctrl+C received.")

#     logging.info("Stopping telemetry publishers...")
#     stop_event.set()
#     for thread in threads:
#         thread.join(timeout=5)
#     logging.info("Telemetry simulator stopped.")


# if __name__ == "__main__":
#     main()

"""
AC Monitoring dummy telemetry publisher — SINGLE SCRIPT for all 70 DUMMY-AC devices.

create_devices.py created DUMMY-AC-001 .. DUMMY-AC-070 with MQTT_BASIC credentials
where clientId = username = password = device name. So we generate the device list
directly — no devices.json needed.

Publishes the SAME 11 telemetry fields as the real AC device.
alarm_status is calculated from the common surveillance thresholds:
    voltage 234-240 V, power factor >= 0.80, frequency 49-51 Hz.
If any one is outside range, alarm_status = 1.
Current is not assigned a universal threshold; compare it with the
selected AC model's rated current in the backend.
Telemetry fields:
    ac_id, indoor_temperature, indoor_humidity, voltage, current,
    power, energy, frequency, power_factor, alarm_status, relay

Units:
    power  = kW
    energy = Wh (cumulative meter-style counter)
    temperature = Celsius
    humidity = percent

Usage:
    python send_telemetry_dummy.py                    # all 70 devices, 30s interval, random scenarios
    python send_telemetry_dummy.py --count 5          # only first 5 devices
    python send_telemetry_dummy.py --scenario 3       # force every device into scenario 3
    python send_telemetry_dummy.py --interval 10      # 10s between readings
    python send_telemetry_dummy.py --duration 5       # auto-stop after 5 minutes
    python send_telemetry_dummy.py --all-on           # never send relay=0
    python send_telemetry_dummy.py --switch-every 10  # new scenario every 10 readings
"""

import argparse
import json
import logging
import random
import threading
import time

import paho.mqtt.client as mqtt


MQTT_HOST = "3tp.tapasyatech.in"
MQTT_PORT = 1883
MQTT_TOPIC = "v1/devices/me/telemetry"
RPC_REQUEST_TOPIC = "v1/devices/me/rpc/request/+"

# ─── Device generation ──────────────────────────────────────────────────
# Must match create_devices.py: DUMMY-AC-001 .. DUMMY-AC-070
NUM_DEVICES = 70
NAME_PREFIX = "DUMMY-AC-"

def build_devices():
    """MQTT_BASIC credentials: clientId = userName = password = device name."""
    return [
        {
            "ac_id": name,
            "client_id": name,
            "username": name,
            "password": name,
        }
        for name in (f"{NAME_PREFIX}{i:03d}" for i in range(1, NUM_DEVICES + 1))
    ]
# ────────────────────────────────────────────────────────────────────────


SCENARIOS = {
    1: {
        "name": "Best condition",
        "weight": 20,
        "voltage": (236.0, 240.0),
        "current": (2.0, 4.0),
        "pf": (0.90, 0.99),
        "frequency_bands": [(49.8, 50.2)],
        "power_kw": (0.425, 0.950),
        "energy_kwh_day": (0.5, 2.0),
        "alarm": 0,
        "relay_values": [1],
    },
    2: {
        "name": "Average condition",
        "weight": 30,
        "voltage": (234.0, 240.0),
        "current": (4.0, 6.0),
        "pf": (0.85, 0.95),
        "frequency_bands": [(49.5, 50.5)],
        "power_kw": (0.800, 1.370),
        "energy_kwh_day": (2.0, 4.0),
        "alarm": 0,
        "relay_values": [1],
    },
    3: {
        "name": "High load",
        "weight": 20,
        "voltage": (234.0, 240.0),
        "current": (6.0, 9.0),
        "pf": (0.82, 0.93),
        "frequency_bands": [(49.5, 50.5)],
        "power_kw": (1.150, 2.000),
        "energy_kwh_day": (4.0, 7.0),
        "alarm": 0,
        "relay_values": [1],
    },
    4: {
        "name": "Low power factor",
        "weight": 10,
        "voltage": (234.0, 240.0),
        "current": (4.0, 8.0),
        "pf": (0.50, 0.79),
        "frequency_bands": [(49.5, 50.5)],
        "power_kw": (0.470, 1.510),
        "energy_kwh_day": (2.0, 5.0),
        "alarm": 1,
        "relay_values": [1],
    },
    5: {
        "name": "Undervoltage",
        "weight": 10,
        "voltage": (210.0, 233.0),
        "current": (4.0, 8.0),
        "pf": (0.75, 0.90),
        "frequency_bands": [(49.0, 51.0)],
        "power_kw": (0.630, 1.680),
        "energy_kwh_day": (2.0, 5.0),
        "alarm": 1,
        "relay_values": [1],
    },
    6: {
        "name": "Overvoltage / frequency abnormality",
        "weight": 10,
        "voltage": (241.0, 250.0),
        "current": (3.0, 7.0),
        "pf": (0.70, 0.90),
        "frequency_bands": [(45.0, 48.0), (51.0, 55.0)],
        "power_kw": (0.500, 1.575),
        "energy_kwh_day": (1.0, 5.0),
        "alarm": 1,
        "relay_values": [0, 1],
    },
}

INDOOR_TEMPERATURE_RANGE = (15.0, 40.0)
INDOOR_HUMIDITY_RANGE = (30.0, 80.0)

KEEP_LOAD_VALUES_WHEN_RELAY_OFF = True

# Common surveillance thresholds for this simulator.
# These are monitoring thresholds, not universal manufacturer safety limits.
SURVEILLANCE_LIMITS = {
    "voltage_min": 234.0,
    "voltage_max": 240.0,
    "power_factor_min": 0.80,
    "frequency_min": 49.0,
    "frequency_max": 51.0,
}


def evaluate_surveillance(voltage, power_factor, frequency):
    """
    Return (alarm_status, reasons).

    alarm_status = 1 when ANY electrical parameter is outside the
    configured surveillance range; otherwise 0.
    Current is intentionally not given a universal amp limit because
    it must be checked against each AC model's rated current.
    """
    reasons = []

    if not (SURVEILLANCE_LIMITS["voltage_min"] <= voltage <= SURVEILLANCE_LIMITS["voltage_max"]):
        reasons.append(
            f"Voltage outside {SURVEILLANCE_LIMITS['voltage_min']:.0f}-{SURVEILLANCE_LIMITS['voltage_max']:.0f} V"
        )

    if power_factor < SURVEILLANCE_LIMITS["power_factor_min"]:
        reasons.append(
            f"Low power factor (<{SURVEILLANCE_LIMITS['power_factor_min']:.2f})"
        )

    if not (SURVEILLANCE_LIMITS["frequency_min"] <= frequency <= SURVEILLANCE_LIMITS["frequency_max"]):
        reasons.append(
            f"Frequency outside {SURVEILLANCE_LIMITS['frequency_min']:.0f}-{SURVEILLANCE_LIMITS['frequency_max']:.0f} Hz"
        )

    return (1 if reasons else 0), reasons

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s | %(levelname)s | %(message)s",
)

stop_event = threading.Event()


def pick_scenario(forced=None, all_on=False):
    if forced is not None:
        return forced

    available_ids = list(SCENARIOS)

    if all_on:
        available_ids = [
            sid for sid in available_ids
            if 0 not in SCENARIOS[sid]["relay_values"]
        ]

    weights = [SCENARIOS[i]["weight"] for i in available_ids]
    return random.choices(available_ids, weights=weights, k=1)[0]


class DeviceSim:
    def __init__(self, info, forced, interval, switch_every, all_on=False):
        self.info = info
        self.ac_id = str(info["ac_id"])
        self.forced = forced
        self.interval = interval
        self.switch_every = max(1, switch_every)
        self.all_on = all_on

        self.scenario_id = pick_scenario(forced, all_on)
        self.rpc_relay = 1
        self.ticks = 0
        self.connected = threading.Event()

        self.energy_wh = random.uniform(3000.0, 10000.0)

    def next_telemetry(self):
        self.ticks += 1

        if (
            self.forced is None
            and self.ticks > 1
            and self.ticks % self.switch_every == 0
        ):
            self.scenario_id = pick_scenario(None, self.all_on)

        scenario = SCENARIOS[self.scenario_id]

        voltage = random.uniform(*scenario["voltage"])
        current = random.uniform(*scenario["current"])
        power_factor = random.uniform(*scenario["pf"])

        frequency_range = random.choice(scenario["frequency_bands"])
        frequency = random.uniform(*frequency_range)

        calculated_power_kw = voltage * current * power_factor / 1000.0
        min_power_kw, max_power_kw = scenario["power_kw"]
        power_kw = max(min_power_kw, min(max_power_kw, calculated_power_kw))

        target_kwh_per_day = random.uniform(*scenario["energy_kwh_day"])
        target_wh_per_day = target_kwh_per_day * 1000.0
        self.energy_wh += target_wh_per_day * (self.interval / 86400.0)

        indoor_temperature = random.uniform(*INDOOR_TEMPERATURE_RANGE)
        indoor_humidity = random.uniform(*INDOOR_HUMIDITY_RANGE)

        # Calculate alarm_status from the common surveillance rule,
        # rather than trusting the scenario's hard-coded alarm value.
        alarm_status, surveillance_reasons = evaluate_surveillance(
            voltage=voltage,
            power_factor=power_factor,
            frequency=frequency,
        )

        if scenario["relay_values"] == [1]:
            relay = self.rpc_relay
        else:
            relay = 1 if self.all_on else random.choice(scenario["relay_values"])

        if relay == 0 and not KEEP_LOAD_VALUES_WHEN_RELAY_OFF:
            current = 0.0
            power_kw = 0.0
            power_factor = 0.0

        return {
            "ac_id": self.ac_id,
            "indoor_temperature": round(indoor_temperature, 2),
            "indoor_humidity": round(indoor_humidity, 2),
            "voltage": round(voltage, 2),
            "current": round(current, 3),
            "power": round(power_kw, 3),
            "energy": round(self.energy_wh, 2),
            "frequency": round(frequency, 2),
            "power_factor": round(power_factor, 2),
            "alarm_status": alarm_status,
            "relay": int(relay),
            "_surveillance_reasons": surveillance_reasons,
        }

    def on_connect(self, client, userdata, flags, reason_code, properties):
        if reason_code == 0:
            logging.info("%s connected", self.ac_id)
            client.subscribe(RPC_REQUEST_TOPIC, qos=1)
            self.connected.set()
        else:
            logging.error("%s connect failed: %s", self.ac_id, reason_code)

    def on_disconnect(self, client, userdata, flags, reason_code, properties):
        self.connected.clear()
        if not stop_event.is_set():
            logging.warning(
                "%s disconnected: %s (auto-reconnect enabled)",
                self.ac_id,
                reason_code,
            )

    def on_message(self, client, userdata, message):
        try:
            payload = json.loads(message.payload.decode("utf-8"))
            request_id = message.topic.rsplit("/", 1)[-1]
            method = payload.get("method", "")
            params = payload.get("params")

            supported_methods = {
                "setRelay", "setRelayStatus", "setRelayState",
                "setPowerState", "setState",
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
                    n = value.strip().lower()
                    if n in ("on", "true", "1"):
                        relay = 1
                    elif n in ("off", "false", "0"):
                        relay = 0
                    else:
                        raise ValueError("Invalid relay value")
                elif isinstance(value, bool):
                    relay = int(value)
                elif isinstance(value, (int, float)) and value in (0, 1):
                    relay = int(value)
                else:
                    raise ValueError(f"Unsupported relay parameter: {params}")

                self.rpc_relay = relay
                logging.info(
                    "%s relay command -> %s",
                    self.ac_id, "ON" if relay else "OFF",
                )
                response = {
                    "success": True,
                    "relay": relay,
                    "status": "ON" if relay else "OFF",
                }

            client.publish(
                f"v1/devices/me/rpc/response/{request_id}",
                json.dumps(response),
                qos=1,
            )
        except Exception:
            logging.exception("%s RPC failed", self.ac_id)

    def run(self):
        client = mqtt.Client(
            mqtt.CallbackAPIVersion.VERSION2,
            client_id=self.info["client_id"],
            protocol=mqtt.MQTTv311,
        )

        client.username_pw_set(
            self.info["username"],
            self.info.get("password") or None,
        )
        client.on_connect = self.on_connect
        client.on_disconnect = self.on_disconnect
        client.on_message = self.on_message
        client.reconnect_delay_set(min_delay=1, max_delay=30)

        try:
            # Stagger device startup so 70 connections don't hammer the broker at once.
            if stop_event.wait(random.uniform(0, self.interval)):
                return

            client.connect(MQTT_HOST, MQTT_PORT, keepalive=60)
            client.loop_start()

            if not self.connected.wait(timeout=20):
                logging.error("%s connection timeout", self.ac_id)
                return

            while not stop_event.is_set():
                if self.connected.is_set():
                    telemetry = self.next_telemetry()
                    surveillance_reasons = telemetry.pop("_surveillance_reasons", [])

                    publish_result = client.publish(
                        MQTT_TOPIC,
                        json.dumps({"data": json.dumps(telemetry)}),
                        qos=1,
                    )
                    publish_result.wait_for_publish(timeout=10)

                    logging.info(
                        "%s | scenario=%d (%s) | V=%.1fV I=%.2fA "
                        "P=%.3fkW E=%.2fWh PF=%.2f alarm=%d relay=%d surveillance=%s reasons=%s",
                        self.ac_id,
                        self.scenario_id,
                        SCENARIOS[self.scenario_id]["name"],
                        telemetry["voltage"],
                        telemetry["current"],
                        telemetry["power"],
                        telemetry["energy"],
                        telemetry["power_factor"],
                        telemetry["alarm_status"],
                        telemetry["relay"],
                        "NEEDS SURVEILLANCE" if telemetry["alarm_status"] else "NORMAL",
                        ", ".join(surveillance_reasons) if surveillance_reasons else "-",
                    )

                stop_event.wait(self.interval)

        except Exception:
            logging.exception("%s simulator error", self.ac_id)
        finally:
            client.loop_stop()
            client.disconnect()


def main():
    parser = argparse.ArgumentParser(
        description="Send dummy AC telemetry for all DUMMY-AC-001..070 devices."
    )
    parser.add_argument(
        "--count", type=int, default=0,
        help="only use the first N devices (default: all 70)",
    )
    parser.add_argument(
        "--interval", type=int, default=30,
        help="seconds between readings per device (default: 30)",
    )
    parser.add_argument(
        "--scenario", type=int, choices=SCENARIOS.keys(), default=None,
        help="force every device into scenario 1-6",
    )
    parser.add_argument(
        "--duration", type=float, default=0,
        help="stop after N minutes (default: run until Ctrl+C)",
    )
    parser.add_argument(
        "--switch-every", type=int, default=20,
        help="in random mode, change scenario every N readings",
    )
    parser.add_argument(
        "--all-on", action="store_true",
        help="exclude scenario 6's relay=0 readings",
    )

    args = parser.parse_args()

    if args.interval < 1:
        parser.error("--interval must be at least 1 second")
    if args.count < 0:
        parser.error("--count cannot be negative")
    if args.switch_every < 1:
        parser.error("--switch-every must be at least 1")

    devices = build_devices()
    if args.count:
        devices = devices[:args.count]

    sims = [
        DeviceSim(
            info=device,
            forced=args.scenario,
            interval=args.interval,
            switch_every=args.switch_every,
            all_on=args.all_on,
        )
        for device in devices
    ]

    threads = [
        threading.Thread(target=sim.run, name=sim.ac_id, daemon=True)
        for sim in sims
    ]

    for thread in threads:
        thread.start()

    logging.info(
        "Started telemetry for %d devices | interval=%ds | scenario=%s",
        len(sims),
        args.interval,
        args.scenario if args.scenario is not None else "random mix",
    )

    try:
        end_time = time.time() + args.duration * 60 if args.duration else None
        while not stop_event.is_set():
            if end_time is not None and time.time() >= end_time:
                break
            time.sleep(1)
    except KeyboardInterrupt:
        logging.info("Ctrl+C received.")

    logging.info("Stopping telemetry publishers...")
    stop_event.set()
    for thread in threads:
        thread.join(timeout=5)
    logging.info("Telemetry simulator stopped.")


if __name__ == "__main__":
    main()