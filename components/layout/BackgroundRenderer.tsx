"use client";

export default function BackgroundRenderer() {
  return (
    <div
      className="fixed inset-0 -z-10 pointer-events-none"
      style={{ backgroundColor: "var(--page-bg)" }}
      aria-hidden="true"
    />
  );
}
