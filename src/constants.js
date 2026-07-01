export const FUEL_MAX = 100;
export const FUEL_DRAIN_PER_SECOND = 2.2;
export const RITUAL_FUEL_DRAIN_PER_SECOND = 2.7;
export const RITUAL_DURATION = 10;

export const INTRO_STORY = [
  "In a Newar bahal tucked behind the brick alleys of the valley, families once kept a lamp burning through every jatra night.",
  "The elders said the flame was not only for the living. It guided ancestors past carved windows, the paubha shrine, and the quiet stone chaitya.",
  "Tonight the five lamps have gone out. The dhime drums have stopped. Something hairy and hungry is moving between the courtyards. They call it Khyaa.",
];

export const LOST_OUTRO = [
  "By morning, the lamps are found cold at the shrine.",
  "The neighbors whisper your name while the courtyard stays shut, and the dhime drum does not play.",
  "Somewhere behind the carved windows, the Khyaa keeps one more breath for the dark.",
];

export const LAMPS = [
  { id: 0, position: [7.8, 0.34, 11.4], color: "#ffb347" },
  { id: 1, position: [-11.2, 0.34, 7.3], color: "#ffe08a" },
  { id: 2, position: [12.2, 0.34, -4.8], color: "#ff8f4e" },
  { id: 3, position: [-7.2, 0.34, -12.1], color: "#f7d46a" },
  { id: 4, position: [3.4, 0.34, -9.8], color: "#ffc977" },
];

export const LEVEL_1_ITEMS = [
  { id: 0, name: "Sacred Bell", position: [-10.4, 0.34, 4.2], type: "bell" },
  { id: 1, name: "Ritual Offering Plate", position: [10.6, 0.34, 6.4], type: "plate" },
  { id: 2, name: "Incense Burner", position: [0.4, 0.34, -11.0], type: "incense" },
];

export const LEVEL_2_ITEMS = [
  // Placed 2-3 units inside each enterable quest house
  { id: 0, name: "Sacred Bell",    position: [-16.5, 0.34, -12.0], type: "bell"   },  // inside House 1 NW
  { id: 1, name: "Prayer Beads",   position: [-16.5, 0.34,  10.0], type: "beads"  },  // inside House 3 SW
  { id: 2, name: "Ancient Scroll", position: [ 16.5, 0.34,  10.0], type: "scroll" },  // inside House 4 SE
  { id: 3, name: "Ritual Vajra",   position: [ 16.5, 0.34, -12.0], type: "vajra"  },  // inside House 2 NE
];

export const LEVEL_3_ITEMS = [
  { id: 0, name: "Iron Temple Key", position: [-19.8, 0.34, -16.6], type: "vajra" },
  { id: 1, name: "Buried Prayer Beads", position: [19.7, 0.34, -15.4], type: "beads" },
  { id: 2, name: "Ancient Seal Scroll", position: [-8.0, 0.34, 6.5], type: "scroll" },
  { id: 3, name: "Skull Oil Lamp", position: [10.5, 0.34, 7.8], type: "karuwa" },
];

// Health pickup coordinates for both levels
export const HEALTH_PICKUPS = {
  1: [
    { id: 10, name: "Traditional Ayurvedic Herbs", position: [8.0, 0.22, -4.0], amount: 30 },
    { id: 11, name: "Traditional Ayurvedic Herbs", position: [-9.0, 0.22, 5.0], amount: 30 }
  ],
  2: [
    { id: 20, name: "Traditional Ayurvedic Herbs", position: [-15.0, 0.22, -15.0], amount: 30 },
    { id: 21, name: "Traditional Ayurvedic Herbs", position: [15.0, 0.22, 10.0], amount: 30 },
    { id: 22, name: "Traditional Ayurvedic Herbs", position: [0.0, 0.22, 5.0], amount: 30 }
  ],
  3: [
    { id: 30, name: "Traditional Ayurvedic Herbs", position: [0.0, 0.22, -2.5], amount: 25 },
    { id: 31, name: "Traditional Ayurvedic Herbs", position: [18.6, 0.22, -17.6], amount: 20 },
  ]
};

// Lamp Oil flasks — replenish lantern fuel (+amount%), do NOT count as quest items
export const LAMP_OIL_PICKUPS = {
  1: [
    { id: 101, position: [ 3.5, 0.34,  3.0], amount: 30 }, // centre bahal
  ],
  2: [
    { id: 201, position: [ 0.0, 0.34,  4.0], amount: 30 }, // centre courtyard
    { id: 202, position: [-6.0, 0.34, -2.0], amount: 30 }, // west path
    { id: 203, position: [ 6.0, 0.34, -2.0], amount: 30 }, // east path
  ],
  3: [
    { id: 301, position: [ 2.0, 0.34,  10.5], amount: 25 },
    { id: 302, position: [-18.3, 0.34, -14.5], amount: 20 },
    { id: 303, position: [ 18.2, 0.34, -17.0], amount: 20 },
  ]
};

export const LEVEL_CONFIGS = {
  1: {
    mapLimit: 18,
    startPosition: [0, 1.68, 13.2],
    pickupLanternPosition: [4.2, 0.34, 10.1],
    shrinePosition: [0, 0, 0],
    shrineRadius: 2.85,
    maxItems: 3,
    objectiveLabel: "Sacred Items",
    introMessage: "Something flickers ahead. Find the lantern.",
    pickupMessage: "Lantern in hand. Find the Sacred Bell, Ritual Offering Plate, and Incense Burner.",
    houses: [
      { position: [-15.2, 1.65, -9.6], size: [4.8, 3.3, 6.2], face: "east" },
      { position: [-15.2, 1.65, 5.4], size: [5.2, 3.3, 5.4], face: "east" },
      { position: [15.2, 1.65, 8.2], size: [4.8, 3.3, 6.6], face: "west" },
      { position: [15.2, 1.65, -7.1], size: [4.8, 3.3, 6.2], face: "west" },
      { position: [-7.8, 1.65, -15.2], size: [7.2, 3.3, 4.8], face: "north" },
      { position: [7.8, 1.65, -15.2], size: [7.2, 3.3, 4.8], face: "north" },
      { position: [0, 1.65, 16.2], size: [8.8, 3.3, 3.8], face: "south" },
    ]
  },
  2: {
    mapLimit: 26,
    startPosition: [0, 1.68, 18.0],
    pickupLanternPosition: [3.5, 0.34, 12.0],
    shrinePosition: [0, 0.1, -11.0],
    shrineRadius: 3.5,
    maxItems: 4,
    objectiveLabel: "Cultural Artifacts",
    introMessage: "The temple altar lies cold. Find the lantern to search the bahal.",
    pickupMessage: "Lantern in hand. Search each house: Bell, Prayer Beads, Scroll, and Vajra.",
    houses: [
      // ── 4 Enterable Quest Houses (matching map layout) ──────────────────
      // House 1 (Bell) — NW quadrant, door faces east toward courtyard
      { position: [-15.0, 1.65, -12.0], size: [8.0, 3.3, 8.0], face: "east",  enterable: true },
      // House 2 (Vajra) — NE quadrant, door faces west toward courtyard
      { position: [ 15.0, 1.65, -12.0], size: [8.0, 3.3, 8.0], face: "west",  enterable: true },
      // House 3 (Beads) — SW quadrant, door faces east toward courtyard
      { position: [-15.0, 1.65,  10.0], size: [8.0, 3.3, 8.0], face: "east",  enterable: true },
      // House 4 (Scroll) — SE quadrant, door faces west toward courtyard
      { position: [ 15.0, 1.65,  10.0], size: [8.0, 3.3, 8.0], face: "west",  enterable: true },
      // ── Decorative Boundary Buildings (solid/non-enterable) ─────────────
      { position: [-10.0, 1.65, -22.0], size: [8.0, 3.3, 6.0], face: "south" },
      { position: [ 10.0, 1.65, -22.0], size: [8.0, 3.3, 6.0], face: "south" },
      { position: [  0.0, 1.65,  23.5], size: [14.0, 3.3, 5.0], face: "north" },
    ]
  },
  3: {
    mapLimit: 30,
    startPosition: [0, 1.68, 20.0],
    pickupLanternPosition: [4.0, 0.34, 13.6],
    shrinePosition: [0, 0.1, -11.0],
    shrineRadius: 3.5,
    maxItems: 4,
    objectiveLabel: "Final Relics",
    introMessage: "Final Night: gather the relics across the ground floor before the Khyaa surround you.",
    pickupMessage: "Lantern in hand. Recover all four relics in the courtyard and survive the hunt.",
    houses: [
      { position: [-19.0, 1.65, -16.0], size: [8.0, 3.3, 7.0], face: "east", enterable: true },
      { position: [ 19.0, 1.65, -16.0], size: [8.0, 3.3, 7.0], face: "west", enterable: true },
      { position: [  0.0, 1.65,  27.0], size: [16.0, 3.3, 5.0], face: "north" },
      { position: [-23.0, 1.65,   0.0], size: [5.0, 3.3, 16.0], face: "east" },
      { position: [ 23.0, 1.65,   0.0], size: [5.0, 3.3, 16.0], face: "west" },
    ]
  }
};

export const ACHIEVEMENTS = [
  { id: "first_ritual", name: "First Ritual", desc: "Complete Level 1" },
  { id: "temple_guardian", name: "Temple Guardian", desc: "Complete Level 2" },
  { id: "survivor", name: "Survivor", desc: "Finish any level without taking damage" },
  { id: "lamp_master", name: "Lamp Master", desc: "Finish with more than 80% lamp fuel" },
  { id: "speed_runner", name: "Speed Runner", desc: "Finish Level 1 in under 60s or Level 2 in under 120s" },
  { id: "collector", name: "Collector", desc: "Find all optional items in a level" }
];
