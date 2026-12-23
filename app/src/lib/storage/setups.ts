import { isRange, type Range } from '../ranges/range.ts';
import { isSetup, type Setup } from '../ranges/setup.ts';

/** The ranges added on this phone, and what each archer has chosen for the session they're in. */
export interface SetupStore {
	/** Shared by everyone who scores on this phone. */
	ranges(): Range[];
	saveRange(range: Range): void;
	removeRange(id: string): void;
	chosen(archerId: string): Setup | undefined;
	choose(archerId: string, setup: Setup): void;
	forget(archerId: string): void;
}

const RANGE = 'archery.range.';
const CHOSEN = 'archery.setup.';

export function browserSetups(storage: Storage): SetupStore {
	return {
		ranges() {
			const ranges: Range[] = [];
			for (let i = 0; i < storage.length; i++) {
				const key = storage.key(i);
				if (!key?.startsWith(RANGE)) continue;
				const range = parse(storage.getItem(key));
				if (isRange(range)) ranges.push(range);
				else console.warn(`Skipped an unreadable range: ${key}`);
			}
			return ranges;
		},
		saveRange: (range) => storage.setItem(RANGE + range.id, JSON.stringify(range)),
		removeRange: (id) => storage.removeItem(RANGE + id),
		chosen(archerId) {
			const setup = parse(storage.getItem(CHOSEN + archerId));
			return isSetup(setup) ? setup : undefined;
		},
		choose: (archerId, setup) => storage.setItem(CHOSEN + archerId, JSON.stringify(setup)),
		forget: (archerId) => storage.removeItem(CHOSEN + archerId)
	};
}

function parse(json: string | null): unknown {
	try {
		return JSON.parse(json ?? 'null');
	} catch {
		return null;
	}
}
