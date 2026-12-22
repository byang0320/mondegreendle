export function ButtonLoadingLabel({ label }: { label: string }) {
  return (
    <>
      <span aria-hidden="true">
        {label}<span className="loading-dots"><span>.</span><span>.</span><span>.</span></span>
      </span>
      <span className="sr-only">{label}…</span>
    </>
  );
}
