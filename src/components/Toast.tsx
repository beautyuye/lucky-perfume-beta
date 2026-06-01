export default function Toast({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <div className="fixed left-1/2 top-5 z-50 w-[calc(100%-40px)] max-w-[390px] -translate-x-1/2 rounded-md bg-stone-950 px-4 py-3 text-center text-sm text-white shadow-soft">
      {message}
    </div>
  );
}
