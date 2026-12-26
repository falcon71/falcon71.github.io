// The LVars of the unit, from the function that builds their names from the prefix of panel.xml:
//   export function lvarNames(prefix: string) {
//       return {
//           POWER: `L:${prefix}Power`,
//       } as const;
//   }
// The names are listed under the default prefix, a constant of the same file. A member in any other form stops the
// extraction (fail rather than drop); the rest of the file is scanned like every other (sites.mjs).
//
// What the comments say is never copied. Of them only one fact is read, the word "deprecated" in the comment of a member.

/**
 * @param {import("./project.mjs").Project} project
 * @param {{file: string, function: string, defaultPrefix: string}} config The file, and the names of the function and of
 * the constant with the default prefix
 * @returns {{constant: string, name: string, deprecated: boolean}[]} In file order; `constant` is the member that holds it
 */
export function extractLVars(project, config) {
    const {ts, at} = project;
    const file = project.file(config.file);
    const unknown = (node) => new Error(`${at(node)}: ${node.getText().split("\n")[0]} is in a form this extraction does not know`);

    const prefixNode = project.declaration(file, config.defaultPrefix);
    if (prefixNode === null || !ts.isStringLiteral(prefixNode)) {
        throw new Error(`${config.file}: ${config.defaultPrefix}, the default prefix of the LVars, is no string constant`);
    }
    const prefix = prefixNode.text;

    const build = project.declaration(file, config.function);
    if (build === null || !ts.isFunctionDeclaration(build)) {
        throw new Error(`${config.file}: no function ${config.function} found`);
    }
    const [parameter] = build.parameters;
    const [statement] = build.body.statements;
    if (statement === undefined || !ts.isReturnStatement(statement) || statement.expression === undefined) throw unknown(build);
    const list = ts.isAsExpression(statement.expression) ? statement.expression.expression : statement.expression;
    if (!ts.isObjectLiteralExpression(list)) throw unknown(statement);

    const names = new Set();
    const constants = new Set();
    const lvars = list.properties.map(member => {
        if (!ts.isPropertyAssignment(member) || !ts.isIdentifier(member.name)) throw unknown(member);
        const template = member.initializer;
        if (!ts.isTemplateExpression(template) || template.head.text !== "L:" || template.templateSpans.length !== 1
            || template.templateSpans[0].expression.getText() !== parameter?.name.getText()
            || !/^[A-Za-z0-9_]+$/.test(template.templateSpans[0].literal.text)) {
            throw unknown(member);
        }
        const constant = member.name.text;
        const name = `L:${prefix}${template.templateSpans[0].literal.text}`;
        if (names.has(name) || constants.has(constant)) throw new Error(`${at(member)}: ${constant} (${name}) is declared twice`);
        names.add(name);
        constants.add(constant);
        // Its own comments: above it, or behind it on the same line
        const text = file.text;
        const comments = [
            ...(ts.getLeadingCommentRanges(text, member.getFullStart()) ?? []),
            ...(ts.getTrailingCommentRanges(text, text[member.end] === "," ? member.end + 1 : member.end) ?? []),
        ].map(range => text.slice(range.pos, range.end));
        return {constant, name, deprecated: comments.some(comment => /\bdeprecated\b/i.test(comment))};
    });
    if (lvars.length === 0) throw new Error(`${config.file}: no LVars found`);
    return lvars;
}
