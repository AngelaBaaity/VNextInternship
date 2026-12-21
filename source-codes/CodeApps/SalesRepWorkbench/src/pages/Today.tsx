import { useCallback, useState } from "react";
import { Vn_leadsService } from "../generated";
import PagedList from "../components/PagedList";
import {
  dateOnly,
  day,
  dueActivities,
  dueLeads,
  openDeals,
  problem,
  unwrap,
  type Lead,
} from "../services/workbench";
import "./Today.css";

function LeadEditor({ lead, saved }: { lead: Lead; saved: () => void }) {
  const [step, setStep] = useState(lead.vn_nextstep ?? "");
  const [date, setDate] = useState(dateOnly(lead.vn_nextfollowupdate));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  return (
    <details>
      <summary>Edit follow-up</summary>
      <form
        onSubmit={async (event) => {
          event.preventDefault();
          if (lead.statuscode === 100000001 && !step.trim()) {
            setError("A Contacted Lead needs a next step.");
            return;
          }
          setBusy(true);
          setError("");
          try {
            // Only these two editable columns are sent to Dataverse.
            unwrap(
              await Vn_leadsService.update(lead.vn_leadid, {
                vn_nextstep: step.trim(),
                vn_nextfollowupdate: date,
              }),
            );
            saved();
          } catch (e) {
            setError(problem(e));
          } finally {
            setBusy(false);
          }
        }}
      >
        <label>
          Next step
          <input value={step} onChange={(e) => setStep(e.target.value)} />
        </label>
        <label>
          Follow-up date
          <input
            type="date"
            required
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
        </label>
        <button disabled={busy}>Save follow-up</button>
        {error && <p role="alert">{error}</p>}
      </form>
    </details>
  );
}

export default function Today({
  org,
  qualify,
}: {
  org: string;
  qualify: (id: string) => void;
}) {
  const [now] = useState(() => new Date());
  const [revision, setRevision] = useState(0);
  const today = dateOnly(now.toISOString());
  const tomorrow =
    dateOnly(new Date(now.getTime() + day).toISOString()) + "T00:00:00Z";
  const leads = useCallback(
    (token?: string) => dueLeads(today, token),
    [today],
  );
  const tasks = useCallback(
    (token?: string) => dueActivities("task", tomorrow, token),
    [tomorrow],
  );
  const calls = useCallback(
    (token?: string) => dueActivities("phonecall", tomorrow, token),
    [tomorrow],
  );
  const deals = useCallback((token?: string) => openDeals(now, token), [now]);
  function record(table: string, id: string, name: string) {
    const query = new URLSearchParams({
      pagetype: "entityrecord",
      etn: table,
      id,
    });
    return (
      <a href={org + "/main.aspx?" + query} target="_blank" rel="noreferrer">
        {name}
      </a>
    );
  }
  return (
    <div className="today-page">
      <h1>Today</h1>
      <p>Work due through {today} (UTC)</p>
      <PagedList
        key={revision}
        title="Due Leads"
        load={leads}
        rowId={(l) => l.vn_leadid}
      >
        {(l) => (
          <>
            {record("vn_lead", l.vn_leadid, l.vn_name || l.vn_lastname)}
            <p>
              Follow-up {dateOnly(l.vn_nextfollowupdate)} ·{" "}
              {l.vn_nextstep || "No next step recorded"}
            </p>
            <LeadEditor lead={l} saved={() => setRevision((r) => r + 1)} />
            {l.statuscode === 100000001 && (
              <button onClick={() => qualify(l.vn_leadid)}>Qualify Lead</button>
            )}
          </>
        )}
      </PagedList>
      {(["task", "phonecall"] as const).map((kind) => (
        <PagedList
          key={kind}
          title={kind === "task" ? "Due Tasks" : "Due Phone Calls"}
          load={kind === "task" ? tasks : calls}
          rowId={(a) => a.activityid}
        >
          {(a) => (
            <>
              {record(kind, a.activityid, a.subject)}
              <p>
                Due {new Date(a.scheduledend).toUTCString()} ·{" "}
                {["Low", "Normal", "High"][a.prioritycode] ?? "Unspecified"}{" "}
                priority
              </p>
            </>
          )}
        </PagedList>
      ))}
      <PagedList
        title="At-risk and closing Opportunities"
        load={deals}
        rowId={(d) => d.vn_opportunityid}
      >
        {(d) => {
          const close = dateOnly(d.vn_expectedclosedate),
            follow = dateOnly(d.vn_nextfollowupdate);
          const reasons = [];
          if (close && close < today)
            reasons.push("Expected close date has passed");
          if (follow && follow < today) reasons.push("Follow-up is overdue");
          if (Date.parse(d.vn_lastprogresson) < now.getTime() - 14 * day)
            reasons.push("No progress for more than 14 days");
          return (
            <>
              {record(
                "vn_opportunity",
                d.vn_opportunityid,
                d.vn_name || "Opportunity",
              )}
              <p className={reasons.length ? "risk-reason" : undefined}>
                {reasons.join(" · ") ||
                  (d.vn_stage === 100000003 ? "Close stage" : "Closing today")}
              </p>
              {(!close ||
                !Number.isFinite(Date.parse(d.vn_lastprogresson)) ||
                !follow) && <p>Data unavailable for full risk assessment.</p>}
              <p>
                Expected close {close || "unavailable"} · Follow-up{" "}
                {follow || "unavailable"} · Last progress{" "}
                {d.vn_lastprogresson
                  ? new Date(d.vn_lastprogresson).toUTCString()
                  : "unavailable"}
              </p>
            </>
          );
        }}
      </PagedList>
    </div>
  );
}
