"use client";

export function PageBackButton({ label = "Previous page" }: { label?: string }) {
  function goBack() {
    if (document.referrer || window.history.length > 1) {
      window.history.back();
      return;
    }
    window.location.assign("/");
  }

  return <button className="page-back-button" type="button" onClick={goBack} aria-label={label}>
    <span aria-hidden="true">←</span> {label}
  </button>;
}
