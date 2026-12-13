'use client';
export function PrintButton({ label }: { label: string }) {
  return <button className="btn-primary btn-sm" onClick={() => window.print()}>{label}</button>;
}
