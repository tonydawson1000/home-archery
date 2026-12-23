import type { Archer, ArcherMemory } from '../archers.ts';
import type { Point } from '../scoring/face.ts';
import type { ScoringId } from '../scoring/systems.ts';
import type { SessionStore } from '../storage/store.ts';
import {
	finishSession,
	newArrow,
	newSession,
	recordArrow,
	undoArrow,
	type Session
} from './session.ts';

/**
 * Who is scoring on this phone, and their sessions. Archers only ever see and change their own.
 * Every change is saved before the screen updates.
 */
export class SessionLog {
	readonly #store: SessionStore;
	readonly #memory: ArcherMemory;
	#saved = $state.raw<Session[]>([]);
	#archer = $state.raw<Archer>();
	/** Set when the phone refused to save, so the screen can say so. */
	saveFailed = $state(false);

	constructor(store: SessionStore, memory: ArcherMemory) {
		this.#store = store;
		this.#memory = memory;
		this.reload();
	}

	reload() {
		this.#archer = this.#memory.get();
		this.#saved = this.#store
			.list()
			.sort((a, b) => b.startedAt.localeCompare(a.startedAt) || a.id.localeCompare(b.id));
	}

	get archer(): Archer | undefined {
		return this.#archer;
	}

	signIn(archer: Archer) {
		this.#memory.set(archer);
		this.reload();
	}

	/** Goes back to choosing an archer. Everyone's sessions stay on the phone. */
	signOut() {
		this.#memory.clear();
		this.reload();
	}

	get #own(): Session[] {
		return this.#saved.filter((session) => session.archerId === this.#archer?.id);
	}

	get finished(): Session[] {
		return this.#own.filter((session) => session.finishedAt !== null);
	}

	/** The session the archer is part-way through, if any. */
	get current(): Session | undefined {
		return this.#own.find((session) => session.finishedAt === null);
	}

	/** The scoring the archer is using now, or used last. */
	get scoring(): ScoringId {
		return this.#own[0]?.scoring ?? 'five-zone';
	}

	find(id: string): Session | undefined {
		return this.#own.find((session) => session.id === id);
	}

	/** Records an arrow, starting a session with the first one. No position means a miss. */
	shoot(position: Point | null) {
		if (!this.#archer) throw new Error('Choose an archer first');
		const session = this.current ?? newSession(this.#archer.id, this.scoring);
		this.#save(recordArrow(session, newArrow(position)));
	}

	undo() {
		if (!this.current) return;
		const undone = undoArrow(this.current);
		if (undone.ends.length > 0) this.#save(undone);
		else this.remove(undone.id);
	}

	setScoring(scoring: ScoringId) {
		if (this.current) this.#save({ ...this.current, scoring });
	}

	/** Finishes the current session. Returns it, or nothing if it could not be saved. */
	finish(): Session | undefined {
		if (!this.current) return undefined;
		const finished = finishSession(this.current);
		return this.#save(finished) ? finished : undefined;
	}

	remove(id: string) {
		if (!this.find(id)) return;
		this.#store.remove(id);
		this.reload();
	}

	#save(session: Session): boolean {
		try {
			this.#store.save(session);
			this.saveFailed = false;
		} catch (error) {
			console.error('Could not save the session', error);
			this.saveFailed = true;
		}
		this.reload();
		return !this.saveFailed;
	}
}
