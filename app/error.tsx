'use client';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="rounded-lg border border-border bg-card p-6">
      <h2 className="text-lg font-semibold">Nepodařilo se načíst data</h2>
      <p className="mt-2 text-sm text-muted">
        Dashboard potřebuje dostupnou databázi. Zkontrolujte <code>DATABASE_URL</code> a zkuste to znovu.
      </p>
      {error.digest && (
        <p className="mt-2 text-xs text-muted">Kód chyby: {error.digest}</p>
      )}
      <button
        type="button"
        onClick={reset}
        className="mt-4 rounded-md border border-border bg-card px-3 py-1.5 text-sm hover:bg-border"
      >
        Zkusit znovu
      </button>
    </div>
  );
}
