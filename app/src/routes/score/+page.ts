import { redirect } from '@sveltejs/kit';
import { resolve } from '$app/paths';
import { log } from '#lib/log.ts';

export const load = () => {
	if (!log.archer) redirect(307, resolve('/'));
	if (!log.current && !log.setup) redirect(307, resolve('/start'));
};
