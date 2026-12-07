import React from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { first, numberOf, display, statusOf } from "./floorPlanShared";
import "./FloorPlan.css";

function DeviceModal({ device, onClose }) {
  if (!device) return null;

  return createPortal(
    <div
      className="fpw__modal-backdrop"
      role="presentation"
      onClick={onClose}
    >
      <section
        className="fpw__modal"
        role="dialog"
        aria-modal="true"
        aria-label="AC device details"
        onClick={(event) => event.stopPropagation()}
      >
        {/* ---------- Header ---------- */}
        <div className="fpw__modal-header">
          <div>
            <small>DEVICE INFORMATION</small>
            <h3>
              {first(
                device?.device_name,
                device?.ac_name,
                device?.name,
                device?.ac_id,
                "AC Unit"
              )}
            </h3>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close AC details"
          >
            <X size={18} />
          </button>
        </div>

        {/* ---------- Status strip ---------- */}
        <div className="fpw__modal-status">
          <span className={`fpw__status-dot ${statusOf(device)}`} />
          {statusOf(device).toUpperCase()}
        </div>

        {/* ---------- Telemetry grid ---------- */}
        <div className="fpw__detail-grid fpw__detail-grid--modal">
          <span>
            <small>AC ID</small>
            <b>{first(device?.ac_id, device?.device_id, device?.id, "—")}</b>
          </span>

          <span>
            <small>Temperature</small>
            <b>
              {display(
                numberOf(device?.indoor_temperature, device?.temperature, device?.temp),
                " °C"
              )}
            </b>
          </span>

          <span>
            <small>Humidity</small>
            <b>
              {display(
                numberOf(device?.indoor_humidity, device?.humidity),
                "%"
              )}
            </b>
          </span>

          <span>
            <small>Voltage</small>
            <b>{display(numberOf(device?.voltage, device?.Voltage), " V")}</b>
          </span>

          <span>
            <small>Current</small>
            <b>{display(numberOf(device?.current, device?.Current), " A")}</b>
          </span>

          <span>
            <small>Power</small>
            <b>
              {display(
                numberOf(device?.active_power, device?.power, device?.Power),
                " W"
              )}
            </b>
          </span>

          <span>
            <small>Energy</small>
            <b>
              {display(
                numberOf(device?.energy, device?.energy_consumption),
                " kWh"
              )}
            </b>
          </span>

          <span>
            <small>Frequency</small>
            <b>{display(numberOf(device?.frequency), " Hz")}</b>
          </span>

          <span>
            <small>Power factor</small>
            <b>{display(numberOf(device?.power_factor))}</b>
          </span>

          <span>
            <small>Last update</small>
            <b>
              {first(
                device?.timestamp,
                device?.updated_at,
                device?.last_seen,
                "—"
              )}
            </b>
          </span>
        </div>
      </section>
    </div>,
    document.body
  );
}

export default DeviceModal;