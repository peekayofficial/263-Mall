"use client";

import React from "react";
import Link from "next/link";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#faf9fc] px-4 text-center">
      <div className="max-w-md rounded-2xl border border-[#e6e0ee] bg-white p-8">
        <h2 className="text-xl font-extrabold text-[#1a0b2e]">Something went wrong</h2>
        <p className="mt-2 text-sm text-[#5b516a]">
          {error.message || "A temporary server error occurred while loading 263 Mall."}
        </p>
        {error.digest && (
          <p className="mt-2 font-mono text-xs text-[#5b516a]">Ref: {error.digest}</p>
        )}
        <div className="mt-6 flex justify-center gap-3">
          <button
            type="button"
            onClick={() => reset()}
            className="rounded-xl bg-[#3b0a66] px-5 py-2.5 text-xs font-bold text-white"
          >
            Try Again
          </button>
          <Link
            href="/"
            className="rounded-xl border border-[#e6e0ee] px-5 py-2.5 text-xs font-bold text-[#1a0b2e]"
          >
            Go Home
          </Link>
        </div>
      </div>
    </div>
  );
}
