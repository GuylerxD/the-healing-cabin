import { useEffect, useRef, useState } from "react";
import { PET_SPRITES } from "../lib/petSprites";
import { accessoryImage } from "../lib/wardrobe";

const asset = (file) => `${import.meta.env.BASE_URL}${file}`;

function useReducedMotion() {
  const query = "(prefers-reduced-motion: reduce)";
  const [reduced, setReduced] = useState(() => window.matchMedia(query).matches);
  useEffect(() => {
    const media = window.matchMedia(query);
    const onChange = () => setReduced(media.matches);
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, []);
  return reduced;
}

// Plays one strip like a GIF, with the worn items following the pet in every frame.
// Without spriteKey the pet sits and lives a little: blinks, wags its tail.
export default function PetSprite({
  petId,
  spriteKey = null,
  playId = 0,
  worn = {},
  alt,
  className = "",
  onDone,
}) {
  const sprites = PET_SPRITES[petId];
  const key = spriteKey && sprites[spriteKey] ? spriteKey : "idle";
  const reduced = useReducedMotion();

  // The strip on screen changes only once the next one is decoded, so nothing flashes
  const [shown, setShown] = useState({ key: "idle", frame: 0 });
  const onDoneRef = useRef(onDone);
  useEffect(() => {
    onDoneRef.current = onDone;
  }, [onDone]);

  useEffect(() => {
    for (const s of Object.values(PET_SPRITES[petId])) new Image().src = asset(s.file);
  }, [petId]);

  useEffect(() => {
    const sprite = PET_SPRITES[petId][key];
    let timer = null;
    let stopped = false;
    const play = (i) => {
      if (stopped) return;
      if (i >= sprite.steps.length) {
        if (onDoneRef.current) onDoneRef.current();
        else play(0);
        return;
      }
      const [frame, ms] = sprite.steps[i];
      setShown({ key, frame });
      timer = setTimeout(() => play(i + 1), ms);
    };
    const start = () => {
      if (stopped) return;
      if (!reduced) return play(0);
      setShown({ key, frame: sprite.still });
      const total = sprite.steps.reduce((sum, [, ms]) => sum + ms, 0);
      timer = setTimeout(() => onDoneRef.current?.(), total);
    };
    const img = new Image();
    img.src = asset(sprite.file);
    img.decode().then(start, start);
    return () => {
      stopped = true;
      clearTimeout(timer);
    };
  }, [petId, key, playId, reduced]);

  const sprite = sprites[shown.key];
  const wearing = ["neck", "head"].flatMap((slot) => {
    const item = worn[slot];
    const at = sprite.anchors?.[slot]?.[shown.frame];
    return item && at ? [{ item, at }] : [];
  });

  return (
    <div dir="ltr" className={`absolute inset-0 overflow-hidden ${className}`}>
      <img
        src={asset(sprite.file)}
        alt={alt}
        draggable={false}
        style={{
          width: `${sprite.frames * 100}%`,
          maxWidth: "none",
          transform: `translate3d(-${(shown.frame * 100) / sprite.frames}%, 0, 0)`,
        }}
        className="pointer-events-none absolute left-0 top-0 block h-full select-none"
      />
      {wearing.map(({ item, at: [x, y, deg, scale] }) => (
        <img
          key={item.id}
          src={asset(accessoryImage(item.id))}
          alt=""
          draggable={false}
          style={{
            left: `${x}%`,
            top: `${y + item.dy * scale}%`,
            width: `${item.w * scale}%`,
            transformOrigin: `50% ${item.hold}%`,
            transform: `translate(-50%, -${item.hold}%) rotate(${deg}deg)`,
          }}
          className="pointer-events-none absolute block max-w-none select-none"
        />
      ))}
    </div>
  );
}
