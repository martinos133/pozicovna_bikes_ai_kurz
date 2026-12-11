export default function Loading() {
  return (
    <div role="status" className="mx-auto max-w-6xl px-5 pt-14">
      <span className="sr-only">Načítava sa…</span>
      <div aria-hidden="true" className="h-12 w-64 animate-pulse rounded-2xl bg-ink/10 motion-reduce:animate-none" />
      <div aria-hidden="true" className="mt-8 h-64 animate-pulse rounded-3xl bg-ink/5 motion-reduce:animate-none" />
    </div>
  );
}
