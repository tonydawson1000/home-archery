import { describe, expect, it } from 'vitest';
import { RINGS } from './face.ts';
import { scoringSystems, tally } from './systems.ts';

describe('points per ring', () => {
	it('scores ten zones for metric rounds', () => {
		expect(RINGS.map(scoringSystems['ten-zone'].points)).toEqual([
			10, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1, 0
		]);
	});

	it('scores five zones, one per colour, for imperial rounds', () => {
		expect(RINGS.map(scoringSystems['five-zone'].points)).toEqual([
			9, 9, 9, 7, 7, 5, 5, 3, 3, 1, 1, 0
		]);
	});
});

describe('scoresheet labels', () => {
	it('shows X and 10 only in ten-zone scoring', () => {
		expect(scoringSystems['ten-zone'].label('X')).toBe('X');
		expect(scoringSystems['ten-zone'].label('10')).toBe('10');
		expect(scoringSystems['five-zone'].label('X')).toBe('9');
	});

	it('shows a miss as M in both', () => {
		expect(scoringSystems['ten-zone'].label('M')).toBe('M');
		expect(scoringSystems['five-zone'].label('M')).toBe('M');
	});
});

describe('tally', () => {
	const rings = ['X', '10', '9', '8', 'M', '1'] as const;

	it('counts a miss as an arrow but not a hit', () => {
		expect(tally(rings, 'ten-zone')).toEqual({ arrows: 6, total: 38, hits: 5, golds: 3 });
	});

	it('gives the same arrows a different total in five-zone scoring', () => {
		expect(tally(rings, 'five-zone')).toEqual({ arrows: 6, total: 35, hits: 5, golds: 3 });
	});

	it('reaches 54 for a perfect imperial end and 60 for a perfect metric one', () => {
		const golds = Array<'X'>(6).fill('X');
		expect(tally(golds, 'five-zone').total).toBe(54);
		expect(tally(golds, 'ten-zone').total).toBe(60);
	});

	it('is all zeros with no arrows', () => {
		expect(tally([], 'five-zone')).toEqual({ arrows: 0, total: 0, hits: 0, golds: 0 });
	});
});
