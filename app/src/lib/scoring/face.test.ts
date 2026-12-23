import { describe, expect, it } from 'vitest';
import { isRing, ringAt } from './face.ts';

describe('ringAt', () => {
	it.each([
		[0, 'X'],
		[0.04, 'X'],
		[0.06, '10'],
		[0.15, '9'],
		[0.25, '8'],
		[0.35, '7'],
		[0.45, '6'],
		[0.55, '5'],
		[0.65, '4'],
		[0.75, '3'],
		[0.85, '2'],
		[0.95, '1'],
		[1.01, 'M']
	])('an arrow %f from the centre is in ring %s', (x, ring) => {
		expect(ringAt({ x, y: 0 })).toBe(ring);
	});

	it.each([
		[0.05, 'X'],
		[0.1, '10'],
		[0.2, '9'],
		[0.3, '8'],
		[0.4, '7'],
		[0.5, '6'],
		[0.6, '5'],
		[0.7, '4'],
		[0.8, '3'],
		[0.9, '2'],
		[1, '1']
	])('an arrow on the line at %f takes the higher ring, %s', (distance, ring) => {
		expect(ringAt({ x: distance, y: 0 })).toBe(ring);
		expect(ringAt({ x: 0, y: -distance })).toBe(ring);
	});

	it('measures distance in every direction', () => {
		expect(ringAt({ x: -0.3, y: 0.4 })).toBe('6');
		expect(ringAt({ x: 0.9, y: 0.9 })).toBe('M');
	});
});

describe('isRing', () => {
	it.each(['X', '10', '1', 'M'])('accepts %s', (code) => {
		expect(isRing(code)).toBe(true);
	});

	it.each(['', '11', '0', 'x', 'miss', '10 ', 10, null])('rejects %j', (code) => {
		expect(isRing(code)).toBe(false);
	});
});
