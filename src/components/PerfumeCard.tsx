import type { Perfume } from "../types";

export default function PerfumeCard({ perfume }: { perfume: Perfume }) {
  return (
    <div className="rounded-md border border-stone-200 bg-white/70 p-4">
      <p className="text-xs uppercase tracking-[0.18em] text-stone-400">{perfume.brand}</p>
      <p className="mt-1 font-medium text-stone-900">{perfume.name}</p>
      {perfume.chineseName && <p className="mt-1 text-sm text-stone-500">{perfume.chineseName}</p>}
      <p className="mt-3 text-xs leading-5 text-stone-500">{perfume.notes.join(" / ")}</p>
    </div>
  );
}
