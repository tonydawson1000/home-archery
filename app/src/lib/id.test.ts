import { afterEach, describe, expect, it, vi } from 'vitest';
import { newId } from './id.ts';

afterEach(() => vi.unstubAllGlobals());

describe('newId', () => {
	it('is a version 4 UUID', () => {
		for (let i = 0; i < 100; i++) {
			expect(newId()).toMatch(
				/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/
			);
		}
	});

	it('is different every time', () => {
		expect(new Set(Array.from({ length: 1000 }, newId)).size).toBe(1000);
	});

	it('works over plain http, where browsers leave out crypto.randomUUID', () => {
		const { crypto } = globalThis;
		vi.stubGlobal('crypto', {
			getRandomValues: (bytes: Uint8Array<ArrayBuffer>) => crypto.getRandomValues(bytes)
		});
		expect(newId()).toHaveLength(36);
	});
});
