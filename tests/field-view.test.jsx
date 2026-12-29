import { render, screen } from "@testing-library/react";
import { MISSION_SEEDS } from "../src/game/missionSeeds.js";
import { terrainFor } from "../src/components/lunar/field.js";
import FieldView from "../src/components/FieldView.jsx";

it.each(MISSION_SEEDS)("matches the terrain at the $id starting location", seed => {
  expect(terrainFor(seed.environment.location, "fallback")).toBe(seed.id);
  expect(terrainFor(null, seed.id)).toBe(seed.id);
});

it("updates visible warnings without reopening a collapsed feed", () => {
  const world = { environment: { location: "North Wall Fracture Shelf" }, systems: { o2: 83, comms: 31, power: 84 } };
  const { rerender } = render(<FieldView world={world} danger="guarded" />);
  const details = screen.getByText(world.environment.location).closest("details");
  expect(details.textContent).toContain("Weak link");
  details.open = false;
  rerender(<FieldView world={{...world, systems: { o2: 60, comms: 80, power: 21 }}} danger="critical" />);
  expect(details.textContent).toContain("Low O₂ · Low power");
  expect(details.textContent).not.toContain("Weak link");
  expect(details.open).toBe(false);
});
