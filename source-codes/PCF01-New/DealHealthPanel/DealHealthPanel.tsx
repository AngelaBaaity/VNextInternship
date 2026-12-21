import * as React from "react";

import {
  DealHealthInputs,
  HealthStatus,
  evaluateDealHealth,
  formatDate,
  getStageName,
} from "./dealHealth";

const statusStyles: Record<HealthStatus, string> = {
  Healthy: "healthy",
  "At Risk": "at-risk",
  Closed: "closed",
  "Data unavailable": "unavailable",
};

interface DealHealthPanelProps extends DealHealthInputs {
  lifetime: AbortSignal;
}

export const DealHealthPanel: React.FC<DealHealthPanelProps> = (props) => {
  const [now, setNow] = React.useState(() => new Date());
  const { lifetime } = props;

  React.useEffect(() => {
    if (lifetime.aborted) {
      return;
    }

    const timer = window.setInterval(() => setNow(new Date()), 60_000);
    const stopClock = () => window.clearInterval(timer);

    lifetime.addEventListener("abort", stopClock, { once: true });

    return () => {
      lifetime.removeEventListener("abort", stopClock);
      stopClock();
    };
  }, [lifetime]);

  const { status, reasons, missingFields } = evaluateDealHealth(props, now);
  const nextStep = props.nextStep?.trim() ?? "";

  return (
    <section className="dh-panel" aria-label="Deal Health" tabIndex={0}>
      <header className={`dh-header dh-header--${statusStyles[status]}`}>
        <div className="dh-heading">
          <h2 className="dh-title">Deal Health</h2>
          {status === "Healthy" && (
            <p className="dh-summary">No active risk conditions</p>
          )}
        </div>
        <dl className="dh-stage">
          <dt>Stage</dt>
          <dd>{getStageName(props.stage)}</dd>
        </dl>
        <span className="dh-status" role="status">
          {status}
        </span>
      </header>
      {status === "Data unavailable" && (
        <p className="dh-message">
          <strong>Missing or invalid data</strong> · {missingFields.join(", ")}
        </p>
      )}

      {reasons.length > 0 && (
        <div className="dh-risks">
          <h3 className="dh-risk-heading">Risk conditions</h3>
          <ul className="dh-risk-list">
            {reasons.map((reason) => (
              <li className="dh-risk" key={reason.id}>
                <strong>{reason.title}</strong>
                <span>{reason.description}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <dl className="dh-details">
        <div>
          <dt>Expected Close Date</dt>
          <dd>{formatDate(props.expectedCloseDate)}</dd>
        </div>
        <div>
          <dt>Last Progress On (UTC)</dt>
          <dd>{formatDate(props.lastProgressOn, true)}</dd>
        </div>
        <div>
          <dt>Next Follow-up Date</dt>
          <dd>{formatDate(props.nextFollowupDate)}</dd>
        </div>
      </dl>

      <div className="dh-footer">
        <dl className="dh-next-step">
          <dt>Next Step</dt>
          <dd>{nextStep === "" ? "Unavailable" : nextStep}</dd>
        </dl>
        <p className="dh-as-of">
          Evaluated <time dateTime={now.toISOString()}>{formatDate(now, true)} UTC</time>
        </p>
      </div>
    </section>
  );
};
