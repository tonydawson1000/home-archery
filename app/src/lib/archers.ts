/** The people who can score. This list moves to the server once there is one. */
export interface Archer {
	id: string;
	name: string;
}

export const archers: readonly Archer[] = [
	{ id: 'tony', name: 'Tony' },
	{ id: 'becky', name: 'Becky' }
];

/** Remembers who is scoring on this phone. */
export interface ArcherMemory {
	get(): Archer | undefined;
	set(archer: Archer): void;
	clear(): void;
}

const KEY = 'archery.archer';

/** Proper sign-in replaces this when the server arrives. */
export function browserArcher(storage: Storage): ArcherMemory {
	return {
		get: () => archers.find((archer) => archer.id === storage.getItem(KEY)),
		set: (archer: Archer) => storage.setItem(KEY, archer.id),
		clear: () => storage.removeItem(KEY)
	};
}
