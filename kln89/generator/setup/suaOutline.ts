// NAV 4 plots the outline of an SUA with plotAreaOutline, a function of SuaOutline.ts and no method of a drawing
// context, so the recorder of the map elements cannot wrap it. This setup file puts a function in its place that passes
// each call to the recorder that is installed (lib/mapElements.ts), which records it as the element
// `sua <name of the area>`, and calls the original only while none is. vi.mock is hoisted and must stand in a setup file
// or a test file, which is why this is one. The recorder is reached through a global slot, not an import: the factory
// runs while Nav4Map.tsx, which lib/mapElements.ts imports, is being loaded.
import {vi} from 'vitest';

vi.mock('../../../vendor/kln89/kln89/src/controls/map/SuaOutline', async importOriginal => {
	const original = await importOriginal<typeof import('../../../vendor/kln89/kln89/src/controls/map/SuaOutline')>();
	// The same key as SUA_OUTLINE_HOOK of lib/mapElements.ts
	const hook = Symbol.for('kln89-generator.sua-outline');
	return {
		...original,
		plotAreaOutline: (...args: Parameters<typeof original.plotAreaOutline>) => {
			const recorder = (globalThis as any)[hook] as ((plot: typeof original.plotAreaOutline, a: typeof args) => void) | undefined;
			if (recorder === undefined) {
				original.plotAreaOutline(...args);
			} else {
				recorder(original.plotAreaOutline, args);
			}
		},
	};
});
