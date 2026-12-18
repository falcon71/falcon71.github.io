import {describe, expect, it} from 'vitest';
import {nestedScreen, screenIdOfFile} from './screenIds.ts';

describe('screenIdOfFile', () => {
	it('is the path below the prefix of the folder that holds the file', () => {
		expect(screenIdOfFile('../../screens/pages/apt/apt-1-ksea/screen.txt', '../../screens/')).toBe('pages/apt/apt-1-ksea');
		expect(screenIdOfFile('../../screens/nav-1/map-L.svg', '../../screens/')).toBe('nav-1');
		expect(screenIdOfFile('/x/screens/hello/nav-4/map.svg', '/x/screens/')).toBe('hello/nav-4');
	});
});

describe('nestedScreen', () => {
	it('takes a shared prefix for no nesting', () => {
		expect(nestedScreen(['pages/apt/apt-1-ksea', 'pages/apt/apt-1-ksea-cursor', 'nav-1'])).toBeNull();
	});

	it('names the screen and the screen that lies inside it', () => {
		expect(nestedScreen(['pages/nav', 'pages/nav/nav-1'])).toEqual(['pages/nav', 'pages/nav/nav-1']);
		expect(nestedScreen(['pages/nav/nav-1', 'pages/nav'])).toEqual(['pages/nav', 'pages/nav/nav-1']);
	});
});
