interface EmptyStateProps {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}

export default function EmptyState({ title, description, actionLabel, onAction }: EmptyStateProps) {
  return (
    <div className="rounded-lg border border-dashed border-stone-300 bg-white/60 px-5 py-10 text-center">
      <p className="font-serif text-xl text-stone-900">{title}</p>
      <p className="mx-auto mt-3 max-w-sm text-sm leading-6 text-stone-500">{description}</p>
      {actionLabel && (
        <button className="mt-6 rounded-md bg-stone-900 px-4 py-2 text-sm text-white" onClick={onAction}>
          {actionLabel}
        </button>
      )}
    </div>
  );
}
