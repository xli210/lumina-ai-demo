"use client";

import { useState } from "react";
import { Play } from "lucide-react";

// One clip on /video-face-swap-examples: a lazy poster image until it is clicked, then the video
// itself. Nineteen <video> posters would all load at once; nineteen lazy images load as you scroll.
export function ExampleClip({ src, poster, alt }: { src: string; poster: string; alt: string }) {
  const [playing, setPlaying] = useState(false);

  if (playing) {
    return (
      <video
        src={src}
        poster={poster}
        controls
        autoPlay
        playsInline
        className="aspect-video w-full rounded-2xl border border-border/60 bg-black"
      />
    );
  }

  return (
    <button
      type="button"
      onClick={() => setPlaying(true)}
      className="group relative block aspect-video w-full overflow-hidden rounded-2xl border border-border/60 bg-muted"
      aria-label={`Play: ${alt}`}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={poster} alt={alt} loading="lazy" className="h-full w-full object-cover" />
      <span className="absolute inset-0 flex items-center justify-center">
        <span className="flex h-14 w-14 items-center justify-center rounded-full bg-black/60 text-white transition group-hover:scale-110">
          <Play className="h-6 w-6" />
        </span>
      </span>
    </button>
  );
}
