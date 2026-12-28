import {defineScreen, place, wait} from '../../../generator/api.ts';
import {typeMagvar} from '../../shared/magvar-entry.ts';

defineScreen(import.meta.url, {
	title: 'The message page with User-Defined Mag Var',
	keepMessages: true,
	boot: {position: place('KSEA')},
	steps: async u => {
		await typeMagvar(u);
		u.panel.ent();
		await wait(2000);
		u.panel.msg();
		await u.ticks();
	},
	fields: [
		{id: 'message', find: [{re: /\*Nav Data Referenced To/, area: 'F'}, {re: /User-Defined Mag Var/, area: 'F'}]},
	],
});
