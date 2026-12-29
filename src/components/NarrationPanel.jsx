import { memo, useEffect, useRef } from "react";
import EventLog from "./EventLog.jsx";
import { useTypewriter } from "../hooks/useTypewriter.js";

function NarrationPanel({ fieldView, text, eventLog, uiState, onTypewriterDone, listening = false }) {
  const { displayed, done } = useTypewriter(text);
  const logRef = useRef(null);

  useEffect(() => {
    // New log entries are prepended, so keep the viewport pinned to the top.
    if (logRef.current) {
      logRef.current.scrollTop = 0;
    }
  }, [eventLog]);

  useEffect(() => {
    onTypewriterDone?.(done);
  }, [done, onTypewriterDone]);

  return (
    <div
      className={`narration-panel narration-panel--${uiState?.dangerLevel || "guarded"}${
        listening ? " narration-panel--listening" : ""
      } panel-boot`}
      style={{ "--boot-delay": "160ms" }}
    >
      <div className="section-title section-title--with-divider">
        MISSION CONTROL // INCIDENT FEED
      </div>
      <div className="narration-panel__signal" aria-hidden="true">
        <span />
        <span />
        <span />
      </div>
      {fieldView}
      {uiState?.latestAlert ? (
        <div className={`mission-alert mission-alert--${uiState.latestAlert.type}`}>
          <span className="mission-alert__label">
            {uiState.latestAlert.label} // {uiState.latestAlert.ts}
          </span>
          <span className="mission-alert__message">{uiState.latestAlert.msg}</span>
        </div>
      ) : null}
      <div className="narration-panel__body">
        {displayed}
        {!done ? <span className="narration-panel__cursor" /> : null}
      </div>
      <div className="narration-panel__footer">
        <EventLog eventLog={eventLog} logRef={logRef} />
      </div>
    </div>
  );
}

export default memo(NarrationPanel);
