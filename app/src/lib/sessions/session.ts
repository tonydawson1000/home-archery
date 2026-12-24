import { newId } from '../id.ts';
import type { Setup } from '../ranges/setup.ts';
import type { Point, Ring } from '../scoring/face.ts';
import { ringAt } from '../scoring/face.ts';
import { tally, type ScoringId, type Tally } from '../scoring/systems.ts';

export const ARROWS_PER_END = 6;

export interface Arrow {
	id: string;
	ring: Ring;
	/** Null when the arrow was entered as a miss without a position. */
	position: Point | null;
	recordedAt: string;
}

/**
 * One archer's shoot. Sessions are plain data: every function here returns a new one.
 * Points are never stored, only rings and positions, so the scoring can change later.
 */
export interface Session {
	id: string;
	archerId: string;
	/** Missing from sessions scored before the app asked for a range and distance. */
	setup?: Setup;
	scoring: ScoringId;
	startedAt: string;
	finishedAt: string | null;
	ends: Arrow[][];
}

export function newSession(
	archerId: string,
	scoring: ScoringId,
	setup: Setup,
	id: string = newId(),
	at = new Date()
): Session {
	return { id, archerId, setup, scoring, startedAt: at.toISOString(), finishedAt: null, ends: [] };
}

/** An arrow at a position on the face, or a miss when there is no position. */
export function newArrow(position: Point | null, id: string = newId(), at = new Date()): Arrow {
	return {
		id,
		ring: position ? ringAt(position) : 'M',
		position,
		recordedAt: at.toISOString()
	};
}

export function isEndFull(end: readonly Arrow[] | undefined): boolean {
	return end !== undefined && end.length >= ARROWS_PER_END;
}

/** Adds an arrow to the current end, or opens a new end when the current one is full. */
export function recordArrow(session: Session, arrow: Arrow): Session {
	assertOpen(session);
	const current = session.ends.at(-1);
	const ends =
		current === undefined || isEndFull(current)
			? [...session.ends, [arrow]]
			: [...session.ends.slice(0, -1), [...current, arrow]];
	return { ...session, ends };
}

export function undoArrow(session: Session): Session {
	assertOpen(session);
	const remaining = session.ends.at(-1)?.slice(0, -1) ?? [];
	const earlier = session.ends.slice(0, -1);
	return { ...session, ends: remaining.length > 0 ? [...earlier, remaining] : earlier };
}

export function finishSession(session: Session, at = new Date()): Session {
	assertOpen(session);
	if (session.ends.length === 0) throw new Error('A session needs at least one arrow to finish');
	return { ...session, finishedAt: at.toISOString() };
}

export function endTally(end: readonly Arrow[], scoring: ScoringId): Tally {
	return tally(
		end.map((arrow) => arrow.ring),
		scoring
	);
}

export function sessionTally(session: Session): Tally {
	return endTally(session.ends.flat(), session.scoring);
}

function assertOpen(session: Session) {
	if (session.finishedAt !== null) throw new Error('This session is finished');
}
