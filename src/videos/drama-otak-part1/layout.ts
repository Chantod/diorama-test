// The café set of Drama Otak Part 1: one small warm café interior, origin at the floor under the table.
// +x = screen right (Maya/Dimas side), +z = toward the camera, y up. The back wall is at z = -2.5,
// the window (warm afternoon light) on the left, the menu board on the right.
export type V3 = [number, number, number];
export type SetName = "cafe" | "flash";
export const O: Record<SetName, V3> = { cafe: [0, 0, 0], flash: [0, 0, 0] };
export const at = (s: SetName, x: number, y: number, z: number): V3 => [O[s][0] + x, y, O[s][2] + z];

// ---------------- the table + seats ----------------
/** round café table: top y 0.75, radius 0.55, centre (0, 0, 0.9) — foreground between lens and sitters */
export const TABLE: V3 = [0, 0, 0.9];
export const TABLE_H = 0.75, TABLE_R = 0.55;
/** Rani sits screen-left, Maya/Dimas screen-right, both facing +z (toward the lens) */
export const RANI_SEAT: V3 = [-0.62, 0, 0.05];
export const MAYA_SEAT: V3 = [0.62, 0, 0.05];
export const DIMAS_SEAT: V3 = [0.62, 0, 0.05];
/** the two coffee cups on the table (steam rises from them) */
export const CUP_RANI: V3 = [-0.28, TABLE_H, 0.72];
export const CUP_MAYA: V3 = [0.28, TABLE_H, 0.72];
/** pendant lamp above the table (warm glow, bloom picks it up) */
export const LAMP: V3 = [0, 2.35, 0.9];

// ---------------- the room ----------------
export const FLOOR_Y = 0;
/** back wall (z = -2.5), side walls (x = ±4), room 8 m wide, 3.2 m high */
export const WALL_BACK_Z = -2.5, WALL_X = 4, WALL_H = 3.2;
/** window on the back wall, left of centre: warm afternoon glow + frame + mullions */
export const WINDOW: { x0: number; x1: number; y0: number; y1: number; z: number } = { x0: -2.6, x1: -0.9, y0: 1.15, y1: 2.55, z: WALL_BACK_Z };
/** chalk menu board on the back wall, right of centre */
export const MENU: { x0: number; x1: number; y0: number; y1: number; z: number } = { x0: 1.0, x1: 2.7, y0: 1.3, y1: 2.5, z: WALL_BACK_Z };
/** counter along the right wall with a shelf of cups */
export const COUNTER: { x0: number; x1: number; z0: number; z1: number; h: number } = { x0: 3.1, x1: 3.9, z0: -2.4, z1: 0.6, h: 1.0 };
