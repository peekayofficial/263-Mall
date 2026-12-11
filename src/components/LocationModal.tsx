"use client";

import React, { useState } from "react";
import { Crosshair, MapPin, X } from "lucide-react";
import { HARARE_SUBURBS, ZIM_LOCATIONS } from "@/lib/plans";
import { useApp } from "./AppProvider";

export function LocationModal() {
  const { location, setLocation, locationModalOpen, setLocationModalOpen, detectCurrentLocation } =
    useApp();
  const [statusMsg, setStatusMsg] = useState("");
  const [detecting, setDetecting] = useState(false);

  if (!locationModalOpen) return null;

  const handleDetect = async () => {
    setDetecting(true);
    setStatusMsg("");
    const res = await detectCurrentLocation();
    setStatusMsg(res.message);
    setDetecting(false);
    if (res.ok) {
      setTimeout(() => setLocationModalOpen(false), 700);
    }
  };

  const selectSuburb = (suburb: string) => {
    const node = ZIM_LOCATIONS.find((l) => l.city === "Harare" && l.suburb === suburb);
    setLocation({
      province: "Harare",
      city: "Harare",
      suburb,
      lat: node?.lat,
      lng: node?.lng,
    });
    setLocationModalOpen(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 backdrop-blur-xs sm:items-center sm:p-4">
      <div className="w-full max-w-md rounded-t-3xl border border-[#e5e7eb] bg-white p-6 shadow-2xl sm:rounded-2xl">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-wider text-[#3b0a66]">
              Choose Your Shopping Location
            </p>
            <h2 className="mt-1 text-xl font-extrabold text-[#1a0b2e]">
              Where would you like to shop?
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setLocationModalOpen(false)}
            className="rounded-lg border border-[#e5e7eb] p-1.5 text-[#64748b]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <button
          type="button"
          onClick={handleDetect}
          disabled={detecting}
          className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-[#3b0a66] px-4 py-3 text-sm font-bold text-white transition hover:bg-[#240540] disabled:opacity-60"
        >
          <Crosshair className="h-4 w-4 text-[#f5a623]" />
          <span>{detecting ? "Detecting nearest area..." : "Use my current location (GPS)"}</span>
        </button>

        {statusMsg && (
          <p className="mt-2 text-center text-xs font-semibold text-[#15803d]">{statusMsg}</p>
        )}

        <div className="mt-5">
          <p className="text-xs font-bold text-[#475569]">Harare Suburbs (Nearest suppliers first)</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {HARARE_SUBURBS.map((suburb) => {
              const active = location.city === "Harare" && location.suburb === suburb;
              return (
                <button
                  key={suburb}
                  type="button"
                  onClick={() => selectSuburb(suburb)}
                  className={`inline-flex items-center gap-1 rounded-full border px-3 py-1.5 text-xs font-bold transition ${
                    active
                      ? "border-[#3b0a66] bg-[#3b0a66] text-white"
                      : "border-[#e2e8f0] bg-[#f8fafc] text-[#1a0b2e] hover:border-[#3b0a66]/50"
                  }`}
                >
                  <MapPin className="h-3 w-3" />
                  <span>{suburb}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-5">
          <p className="text-xs font-bold text-[#475569]">Other Cities &amp; Nationwide</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {[
              { city: "All cities", province: "All provinces", label: "All Zimbabwe" },
              { city: "Bulawayo", province: "Bulawayo", label: "Bulawayo" },
              { city: "Mutare", province: "Manicaland", label: "Mutare" },
              { city: "Gweru", province: "Midlands", label: "Gweru" },
              { city: "Masvingo", province: "Masvingo", label: "Masvingo" },
            ].map((item) => {
              const node = ZIM_LOCATIONS.find((l) => l.city === item.city);
              const active = location.city === item.city;
              return (
                <button
                  key={item.city}
                  type="button"
                  onClick={() => {
                    setLocation({
                      province: item.province,
                      city: item.city,
                      suburb: "All suburbs",
                      lat: node?.lat,
                      lng: node?.lng,
                    });
                    setLocationModalOpen(false);
                  }}
                  className={`rounded-full border px-3 py-1.5 text-xs font-bold transition ${
                    active
                      ? "border-[#0A2472] bg-[#0A2472] text-white"
                      : "border-[#e2e8f0] bg-white text-[#1a0b2e]"
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
