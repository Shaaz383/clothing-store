"use client";

import { useState } from "react";
import { PinIcon } from "./Icons";

type Props = {
  embedUrl: string;
  title: string;
};

/**
 * Click-to-load Google Map.
 *
 * The Google iframe is heavy (hundreds of KB, plus its own scripts), so it is
 * NOT loaded with the page. A light drawn placeholder holds the exact same
 * space (no layout shift) and the real map loads only when "View Map" is pressed.
 */
export default function MapFacade({ embedUrl, title }: Props) {
  const [loaded, setLoaded] = useState(false);

  return (
    <div className="relative aspect-[4/3] w-full overflow-hidden rounded-md border border-line bg-surface sm:aspect-[16/10]">
      {loaded ? (
        <iframe
          src={embedUrl}
          title={title}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          allowFullScreen
          className="absolute inset-0 h-full w-full border-0"
        />
      ) : (
        <>
          {/* Hand-drawn map look: faint streets in the theme's line colour */}
          <svg
            aria-hidden="true"
            viewBox="0 0 400 260"
            preserveAspectRatio="xMidYMid slice"
            className="absolute inset-0 h-full w-full text-line"
          >
            <g fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M-10 70 C 80 60, 140 110, 220 95 S 360 40, 420 60" />
              <path d="M-10 190 C 60 170, 150 205, 230 180 S 350 150, 420 175" />
              <path d="M90 -10 C 100 60, 70 120, 110 170 S 150 240, 140 280" />
              <path d="M270 -10 C 255 70, 300 120, 280 180 S 300 240, 320 280" />
              <path d="M-10 130 L 420 140" strokeWidth="1" />
              <path d="M180 -10 L 200 280" strokeWidth="1" />
            </g>
            <g fill="currentColor" opacity="0.5">
              <rect x="112" y="76" width="44" height="30" rx="3" />
              <rect x="206" y="112" width="52" height="34" rx="3" />
              <rect x="300" y="84" width="40" height="28" rx="3" />
              <rect x="40" y="148" width="36" height="26" rx="3" />
              <rect x="152" y="196" width="48" height="30" rx="3" />
            </g>
          </svg>

          <div className="absolute inset-0 flex flex-col items-center justify-center gap-4">
            <PinIcon className="h-7 w-7 text-accent" />
            <button type="button" onClick={() => setLoaded(true)} className="btn btn-primary">
              View Map
            </button>
          </div>
        </>
      )}
    </div>
  );
}
