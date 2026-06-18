export default function KpiCard({ label, value, note }: { label: string; value: string | number; note?: string }) {
  return (
    <article className="rounded border border-leaf bg-white p-4 shadow-soft">
      <p className="text-sm text-ink/65">{label}</p>
      <p className="mt-1 text-2xl font-bold text-moss">{value}</p>
      {note ? <p className="mt-1 text-xs text-ink/65">{note}</p> : null}
    </article>
  );
}
