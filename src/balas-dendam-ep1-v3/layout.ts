// Set marks for Balas Dendam Ep1 v3 (metres, y = floor). Two sets, both indoor:
//   hall — the engagement hall (x -7..7, z -5..5, 5 m high, stage/backdrop at z=-4.6)
//   corr — the corridor (x -1.5..1.5, z -6..6, 3.2 m high, real window on the +x wall at z=-1)
// The two sets are built 16 m apart in x (OX): they share one world, so they must not overlap —
// an overlapping corridor wall hid the hall wide shot and its ceiling shadowed the whole hall.
export type V3 = [number, number, number];
export const OX = 16; // corridor offset in x (the corridor lives at x OX-1.5 .. OX+1.5)

export const EYE_Y = 1.53; // toon-card eye height above the soles (head centre hc = 267u * SU)
export const eye = (p: V3, h = EYE_Y): V3 => [p[0], h, p[2]];

export const HALL = {
  RANI: [-0.75, 0, -1.5] as V3,   // the couple, centre stage, facing each other across x
  DIMAS: [0.75, 0, -1.5] as V3,
  LARAS: [-1.9, 0, -2.7] as V3,    // stage left, by the backdrop (NOT on the Rani-Dimas sightline: she used to stand behind Dimas and her braid read as his)
  // guests at the round tables, facing the couple (they are the "semua orang lihat")
  GUESTS: [
    [-3.6, 0, -2.2, 0.9], [-4.6, 0, -0.6, 0.4], [3.8, 0, -2.4, -0.9], [4.7, 0, -0.4, -0.5],
    [-3.2, 0, 1.2, 1.2], [3.4, 0, 1.4, -1.2],
  ] as [number, number, number, number][],
  SIGN: [0, 2.6, -4.55] as V3,    // engagement backdrop sign (fully inside the wide-shot frame)
  CHAND: [0, 4.15, -1.0] as V3,   // chandelier
  TABLES: [[-4.4, -1.6], [4.4, -1.6], [-4.4, 2.2], [4.4, 2.2]] as [number, number][],
};

export const CORR = {
  RANI: [-0.45 + OX, 0, -0.4] as V3,   // by the window, facing Maya
  MAYA: [0.45 + OX, 0, 0.5] as V3,
  WINDOW: { x: 1.5 + OX, z: -1, y0: 1.0, y1: 2.5, w: 1.6 }, // real window on the +x wall
  BENCH: [-1.1 + OX, 0, 2.2] as V3,
  PLANT: [1.05 + OX, 0, -3.4] as V3,
};
