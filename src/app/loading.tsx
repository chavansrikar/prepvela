export default function Loading() {
  return (
    <div className="space-y-4 fade-in">
      <div className="skeleton h-7 w-40 rounded-lg" />
      <div className="skeleton h-32 w-full rounded-2xl" />
      <div className="grid grid-cols-2 gap-3">
        {Array.from({ length: 4 }).map((_, i) => <div key={i} className="skeleton h-24 rounded-2xl" />)}
      </div>
      <div className="skeleton h-48 w-full rounded-2xl" />
    </div>
  );
}
