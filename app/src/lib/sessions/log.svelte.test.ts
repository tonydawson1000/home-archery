import { beforeEach, describe, expect, it, vi } from 'vitest';
import { archers, browserArcher } from '../archers.ts';
import { homeRange } from '../ranges/range.ts';
import type { Setup } from '../ranges/setup.ts';
import { browserSetups } from '../storage/setups.ts';
import { browserStore } from '../storage/store.ts';
import { fakeStorage } from '../testing/fake-storage.ts';
import { SessionLog } from './log.svelte.ts';
import { sessionTally } from './session.ts';

const [tony, becky] = archers;
const gold = { x: 0, y: 0 };
const aequus20: Setup = { range: homeRange, distance: { value: 20, unit: 'yards' } };

describe('SessionLog', () => {
	let storage: Storage;
	const openApp = () =>
		new SessionLog(browserStore(storage), browserArcher(storage), browserSetups(storage));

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
		log.choose(aequus20);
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
		log.choose(aequus20);
		log.shoot(gold);
		const tonys = log.current!.id;

		log.signIn(becky);
		expect(log.current).toBeUndefined();
		expect(log.find(tonys)).toBeUndefined();
		log.remove(tonys);
		log.choose(aequus20);
		log.shoot(null);
		log.finish();

		log.signIn(tony);
		expect(log.current?.id).toBe(tonys);
		expect(log.finished).toEqual([]);
	});

	it('keeps sessions when an archer signs out', () => {
		const log = openApp();
		log.signIn(becky);
		log.choose(aequus20);
		log.shoot(gold);
		log.signOut();
		expect(log.archer).toBeUndefined();
		log.signIn(becky);
		expect(log.current?.ends.flat()).toHaveLength(1);
	});

	it('starts a new session after finishing one, with the same scoring for the same setup', () => {
		const log = openApp();
		log.signIn(tony);
		log.choose(aequus20);
		log.shoot(gold);
		log.setScoring('ten-zone');
		const first = log.finish();
		expect(log.finished).toEqual([first]);
		expect(() => log.shoot(gold)).toThrow('Choose a range');
		log.choose(aequus20);
		log.shoot(gold);
		expect(log.current?.id).not.toBe(first?.id);
		expect(log.current?.scoring).toBe('ten-zone');
	});

	it('leaves no empty session behind when the only arrow is undone', () => {
		const log = openApp();
		log.signIn(tony);
		log.choose(aequus20);
		log.shoot(gold);
		log.undo();
		expect(log.current).toBeUndefined();
		expect(browserStore(storage).list()).toEqual([]);
	});

	it('says so when the phone cannot save, and does not show the unsaved arrow', () => {
		const error = vi.spyOn(console, 'error').mockImplementation(() => {});
		const log = openApp();
		log.signIn(tony);
		log.choose(aequus20);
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

	describe('range and distance', () => {
		const signedIn = () => {
			const log = openApp();
			log.signIn(tony);
			return log;
		};

		it('starts with Aequus, outdoors, and 20 yards', () => {
			const log = signedIn();
			expect(log.ranges).toEqual([{ id: 'aequus', name: 'Aequus', setting: 'outdoor' }]);
			expect(log.distanceAt(homeRange)).toEqual({ value: 20, unit: 'yards' });
		});

		it('is remembered if the app closes before the first arrow, and kept with the session', () => {
			signedIn().choose(aequus20);
			const log = openApp();
			expect(log.setup).toEqual(aequus20);
			log.shoot(gold);
			expect(log.finish()?.setup).toEqual(aequus20);
			expect(log.setup).toBeUndefined();
		});

		it('is chosen separately by each archer, from a shared list of ranges', () => {
			const log = signedIn();
			log.addRange('Village hall', 'indoor');
			log.choose(aequus20);
			log.signIn(becky);
			expect(log.setup).toBeUndefined();
			expect(log.ranges.map((range) => range.name)).toEqual(['Aequus', 'Village hall']);
		});

		it('does not add the same range twice', () => {
			const log = signedIn();
			const hall = log.addRange('Village hall', 'indoor');
			expect(log.addRange(' village  HALL ', 'indoor')).toEqual(hall);
			expect(log.addRange('aequus', 'outdoor')).toEqual(homeRange);
			expect(log.addRange('Aequus', 'indoor')).not.toEqual(homeRange);
			expect(openApp().ranges).toHaveLength(3);
		});

		it('keeps the name on a session after its range is removed', () => {
			const log = signedIn();
			const range = log.addRange('Village hall', 'indoor')!;
			log.choose({ range, distance: { value: 18, unit: 'metres' } });
			log.shoot(gold);
			log.removeRange(range.id);
			expect(log.ranges).toEqual([homeRange]);
			expect(log.current?.setup?.range.name).toBe('Village hall');
		});

		it('offers the last distance shot at a range', () => {
			const log = signedIn();
			log.choose({ range: homeRange, distance: { value: 30, unit: 'yards' } });
			log.shoot(gold);
			log.finish();
			expect(log.distanceAt(homeRange)).toEqual({ value: 30, unit: 'yards' });
			const hall = log.addRange('Village hall', 'indoor')!;
			expect(log.distanceAt(hall, { value: 30, unit: 'yards' })).toEqual({
				value: 20,
				unit: 'yards'
			});
		});

		it('picks the usual scoring, and corrects it with the distance', () => {
			const log = signedIn();
			log.choose(aequus20);
			log.shoot(gold);
			expect(log.current?.scoring).toBe('five-zone');
			log.choose({ range: homeRange, distance: { value: 30, unit: 'metres' } });
			expect(log.current).toMatchObject({
				scoring: 'ten-zone',
				setup: { distance: { value: 30, unit: 'metres' } }
			});
		});

		it('can be added to a session scored before the app asked, without rescoring it', () => {
			const log = signedIn();
			log.choose(aequus20);
			log.shoot(gold);
			log.setScoring('ten-zone');
			const older = { ...log.current! };
			delete older.setup;
			browserStore(storage).save(older);

			const reopened = openApp();
			expect(reopened.setup).toBeUndefined();
			reopened.choose(aequus20);
			expect(reopened.current).toMatchObject({ setup: aequus20, scoring: 'ten-zone' });
		});
	});
});
