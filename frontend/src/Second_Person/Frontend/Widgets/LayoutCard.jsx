import React from "react";
import "./FloorPlan.css";

/** Shared layout card with a static heading and an always-visible body. */
function LayoutCard({ icon, title, subtitle, action = null, className = "", ariaLabel, children }) {
  return (
    <section className={`fpw${className ? ` ${className}` : ""}`} aria-label={ariaLabel}>
      <div className="fpw__toggle" role="heading" aria-level={3}>
        <span className="fpw__toggle-icon">{icon}</span>
        <span className="fpw__toggle-copy">
          <strong>{title}</strong>
          <small>{subtitle}</small>
        </span>
        {action && <span className="fpw__toggle-end">{action}</span>}
      </div>
      <div className="fpw__body">{children}</div>
    </section>
  );
}

export default LayoutCard;
