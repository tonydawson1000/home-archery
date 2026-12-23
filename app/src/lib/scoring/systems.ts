import type { Ring } from './face.ts';

/** Turns the ring an arrow hit into points. Add a system here to support a new way of scoring. */
export interface ScoringSystem {
	name: string;
	/** The points a hit can score, for telling the systems apart. */
	scores: string;
	points(ring: Ring): number;
	/** What goes on the scoresheet for this ring. */
	label(ring: Ring): string;
	isGold(ring: Ring): boolean;
}

function tenZonePoints(ring: Ring): number {
	if (ring === 'M') return 0;
	return ring === 'X' ? 10 : Number(ring);
}

/** Each colour is two rings wide and scores the lower, odd value: 9, 7, 5, 3, 1. */
function fiveZonePoints(ring: Ring): number {
	const points = tenZonePoints(ring);
	return points > 0 && points % 2 === 0 ? points - 1 : points;
}

const isGold = (ring: Ring) => tenZonePoints(ring) >= 9;

export const scoringSystems = {
	'five-zone': {
		name: '5-zone',
		scores: '9 to 1',
		points: fiveZonePoints,
		label: (ring) => (ring === 'M' ? 'M' : String(fiveZonePoints(ring))),
		isGold
	},
	'ten-zone': {
		name: '10-zone',
		scores: '10 to 1',
		points: tenZonePoints,
		label: (ring) => ring,
		isGold
	}
} satisfies Record<string, ScoringSystem>;

export type ScoringId = keyof typeof scoringSystems;

export const scoringIds = Object.keys(scoringSystems) as ScoringId[];

export function isScoringId(value: unknown): value is ScoringId {
	return scoringIds.includes(value as ScoringId);
}

export interface Tally {
	arrows: number;
	total: number;
	hits: number;
	golds: number;
}

export function tally(rings: readonly Ring[], scoring: ScoringId): Tally {
	const system: ScoringSystem = scoringSystems[scoring];
	return {
		arrows: rings.length,
		total: rings.reduce((sum, ring) => sum + system.points(ring), 0),
		hits: rings.filter((ring) => ring !== 'M').length,
		golds: rings.filter((ring) => system.isGold(ring)).length
	};
}
