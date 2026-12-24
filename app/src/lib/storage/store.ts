import { isSetup } from '../ranges/setup.ts';
import { isRing } from '../scoring/face.ts';
import { isScoringId } from '../scoring/systems.ts';
import type { Session } from '../sessions/session.ts';

/** Where sessions are kept. The app only knows this interface, so a synced store can replace it. */
export interface SessionStore {
	list(): Session[];
	save(session: Session): void;
	remove(id: string): void;
}

const PREFIX = 'archery.session.';

/**
 * Keeps each session under its own key in localStorage. Writes finish before the next tap is
 * handled, so quick taps cannot overwrite each other.
 */
export function browserStore(storage: Storage): SessionStore {
	return {
		list() {
			const sessions: Session[] = [];
			for (let i = 0; i < storage.length; i++) {
				const key = storage.key(i);
				if (!key?.startsWith(PREFIX)) continue;
				const session = parse(storage.getItem(key));
				// Unreadable entries are left in place rather than deleted: they may be recoverable.
				if (session) sessions.push(session);
				else console.warn(`Skipped an unreadable session: ${key}`);
			}
			return sessions;
		},
		save(session) {
			storage.setItem(PREFIX + session.id, JSON.stringify({ version: 1, session }));
		},
		remove(id) {
			storage.removeItem(PREFIX + id);
		}
	};
}

function parse(json: string | null): Session | null {
	try {
		const saved = JSON.parse(json ?? '') as { version: number; session: Session };
		return saved.version === 1 && isSession(saved.session) ? saved.session : null;
	} catch {
		return null;
	}
}

function isSession(value: Session): boolean {
	return (
		typeof value.id === 'string' &&
		typeof value.archerId === 'string' &&
		typeof value.startedAt === 'string' &&
		isScoringId(value.scoring) &&
		(value.setup === undefined || isSetup(value.setup)) &&
		value.ends.every((end) => end.every((arrow) => isRing(arrow.ring)))
	);
}
