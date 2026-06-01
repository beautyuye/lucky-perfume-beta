interface OptionCardProps {
  label: string;
  selected: boolean;
  onClick: () => void;
}

export default function OptionCard({ label, selected, onClick }: OptionCardProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`min-h-11 rounded-md border px-3 py-2 text-sm transition ${
        selected
          ? "border-stone-900 bg-stone-900 text-white shadow-sm"
          : "border-stone-200 bg-white/80 text-stone-700 hover:border-stone-400"
      }`}
    >
      {label}
    </button>
  );
}
