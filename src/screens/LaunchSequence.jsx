import { useEffect, useMemo, useRef, useState } from "react";
import PadCamera from "../components/PadCamera.jsx";
import TelemetryBackdrop from "../components/TelemetryBackdrop.jsx";

const DEFAULT_COUNTDOWN_STEP_MS = 1000;
const DEFAULT_ASCENT_DURATION_MS = 7200;
const REDUCED_MOTION_DURATION_MS = 1200;
const COUNTDOWN_START = 10;

// The 7.2 s montage compresses the flight after tower clearance.
function climb(t) {
  const u = Math.max(0, (t - .3) / .7);
  return .001 * t ** 2 + .999 * u * u * (3 - 2 * u);
}

const LAUNCH_STAGES = [
  { time: "T-06", label: "Propellant lines pressurized" },
  { time: "T-03", label: "Crew restraints hard-locked" },
  { time: "T-00", label: "Main engines committed" },
  { time: "T+02", label: "Vehicle clear of the tower" },
  { time: "T+06", label: "Insertion burn alignment" },
];

export default function LaunchSequence({ session, slotId, onComplete }) {
  const [readyToContinue, setReadyToContinue] = useState(false);
  const startRef = useRef(0);
  const screenRef = useRef(null);
  const [elapsedMs, setElapsedMs] = useState(0);
  const mission = session?.worldState?.mission || {};
  const crew = session?.worldState?.crew || [];
  const slotLabel = session?.slotLabel || slotId?.replace(/^slot-/, "Slot ") || "Slot 1";
  const roster = crew.map((member) => ({
    id: member.id,
    role: member.role,
    name: member.name,
    callSign: member.character?.callSign || "n/a",
  }));
  const telemetry = [
    { label: "Crew aboard", value: `${roster.length} specialists`, tone: "good" },
    { label: "Current posture", value: mission.phase || "Launch window", tone: "info" },
    {
      label: "Command pressure",
      value: mission.decisionPressure || "The launch window is tightening across every stack.",
      tone: "warn",
    },
  ];
  const countdownDurationMs = useMemo(
    () => DEFAULT_COUNTDOWN_STEP_MS * COUNTDOWN_START,
    []
  );
  const totalDurationMs = useMemo(
    () => countdownDurationMs + DEFAULT_ASCENT_DURATION_MS,
    [countdownDurationMs]
  );
  const ascentElapsedMs = Math.max(0, elapsedMs - countdownDurationMs);
  const ascentProgress = Math.min(1, ascentElapsedMs / DEFAULT_ASCENT_DURATION_MS);
  const easedAscentProgress = climb(ascentProgress);
  const altitudeKm = ascentProgress <= 0 ? 0 : 184 * easedAscentProgress;
  const velocityKmPerSecond =
    7.6 * (.04 * ascentProgress + .96 * Math.max(0, (ascentProgress - .3) / .7));
  const countdownValue = Math.max(0, Math.ceil((countdownDurationMs - elapsedMs) / DEFAULT_COUNTDOWN_STEP_MS));
  const cameraName = ascentProgress < .29 ? "Pad camera 02" : ascentProgress < .79 ? "Range tracking" : "Orbital view";
  const progressLabel =
    countdownValue > 0
      ? "Final countdown holding the stack on commit"
      : ascentProgress < 0.16
        ? "Main engines lit. Hold-down clamps just released."
        : ascentProgress < 0.34
          ? "Vehicle clearing the tower and building climb speed."
          : ascentProgress < 0.58
            ? "Guidance locked. Climbing through the upper ascent corridor."
            : ascentProgress < 0.82
              ? "Boosters separated. Tracking the core toward insertion."
              : "Orbital view acquired. Final burn solution settling in.";

  useEffect(() => {
    screenRef.current?.scrollIntoView?.({ block: "start", behavior: "instant" });
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const duration = prefersReducedMotion ? REDUCED_MOTION_DURATION_MS : totalDurationMs;
    const startedAt = window.performance.now();
    startRef.current = startedAt;
    const timer = window.setTimeout(() => {
      setReadyToContinue(true);
      setElapsedMs(totalDurationMs);
    }, duration);

    if (prefersReducedMotion) {
      setElapsedMs(totalDurationMs);
      return () => window.clearTimeout(timer);
    }

    const elapsedTimer = window.setInterval(() => {
      const nextElapsed = Math.min(totalDurationMs, window.performance.now() - startedAt);
      setElapsedMs(nextElapsed);
    }, 120);

    return () => {
      window.clearTimeout(timer);
      window.clearInterval(elapsedTimer);
    };
  }, []);

  return (
    <section
      ref={screenRef}
      className="launch-screen"
      aria-label="Mission launch sequence"
      style={
        {
          "--launch-start-delay": `${countdownDurationMs}ms`,
          "--launch-ascent-duration": `${DEFAULT_ASCENT_DURATION_MS}ms`,
          "--launch-sequence-duration": `${totalDurationMs}ms`,
        }
      }
    >
      <TelemetryBackdrop variant="launch" />
      <div className="launch-screen__sky" aria-hidden="true">
        <div className="ignition-light" style={{ opacity: Math.sin(ascentProgress * Math.PI) }} />
        <div className="launch-screen__stars launch-screen__stars--near" />
        <div className="launch-screen__stars launch-screen__stars--far" />
        <div className="launch-screen__planet" />
        <div className="launch-screen__moon" />
        <div className="launch-screen__trail launch-screen__trail--left" />
        <div className="launch-screen__trail launch-screen__trail--right" />
      </div>

      <div className="launch-screen__hud panel-boot" style={{ "--boot-delay": "80ms" }}>
        <div className="launch-screen__eyebrow">LAUNCH COMMIT</div>
        <h1 className="launch-screen__title">{mission.name || "Artemis Lost"}</h1>
        <p className="launch-screen__copy">
          {mission.briefing || "Crew sealed in. Flight vectors aligned. Light the engines."}
        </p>
        <div className="launch-screen__meta">
          <span>{mission.id || "ARTEMIS-07"}</span>
          <span>{mission.seedLabel || "Incident profile armed"}</span>
          <span>{slotLabel}</span>
        </div>
        <div className="launch-screen__timeline">
          {LAUNCH_STAGES.map((stage) => (
            <div key={stage.time} className="launch-screen__timeline-item">
              <span>{stage.time}</span>
              <span>{stage.label}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="launch-screen__viewport panel-boot" style={{ "--boot-delay": "180ms" }}>
        <div className="launch-screen__viewport-header">
          <span>Launch feed // {cameraName}</span>
          <span>Range link nominal</span>
        </div>
        <div className="pad-feed">
          <PadCamera startRef={startRef} countdownMs={countdownDurationMs} ascentMs={DEFAULT_ASCENT_DURATION_MS} />
          <div className="pad-clock" role="timer">
            {countdownValue > 0
              ? `T−${String(countdownValue).padStart(2, "0")}`
              : `T+${String(Math.floor(ascentElapsedMs / 1000)).padStart(2, "0")}`}
          </div>
        </div>
        <div className="pad-data">
          <div><span>Altitude</span><strong>{altitudeKm < 1 ? Math.round(altitudeKm*1000) + " m" : altitudeKm.toFixed(1) + " km"}</strong></div>
          <div><span>Velocity</span><strong>{velocityKmPerSecond < 1 ? Math.round(velocityKmPerSecond*1000) + " m/s" : velocityKmPerSecond.toFixed(1) + " km/s"}</strong></div>
        </div>
      </div>

      <div className="launch-screen__manifest panel-boot" style={{ "--boot-delay": "280ms" }}>
        <div className="launch-screen__manifest-title">Crew manifest</div>
        <div className="launch-screen__manifest-list">
          {roster.map((member) => (
            <div key={member.id} className="launch-screen__manifest-item">
              <span>{member.role}</span>
              <span>
                {member.name} // {member.callSign}
              </span>
            </div>
          ))}
        </div>
        <div className="launch-screen__telemetry">
          {telemetry.map((item) => (
            <div
              key={item.label}
              className={`launch-screen__telemetry-item launch-screen__telemetry-item--${item.tone}`}
            >
              <div className="launch-screen__telemetry-label">{item.label}</div>
              <div className="launch-screen__telemetry-value">{item.value}</div>
            </div>
          ))}
        </div>
        <svg className="ascent-plot" viewBox="0 0 300 48" preserveAspectRatio="none"
          role="img" aria-label={`Ascent: ${altitudeKm.toFixed(1)} km at ${velocityKmPerSecond.toFixed(1)} km/s`}>
          <polyline points={Array.from({ length: 49 }, (_, i) =>
            `${4 + 292 * i / 48},${44 - 40 * climb(i / 48)}`
          ).join(" ")} stroke="currentColor"
            strokeDasharray="3 4" opacity=".4" fill="none" />
          <polyline fill="none" stroke="currentColor" strokeWidth="2"
            points={Array.from({ length: 49 }, (_, index) => {
              const t = ascentProgress * index / 48;
              return `${4 + 292 * t},${44 - 40 * climb(t)}`;
            }).join(" ")} />
          <circle cx={4 + 292 * ascentProgress} cy={44 - 40 * altitudeKm / 184}
            r="3" fill="var(--text-primary)" />
          <path d={`M4 47 h${292 * velocityKmPerSecond / 7.6}`} stroke="var(--text-good)" strokeWidth="2" />
        </svg>
        <div className="launch-screen__progress">
          <div className="launch-screen__progress-label">
            {progressLabel}
          </div>
          <div className="launch-screen__progress-bar">
            <span />
          </div>
        </div>
      </div>

      <div className="launch-screen__actions panel-boot" style={{ "--boot-delay": "360ms" }}>
        {!readyToContinue ? (
          <button type="button" className="launch-screen__skip" onClick={() => onComplete?.()}>
            Skip Ascent
          </button>
        ) : null}
        <button
          type="button"
          className="launch-screen__continue"
          onClick={() => onComplete?.()}
          disabled={!readyToContinue}
        >
          {readyToContinue ? "Proceed To Incident" : "Ascent Underway"}
        </button>
      </div>
    </section>
  );
}
