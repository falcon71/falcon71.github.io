import {expect, it} from 'vitest';
import {poweredUnit} from '../../../vendor/kln89/kln89/test/harness/pages';

it('boots the unit at NAV 1 with its page bar under NAV', async () => {
	const {unit} = await poweredUnit();
	expect(unit.screen.text()[3].slice(0, 6)).toBe('NAV 1 ');
	expect(unit.screen.pageBarColumn()).toBe(91);
});
