import { browserArcher } from './archers.ts';
import { SessionLog } from './sessions/log.svelte.ts';
import { browserSetups } from './storage/setups.ts';
import { browserStore } from './storage/store.ts';

/** The app's one session log, kept on this phone. This is where a synced store would be plugged in. */
export const log = new SessionLog(
	browserStore(localStorage),
	browserArcher(localStorage),
	browserSetups(localStorage)
);
