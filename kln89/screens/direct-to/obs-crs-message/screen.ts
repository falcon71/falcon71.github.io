import {defineScreen} from '../../../generator/api.ts';
import {coreSimEnv} from '../../../../vendor/kln89/klncore/testing/sim/install';
import {typeIdent} from '../../../../vendor/kln89/kln89/test/harness/identEntry';
import {BOOT, fly} from '../../shared/kpdx-ksea.ts';
import {DIS, GS, PAGE} from '../../shared/status-column.ts';

defineScreen(import.meta.url, {
	title: 'The course to set after a direct-to in OBS mode',
	// The unit reads the course of the external indicator, the default of the harness
	boot: BOOT,
	steps: async u => {
		await fly(u);
		u.panel.obs();
		// The indicator stands well off the course of the direct path that follows
		coreSimEnv().sim.set('Nav OBS:1', 'degrees', 320);
		await u.ticks(8);
		u.panel.directTo();
		await u.ticks();
		await typeIdent(u, 'KBFI', 2, 11);
		u.panel.ent();
		await u.ticks(4);
		u.panel.ent();
		await u.ticks(4);
	},
	fields: [
		{id: 'message', find: [{re: /\S+CRS/, area: 'S', row: 2}, {re: /\d+\u00B0/, area: 'S', row: 3}]},
		{id: 'arrow', find: {re: /\u25B6/, area: 'P', row: 0}},
		{id: 'to', find: {re: /KBFI/, area: 'P', row: 0}},
		{id: 'cdi', find: {area: 'P', row: 1}},
		{id: 'tk', find: {re: /(?<= )TK \d+\u00B0/, area: 'P'}},
		{id: 'brg', find: {re: />\d+\u00B0To/, area: 'P'}},
		{id: 'ete', find: {re: /\d*:\d\d/, area: 'P', row: 3}},
		DIS,
		GS,
	],
});
