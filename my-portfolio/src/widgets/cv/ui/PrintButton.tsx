"use client";

export function PrintButton() {
  return (
    <button type="button" onClick={() => window.print()} className="button no-print">
      Print or save as PDF
    </button>
  );
}
