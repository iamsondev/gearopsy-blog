"use client";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body className="flex min-h-screen flex-col items-center justify-center px-6 text-center font-sans">
        <h1 className="text-2xl font-bold">Application Error</h1>
        <p className="mt-2 text-sm text-neutral-600">
          Something went wrong. Please try again.
        </p>
        <button
          type="button"
          onClick={reset}
          className="mt-6 rounded-md bg-neutral-900 px-4 py-2 text-sm font-medium text-white"
        >
          Reload
        </button>
      </body>
    </html>
  );
}
