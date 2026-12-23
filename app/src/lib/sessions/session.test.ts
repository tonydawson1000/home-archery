import { describe, expect, it } from 'vitest';
import { homeRange } from '../ranges/range.ts';
import type { Setup } from '../ranges/setup.ts';
import {
	endTally,
	finishSession,
	newArrow,
	newSession,
	recordArrow,
	sessionTally,
	undoArrow,
	type Session
} from './session.ts';

const gold = { x: 0, y: 0 };
const started = new Date('2027-03-06T10:00:00Z');

function shoot(session: Session, arrows: number): Session {
	for (let i = 0; i < arrows; i++) session = recordArrow(session, newArrow(gold));
	return session;
}

const setup: Setup = { range: homeRange, distance: { value: 20, unit: 'yards' } };
const open = () => newSession('becky', 'five-zone', setup, 'session-1', started);

describe('a new session', () => {
	it('belongs to one archer and has no ends', () => {
		expect(open()).toEqual({
			id: 'session-1',
			archerId: 'becky',
			setup,
			scoring: 'five-zone',
			startedAt: '2027-03-06T10:00:00.000Z',
			finishedAt: null,
			ends: []
		});
	});
});

describe('newArrow', () => {
	it('works out the ring from the position', () => {
		expect(newArrow({ x: 0.25, y: 0 }, 'arrow-1', started)).toEqual({
			id: 'arrow-1',
			ring: '8',
			position: { x: 0.25, y: 0 },
			recordedAt: '2027-03-06T10:00:00.000Z'
		});
	});

	it('is a miss without a position', () => {
		expect(newArrow(null)).toMatchObject({ ring: 'M', position: null });
	});

	it('gives every arrow its own id', () => {
		expect(newArrow(gold).id).not.toBe(newArrow(gold).id);
	});
});

describe('recordArrow', () => {
	it('opens the first end', () => {
		expect(shoot(open(), 1).ends.map((end) => end.length)).toEqual([1]);
	});

	it('starts a new end after six arrows', () => {
		expect(shoot(open(), 6).ends.map((end) => end.length)).toEqual([6]);
		expect(shoot(open(), 7).ends.map((end) => end.length)).toEqual([6, 1]);
	});

	it('leaves the session it was given unchanged', () => {
		const before = shoot(open(), 2);
		recordArrow(before, newArrow(gold));
		expect(before.ends.flat()).toHaveLength(2);
	});
});

describe('undoArrow', () => {
	it('removes the last arrow', () => {
		expect(undoArrow(shoot(open(), 3)).ends.flat()).toHaveLength(2);
	});

	it('goes back into the previous end', () => {
		const session = undoArrow(undoArrow(shoot(open(), 7)));
		expect(session.ends.map((end) => end.length)).toEqual([5]);
	});

	it('does nothing when there are no arrows', () => {
		expect(undoArrow(open()).ends).toEqual([]);
	});
});

describe('totals', () => {
	it('adds up an end and the whole session', () => {
		const session = recordArrow(shoot(open(), 6), newArrow({ x: 0.35, y: 0 }));
		expect(endTally(session.ends[0], 'five-zone').total).toBe(54);
		expect(endTally(session.ends[1], 'five-zone').total).toBe(7);
		expect(sessionTally(session)).toEqual({ arrows: 7, total: 61, hits: 7, golds: 6 });
	});

	it('rescores the same arrows when the scoring system changes', () => {
		const session = shoot(open(), 6);
		expect(sessionTally({ ...session, scoring: 'ten-zone' }).total).toBe(60);
	});
});

describe('finishSession', () => {
	it('needs at least one arrow', () => {
		expect(() => finishSession(open())).toThrow('at least one arrow');
	});

	it('stops any further changes', () => {
		const done = finishSession(shoot(open(), 1), new Date('2027-03-06T11:00:00Z'));
		expect(done.finishedAt).toBe('2027-03-06T11:00:00.000Z');
		expect(() => recordArrow(done, newArrow(gold))).toThrow('finished');
		expect(() => undoArrow(done)).toThrow('finished');
		expect(() => finishSession(done)).toThrow('finished');
	});
});
