
// function Settings() {
//     return(
//         <div>
//             <h1>Settings Page</h1>
//             <h3>Statewise Current Cost Master</h3>
//             <h3>Manufacturing Master</h3>
//         </div>
//     )
// }

// export default Settings;



import React, { useState } from "react";
import {
  IndianRupee,
  Factory,
  Wind,
  SlidersHorizontal,
  Wrench,
  Thermometer,
  ChevronRight,
  Settings as SettingsIcon,
  ArrowLeft,
} from "lucide-react";

import "./Settings.css";
import StatewiseCostMaster from "./SettingMasters/StatewiseCostMaster";
import { Database } from "lucide-react";
import ACMasterDashboard from "./SettingMasters/ACMasterDashboard";

const masterSections = [
  {
    id: "electricity-cost",
    title: "Statewise Current Cost Master",
    description: "Manage electricity cost per unit for different states.",
    icon: IndianRupee,
    color: "#16a34a",
  },
  {
    id: "ac-master",
    title: "AC Master Database",
    description:
      "Manage AC brands, models, technical specifications and power ratings.",
    icon: Database,
    color: "#0891b2",
  },
  // {
  //   id: "manufacturer",
  //   title: "Manufacturer Master",
  //   description: "Manage AC manufacturers, brands and company details.",
  //   icon: Factory,
  //   color: "#2563eb",
  // },
  // {
  //   id: "ac-model",
  //   title: "AC Model Master",
  //   description: "Manage AC models, specifications and technical details.",
  //   icon: Wind,
  //   color: "#0891b2",
  // },
  // {
  //   id: "parameter",
  //   title: "Parameter Master",
  //   description: "Configure standard telemetry and comparison parameters.",
  //   icon: SlidersHorizontal,
  //   color: "#7c3aed",
  // },
  // {
  //   id: "maintenance",
  //   title: "Maintenance Master",
  //   description: "Manage maintenance categories and service types.",
  //   icon: Wrench,
  //   color: "#ea580c",
  // },
  // {
  //   id: "operating-standards",
  //   title: "Operating Standards Master",
  //   description: "Manage standard temperature and humidity reference values.",
  //   icon: Thermometer,
  //   color: "#db2777",
  // },
];

function Settings() {
  const [activeMaster, setActiveMaster] = useState(null);

  const selectedMaster = masterSections.find(
    (item) => item.id === activeMaster
  );

  if (selectedMaster) {
    if (selectedMaster.id === "electricity-cost") {
      return (
      <div className="settings-container">
        <button
          type="button"
          className="settings-back-link"
          onClick={() => setActiveMaster(null)}
        >
          <ArrowLeft size={16} />
          Back to Settings
        </button>

        <StatewiseCostMaster
          onBack={() => setActiveMaster(null)}
        />
      </div>
    );
  }

  if (selectedMaster.id === "ac-master") {
    return (
      <div className="settings-container">
        <button
          type="button"
          className="settings-back-link"
          onClick={() => setActiveMaster(null)}
        >
          <ArrowLeft size={16} />
          Back to Settings
        </button>

        <ACMasterDashboard />
      </div>
    );
  }

  return (
        <div className="settings-container">
        {/* Keep your existing placeholder for other masters */}
        </div>
    );
    }

  return (
    <div className="settings-container">
      <div className="settings-page-header">
        <div className="settings-heading">
          <div className="settings-heading-icon">
            <SettingsIcon size={23} />
          </div>
          <div>
            <h2>Settings</h2>
            <p>
              Manage universal configurations and master data
              used across the application.
            </p>
          </div>
        </div>
      </div>

      <div className="settings-section-heading">
        <div>
          <h3>Global Masters</h3>
          <p>
            Centralized master data accessible throughout the project.
          </p>
        </div>
        <span className="settings-count">
          {masterSections.length} Masters
        </span>
      </div>

      <div className="settings-master-grid">
        {masterSections.map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.id}
              className="settings-master-card"
              onClick={() => setActiveMaster(item.id)}
            >
              <div className="settings-card-top">
                <div
                  className="settings-card-icon"
                  style={{
                    color: item.color,
                    backgroundColor: `${item.color}15`,
                  }}
                >
                  <Icon size={24} />
                </div>

                <ChevronRight
                  size={19}
                  className="settings-card-arrow"
                />
              </div>

              <h4>{item.title}</h4>
              <p>{item.description}</p>

              <div className="settings-card-footer">
                <span>Manage Master</span>
                <ChevronRight size={15} />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default Settings;
