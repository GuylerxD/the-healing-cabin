// Sprite strip metadata for Mochi & Charlie. Data only.
// Adding a new sprite later is a one-line entry in that pet's `sprites` map.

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

export const PET_SPRITES = {
  mochi: {
    idle: "art/pets/mochi-idle.jpg",
    sprites: {
      feed: {
        file: "art/pets/mochi-feed.png",
        frames: 4,
        steps: FEED_STEPS,
        still: 1,
      },
      play: {
        file: "art/pets/mochi-play.png",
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
      },
      pet: {
        file: "art/pets/mochi-pet.png",
        frames: 4,
        steps: PET_STEPS,
        still: 2,
      },
      bath: {
        file: "art/pets/mochi-bath.png",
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
        file: "art/pets/mochi-sleep.png",
        frames: 5,
        steps: SLEEP_STEPS,
        still: 0,
      },
    },
  },
  charlie: {
    idle: "art/pets/charlie-idle.jpg",
    sprites: {
      feed: {
        file: "art/pets/charlie-feed.png",
        frames: 4,
        steps: FEED_STEPS,
        still: 1,
      },
      play: {
        file: "art/pets/charlie-play.png",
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
      },
      pet: {
        file: "art/pets/charlie-pet.png",
        frames: 4,
        steps: PET_STEPS,
        still: 2,
      },
      // Charlie is brushed, not washed, but the action key is still `bath`.
      bath: {
        file: "art/pets/charlie-bath.png",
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
      },
      sleep: {
        file: "art/pets/charlie-sleep.png",
        frames: 5,
        steps: SLEEP_STEPS,
        still: 0,
      },
    },
  },
};
