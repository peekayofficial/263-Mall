"use client";

import React from "react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body className="flex min-h-screen items-center justify-center bg-[#faf9fc] p-4 text-[#1a0b2e]">
        <div className="max-w-md rounded-2xl border border-[#e6e0ee] bg-white p-8 text-center">
          <h2 className="text-xl font-extrabold">263 Mall encountered a server error</h2>
          <p className="mt-2 text-sm text-[#5b516a]">
            {error.message || "Please reload or check your deployment logs."}
          </p>
          {error.digest && (
            <p className="mt-2 font-mono text-xs text-[#5b516a]">Digest: {error.digest}</p>
          )}
          <button
            type="button"
            onClick={() => reset()}
            className="mt-6 rounded-xl bg-[#3b0a66] px-5 py-2.5 text-xs font-bold text-white"
          >
            Reload Page
          </button>
        </div>
      </body>
    </html>
  );
}
