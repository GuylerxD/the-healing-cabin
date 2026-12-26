import PetSprite from "./PetSprite";
import { DECOR_ITEMS, LIGHTING_MODES, accessoryImage } from "../lib/wardrobe";

const asset = (file) => `${import.meta.env.BASE_URL}${file}`;

// They share one room now, so the real size difference has to show: Charlie is much bigger
const PET_SCALE = { mochi: 0.8, charlie: 1 };

const DARK = new Set(["lofi", "night"]);

function Item({ file, x, bottom, w }) {
  return (
    <img
      src={asset(file)}
      alt=""
      draggable={false}
      style={{ left: `${x}%`, bottom: `${bottom}%`, width: `${w}%` }}
      className="pointer-events-none absolute block max-w-none -translate-x-1/2 select-none"
    />
  );
}

// The room with everything placed in it, and one pet with everything it wears.
export default function PetScene({
  petId,
  spriteKey = null,
  playId,
  alt,
  onDone,
  worn = {},
  decor = [],
  lighting = "sunset",
  petClassName = "",
}) {
  const light = LIGHTING_MODES.find((l) => l.id === lighting) ?? LIGHTING_MODES[1];
  const placed = DECOR_ITEMS.filter((d) => decor.includes(d.id));
  const asleep = spriteKey === "sleep"; // the nap drawing has its own cushion

  return (
    <div dir="ltr" className="relative isolate aspect-[4/3] w-full overflow-hidden bg-paper">
      <img
        src={asset("art/room/room.webp")}
        alt=""
        draggable={false}
        className="pointer-events-none absolute inset-0 h-full w-full object-cover select-none"
      />
      {placed.map((d) => (
        <Item key={d.id} file={`art/room/${d.id}.webp`} {...d} />
      ))}
      {worn.bed && !asleep && (
        <Item file={accessoryImage(worn.bed.id)} x={51} bottom={0} w={worn.bed.w} />
      )}
      <span
        className="pointer-events-none absolute inset-0 mix-blend-multiply transition-colors duration-500"
        style={{ backgroundColor: light.color, opacity: light.room }}
      />
      {placed
        .filter((d) => d.glow)
        .map((d) => (
          <span
            key={d.id}
            className="pointer-events-none absolute aspect-square -translate-x-1/2 translate-y-1/2 rounded-full mix-blend-screen"
            style={{
              left: `${d.x}%`,
              bottom: `${d.bottom + 10}%`,
              width: "52%",
              opacity: DARK.has(light.id) ? 0.85 : 0.4,
              background: `radial-gradient(circle, rgba(${d.glow}, 0.9), rgba(${d.glow}, 0) 68%)`,
            }}
          />
        ))}
      {worn.toy && (
        <Item file={accessoryImage(worn.toy.id)} x={14} bottom={3} w={worn.toy.w} />
      )}
      <div
        className="absolute inset-0 origin-[50%_95%]"
        style={{ transform: `scale(${PET_SCALE[petId]})` }}
      >
      <PetSprite
        petId={petId}
        spriteKey={spriteKey}
        playId={playId}
        worn={worn}
        alt={alt}
        onDone={onDone}
        className={petClassName}
      />
      </div>
      <span
        className="pointer-events-none absolute inset-0 mix-blend-multiply"
        style={{ backgroundColor: light.color, opacity: light.pet }}
      />
    </div>
  );
}
