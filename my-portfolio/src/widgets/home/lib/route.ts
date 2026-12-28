type Point = { x: number; y: number };
/** `stop` is the index of the stop the train calls at here. Lines run exactly through stops, and round other corners. */
type Corner = Point & { stop?: number };

export type Route = {
  points: (Point & { at: number })[];
  length: number;
  /** How far along the line each stop is. */
  stops: number[];
  /** Where each stop's platform starts and ends. */
  platforms: { x1: number; x2: number; y: number }[];
};

const LANE = 9;
const CORNER_RADIUS = 14;

const distanceBetween = (a: Point, b: Point) => Math.hypot(b.x - a.x, b.y - a.y);
const towards = (from: Point, to: Point, distance: number) => {
  const t = distance / distanceBetween(from, to);
  return { x: from.x + (to.x - from.x) * t, y: from.y + (to.y - from.y) * t };
};

/**
 * Draws the journey the way a line map would: only straight and 45° stretches, with each leg in
 * its own lane when several run into the same city.
 */
export function planRoute(places: Point[]): Route {
  const legs = places.slice(1).map((to, index) => {
    const from = places[index];
    return { from, to, hub: to.x >= from.x ? to : from, lane: 0 };
  });
  for (const leg of legs) {
    const sharing = legs.filter(({ hub }) => hub.x === leg.hub.x && hub.y === leg.hub.y);
    leg.lane = (sharing.indexOf(leg) - (sharing.length - 1) / 2) * LANE;
  }

  const corners: Corner[] = [];
  const add = (corner: Corner) => {
    const previous = corners[corners.length - 1];
    if (previous && distanceBetween(previous, corner) < 0.01) previous.stop ??= corner.stop;
    else corners.push({ ...corner });
  };

  if (!legs.length) places.forEach((place, stop) => add({ ...place, stop }));
  legs.forEach(({ from, to, hub, lane }, index) => {
    const corridor = hub.x + lane;
    const start = { x: hub === from ? corridor : from.x, y: from.y };
    const end = { x: hub === to ? corridor : to.x, y: to.y };
    const drop = Math.abs(end.x - start.x) * Math.sign(to.y - from.y);
    const previous = corners[corners.length - 1];
    // Changing lanes at a stop means pulling past it and turning back.
    if (previous && previous.x !== start.x) {
      add({ x: previous.x, y: previous.y + LANE });
      add({ x: start.x, y: start.y + LANE });
    }
    add({ ...start, stop: index === 0 ? 0 : undefined });
    add(hub === to ? { x: end.x, y: start.y + drop } : { x: start.x, y: end.y - drop });
    add({ ...end, stop: index + 1 });
  });

  const points: Route["points"] = [];
  const stops: number[] = [];
  let length = 0;
  const travelTo = ({ x, y }: Point) => {
    const previous = points[points.length - 1];
    if (previous) length += distanceBetween(previous, { x, y });
    points.push({ x, y, at: length });
  };

  corners.forEach((corner, index) => {
    const before = corners[index - 1];
    const after = corners[index + 1];
    if (corner.stop !== undefined || !before || !after) {
      travelTo(corner);
      if (corner.stop !== undefined) stops[corner.stop] = length;
      return;
    }
    const radius = Math.min(CORNER_RADIUS, distanceBetween(before, corner) / 2, distanceBetween(corner, after) / 2);
    const enter = towards(corner, before, radius);
    const leave = towards(corner, after, radius);
    for (let step = 0; step <= 8; step += 1) {
      const t = step / 8;
      travelTo({
        x: (1 - t) ** 2 * enter.x + 2 * (1 - t) * t * corner.x + t ** 2 * leave.x,
        y: (1 - t) ** 2 * enter.y + 2 * (1 - t) * t * corner.y + t ** 2 * leave.y,
      });
    }
  });

  const platforms = places.map((place) => {
    const lanes = legs.filter(({ hub }) => hub.x === place.x && hub.y === place.y).map(({ hub, lane }) => hub.x + lane);
    return { x1: Math.min(place.x, ...lanes), x2: Math.max(place.x, ...lanes), y: place.y };
  });

  return { points, length, stops, platforms };
}

export function pointAt({ points, length }: Route, distance: number): Point {
  const target = Math.min(length, Math.max(0, distance));
  let low = 0;
  let high = points.length - 1;
  while (high - low > 1) {
    const middle = (low + high) >> 1;
    if (points[middle].at <= target) low = middle;
    else high = middle;
  }
  const t = (target - points[low].at) / (points[high].at - points[low].at || 1);
  return { x: points[low].x + (points[high].x - points[low].x) * t, y: points[low].y + (points[high].y - points[low].y) * t };
}
