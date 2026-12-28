import "@testing-library/jest-dom/vitest";

// jsdom has no canvas and says so on every call. Components treat a missing context as nothing to draw.
if (typeof HTMLCanvasElement !== "undefined") HTMLCanvasElement.prototype.getContext = () => null;
