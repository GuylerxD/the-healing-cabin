// Everything that can be bought or placed and is really drawn in the pets' room.

// slot: where the item sits. One item per pet and slot can be on at a time.
// w: width in % of the picture when the anchor scale is 1. dy: offset below the anchor.
// hold: the height inside the item's own image (%) that sits on the anchor and that it turns around.
export const ACCESSORIES = [
  { id: "mochi-bow", pet: "mochi", slot: "head", name: "פפיון ורוד", price: 100, w: 13, dy: 1, hold: 60 },
  { id: "charlie-bell", pet: "charlie", slot: "neck", name: "קולר פעמון", price: 100, w: 20, dy: 4.5, hold: 32 },
  { id: "mochi-scarf", pet: "mochi", slot: "neck", name: "צעיף חורף", price: 180, w: 20, dy: 1.5, hold: 28 },
  { id: "charlie-hat", pet: "charlie", slot: "head", name: "כובע ג׳נטלמן", price: 180, w: 15, dy: 3, hold: 90 },
  { id: "mochi-bone", pet: "mochi", slot: "toy", name: "צעצוע עצם", price: 280, w: 14 },
  { id: "charlie-fish", pet: "charlie", slot: "toy", name: "צעצוע דג", price: 280, w: 15 },
  { id: "mochi-crown", pet: "mochi", slot: "head", name: "כתר נסיכה", price: 450, w: 12, dy: 3, hold: 90 },
  { id: "charlie-bed", pet: "charlie", slot: "bed", name: "כרית מלוכה ענקית", price: 450, w: 66 },
];

export const ACCESSORY_BY_ID = Object.fromEntries(ACCESSORIES.map((a) => [a.id, a]));

export const accessoryImage = (id) => `art/room/${id}.webp`;

// Positions are % of the 4:3 picture: x = centre, bottom = distance of the base from the floor edge
export const DECOR_ITEMS = [
  { id: "rug", label: "שטיח חמים", alwaysAvailable: true, x: 50, bottom: 1, w: 84 },
  { id: "plant", label: "עציץ ירוק", alwaysAvailable: true, x: 89, bottom: 24, w: 19 },
  { id: "salt-lamp", label: "מנורת מלח", unlockId: "salt-lamp", x: 9, bottom: 24, w: 13, glow: "255, 150, 90" },
  { id: "tarnaby-lamp", label: "מנורת TÄRNABY", unlockId: "tarnaby-lamp", x: 73, bottom: 27, w: 13, glow: "255, 214, 140" },
];

// Light over the room; the pets get a softer share of it so their faces stay clear
export const LIGHTING_MODES = [
  { id: "cozy", name: "אור חמים", color: "#ffd9a0", room: 0.35, pet: 0.1 },
  { id: "sunset", name: "שקיעה רכה", color: "#ffb9ae", room: 0.28, pet: 0.1 },
  { id: "lofi", name: "אור ערביים", color: "#b3a4e6", room: 0.6, pet: 0.18 },
  { id: "night", name: "לילה שקט", color: "#5f6aa8", room: 0.75, pet: 0.25 },
];

// `worn` null: the state is from before the wardrobe, so everything owned is on.
// The later item wins when two share a slot.
export function wornItems({ owned = [], worn = null }, petId) {
  const bySlot = {};
  for (const a of ACCESSORIES) {
    if (a.pet === petId && owned.includes(a.id) && (worn ?? owned).includes(a.id)) {
      bySlot[a.slot] = a;
    }
  }
  return bySlot;
}

const wornIds = (s) =>
  ["mochi", "charlie"].flatMap((p) => Object.values(wornItems(s, p)).map((a) => a.id));

// Put an owned item on (taking off what shares its slot) or take it off.
export function toggleWorn(s, id) {
  const item = ACCESSORY_BY_ID[id];
  if (!item || !s.owned.includes(id)) return s;
  const now = wornIds(s);
  if (now.includes(id)) return { ...s, worn: now.filter((x) => x !== id) };
  const keep = now.filter((x) => {
    const other = ACCESSORY_BY_ID[x];
    return other.pet !== item.pet || other.slot !== item.slot;
  });
  return { ...s, worn: [...keep, id] };
}

// Buying puts the item straight on.
export function buyAccessory(s, id) {
  const item = ACCESSORY_BY_ID[id];
  if (!item || s.owned.includes(id) || s.coins < item.price) return s;
  const bought = { ...s, worn: wornIds(s), coins: s.coins - item.price, owned: [...s.owned, id] };
  return toggleWorn(bought, id);
}

// Ids of the furniture that is both unlocked and placed in the room
export function placedDecorIds(cabin) {
  const { placedDecor = ["rug", "plant", "salt-lamp"], unlockedFurniture = [] } = cabin;
  return DECOR_ITEMS.filter(
    (d) =>
      placedDecor.includes(d.id) &&
      (d.alwaysAvailable || unlockedFurniture.includes(d.unlockId)),
  ).map((d) => d.id);
}
