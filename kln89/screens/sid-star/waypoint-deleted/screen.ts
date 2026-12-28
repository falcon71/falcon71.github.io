import {defineScreen} from '../../../generator/api.ts';
import {enRouteBoot, messageOfChins5} from '../states.ts';

// FPL 0 holds YKM right in front of KBFI, where CHINS5 goes, and the transition YKM begins there
const BOOT = enRouteBoot(['KPDX', 'YKM', 'KBFI'], 'KPDX', 'YKM');

defineScreen(import.meta.url, {
	title: 'The message page with YKM Deleted From FPL 0',
	keepMessages: true,
	boot: BOOT,
	steps: u => messageOfChins5(u, BOOT.position!, 'YKM'),
	fields: [
		{id: 'message', find: [{re: /\*YKM +Deleted/, area: 'F'}, {re: /From FPL 0/, area: 'F'}]},
	],
});
