import type { Archer, ArcherMemory } from '../archers.ts';
import { firstDistance, isStandard, type Distance } from '../ranges/distance.ts';
import { homeRange, isSameRange, newRange, type Range, type Setting } from '../ranges/range.ts';
import { isSameSetup, usualScoring, type Setup } from '../ranges/setup.ts';
import type { Point } from '../scoring/face.ts';
import type { ScoringId } from '../scoring/systems.ts';
import type { SetupStore } from '../storage/setups.ts';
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
	readonly #setups: SetupStore;
	#saved = $state.raw<Session[]>([]);
	#archer = $state.raw<Archer>();
	#added = $state.raw<Range[]>([]);
	#chosen = $state.raw<Setup>();
	/** Set when the phone refused to save, so the screen can say so. */
	saveFailed = $state(false);

	constructor(store: SessionStore, memory: ArcherMemory, setups: SetupStore) {
		this.#store = store;
		this.#memory = memory;
		this.#setups = setups;
		this.reload();
	}

	reload() {
		this.#archer = this.#memory.get();
		this.#saved = this.#store
			.list()
			.sort((a, b) => b.startedAt.localeCompare(a.startedAt) || a.id.localeCompare(b.id));
		this.#added = this.#setups.ranges().sort((a, b) => a.name.localeCompare(b.name));
		this.#chosen = this.#archer && this.#setups.chosen(this.#archer.id);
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

	/** Where the archer is shooting. Nothing until they choose, or in a session from before ranges. */
	get setup(): Setup | undefined {
		return this.current ? this.current.setup : this.#chosen;
	}

	/** The scoring in use now, or for a new session what the archer last used for the same setup. */
	get scoring(): ScoringId {
		if (this.current) return this.current.scoring;
		return this.#chosen ? this.#scoringFor(this.#chosen) : 'five-zone';
	}

	#scoringFor(setup: Setup): ScoringId {
		const last = this.finished.find(
			(session) => session.setup && isSameSetup(session.setup, setup)
		);
		return last?.scoring ?? usualScoring(setup);
	}

	/** Every range to choose from, the home range first. */
	get ranges(): Range[] {
		return [homeRange, ...this.#added];
	}

	/** Adds a range, or gives back the one that is already there. Nothing if it could not be saved. */
	addRange(name: string, setting: Setting): Range | undefined {
		const range = newRange(name, setting);
		const existing = this.ranges.find((other) => isSameRange(other, range));
		if (existing) return existing;
		return this.#write(() => this.#setups.saveRange(range)) ? range : undefined;
	}

	/** Takes a range off the list. Sessions shot there keep its name. */
	removeRange(id: string) {
		this.#setups.removeRange(id);
		this.reload();
	}

	/** The distance to offer at a range: the last one shot there, else `preferred` if it suits. */
	distanceAt(range: Range, preferred: Distance = firstDistance): Distance {
		const last = this.#own.find(({ setup }) => setup && isSameRange(setup.range, range));
		if (last?.setup) return last.setup.distance;
		return isStandard(preferred, range.setting) ? preferred : firstDistance;
	}

	/**
	 * Sets the range and distance for the session about to start, or corrects the current one.
	 * Returns whether it was saved.
	 */
	choose(setup: Setup): boolean {
		const archer = this.#archer;
		if (!archer) throw new Error('Choose an archer first');
		if (!this.#write(() => this.#setups.choose(archer.id, setup))) return false;
		const session = this.current;
		if (!session) return true;
		// Keep scoring the archer picked by hand, unless the correction calls for a different one.
		const changed = session.setup && usualScoring(session.setup) !== usualScoring(setup);
		const scoring = changed ? this.#scoringFor(setup) : session.scoring;
		return this.#save({ ...session, setup, scoring });
	}

	find(id: string): Session | undefined {
		return this.#own.find((session) => session.id === id);
	}

	/** Records an arrow, starting a session with the first one. No position means a miss. */
	shoot(position: Point | null) {
		if (!this.#archer) throw new Error('Choose an archer first');
		const session = this.current ?? this.#open(this.#archer);
		this.#save(recordArrow(session, newArrow(position)));
	}

	#open(archer: Archer): Session {
		if (!this.#chosen) throw new Error('Choose a range and distance first');
		return newSession(archer.id, this.scoring, this.#chosen);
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
		if (!this.#save(finished)) return undefined;
		// The next session asks again.
		this.#setups.forget(finished.archerId);
		this.reload();
		return finished;
	}

	remove(id: string) {
		if (!this.find(id)) return;
		this.#store.remove(id);
		this.reload();
	}

	#save(session: Session): boolean {
		return this.#write(() => this.#store.save(session));
	}

	#write(save: () => void): boolean {
		try {
			save();
			this.saveFailed = false;
		} catch (error) {
			console.error('Could not save', error);
			this.saveFailed = true;
		}
		this.reload();
		return !this.saveFailed;
	}
}
