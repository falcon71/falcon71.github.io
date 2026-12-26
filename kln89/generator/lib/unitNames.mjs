// What the names of the unit's events and LVars start with. The unit still answers to the names of the KLN 90B; when it gets
// names of its own, PREFIX is the one value that changes here.
export const PREFIX = "KLN90B_";

/** The prefixes a name on a page may have: the unit's own, and those a writer may take for it. The name check looks at all. */
const PREFIXES = ["KLN90B_", "KLN89_", "KLN89B_"];

export const OTHER_PREFIXES = PREFIXES.filter(prefix => prefix !== PREFIX);
