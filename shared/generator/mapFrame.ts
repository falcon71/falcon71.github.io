// The bookkeeping of the elements of a map: what each drawing call of a frame lit, whether the elements account for the
// map, and how a point of a drawing call is named. A site's recorder of the drawing calls feeds it.

/** One drawing call of a map: its description (`icon % KSEA`) and the map pixels it lit, as [x, y] in row order. */
export interface MapElement {
	draw: string;
	pixels: [number, number][];
}

/** A place a point of a drawing call is named after when it has its coordinates. */
export interface NamedPoint {
	name: string;
	lat: number;
	lon: number;
}

const SAME_DEGREES = 1e-6;

/**
 * The name of a point: the first entry of `names` it equals to 1e-6 degrees, otherwise `lat,lon` with 4 decimals.
 */
export function pointNamer(names: NamedPoint[]): (p: {lat: number, lon: number}) => string {
	return p => {
		const found = names.find(n => Math.abs(p.lat - n.lat) < SAME_DEGREES && Math.abs(p.lon - n.lon) < SAME_DEGREES);
		return found?.name ?? `${p.lat.toFixed(4)},${p.lon.toFixed(4)}`;
	};
}

/**
 * The elements of one frame of a map, from the map pixels before and after each element. A pixel that turns on belongs
 * to the element that turned it on; a pixel that turns off is taken from whichever element owned it.
 */
export class FrameElements {
	private readonly owner: Int32Array;
	private readonly draws: string[] = [];

	/** @param width the size of the map in map pixels */
	constructor(private readonly width: number, private readonly height: number) {
		this.owner = new Int32Array(width * height).fill(-1);
	}

	/**
	 * @param before the map before the element, as rows of `#` and `.`
	 * @param after the map after it
	 */
	add(draw: string, before: string, after: string): void {
		const [was, is] = [this.pixelsOf(before), this.pixelsOf(after)];
		const index = this.draws.push(draw) - 1;
		for (let i = 0; i < is.length; i++) {
			if (was[i] === is[i]) continue;
			this.owner[i] = is[i] === '#' ? index : -1;
		}
	}

	/**
	 * The elements in drawing order. An element without pixels is not visible and left out; a description that repeats
	 * gets ` #2`, ` #3`, so that the descriptions of a map are unique.
	 */
	finish(): MapElement[] {
		const pixels: [number, number][][] = this.draws.map(() => []);
		this.owner.forEach((element, i) => {
			if (element >= 0) pixels[element].push([i % this.width, Math.floor(i / this.width)]);
		});
		const seen = new Map<string, number>();
		const elements: MapElement[] = [];
		this.draws.forEach((draw, i) => {
			if (pixels[i].length === 0) return;
			const n = (seen.get(draw) ?? 0) + 1;
			seen.set(draw, n);
			elements.push({draw: n === 1 ? draw : `${draw} #${n}`, pixels: pixels[i]});
		});
		return elements;
	}

	private pixelsOf(blocks: string): string {
		const rows = blocks.replace(/\n$/, '').split('\n');
		if (rows.length !== this.height || rows.some(row => row.length !== this.width)) {
			throw new Error(`a map read is not ${this.width} x ${this.height} pixels`);
		}
		return rows.join('');
	}
}

/** The map pixels the elements lit, as rows of `#` and `.`. */
export function blocksOf(width: number, height: number, elements: MapElement[]): string {
	const rows = Array.from({length: height}, () => Array<string>(width).fill('.'));
	for (const e of elements) for (const [x, y] of e.pixels) rows[y][x] = '#';
	return rows.map(row => row.join('')).join('\n') + '\n';
}

/**
 * Checks that the elements account for exactly the pixels of the map: a map that was drawn outside the recorded
 * calls, or cleared after its last frame, would otherwise get explanations for what it does not show.
 * @param blocks the map as rows of `#` and `.`
 * @param hidden pixels that are not compared: the ones an opaque part of the screen covers, where elements that lie
 * wholly under it were dropped
 * @throws Error naming the first pixel that differs
 */
export function checkCoverage(blocks: string, elements: MapElement[], hidden: (x: number, y: number) => boolean = () => false): void {
	const rows = blocks.replace(/\n$/, '').split('\n');
	const drawn = blocksOf(rows[0].length, rows.length, elements).replace(/\n$/, '').split('\n');
	for (let y = 0; y < rows.length; y++) {
		const x = Array.from(rows[y]).findIndex((c, i) => c !== drawn[y][i] && !hidden(i, y));
		if (x < 0) continue;
		throw new Error(rows[y][x] === '#'
			? `the map pixel ${x},${y} is lit, but no drawing call of the last frame lit it`
			: `the map pixel ${x},${y} is dark, but a drawing call of the last frame lit it`);
	}
}
