export default function ProductImage({ label, className = "" }: { label: string; className?: string }) {
  return (
    <div className={`relative flex items-end justify-center overflow-hidden rounded-lg bg-gradient-to-br from-stone-100 via-white to-stone-300 ${className}`} role="img" aria-label={label}>
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,0.9),transparent_36%)]" />
      <div className="relative mb-5 h-24 w-12 rounded-t-full rounded-b-md border border-stone-300 bg-white/80 shadow-[0_10px_30px_rgba(41,37,36,0.16)]">
        <div className="mx-auto mt-8 h-8 w-8 rounded-full border border-stone-200 bg-stone-50" />
      </div>
      <p className="absolute bottom-2 left-3 right-3 truncate text-center text-xs text-stone-500">{label}</p>
    </div>
  );
}
