const moodStyles: Record<string, string> = {
  "mood-clean-tea-rain": "from-[#dfe8df] via-[#f8faf4] to-[#b7c8c5]",
  "mood-clean-white-shirt": "from-[#f8f7f2] via-[#e6ece9] to-[#cdd8d4]",
  "mood-clean-window": "from-[#e6eee9] via-[#f7f1e5] to-[#b8d0d2]",
  "mood-calm-wood-room": "from-[#e8d8c4] via-[#f7efe2] to-[#9f8268]",
  "mood-calm-coffee": "from-[#ead9c7] via-[#f7efe9] to-[#8a6a55]",
  "mood-calm-lamp": "from-[#f4e4c8] via-[#fff7ea] to-[#c8a77b]",
  "mood-bright-citrus": "from-[#ffe891] via-[#f9faf2] to-[#9bcf83]",
  "mood-bright-leaves": "from-[#cfe6b4] via-[#f8f5dc] to-[#6fa986]",
  "mood-bright-window": "from-[#ffe0a3] via-[#f9f7e6] to-[#9fc8a5]",
  "mood-deep-forest": "from-[#19382f] via-[#51665c] to-[#d8d1bd]",
  "mood-deep-paper": "from-[#d8d2bf] via-[#f5f1e8] to-[#65756b]",
  "mood-deep-desk": "from-[#1e2d33] via-[#42535b] to-[#b9ad98]",
  "mood-soft-knit": "from-[#f3d7d1] via-[#fff7ef] to-[#d5b7aa]",
  "mood-soft-petal": "from-[#f4cbd0] via-[#fff4ed] to-[#d9c2a8]",
  "mood-soft-light": "from-[#f5ddd1] via-[#fffaf2] to-[#e8c8b8]",
};

export default function MoodImage({ id, label, className = "" }: { id: string; label: string; className?: string }) {
  const style = moodStyles[id] ?? "from-stone-200 via-stone-50 to-stone-300";
  return (
    <div className={`relative overflow-hidden rounded-lg bg-gradient-to-br ${style} ${className}`} role="img" aria-label={label}>
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,0.62),transparent_32%),linear-gradient(120deg,rgba(255,255,255,0.1),rgba(255,255,255,0.48))]" />
      <div className="absolute bottom-4 left-4 right-4">
        <p className="font-serif text-2xl leading-tight text-stone-950/80">{label}</p>
      </div>
    </div>
  );
}
