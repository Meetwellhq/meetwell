"use client";

import { useEffect, useRef } from "react";

/**
 * The Icebreaker demo (made with the Stageshow kit): Amara's card on a phone,
 * the reason switched to "Follow up after meeting", the draft rewritten, then
 * copied. A silent 10-second loop with its own sage-to-sand ground, so it is the
 * hero's visual panel itself. With reduced motion it stays on its still.
 */
export function IcebreakerVideo() {
  const video = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const el = video.current;
    if (!el) return;
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => {
      if (query.matches) el.pause();
      else void el.play().catch(() => {});
    };
    sync();
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);

  return (
    <video
      ref={video}
      className="block aspect-[4/5] w-full max-w-[30rem] rounded-[1.25rem] bg-sage object-cover"
      src="/features/icebreaker-demo.mp4"
      poster="/features/icebreaker-demo-poster.webp"
      width={1080}
      height={1350}
      muted
      loop
      playsInline
      preload="metadata"
      aria-label="Icebreaker on a phone: a visitor picks Follow up after meeting on Amara's card, a first message is drafted, and they copy it."
    />
  );
}
