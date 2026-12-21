import { useEffect, useState } from "react";
import Today from "./pages/Today";
import Qualify from "./pages/Qualify";
import { organization, problem } from "./services/workbench";
import "./App.css";
export default function App() {
  const [screen, setScreen] = useState<"Today" | "Qualify">("Today");
  const [id, setId] = useState("");
  const [org, setOrg] = useState("");
  const [error, setError] = useState("");
  const [attempt, retry] = useState(0);
  useEffect(() => {
    let active = true;
    organization()
      .then((value) => {
        if (active) setOrg(value);
      })
      .catch((e) => {
        if (active)
          setError(problem(e) + " Open the Workbench in its Power Apps host.");
      });
    return () => {
      active = false;
    };
  }, [attempt]);
  function qualify(leadId: string) {
    setId(leadId);
    setScreen("Qualify");
  }
  return (
    <>
      <header>
        <strong>Sales Rep Workbench</strong>
        <nav aria-label="Screens">
          <button
            aria-current={screen === "Today" ? "page" : undefined}
            onClick={() => setScreen("Today")}
          >
            Today
          </button>
          <button
            aria-current={screen === "Qualify" ? "page" : undefined}
            onClick={() => qualify("")}
          >
            Qualify
          </button>
        </nav>
      </header>
      <main>
        {error ? (
          <>
            <p role="alert">{error}</p>
            <button
              onClick={() => {
                setError("");
                retry((n) => n + 1);
              }}
            >
              Retry
            </button>
          </>
        ) : !org ? (
          <p role="status">Connecting to Dataverse…</p>
        ) : screen === "Today" ? (
          <Today org={org} qualify={qualify} />
        ) : (
          <div className="qualify-page"><Qualify key={id} id={id} org={org} select={qualify} /></div>
        )}
      </main>
    </>
  );
}
