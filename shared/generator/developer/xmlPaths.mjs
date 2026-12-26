// A small reader for the element structure of a panel.xml text, for the sample's keys and for the name check. It is no
// XML parser: it knows tags, comments and nothing else, which is all that file needs.

/**
 * @param {string} text
 * @returns {{path: string[], leaf: boolean, line: number}[]} Every element with the names of its ancestors and its own,
 * in document order. `leaf` is true for an element with no child elements.
 */
export function xmlElements(text) {
    // Comments go, their line breaks stay, so that the line numbers hold
    const stripped = text.replace(/<!--[\s\S]*?-->/g, c => c.replace(/[^\n]/g, ""));
    const elements = [];
    const stack = [];
    const tag = /<(\/?)([A-Za-z_][\w.-]*)([^>]*?)(\/?)>/g;
    let m;
    while ((m = tag.exec(stripped)) !== null) {
        const [, closing, name, , selfClosing] = m;
        const line = stripped.slice(0, m.index).split("\n").length;
        if (closing) {
            const open = stack.pop();
            if (open === undefined || open.name !== name) {
                throw new Error(`line ${line}: </${name}> closes ${open === undefined ? "nothing" : `<${open.name}>`}`);
            }
            continue;
        }
        if (stack.length > 0) {
            stack[stack.length - 1].element.leaf = false;
        }
        const element = {path: [...stack.map(s => s.name), name], leaf: true, line};
        elements.push(element);
        if (!selfClosing) {
            stack.push({name, element});
        }
    }
    if (stack.length > 0) {
        throw new Error(`<${stack[stack.length - 1].name}> is never closed`);
    }
    return elements;
}

/**
 * The path of an element inside the `Instrument` element, or null for an element outside it (`PlaneHTMLConfig`,
 * `Instrument` itself).
 * @param {string[]} path
 * @returns {string[] | null}
 */
export function pathInInstrument(path) {
    const at = path.indexOf("Instrument");
    return at < 0 || at === path.length - 1 ? null : path.slice(at + 1);
}
