// The LVars of kln90b's LVars.ts. The file has one fixed form, line by line: a blank line, a comment line, or
//   export const LVAR_NAME = "L:KLN90B_Name"; // optional trailing comment
// Any other line stops the extraction (fail rather than drop).
//
// What the comments say is never copied. Of them only one fact is read, the word "deprecated", which marks the LVar
// whose comment block directly above it, or whose trailing comment, contains it. The replacement of a deprecated LVar is
// written in the annotations file by hand.

const DECLARATION = /^export const (LVAR_[A-Z0-9_]+) = "(L:KLN90B_[A-Za-z0-9_]+)";\s*(\/\/.*)?$/;

/**
 * @param {string} text The content of LVars.ts
 * @param {string} [where] Named in the error messages
 * @returns {{constant: string, name: string, deprecated: boolean}[]} In file order.
 */
export function extractLVars(text, where = "LVars.ts") {
    const lvars = [];
    const names = new Set();
    const constants = new Set();
    let block = [];            // the comment lines directly above the next line
    let previous = null;       // the declaration on the line above the current one, and whether its leading block says deprecated
    text.split(/\r?\n/).forEach((raw, index) => {
        const line = raw.trim();
        const at = `${where}:${index + 1}`;
        if (line === "") {
            block = [];
            previous = null;
            return;
        }
        if (line.startsWith("//")) {
            block.push(line);
            previous = null;
            return;
        }
        const m = DECLARATION.exec(line);
        if (m === null) {
            throw new Error(`${at}: a line in a form this extraction does not know: ${line}`);
        }
        const [, constant, name, trailing] = m;
        if (names.has(name) || constants.has(constant)) {
            throw new Error(`${at}: ${name} is declared twice`);
        }
        names.add(name);
        constants.add(constant);
        const leading = block.length > 0 ? block.join("\n") : "";
        // A comment block above two declarations in a row covers both; which one is deprecated is then not for a script to say
        if (previous !== null && previous.deprecatedBlock) {
            throw new Error(`${at}: ${name} follows ${previous.name} directly, under a comment block that says "deprecated". Which of the two it means is not decidable; separate them with a blank line or a comment of their own`);
        }
        const deprecatedHere = /\bdeprecated\b/i.test(leading) || /\bdeprecated\b/i.test(trailing ?? "");
        lvars.push({constant, name, deprecated: deprecatedHere});
        previous = {name, deprecatedBlock: block.length > 0 && /\bdeprecated\b/i.test(leading)};
        block = [];
    });
    if (lvars.length === 0) {
        throw new Error(`${where}: no LVars found`);
    }
    return lvars;
}
