import type { Setting } from './range.ts';

export type Unit = 'yards' | 'metres';

export const units: readonly Unit[] = ['yards', 'metres'];

/** Always kept with its unit: 50 yards and 50 metres are different shoots. */
export interface Distance {
	value: number;
	unit: Unit;
}

const LONGEST = 200;

/**
 * The distances recurve archers shoot in Archery GB and World Archery target rounds.
 * Outdoors, yards run from the 20 of a Warwick 30 to the 100 of a York, and metres from the 20 of
 * a Long Metric V to the 90 of a WA 1440. Indoors they are the Portsmouth and Bray I (20 yards),
 * Bray II (25 yards), WA 18, WA 25 and Stafford (30 metres).
 */
export const standardDistances: Record<Setting, Record<Unit, readonly number[]>> = {
	outdoor: { yards: [20, 30, 40, 50, 60, 80, 100], metres: [20, 30, 40, 50, 60, 70, 90] },
	indoor: { yards: [20, 25], metres: [18, 25, 30] }
};

/** The first rung of the 252 scheme outdoors, and the Portsmouth distance indoors. */
export const firstDistance: Distance = { value: 20, unit: 'yards' };

export function isStandard({ value, unit }: Distance, setting: Setting): boolean {
	return standardDistances[setting][unit].includes(value);
}

export function isSameDistance(a: Distance, b: Distance): boolean {
	return a.value === b.value && a.unit === b.unit;
}

export function formatDistance({ value, unit }: Distance): string {
	return `${value} ${unit}`;
}

export function isDistance(value: unknown): value is Distance {
	const distance = value as Distance | null | undefined;
	return (
		Number.isInteger(distance?.value) &&
		distance!.value >= 1 &&
		distance!.value <= LONGEST &&
		units.includes(distance!.unit)
	);
}
