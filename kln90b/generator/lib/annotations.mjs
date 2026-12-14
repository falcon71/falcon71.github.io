// The annotations file: what the code does not say by itself (meaning, unit, range, sign, dependencies), written by hand
// and keyed by name. It is checked against the generated lists both ways, which is how a changed, new, renamed or
// removed name is noticed after a pin move.
//
// Layout: { "<section>": { "<name>": { "meaning": "...", ... } } } with the sections of SECTIONS and the fields of FIELDS.
// An entry whose "meaning" is empty is allowed and counted as not annotated yet.

export const SECTIONS = ["hEvents", "lvars", "simVars", "kEvents", "panelKeys"];

/** The text fields of an entry. `replacement` is for a deprecated name. */
export const FIELDS = ["meaning", "unit", "values", "sign", "requires", "notes", "replacement"];

const SKELETON_FIELDS = {
    hEvents: ["meaning"],
    lvars: ["meaning", "unit", "values", "sign"],
    simVars: ["meaning", "unit", "values", "sign"],
    kEvents: ["meaning", "unit", "values", "sign"],
    panelKeys: ["meaning", "values", "requires"],
};

/**
 * The names of each section: H events without prefix, LVars and K events as written, SimVars the unit writes or reads
 * (one entry whichever way), panel.xml keys by path.
 * @param {ReturnType<typeof import("./developerLists.mjs").buildLists>["lists"]} lists
 * @returns {Record<string, string[]>}
 */
export function generatedNames(lists) {
    const simVars = [...new Set([...lists.simVarsWritten, ...lists.simVarsRead].map(e => e.name))].sort();
    return {
        hEvents: lists.hEvents.map(e => e.name),
        lvars: lists.lvars.map(e => e.name),
        simVars,
        kEvents: lists.kEvents.map(e => e.name),
        panelKeys: lists.panelKeys.map(e => e.path),
    };
}

/**
 * @param {ReturnType<typeof generatedNames>} names
 * @param {any} annotations The parsed annotations file
 * @returns {{errors: string[], unannotated: {section: string, name: string}[]}}
 */
export function checkAnnotations(names, annotations) {
    const errors = [];
    const unannotated = [];
    if (annotations === null || typeof annotations !== "object" || Array.isArray(annotations)) {
        return {errors: ["The annotations file is no object of sections"], unannotated};
    }
    for (const section of Object.keys(annotations)) {
        if (!SECTIONS.includes(section)) {
            errors.push(`annotations: "${section}" is no section (${SECTIONS.join(", ")})`);
        }
    }
    for (const section of SECTIONS) {
        const entries = annotations[section] ?? {};
        const generated = new Set(names[section]);
        for (const name of names[section]) {
            if (!(name in entries)) {
                errors.push(`annotations.${section}: no entry for the generated name "${name}" (npm run developer-lists -- --add-annotations adds an empty one)`);
            }
        }
        for (const [name, entry] of Object.entries(entries)) {
            if (!generated.has(name)) {
                errors.push(`annotations.${section}: the entry "${name}" names nothing generated (renamed or removed in kln90b? remove or rename the entry)`);
                continue;
            }
            if (entry === null || typeof entry !== "object" || Array.isArray(entry)) {
                errors.push(`annotations.${section}.${name}: the entry is no object`);
                continue;
            }
            for (const [field, value] of Object.entries(entry)) {
                if (!FIELDS.includes(field)) errors.push(`annotations.${section}.${name}: "${field}" is no field (${FIELDS.join(", ")})`);
                else if (typeof value !== "string") errors.push(`annotations.${section}.${name}.${field}: not a string`);
            }
            if (typeof entry.meaning !== "string" || entry.meaning.trim() === "") {
                unannotated.push({section, name});
            }
        }
    }
    return {errors, unannotated};
}

/**
 * The annotations with an empty entry for every generated name that has none. Existing entries are kept as they are, each
 * section in the order of the generated names; entries of no generated name stay at the end, for the check to report.
 * A deprecated LVar's entry gets the field `replacement`.
 * @param {ReturnType<typeof generatedNames>} names
 * @param {any} annotations
 * @param {string[]} deprecated The deprecated LVars
 */
export function addMissingEntries(names, annotations, deprecated) {
    const result = {};
    for (const section of SECTIONS) {
        const existing = annotations?.[section] ?? {};
        const section_ = {};
        for (const name of names[section]) {
            if (name in existing) {
                section_[name] = existing[name];
            } else {
                const fields = [...SKELETON_FIELDS[section], ...(section === "lvars" && deprecated.includes(name) ? ["replacement"] : [])];
                section_[name] = Object.fromEntries(fields.map(f => [f, ""]));
            }
        }
        for (const name of Object.keys(existing)) {
            if (!(name in section_)) section_[name] = existing[name];
        }
        result[section] = section_;
    }
    for (const section of Object.keys(annotations ?? {})) {
        if (!SECTIONS.includes(section)) result[section] = annotations[section];
    }
    return result;
}
