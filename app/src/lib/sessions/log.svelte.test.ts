import { beforeEach, describe, expect, it, vi } from 'vitest';
import { archers, browserArcher } from '../archers.ts';
import { browserStore } from '../storage/store.ts';
import { fakeStorage } from '../testing/fake-storage.ts';
import { SessionLog } from './log.svelte.ts';
import { sessionTally } from './session.ts';

const [tony, becky] = archers;
const gold = { x: 0, y: 0 };

describe('SessionLog', () => {
	let storage: Storage;
	const openApp = () => new SessionLog(browserStore(storage), browserArcher(storage));

	beforeEach(() => {
		storage = fakeStorage();
	});

	it('has nobody signed in at first, and will not score for nobody', () => {
		const log = openApp();
		expect(log.archer).toBeUndefined();
		expect(() => log.shoot(gold)).toThrow('Choose an archer');
	});

	it('remembers the archer and every arrow when the app is reopened', () => {
		const log = openApp();
		log.signIn(tony);
		log.shoot(gold);
		log.shoot(null);

		const reopened = openApp();
		expect(reopened.archer).toEqual(tony);
		expect(reopened.current && sessionTally(reopened.current)).toMatchObject({
			arrows: 2,
			total: 9
		});
	});

	it('keeps two archers on one phone apart', () => {
		const log = openApp();
		log.signIn(tony);
		log.shoot(gold);
		const tonys = log.current!.id;

		log.signIn(becky);
		expect(log.current).toBeUndefined();
		expect(log.find(tonys)).toBeUndefined();
		log.remove(tonys);
		log.shoot(null);
		log.finish();

		log.signIn(tony);
		expect(log.current?.id).toBe(tonys);
		expect(log.finished).toEqual([]);
	});

	it('keeps sessions when an archer signs out', () => {
		const log = openApp();
		log.signIn(becky);
		log.shoot(gold);
		log.signOut();
		expect(log.archer).toBeUndefined();
		log.signIn(becky);
		expect(log.current?.ends.flat()).toHaveLength(1);
	});

	it('starts a new session after finishing one, with the same scoring', () => {
		const log = openApp();
		log.signIn(tony);
		log.shoot(gold);
		log.setScoring('ten-zone');
		const first = log.finish();
		expect(log.finished).toEqual([first]);
		log.shoot(gold);
		expect(log.current?.id).not.toBe(first?.id);
		expect(log.current?.scoring).toBe('ten-zone');
	});

	it('leaves no empty session behind when the only arrow is undone', () => {
		const log = openApp();
		log.signIn(tony);
		log.shoot(gold);
		log.undo();
		expect(log.current).toBeUndefined();
		expect(browserStore(storage).list()).toEqual([]);
	});

	it('says so when the phone cannot save, and does not show the unsaved arrow', () => {
		const error = vi.spyOn(console, 'error').mockImplementation(() => {});
		const log = openApp();
		log.signIn(tony);
		log.shoot(gold);
		vi.spyOn(storage, 'setItem').mockImplementation(() => {
			throw new Error('full');
		});
		log.shoot(gold);
		expect(log.saveFailed).toBe(true);
		expect(log.current?.ends.flat()).toHaveLength(1);
		expect(log.finish()).toBeUndefined();
		error.mockRestore();
	});
});
