const asset = (file) => `${import.meta.env.BASE_URL}art/${file}`;

// The cuddling picture comes alive: two other drawings of the same moment lie on top of it,
// each seen only through a soft window over the part that moves (timing in index.css).
const LAYERS = [
  { name: "mochi-blink", file: "scene-blink.webp", window: "7% 7% at 51.2% 57%" },
  { name: "charlie-look", file: "scene-blink.webp", window: "9.5% 10% at 41.9% 38.2%" },
  { name: "charlie-tail", file: "scene-tail.webp", window: "11% 17% at 65.8% 70%" },
];

export default function LiveScene() {
  return (
    <div className="relative overflow-hidden rounded-[15px]">
      <img
        src={asset("scene-cuddle.jpg")}
        alt="מוצ׳י וצ׳ארלי מתכרבלים יחד על כרית"
        width={1200}
        height={675}
        className="block aspect-video w-full object-cover"
      />
      {LAYERS.map(({ name, file, window: area }) => {
        const mask = `radial-gradient(ellipse ${area}, #000 82%, transparent)`;
        return (
          <img
            key={name}
            src={asset(file)}
            alt=""
            className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-0"
            style={{
              animation: `${name} 14s infinite`,
              maskImage: mask,
              WebkitMaskImage: mask,
            }}
          />
        );
      })}
    </div>
  );
}
