import { describe, expect, it } from "vitest";
import { planRoute, pointAt } from "./route";

const varhaug = { x: 200, y: 678 };
const alesund = { x: 224, y: 293 };
const oslo = { x: 446, y: 549 };
const trondheim = { x: 429, y: 197 };

describe("planRoute", () => {
  const places = [varhaug, alesund, oslo, trondheim, oslo];
  const route = planRoute(places);

  it("calls at every stop, in order", () => {
    expect(route.stops).toHaveLength(places.length);
    expect(route.stops).toEqual([...route.stops].sort((a, b) => a - b));
    places.forEach((place, index) => {
      const { x, y } = pointAt(route, route.stops[index]);
      const { x1, x2 } = route.platforms[index];
      expect(y).toBeCloseTo(place.y);
      expect(x).toBeGreaterThanOrEqual(x1 - 0.01);
      expect(x).toBeLessThanOrEqual(x2 + 0.01);
    });
    expect(route.stops.at(-1)).toBeCloseTo(route.length);
  });

  it("gives each leg into a shared city its own lane", () => {
    const [firstVisit, secondVisit] = [2, 4].map((index) => pointAt(route, route.stops[index]).x);
    expect(firstVisit).not.toBeCloseTo(secondVisit);
  });

  it("has no jumps", () => {
    const longest = Math.max(...route.points.slice(1).map((point, index) => point.at - route.points[index].at));
    for (let at = 0; at < route.length; at += 1) {
      const [a, b] = [pointAt(route, at), pointAt(route, at + 1)];
      expect(Math.hypot(b.x - a.x, b.y - a.y)).toBeLessThanOrEqual(1.01);
    }
    expect(longest).toBeLessThan(route.length);
  });
});
