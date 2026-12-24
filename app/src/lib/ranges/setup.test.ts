import { describe, expect, it } from 'vitest';
import { isDistance, isStandard, type Distance } from './distance.ts';
import { newRange, type Setting } from './range.ts';
import { formatSetup, isSetup, usualScoring } from './setup.ts';

const setup = (setting: Setting, value: number, unit: Distance['unit']) => ({
	range: newRange('Club', setting, 'club'),
	distance: { value, unit }
});

describe('usualScoring', () => {
	it.each([
		['outdoor', 50, 'yards', 'five-zone'],
		['outdoor', 70, 'metres', 'ten-zone'],
		['indoor', 20, 'yards', 'ten-zone'],
		['indoor', 18, 'metres', 'ten-zone']
	] as const)('%s at %i %s is %s', (setting, value, unit, scoring) => {
		expect(usualScoring(setup(setting, value, unit))).toBe(scoring);
	});
});

describe('distances', () => {
	it('are standard for a setting and unit, not just a number', () => {
		expect(isStandard({ value: 70, unit: 'metres' }, 'outdoor')).toBe(true);
		expect(isStandard({ value: 70, unit: 'yards' }, 'outdoor')).toBe(false);
		expect(isStandard({ value: 70, unit: 'metres' }, 'indoor')).toBe(false);
	});

	it.each([0, -5, 12.5, 201, NaN, null, undefined])('cannot be %s', (value) => {
		expect(isDistance({ value, unit: 'yards' })).toBe(false);
	});
});

describe('a setup', () => {
	it('reads as a place and a distance with its unit', () => {
		expect(formatSetup(setup('indoor', 18, 'metres'))).toBe('Club, 18 metres');
	});

	it('is only valid when complete', () => {
		expect(isSetup(setup('indoor', 18, 'metres'))).toBe(true);
		expect(isSetup({ range: setup('indoor', 18, 'metres').range })).toBe(false);
		expect(isSetup(null)).toBe(false);
	});

	it('needs a range with a name', () => {
		expect(() => newRange('  ', 'outdoor')).toThrow('needs a name');
	});
});
