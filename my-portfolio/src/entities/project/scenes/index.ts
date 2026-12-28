import { pipelineScene } from "./pipeline";
import { playgroundScene } from "./playground";
import { pointsScene } from "./points";
import type { SceneFactory } from "./scene";
import { stockroomScene } from "./stockroom";
import { storefrontScene } from "./storefront";

type Exhibit = {
  create: SceneFactory;
  /** What the drawing shows, for people who cannot see it. */
  label: string;
  /** What the button on the window does. */
  action: string;
};

const EXHIBITS: Record<string, Exhibit> = {
  "bane-nor-client-project": {
    create: pointsScene,
    label: "Drawing of a railway junction where trains change track and wait for each other at signals.",
    action: "Switch a track",
  },
  "bachelor-thesis": {
    create: pipelineScene,
    label: "Drawing of three phones sending data through a lock, which stands for the API, into a database.",
    action: "Send data",
  },
  "mobile-stock-app": {
    create: stockroomScene,
    label: "Drawing of a stockroom shelf and a phone that shows what is left on it.",
    action: "Pick an item",
  },
  "online-webshop": {
    create: storefrontScene,
    label: "Drawing of a webshop pulled apart into storefront, API and server, with an order travelling between them.",
    action: "Place an order",
  },
  "movemento-game": {
    create: playgroundScene,
    label: "Drawing of a ball that jumps between ledges to collect stars.",
    action: "Jump",
  },
};

export const exhibitFor = (projectId: string): Exhibit | undefined => EXHIBITS[projectId];
