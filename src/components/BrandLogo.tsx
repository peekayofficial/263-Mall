import React from "react";

export function BrandLogo({ compact = false }: { compact?: boolean }) {
  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      {/* Purple & Gold Shopping Bag Mark */}
      <svg
        width={compact ? 34 : 40}
        height={compact ? 34 : 40}
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <defs>
          <linearGradient id="bagGrad263" x1="8" y1="14" x2="52" y2="58" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#6A1B9A" />
            <stop offset="55%" stopColor="#3B0A66" />
            <stop offset="100%" stopColor="#1E0436" />
          </linearGradient>
        </defs>
        <path
          d="M22 18C22 11.5 26.5 7 32 7C37.5 7 42 11.5 42 18"
          stroke="#4A0E78"
          strokeWidth="4.2"
          strokeLinecap="round"
        />
        <path
          d="M14 19C14 17.3431 15.3431 16 17 16H47C48.6569 16 50 17.3431 50 19L54 52C54.3 54.4 52.4 56.5 50 56.5H14C11.6 56.5 9.7 54.4 10 52L14 19Z"
          fill="url(#bagGrad263)"
        />
        <text
          x="32"
          y="42"
          textAnchor="middle"
          fill="#FFFFFF"
          fontSize="17"
          fontWeight="900"
          fontFamily="system-ui, sans-serif"
          letterSpacing="-0.5"
        >
          263
        </text>
        <path
          d="M6 40C10 50 28 53 46 45C56 40 60 31 55 24"
          stroke="#F5A623"
          strokeWidth="3.8"
          strokeLinecap="round"
        />
      </svg>

      <div className="leading-none">
        <div className="flex items-baseline gap-0.5 text-[22px] font-black tracking-tight sm:text-[25px]">
          <span className="text-[#240540]">263</span>
          <span className="text-[#f5a623]">Mall</span>
        </div>
        {!compact && (
          <div className="mt-1 flex items-center gap-1.5">
            <span className="text-[9.5px] font-bold tracking-wide text-[#3b0a66]">
              Shop. Discover. Connect.
            </span>
            <span className="zim-stripe inline-block h-[3px] w-7 rounded-full" />
          </div>
        )}
      </div>
    </div>
  );
}
