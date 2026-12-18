// What NAV 4's map draws, element by element. The unit plots the map into a grid of dots through two drawing contexts
// (klncore's MapDrawContext.ts) and plots the outlines of the SUA with a function of SuaOutline.ts, whose calls the setup
// file setup/suaOutline.ts hands to this module. Each outermost drawing call is one element, described in words and with the
// dots it lit, so that every element can be a field of its screen. The bookkeeping of the elements is
// shared/generator/mapFrame.ts.
import {CoordinateMapDrawContext, MapPixelContext} from '../../../vendor/kln89/klncore/src/map/MapDrawContext';
import type {PixelGrid} from '../../../vendor/kln89/klncore/src/map/PixelGrid';
import {NAV4_MAP_GRIDS} from '../../../vendor/kln89/kln89/src/controls/map/Nav4Map';
import {FrameElements, pointNamer, type MapElement, type NamedPoint} from '../../../shared/generator/mapFrame.ts';

interface LatLon {
	lat: number;
	lon: number;
}

type Describe = (name: (p: LatLon) => string, args: any[]) => string;

const geoPoints = (kind: string): Describe => (name, [from, to]) => `${kind} ${name(from)} ${name(to)}`;

// The methods of the two contexts that draw, and how a call is described: the kind, then its arguments. The words are
// those of the KLN 90B's recorder (kln90b/generator/lib/mapElements.ts) for the methods of the same name.
const GEO_DRAWING: Record<string, Describe> = {
	drawLine: geoPoints('plain'),
	drawFlightplanLine: geoPoints('line'),
	drawFlightplanArrow: geoPoints('arrow'),
	drawArc: (name, [, from, to, dashed]) => `arc ${name(from)} ${name(to)}${dashed ? ' dashed' : ''}`,
	drawArcWithArrow: (name, [, from, to]) => `arc-arrow ${name(from)} ${name(to)}`,
	drawLabel: (name, [coord, text]) => `label ${text} ${name(coord)}`,
	drawIcon: (name, [coord, text]) => `icon ${text} ${name(coord)}`,
};
// MapPixelContext's, and those of its subclasses: NAV 4's context adds drawFixedLabel, the text `ARC` at its fixed place
const PIXEL_DRAWING: Record<string, Describe> = {
	drawLine: (_, [x0, y0, x1, y1, dash]) => `plain at ${x0},${y0} ${x1},${y1}${dash ? ' dashed' : ''}`,
	drawArrow: (_, [x0, y0, x1, y1]) => `arrowhead at ${x0},${y0} ${x1},${y1}`,
	drawLabel: (_, [x, y, text]) => `label ${text} at ${x},${y}`,
	drawIcon: (_, [x, y, text]) => `icon ${text} at ${x},${y}`,
	drawFixedLabel: (_, [, , text]) => `fixed-label ${text}`,
};
// The method that starts a frame, and the methods that draw nothing of their own: helpers of the drawing calls, the
// label's reference point, the end of a frame (which NAV 4 does not call) and the painting onto the canvas
const FRAME = 'reset';
const GEO_HELPERS = ['setLabelReference', 'fill'];
const PIXEL_HELPERS = ['fill', 'paint', 'symbolLeft', 'symbolTop', 'symbolLitBox', 'stamp', 'plotLineLow', 'plotLineHigh'];

/** The grid a drawing context plots into */
function gridOf(context: object): PixelGrid {
	const pixel = (context instanceof CoordinateMapDrawContext ? (context as any).ctx : context) as MapPixelContext;
	return pixel.grid;
}

/** The grid as rows of `#` and `.`, as FrameElements reads a map */
const rowsOf = (grid: PixelGrid): string => grid.rows().join('\n');

/** The own methods of a prototype, its getters and its constructor left out */
function ownMethods(proto: object): string[] {
	return Object.getOwnPropertyNames(proto).filter(m => {
		const d = Object.getOwnPropertyDescriptor(proto, m)!;
		return m !== 'constructor' && typeof d.value === 'function';
	});
}

/** A function that plots an SUA outline into a context's grid, as plotAreaOutline of SuaOutline.ts */
type PlotOutline = (ctx: MapPixelContext, area: {name: string}, ...rest: any[]) => void;

/**
 * The global slot of the recorder that is installed, which setup/suaOutline.ts passes each SUA outline to, with the
 * original plotAreaOutline and its arguments; empty while none is
 */
export const SUA_OUTLINE_HOOK = Symbol.for('kln89-generator.sua-outline');

const hooks = globalThis as unknown as Record<symbol, ((plot: PlotOutline, args: Parameters<PlotOutline>) => void) | undefined>;

export interface MapRecorder {
	/** The elements of the frame the map of the canvas was drawn in last, with the dots that are still lit */
	elementsOf(canvas: HTMLCanvasElement): MapElement[];

	/** Stops recording; the drawing contexts draw as before. */
	stop(): void;
}

/**
 * Records the drawing calls of NAV 4's map until `stop`. The calls still draw, so the map is unchanged. A frame starts
 * when MapPixelContext's `reset` runs and belongs to the context's grid. Only the outermost call is an element: a call of
 * CoordinateMapDrawContext that draws through MapPixelContext is one element.
 *
 * Points are named after the first entry of `names` they equal to 1e-6 degrees and written as `lat,lon` with 4
 * decimals otherwise; a call of MapPixelContext gives its dot (`icon \u25A0 at 49,18`).
 * @throws Error when a drawing context has a method this module does not know, which a new kln89 may have added. The
 * prototype of a subclass of MapPixelContext is checked when its first frame starts: then the error is thrown there,
 * inside the unit's redraw, and again by every later `elementsOf`
 */
export function recordMapElements(names: NamedPoint[] = []): MapRecorder {
	if (hooks[SUA_OUTLINE_HOOK] !== undefined) throw new Error('a recorder of the map elements is installed already; stop it first');
	const name = pointNamer(names);
	const frames = new Map<PixelGrid, FrameElements>();
	const restore: (() => void)[] = [];
	const checked = new Set<object>([MapPixelContext.prototype]);
	let failure: Error | null = null;
	let depth = 0;

	/** Runs a drawing call as one element of the frame of its grid; a call before the grid's first frame is not kept */
	const record = (grid: PixelGrid, draw: () => string, call: () => unknown): unknown => {
		if (depth > 0) return call();
		depth++;
		try {
			const frame = frames.get(grid);
			if (frame === undefined) return call();
			const before = rowsOf(grid);
			const result = call();
			frame.add(draw(), before, rowsOf(grid));
			return result;
		} finally {
			depth--;
		}
	};

	const wrap = (proto: any, method: string, describe: Describe) => {
		const original = proto[method];
		proto[method] = function (this: object, ...args: any[]) {
			return record(gridOf(this), () => describe(name, args), () => original.apply(this, args));
		};
		restore.push(() => proto[method] = original);
	};

	/** Wraps the own drawing methods of a prototype; throws on an own method it does not know */
	const install = (proto: any, drawing: Record<string, Describe>, others: string[]) => {
		const unknown = ownMethods(proto).filter(m => !(m in drawing) && !others.includes(m));
		if (unknown.length > 0) {
			throw new Error(`${proto.constructor.name} has the methods ${unknown.join(', ')}, which mapElements.ts does not know; ` +
				'say there whether they draw');
		}
		for (const method of ownMethods(proto)) {
			if (method in drawing) wrap(proto, method, drawing[method]);
		}
	};

	/** Checks and wraps once the prototypes between a context's own and MapPixelContext's: a subclass's methods */
	const installSubclasses = (context: object) => {
		for (let proto = Object.getPrototypeOf(context); proto !== null && !checked.has(proto); proto = Object.getPrototypeOf(proto)) {
			checked.add(proto);
			install(proto, PIXEL_DRAWING, [...PIXEL_HELPERS, FRAME]);
		}
	};

	const stop = () => {
		for (const r of restore.splice(0).reverse()) r();
		delete hooks[SUA_OUTLINE_HOOK];
	};

	try {
		install(CoordinateMapDrawContext.prototype, GEO_DRAWING, GEO_HELPERS);
		install(MapPixelContext.prototype, PIXEL_DRAWING, [...PIXEL_HELPERS, FRAME]);
	} catch (e) {
		stop();
		throw e;
	}
	const proto = MapPixelContext.prototype as any;
	const reset = proto[FRAME];
	proto[FRAME] = function (this: MapPixelContext) {
		try {
			installSubclasses(this);
		} catch (e) {
			failure ??= e as Error;
			throw e;
		}
		reset.call(this);
		frames.set(this.grid, new FrameElements(this.grid.width, this.grid.height));
	};
	restore.push(() => proto[FRAME] = reset);

	hooks[SUA_OUTLINE_HOOK] = (plot, args) => {
		const [ctx, area] = args;
		record(ctx.grid, () => `sua ${area.name}`, () => plot(...args));
	};

	return {
		elementsOf: canvas => {
			if (failure !== null) throw failure;
			const grid = NAV4_MAP_GRIDS.get(canvas);
			const frame = grid === undefined ? undefined : frames.get(grid);
			if (grid === undefined || frame === undefined) return [];
			// The dots the unit darkened outside a drawing call, under the map's text, are no element's
			return frame.finish()
				.map(e => ({draw: e.draw, pixels: e.pixels.filter(([x, y]) => grid.isLit(x, y))}))
				.filter(e => e.pixels.length > 0);
		},
		stop,
	};
}
