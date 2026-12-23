/**
 * The ten-ring target face, in units where the centre is (0, 0) and the outer edge is 1 away.
 * Positions therefore mean the same thing on a 122cm, 80cm or 60cm face.
 */
export const RINGS = ['X', '10', '9', '8', '7', '6', '5', '4', '3', '2', '1', 'M'] as const;

/** Where an arrow landed, not what it is worth: see systems.ts for points. */
export type Ring = (typeof RINGS)[number];

export interface Point {
	x: number;
	y: number;
}

/** The X ring is half the width of the 10. */
export const X_RADIUS = 0.05;

// Absorbs floating-point noise, so an arrow on a line reliably gets the higher ring.
const EPSILON = 1e-9;

/** The ring at a position. An arrow on a dividing line takes the higher ring. */
export function ringAt({ x, y }: Point): Ring {
	const distance = Math.hypot(x, y) - EPSILON;
	if (distance <= X_RADIUS) return 'X';
	if (distance > 1) return 'M';
	return RINGS[Math.ceil(distance * 10)];
}

export function isRing(value: unknown): value is Ring {
	return RINGS.includes(value as Ring);
}
