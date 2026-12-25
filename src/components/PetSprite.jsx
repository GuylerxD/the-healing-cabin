import { useEffect, useRef, useState } from "react";
import { PET_SPRITES } from "../lib/petSprites";

const loadedStrips = new Set();

function prefersReducedMotion() {
  return (
    typeof window !== "undefined" &&
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches === true
  );
}

export default function PetSprite({
  petId,
  spriteKey = null,
  playId = 0,
  loop = false,
  alt,
  className = "",
  onDone,
}) {
  const petData = PET_SPRITES[petId];
  const sprite = spriteKey ? (petData?.sprites?.[spriteKey] ?? null) : null;
  const idleSrc = petData ? `${import.meta.env.BASE_URL}${petData.idle}` : "";
  const stripSrc = sprite ? `${import.meta.env.BASE_URL}${sprite.file}` : null;
  const runKey = sprite
    ? `${petId}:${spriteKey}:${playId}:${loop ? 1 : 0}`
    : null;

  const [playback, setPlayback] = useState({
    key: null,
    ready: false,
    frame: 0,
  });

  const onDoneRef = useRef(onDone);
  useEffect(() => {
    onDoneRef.current = onDone;
  }, [onDone]);

  // Preload this pet's available strips on mount
  useEffect(() => {
    const sprites = PET_SPRITES[petId]?.sprites;
    if (!sprites) return;
    const preloaded = Object.values(sprites).map((s) => {
      const url = `${import.meta.env.BASE_URL}${s.file}`;
      const img = new Image();
      img.onload = () => loadedStrips.add(url);
      img.src = url;
      return img;
    });
    return () => {
      for (const img of preloaded) {
        img.onload = null;
      }
    };
  }, [petId]);

  useEffect(() => {
    if (!runKey || !sprite || !stripSrc || !sprite.steps.length) return;

    let cancelled = false;
    let timerId = null;
    const reduced = prefersReducedMotion();

    const startPlayback = () => {
      if (cancelled) return;

      if (reduced) {
        if (loop) return;
        const totalMs = sprite.steps.reduce((sum, [, ms]) => sum + ms, 0);
        timerId = setTimeout(() => {
          if (!cancelled) onDoneRef.current?.();
        }, totalMs);
        return;
      }

      const scheduleStep = (stepIndex) => {
        const [, ms] = sprite.steps[stepIndex];
        timerId = setTimeout(() => {
          if (cancelled) return;
          const nextIndex = stepIndex + 1;
          if (nextIndex < sprite.steps.length) {
            setPlayback({
              key: runKey,
              ready: true,
              frame: sprite.steps[nextIndex][0],
            });
            scheduleStep(nextIndex);
          } else if (loop) {
            setPlayback({
              key: runKey,
              ready: true,
              frame: sprite.steps[0][0],
            });
            scheduleStep(0);
          } else {
            onDoneRef.current?.();
          }
        }, ms);
      };

      scheduleStep(0);
    };

    if (loadedStrips.has(stripSrc)) {
      startPlayback();
      return () => {
        cancelled = true;
        clearTimeout(timerId);
      };
    }

    const img = new Image();
    img.onload = () => {
      if (cancelled) return;
      loadedStrips.add(stripSrc);
      setPlayback({
        key: runKey,
        ready: true,
        frame: reduced ? sprite.still : sprite.steps[0][0],
      });
      startPlayback();
    };
    img.onerror = () => {
      if (cancelled) return;
      onDoneRef.current?.();
    };
    img.src = stripSrc;

    return () => {
      cancelled = true;
      clearTimeout(timerId);
      img.onload = null;
      img.onerror = null;
    };
  }, [runKey, sprite, stripSrc, loop]);

  if (!petData) return null;

  const isSynced = playback.key === runKey;
  const isReady = Boolean(
    sprite && stripSrc && (isSynced ? playback.ready : loadedStrips.has(stripSrc)),
  );
  const currentFrame = !sprite
    ? 0
    : isSynced
      ? playback.frame
      : prefersReducedMotion()
        ? sprite.still
        : (sprite.steps[0]?.[0] ?? 0);

  return (
    <div
      dir="ltr"
      className="relative aspect-[4/3] w-full overflow-hidden bg-paper"
    >
      {isReady && sprite ? (
        <img
          src={stripSrc}
          alt={alt}
          draggable={false}
          style={{
            width: `${sprite.frames * 100}%`,
            maxWidth: "none",
            transform: `translate3d(-${(currentFrame * 100) / sprite.frames}%, 0, 0)`,
          }}
          className={`pointer-events-none absolute left-0 top-0 block h-full select-none ${className}`}
        />
      ) : (
        <img
          src={idleSrc}
          alt={alt}
          width={800}
          height={600}
          draggable={false}
          className={`block h-full w-full object-cover object-center select-none ${className}`}
        />
      )}
    </div>
  );
}
