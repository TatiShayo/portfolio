'use client';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="min-h-screen flex items-center justify-center bg-bg-primary px-4">
      <div className="text-center max-w-md">
        <h1 className="text-4xl font-bold text-text-primary mb-4">
          Something went wrong
        </h1>
        <p className="text-text-secondary mb-8">
          An unexpected error occurred.
        </p>
        <button
          onClick={reset}
          className="px-6 py-3 rounded-xl bg-accent text-white font-medium hover:bg-accent-hover transition-all"
        >
          Try Again
        </button>
      </div>
    </main>
  );
}
