"use client";

export default function Error({ reset }: { error: Error; reset: () => void }) {
  return (
    <div data-surface="paper">
      <div className="wrap page-head" style={{ minHeight: "80svh" }}>
        <h1 className="display page-title">Something broke</h1>
        <div>
          <p className="prose-lead">The page ran into a problem on its way here. Trying again usually helps.</p>
          <button type="button" onClick={reset} className="button mt-8">
            Try again
          </button>
        </div>
      </div>
    </div>
  );
}
