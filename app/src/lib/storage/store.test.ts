import { beforeEach, describe, expect, it, vi } from 'vitest';
import { homeRange } from '../ranges/range.ts';
import { newArrow, newSession, recordArrow } from '../sessions/session.ts';
import { fakeStorage } from '../testing/fake-storage.ts';
import { browserStore } from './store.ts';

describe('browserStore', () => {
	let storage: Storage;
	const session = recordArrow(
		newSession(
			'tony',
			'five-zone',
			{ range: homeRange, distance: { value: 20, unit: 'yards' } },
			'session-1'
		),
		newArrow({ x: 0.1, y: -0.2 })
	);

	beforeEach(() => {
		storage = fakeStorage();
	});

	it('gives back exactly what was saved, after a restart', () => {
		browserStore(storage).save(session);
		expect(browserStore(storage).list()).toEqual([session]);
	});

	it('replaces a session saved twice instead of duplicating it', () => {
		const store = browserStore(storage);
		store.save(session);
		store.save(recordArrow(session, newArrow(null)));
		expect(store.list()).toHaveLength(1);
		expect(store.list()[0].ends.flat()).toHaveLength(2);
	});

	it('still reads sessions scored before ranges and distances were recorded', () => {
		const older = { ...session };
		delete older.setup;
		const store = browserStore(storage);
		store.save(older);
		expect(store.list()).toEqual([older]);
	});

	it('removes a session', () => {
		const store = browserStore(storage);
		store.save(session);
		store.remove(session.id);
		expect(store.list()).toEqual([]);
	});

	it.each(['not json', '{}', '{"version":2,"session":{}}', '{"version":1,"session":{"id":"a"}}'])(
		'skips an unreadable entry but keeps it: %s',
		(saved) => {
			const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
			const store = browserStore(storage);
			storage.setItem('archery.session.broken', saved);
			store.save(session);
			expect(store.list()).toEqual([session]);
			expect(storage.getItem('archery.session.broken')).toBe(saved);
			warn.mockRestore();
		}
	);

	it('ignores other data in the same browser', () => {
		storage.setItem('something-else', 'x');
		expect(browserStore(storage).list()).toEqual([]);
	});
});
