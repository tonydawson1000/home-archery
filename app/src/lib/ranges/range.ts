import { newId } from '../id.ts';

export type Setting = 'outdoor' | 'indoor';

export const settings: readonly Setting[] = ['outdoor', 'indoor'];

export const settingNames: Record<Setting, string> = { outdoor: 'Outdoor', indoor: 'Indoor' };

/** Somewhere to shoot. A club with a field and a hall is two ranges. */
export interface Range {
	id: string;
	name: string;
	setting: Setting;
}

/** The home club, and where a session is assumed to be until the archer says otherwise. */
export const homeRange: Range = { id: 'aequus', name: 'Aequus', setting: 'outdoor' };

export function newRange(name: string, setting: Setting, id: string = newId()): Range {
	const tidied = name.trim().replace(/\s+/g, ' ');
	if (!tidied) throw new Error('A range needs a name');
	return { id, name: tidied, setting };
}

/** Whether two ranges are the same place to an archer, whatever their ids. */
export function isSameRange(a: Range, b: Range): boolean {
	return a.setting === b.setting && a.name.toLowerCase() === b.name.toLowerCase();
}

export function isRange(value: unknown): value is Range {
	const range = value as Range | null | undefined;
	return (
		typeof range?.id === 'string' &&
		typeof range.name === 'string' &&
		settings.includes(range.setting)
	);
}
