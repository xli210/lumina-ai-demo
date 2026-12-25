"use client";

import { useRef, useState } from "react";
import { Play } from "lucide-react";

/**
 * A film that loads nothing until it is clicked: only the poster is fetched (preload="none"), then a click plays it
 * with sound and native controls. For the homepage AI Avatar film (owner 12/25: "首页的数字人视频改成点击播放"),
 * whose autoplay sent every visitor 1.5 MB and lifted Vercel's data transfer from ~0.14 to ~1 GB an hour.
 */
export function ClickToPlayVideo({ src, poster, label }: { src: string; poster: string; label: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [started, setStarted] = useState(false);
  const start = () => {
    const v = ref.current;
    if (!v) return;
    setStarted(true);
    v.muted = false;
    void v.play().catch(() => {
      v.muted = true;
      void v.play().catch(() => {});
    });
  };
  return (
    <div className="relative">
      <video
        ref={ref}
        src={src}
        poster={poster}
        preload="none"
        playsInline
        controls={started}
        className="block h-auto w-full"
      />
      {!started && (
        <button
          type="button"
          onClick={start}
          aria-label={label}
          className="group absolute inset-0 flex items-center justify-center bg-black/10 transition-colors hover:bg-black/20"
        >
          <span className="flex h-16 w-16 items-center justify-center rounded-full bg-white/90 shadow-lg transition-transform group-hover:scale-105">
            <Play className="ml-1 h-7 w-7 fill-black text-black" aria-hidden="true" />
          </span>
        </button>
      )}
    </div>
  );
}
