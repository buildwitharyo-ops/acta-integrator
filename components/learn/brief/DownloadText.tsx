"use client";

export function DownloadText({ value, label, name }: { value: string; label: string; name: string }) {
  function download() {
    const url = URL.createObjectURL(new Blob([value], { type: "text/plain;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = name;
    document.body.append(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  return <button type="button" onClick={download}
    className="inline-flex min-h-11 items-center text-left text-sm font-semibold text-accent-text underline underline-offset-4">{label} ↓</button>;
}
