import { useEffect, useRef, useState } from "react";
import EndingFilm from "../components/EndingFilm.jsx";
import TelemetryBackdrop from "../components/TelemetryBackdrop.jsx";

const DEFAULT_RESOLUTION_DURATION_MS = 4400;
const REDUCED_MOTION_DURATION_MS = 1200;

export default function MissionResolution({
  worldState,
  narration,
  slotId,
  onReturnToMenu,
  onReviewMission,
}) {
  const [readyToContinue, setReadyToContinue] = useState(false);
  const screen = useRef(null);
  const mission = worldState?.mission || {};
  const crew = worldState?.crew || [];
  const outcome = mission?.outcome || { status: "active", title: "", summary: "" };
  const healthyCrewCount = crew.filter((member) => member.health > 25).length;
  const isVictory = outcome.status === "victory";
  const systemSummary = [
    `O2 ${worldState?.systems?.o2 ?? 0}%`,
    `PWR ${worldState?.systems?.power ?? 0}%`,
    `COMMS ${worldState?.systems?.comms ?? 0}%`,
  ].join(" // ");

  useEffect(() => {
    screen.current?.scrollIntoView?.({ block: "start", behavior: "instant" });
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timer = window.setTimeout(
      () => setReadyToContinue(true),
      prefersReducedMotion ? REDUCED_MOTION_DURATION_MS : DEFAULT_RESOLUTION_DURATION_MS
    );
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <section
      ref={screen}
      className={`resolution-screen resolution-screen--${outcome.status}`}
      aria-label="Mission resolution"
    >
      <TelemetryBackdrop variant={isVictory ? "victory" : "defeat"} />
      <div className="resolution-screen__sky" aria-hidden="true">
        <div className="resolution-screen__orb resolution-screen__orb--planet" />
        <div className="resolution-screen__orb resolution-screen__orb--horizon" />
      </div>

      <div className="resolution-screen__panel panel-boot" style={{ "--boot-delay": "80ms" }}>
        <div className="resolution-screen__eyebrow">
          {outcome.status === "victory" ? "RECOVERY CONFIRMED" : "MISSION TERMINATION"}
        </div>
        <h1 className="resolution-screen__title">{outcome.title || "Mission End"}</h1>
        <p className="resolution-screen__copy">{outcome.summary}</p>

        <EndingFilm victory={isVictory} />

        <div className="resolution-screen__meta">
          <span>{mission.id || "ARTEMIS-07"}</span>
          <span>{mission.name || "Artemis Lost"}</span>
          <span>{slotId || "berth-1"}</span>
        </div>

        <div className="final-readings" role="group" aria-label="Final telemetry">
          {["o2", "power", "comms"].map((key) => {
            const value = worldState?.systems?.[key];
            if (!Number.isFinite(value)) return null;
            return (
              <label key={key}>
                {key.toUpperCase()} {value}%
                <meter className="system-level" min="0" max="100" optimum="100"
                  low={key === "comms" ? 50 : 80} value={value} />
              </label>
            );
          })}
        </div>

        <div className="resolution-screen__summary-grid">
          <div className="resolution-screen__card">
            <div className="resolution-screen__card-label">Recovery state</div>
            <div className="resolution-screen__card-value">
              {isVictory ? "Splashdown nominal" : "Drift beacon active"}
            </div>
            <div className="resolution-screen__card-copy">
              Crew viable: {healthyCrewCount}/{crew.length}. {systemSummary}
            </div>
          </div>

          <div className="resolution-screen__card">
            <div className="resolution-screen__card-label">Mission record</div>
            <div className="resolution-screen__card-value">
              {mission.phase || "Final state logged"}
            </div>
            <div className="resolution-screen__card-copy">
              {outcome.status === "victory" ? "Recovery brief in progress." : "Loss brief in progress."}
            </div>
          </div>
        </div>

        <div className="resolution-screen__narration">
          {(narration || "").split("\n")[0]}
        </div>

        <div className="resolution-screen__actions">
          <button
            type="button"
            className="resolution-screen__button resolution-screen__button--secondary"
            onClick={onReviewMission}
            disabled={!readyToContinue}
          >
            Review Debrief
          </button>
          <button
            type="button"
            className="resolution-screen__button"
            onClick={onReturnToMenu}
            disabled={!readyToContinue}
          >
            Return To Menu
          </button>
        </div>
      </div>
    </section>
  );
}
