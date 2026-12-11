export default function Loading() {
  return (
    <div className="mx-auto max-w-6xl px-5 pt-14" aria-busy="true">
      <div className="h-12 w-64 animate-pulse rounded-2xl bg-ink/10" />
      <div className="mt-8 h-64 animate-pulse rounded-3xl bg-ink/5" />
    </div>
  );
}
