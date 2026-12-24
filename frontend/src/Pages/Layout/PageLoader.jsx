import "./PageLoader.css";

/**
 * Same loading card the dashboard shows: a white panel with a ring spinner
 * and a label underneath.
 *   <PageLoader />                 card over the content area (used by Layout)
 *   <PageLoader card text="…" />   in place of a table / list while it loads
 *   <PageLoader inline text="…" /> small inline version for use inside any page
 */
export default function PageLoader({ inline = false, card = false, text = "Loading…" }) {
  if (card) {
    return (
      <div className="page-loader-card in-place" role="status" aria-live="polite">
        <span className="page-loader-spinner" />
        <span className="page-loader-text">{text}</span>
      </div>
    );
  }

  if (inline) {
    return (
      <div className="page-loader-inline" role="status" aria-live="polite">
        <span className="page-loader-spinner small" />
        <span>{text}</span>
      </div>
    );
  }

  return (
    <div className="page-loader" role="status" aria-live="polite">
      <div className="page-loader-card">
        <span className="page-loader-spinner" />
        <span className="page-loader-text">{text}</span>
      </div>
    </div>
  );
}
