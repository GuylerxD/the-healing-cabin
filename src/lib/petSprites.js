// Sprite strip metadata for Mochi & Charlie. Data only.
// Every strip has a transparent background and is played like a GIF.
//
// anchors: where a worn item sits in each frame, as [x%, y%, degrees, scale] of the picture.
// `head` = top of the skull between the ears, `neck` = middle of the collar.
// A null frame (or a missing slot) hides the item: a hand or foam is there, or it is out of sight.

const FEED_STEPS = [
  [0, 800],
  [1, 350],
  [2, 350],
  [1, 350],
  [2, 350],
  [1, 350],
  [2, 350],
  [3, 1000],
];

const SLEEP_STEPS = [
  [0, 500],
  [1, 250],
  [2, 250],
  [3, 250],
  [4, 400],
  [3, 250],
  [2, 250],
  [1, 250],
];

const PET_STEPS = [
  [0, 600],
  [1, 250],
  [2, 600],
  [3, 350],
  [2, 600],
  [3, 900],
];

// Mostly still, a blink now and then, then a happy tail
const IDLE_STEPS = [
  [0, 1900],
  [1, 150],
  [0, 1500],
  [2, 260],
  [3, 420],
  [2, 260],
  [3, 700],
  [2, 260],
  [0, 900],
  [1, 150],
];

const same = (n, anchor) => Array.from({ length: n }, () => anchor);

export const PET_SPRITES = {
  mochi: {
    idle: {
      file: "art/pets/mochi-idle.webp",
      frames: 4,
      steps: IDLE_STEPS,
      still: 0,
      anchors: { head: same(4, [56, 24, -6, 1]), neck: same(4, [56.8, 59, 0, 1]) },
    },
    feed: {
      file: "art/pets/mochi-feed.webp",
      frames: 4,
      steps: FEED_STEPS,
      still: 1,
      anchors: {
        head: [
          [59, 25.5, 4, 1.1],
          [68, 40, 8, 1.1],
          [66.6, 35, 6, 1.1],
          [57, 25.5, -4, 1.1],
        ],
        neck: [
          [55.5, 60, 20, 1.05],
          [53, 63, 48, 1.05],
          [54.5, 62, 38, 1.05],
          [55.7, 59, 8, 1.05],
        ],
      },
    },
    play: {
      file: "art/pets/mochi-play.webp",
      frames: 4,
      steps: [
        [0, 700],
        [1, 300],
        [2, 450],
        [1, 300],
        [2, 450],
        [3, 800],
      ],
      still: 2,
      anchors: {
        head: [
          [60.5, 39.5, 3, 1.1],
          [62.3, 26, 3, 1.1],
          [61.4, 26.5, 3, 1.1],
          [57, 22.5, -5, 1.1],
        ],
        neck: [
          [56, 74, 14, 1.05],
          [56.6, 61, 14, 1.05],
          [56.6, 61, 14, 1.05],
          [55.7, 58, 8, 1.05],
        ],
      },
    },
    pet: {
      file: "art/pets/mochi-pet.webp",
      frames: 4,
      steps: PET_STEPS,
      still: 2,
      anchors: {
        neck: [
          [55.7, 63.5, 2, 0.88],
          [54.3, 64, 2, 0.88],
          [54.3, 64, 2, 0.88],
          [55, 63.5, 2, 0.88],
        ],
      },
    },
    bath: {
      file: "art/pets/mochi-bath.webp",
      frames: 4,
      steps: [
        [0, 700],
        [1, 500],
        [2, 600],
        [3, 500],
        [2, 600],
        [3, 1000],
      ],
      still: 3,
    },
    sleep: {
      file: "art/pets/mochi-sleep.webp",
      frames: 5,
      steps: SLEEP_STEPS,
      still: 0,
      anchors: { head: [36, 35.7, 35.4, 35.1, 34.8].map((y) => [33, y, -16, 1]) },
    },
  },
  charlie: {
    idle: {
      file: "art/pets/charlie-idle.webp",
      frames: 4,
      steps: IDLE_STEPS,
      still: 0,
      anchors: { head: same(4, [50.7, 18.5, 0, 1]), neck: same(4, [49.5, 49.5, 0, 1]) },
    },
    feed: {
      file: "art/pets/charlie-feed.webp",
      frames: 4,
      steps: FEED_STEPS,
      still: 1,
      anchors: {
        head: [
          [59.4, 25.5, 5, 1.1],
          [67, 41.5, 8, 1.1],
          [65, 34, 5, 1.1],
          [55, 23.5, -3, 1.1],
        ],
        neck: [[57, 62, 5, 1.05], null, null, [55.7, 58, 0, 1.05]],
      },
    },
    play: {
      file: "art/pets/charlie-play.webp",
      frames: 4,
      steps: [
        [0, 700],
        [1, 350],
        [2, 450],
        [1, 350],
        [2, 450],
        [3, 1000],
      ],
      still: 2,
      anchors: {
        head: [
          [59, 22, 5, 1.05],
          [61, 22.5, 4, 1.05],
          [61.7, 22.5, 4, 1.05],
          [56.3, 19.5, -3, 1.05],
        ],
        neck: [
          [57, 56.5, 4, 1],
          [60, 56.5, 4, 1],
          [60.5, 57, 4, 1],
          [57, 55.5, 0, 1],
        ],
      },
    },
    pet: {
      file: "art/pets/charlie-pet.webp",
      frames: 4,
      steps: PET_STEPS,
      still: 2,
      anchors: { neck: same(4, [55, 58.5, 0, 0.9]) },
    },
    // Charlie is brushed, not washed, but the action key is still `bath`.
    bath: {
      file: "art/pets/charlie-bath.webp",
      frames: 4,
      steps: [
        [0, 500],
        [1, 250],
        [2, 450],
        [3, 350],
        [2, 450],
        [3, 350],
        [2, 450],
        [3, 900],
      ],
      still: 2,
      anchors: { head: same(4, [44, 19, 0, 1]), neck: same(4, [43.5, 49.5, 0, 1]) },
    },
    sleep: {
      file: "art/pets/charlie-sleep.webp",
      frames: 5,
      steps: SLEEP_STEPS,
      still: 0,
      anchors: { head: [35.7, 35.4, 35.1, 34.8, 34.5].map((y) => [34, y, -14, 1]) },
    },
  },
};
