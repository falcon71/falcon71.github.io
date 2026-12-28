import {defineScreen} from '../../../generator/api.ts';
import {enRouteBoot, messageOfChins5} from '../states.ts';

// FPL 0 holds YKM and CHINS as en route waypoints, and the transition YKM of CHINS5 repeats both
const BOOT = enRouteBoot(['KYKM', 'YKM', 'CHINS', 'KBFI'], 'YKM', 'CHINS');

defineScreen(import.meta.url, {
	title: 'The message page with Redundant WPTs In FPL',
	keepMessages: true,
	boot: BOOT,
	steps: u => messageOfChins5(u, BOOT.position!, 'CHINS'),
	fields: [
		{id: 'message', find: [{re: /\*Redundant WPTs In FPL/, area: 'F'}, {re: /Edit Enroute WPTs/, area: 'F'}, {re: /As Necessary/, area: 'F'}]},
	],
});
