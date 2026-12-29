import { memo, useEffect, useRef } from "react";
import { paintField, terrainFor } from "./lunar/field.js";
import "../styles/field-view.css";

export default memo(function FieldView({ world, danger }) {
  const canvas = useRef(null);
  const location = world.environment?.location || world.mission?.name || "Lunar surface";
  const terrain = terrainFor(location, world.mission?.seedId);
  const { o2, power, comms } = world.systems || {};
  useEffect(() => {
    if (!window.CanvasRenderingContext2D) return;
    const c = canvas.current.getContext("2d");
    if (c) paintField(c, terrain, { o2, power, comms }, danger);
  }, [terrain, o2, power, comms, danger]);
  const warnings = [
    o2 < 65 && "Low O₂",
    power < 65 && "Low power",
    comms < 40 && "Weak link",
  ].filter(Boolean);
  return (
    <details className="field-view" open>
      <summary>
        <span>{location}</span>
        <strong>{warnings.join(" · ") || world.mission?.met}</strong>
      </summary>
      <canvas width="480" height="150" ref={canvas} aria-hidden="true" />
    </details>
  );
});
