// The fields of the status column, which every screen of the page area shows. The explanations are in the fields.mdx of
// each screen.
import type {FieldDef} from '../../generator/api.ts';

/** The first line: the distance to the active waypoint */
export const DIS: FieldDef = {id: 'dis', find: {area: 'S', row: 0}};
/** The second line on a page that does not show the active waypoint itself: its identifier */
export const ACTIVE: FieldDef = {id: 'active', find: {area: 'S', row: 1}};
/** The second line on a page that shows the active waypoint: the groundspeed */
export const GS: FieldDef = {id: 'gs', find: {area: 'S', row: 1}};
/** The two cells of the enter prompt and the message prompt, blank without one */
export const PROMPT: FieldDef = {id: 'prompt', find: {area: 'S', row: 2, from: 0, to: 2}};
export const MODE: FieldDef = {id: 'mode', find: {area: 'S', row: 2, from: 3, to: 6}};
/** The last line: the page identification, or the CRSR annunciation while the cursor is on */
export const PAGE: FieldDef = {id: 'page', find: {area: 'S', row: 3}};
export const CRSR: FieldDef = {id: 'crsr', find: {re: /\*CRSR\*/, area: 'S', row: 3}};
