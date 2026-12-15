"use client";
export function PrintButton({ label = "طباعة" }: { label?: string }) {
  return <button onClick={() => window.print()} className="rounded-full bg-orange px-6 py-2 font-bold text-ink hover:bg-orange-deep print:hidden">{label}</button>;
}
