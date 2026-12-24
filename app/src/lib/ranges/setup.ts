import type { ScoringId } from '../scoring/systems.ts';
import { formatDistance, isDistance, isSameDistance, type Distance } from './distance.ts';
import { isRange, isSameRange, type Range } from './range.ts';

/**
 * Where a session is shot and from how far. It holds a copy of the range, so an old scorecard
 * still says where it was shot after the range is removed from the phone.
 */
export interface Setup {
	range: Range;
	distance: Distance;
}

/** Outdoor rounds in yards score 5-zone. Metric rounds, and nearly all indoor ones, score 10-zone. */
export function usualScoring({ range, distance }: Setup): ScoringId {
	return range.setting === 'outdoor' && distance.unit === 'yards' ? 'five-zone' : 'ten-zone';
}

export function isSameSetup(a: Setup, b: Setup): boolean {
	return isSameRange(a.range, b.range) && isSameDistance(a.distance, b.distance);
}

export function formatSetup({ range, distance }: Setup): string {
	return `${range.name}, ${formatDistance(distance)}`;
}

export function isSetup(value: unknown): value is Setup {
	const setup = value as Setup | null | undefined;
	return isRange(setup?.range) && isDistance(setup.distance);
}
