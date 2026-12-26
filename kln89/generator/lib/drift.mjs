// The derivation record: which file of one site was made from which files of the other, and the state of each at which
// they were last reconciled. A state is the git blob id of the working file as git would store it, so that a record
// made before a commit still holds after it and after a merge. Nothing here names a unit: the two site folders and
// the files that are likely pairs come from the record's "config". The only write to git is recording a blob.
import {spawnSync} from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

/** An error of the input, shown to the caller without a stack. */
export class DriftError extends Error {
}

function git(cwd, args, {input, ok = [0]} = {}) {
    const run = spawnSync('git', args, {cwd, input, maxBuffer: 256 * 1024 * 1024});
    if (run.error) throw new DriftError(`git cannot be run: ${run.error.message}`);
    if (!ok.includes(run.status)) throw new DriftError(`git ${args.join(' ')} failed: ${run.stderr.toString().trim()}`);
    return run;
}

const isFile = file => fs.statSync(file, {throwIfNoEntry: false})?.isFile() ?? false;

/** Whether the repository has the file in exactly this spelling, also where the file system ignores letter case. */
function exists(record, file) {
    const full = path.join(record.root, file);
    return isFile(full) && path.relative(record.root, fs.realpathSync.native(full)) === path.normalize(file);
}

/** The blob ids of the files, in order. With `write`, the blobs are stored, so that they can be shown later. */
function hashFiles(root, files, write = false) {
    if (files.length === 0) return [];
    const args = ['hash-object', ...(write ? ['-w'] : []), '--stdin-paths'];
    return git(root, args, {input: files.join('\n') + '\n'}).stdout.toString().trim().split('\n');
}

const hasBlob = (root, id) => git(root, ['cat-file', '-e', `${id}^{blob}`], {ok: [0, 1, 128]}).status === 0;

// ---- the record

const STATE = /^([0-9a-f]{40}|[0-9a-f]{64})$/;
const isText = value => typeof value === 'string' && value !== '';
const isRepoPath = value => isText(value) && !value.includes('\\') && !path.posix.isAbsolute(value) && !/^[A-Za-z]:/.test(value)
    && value.split('/').every(part => part !== '' && part !== '.' && part !== '..');

/** Reads and validates the record. Returns it with the repository root it belongs to. */
export function openRecord(recordArg) {
    const file = path.resolve(recordArg);
    if (!isFile(file)) throw new DriftError(`${recordArg}: there is no such record`);
    const bad = why => {
        throw new DriftError(`${recordArg}: ${why}`);
    };
    let data;
    try {
        data = JSON.parse(fs.readFileSync(file, 'utf8'));
    } catch (error) {
        bad(`is not JSON (${error.message})`);
    }
    const object = (value, where, keys) => {
        if (value === null || typeof value !== 'object' || Array.isArray(value)) bad(`${where} must be an object`);
        const unknown = Object.keys(value).find(key => !keys.includes(key));
        if (unknown !== undefined) bad(`${where} has the unknown field "${unknown}"`);
    };
    object(data, 'the record', ['config', 'files']);
    object(data.config, '"config"', ['site', 'sourceSite', 'pairable']);
    for (const key of ['site', 'sourceSite']) {
        if (!isRepoPath(data.config[key])) bad(`"config.${key}" must be a folder, relative to the repository root with "/"`);
    }
    if (!Array.isArray(data.config.pairable) || !data.config.pairable.every(isText)) bad('"config.pairable" must be a list of patterns');
    if (!Array.isArray(data.files)) bad('"files" must be a list');

    const pathAndState = (value, where) => {
        if (!isRepoPath(value.file)) bad(`${where}: "file" must be a path relative to the repository root with "/"`);
        if (typeof value.state !== 'string' || !STATE.test(value.state)) bad(`${where}: "state" must be a git blob id`);
    };
    const seen = new Set();
    data.files.forEach((entry, i) => {
        object(entry, `entry ${i + 1}`, ['file', 'state', 'sources']);
        const where = isText(entry.file) ? `the entry of ${entry.file}` : `entry ${i + 1}`;
        pathAndState(entry, where);
        if (seen.has(entry.file)) bad(`${entry.file} has more than one entry`);
        seen.add(entry.file);
        if (!Array.isArray(entry.sources) || entry.sources.length === 0) bad(`${where}: "sources" must be a list that is not empty`);
        const sources = new Set();
        for (const source of entry.sources) {
            object(source, `${where}: a source`, ['file', 'state', 'part']);
            pathAndState(source, `${where}: a source`);
            if (source.part !== undefined && !isText(source.part)) bad(`${where}: "part" must be a text`);
            if (source.file === entry.file) bad(`${where}: the file is its own source`);
            if (sources.has(source.file)) bad(`${where}: names the source ${source.file} twice`);
            sources.add(source.file);
        }
    });

    const top = git(path.dirname(file), ['rev-parse', '--show-toplevel']).stdout.toString().trim();
    return {name: recordArg, file, root: fs.realpathSync.native(top), config: data.config, files: data.files};
}

const byFile = (a, b) => a.file < b.file ? -1 : a.file > b.file ? 1 : 0;

function writeRecord(record) {
    const files = [...record.files].sort(byFile).map(entry => ({
        file: entry.file,
        state: entry.state,
        sources: entry.sources.map(({file, state, part}) => ({file, state, ...(part ? {part} : {})})),
    }));
    fs.writeFileSync(record.file, JSON.stringify({config: record.config, files}, null, 4) + '\n');
}

// ---- recording

/**
 * The repository path of a file given by the user, relative to one of `bases` (the first that has it) or absolute, in the
 * spelling of the file system, so that one file cannot be recorded under two names.
 */
export function repoPath(record, arg, bases) {
    const found = [...bases, record.root].map(base => path.resolve(base, arg)).find(isFile);
    if (!found) throw new DriftError(`${arg}: there is no such file`);
    const relative = path.relative(record.root, fs.realpathSync.native(found));
    if (relative.startsWith('..') || path.isAbsolute(relative)) throw new DriftError(`${arg}: is not inside the repository`);
    return relative.split(path.sep).join('/');
}

/**
 * Writes or renews the entry of a file. `sources` is a list of {file, part?}; an empty list renews the entry with the
 * sources it has. A source named again without a part keeps its part; an empty part removes it.
 * Recording accepts what changed, so it returns what that was: `file` and each of `sources` with `was`, the state
 * recorded before if it is another one, or null for a source new in an existing entry; and `dropped`, the sources the
 * entry no longer has, each with the `status` it had.
 */
export function recordFile(record, fileArg, sourceArgs, bases) {
    const file = repoPath(record, fileArg, bases);
    const old = record.files.find(entry => entry.file === file);
    let sources;
    if (sourceArgs.length === 0) {
        if (!old) throw new DriftError(`${file}: is not in the record yet; name its sources`);
        const gone = old.sources.find(source => !exists(record, source.file));
        if (gone) throw new DriftError(`${gone.file}: there is no such file; name the sources of ${file} anew`);
        sources = old.sources.map(({file, part}) => ({file, part}));
    } else {
        sources = sourceArgs.map(({file: arg, part}) => {
            const source = repoPath(record, arg, bases);
            return {file: source, part: part ?? old?.sources.find(s => s.file === source)?.part};
        });
    }
    if (sources.some(source => source.file === file)) throw new DriftError(`${file}: a file cannot be its own source`);
    const twice = sources.find((source, i) => sources.findIndex(s => s.file === source.file) !== i);
    if (twice) throw new DriftError(`${twice.file}: is named twice as a source`);
    checkSides(record, file, sources.map(s => s.file));

    const [state, ...states] = hashFiles(record.root, [file, ...sources.map(s => s.file)], true);
    const entry = {file, state, sources: sources.map((s, i) => ({file: s.file, state: states[i], ...(s.part ? {part: s.part} : {})}))};
    record.files = [...record.files.filter(e => e.file !== file), entry];
    writeRecord(record);
    if (!old) return {file: entry, sources: entry.sources, dropped: []};
    const moved = (side, before) => ({...side, was: !before ? null : before.state !== side.state ? before.state : undefined});
    const gone = old.sources.filter(s => !sources.some(n => n.file === s.file));
    const present = gone.filter(s => exists(record, s.file)).map(s => s.file);
    const now = new Map(hashFiles(record.root, present, true).map((id, i) => [present[i], id]));
    return {
        file: moved(entry, old),
        sources: entry.sources.map(source => moved(source, old.sources.find(s => s.file === source.file))),
        dropped: gone.map(s => ({
            ...s, now: now.get(s.file),
            status: !now.has(s.file) ? 'missing' : now.get(s.file) === s.state ? 'same' : 'changed',
        })),
    };
}

/** An entry is a file of the one site made from files of the other. */
function checkSides(record, file, sources) {
    const {site, sourceSite} = record.config;
    if (!file.startsWith(site + '/')) throw new DriftError(`${file}: a recorded file must be below ${site}/`);
    const wrong = sources.find(source => !source.startsWith(sourceSite + '/'));
    if (wrong) throw new DriftError(`${wrong}: a source must be below ${sourceSite}/`);
}

/**
 * Renames a path in the record, as a file or as a source, and keeps states and parts, so that the next check shows what
 * changed with the rename. Returns the old and the new repository path.
 */
export function movePath(record, oldArg, newArg, bases) {
    const paths = new Set(record.files.flatMap(entry => [entry.file, ...entry.sources.map(s => s.file)]));
    const from = [...bases, record.root]
        .map(base => path.relative(record.root, path.resolve(base, oldArg)).split(path.sep).join('/'))
        .find(candidate => paths.has(candidate));
    if (!from) throw new DriftError(`${oldArg}: is not in the record`);
    if (exists(record, from)) throw new DriftError(`${from}: is still there; only a path that is gone is moved`);
    const to = repoPath(record, newArg, bases);
    const rename = side => side.file === from ? {...side, file: to} : side;
    record.files = record.files.map(entry => {
        if (entry.file !== from && !entry.sources.some(s => s.file === from)) return entry;
        if (entry.file === from && record.files.some(e => e.file === to)) throw new DriftError(`${to}: already has an entry`);
        const moved = {...rename(entry), sources: entry.sources.map(rename)};
        const sources = moved.sources.map(s => s.file);
        if (new Set(sources).size !== sources.length) throw new DriftError(`${to}: is named twice as a source`);
        checkSides(record, moved.file, sources);
        return moved;
    });
    writeRecord(record);
    return {from, to};
}

// ---- checking

/**
 * The present state of every side of every entry: each entry with `side` for the file and `sources` for its sources,
 * a side being {file, part?, recorded, status} with status 'same', 'changed' or 'missing', and `lost` on a changed side
 * whose recorded blob is not in the object store.
 */
export function checkRecord(record) {
    const all = record.files.flatMap(entry => [entry.file, ...entry.sources.map(s => s.file)]);
    const present = [...new Set(all)].filter(file => exists(record, file));
    const now = new Map(hashFiles(record.root, present).map((state, i) => [present[i], state]));
    const side = ({file, state, part}) => {
        const status = !now.has(file) ? 'missing' : now.get(file) === state ? 'same' : 'changed';
        return {file, part, recorded: state, status, lost: status === 'changed' && !hasBlob(record.root, state)};
    };
    return record.files.map(entry => ({side: side(entry), sources: entry.sources.map(side)}));
}

/** A pattern of the config: `*` stands for part of a name, `**` followed by `/` for any folders. */
function pattern(glob) {
    const regex = glob.split(/(\*\*\/|\*)/).map(piece => piece === '**/' ? '(?:[^/]+/)*'
        : piece === '*' ? '[^/]*' : piece.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('');
    return new RegExp(`^${regex}$`);
}

function walk(dir, prefix = '') {
    if (!fs.existsSync(dir)) return [];
    return fs.readdirSync(dir, {withFileTypes: true}).flatMap(entry => {
        if (entry.name === 'node_modules' || entry.name.startsWith('.')) return [];
        const relative = prefix + entry.name;
        return entry.isDirectory() ? walk(path.join(dir, entry.name), relative + '/') : [relative];
    });
}

/** The files that have the same path below both site folders, match the config's patterns and have no entry. */
export function unrecorded(record) {
    const {site, sourceSite, pairable} = record.config;
    const patterns = pairable.map(pattern);
    const recorded = new Set(record.files.map(entry => entry.file));
    return walk(path.join(record.root, site))
        .filter(relative => patterns.some(p => p.test(relative)))
        .filter(relative => isFile(path.join(record.root, sourceSite, relative)) && !recorded.has(`${site}/${relative}`))
        .sort()
        .map(relative => ({file: `${site}/${relative}`, source: `${sourceSite}/${relative}`}));
}

// ---- differences

const lf = buffer => Buffer.from(buffer.toString('latin1').replace(/\r\n/g, '\n'), 'latin1');

export const workingText = (record, file) => fs.readFileSync(path.join(record.root, file));

export const recordedText = (record, state) => git(record.root, ['cat-file', 'blob', state]).stdout;

// What of a line's white space a reader of the page may see: indent, trailing space and runs of spaces
const spacing = line => JSON.stringify([line.trim() === '', /^\s*/.exec(line)[0], /\s*$/.exec(line)[0], line.trim().match(/\s{2,}/g)]);

/**
 * The changed lines of those places of a line diff (without context) whose change of white space a word diff would
 * leave unmarked: paired lines that are spaced differently, lines joined or split, and blank lines added or removed.
 */
function hiddenSpace(lineDiff) {
    return lineDiff.split(/^@@.*\n/m).slice(1).flatMap(block => {
        const lines = block.split('\n').filter(line => /^[-+]/.test(line));
        const removed = lines.filter(line => line[0] === '-').map(line => line.slice(1));
        const added = lines.filter(line => line[0] === '+').map(line => line.slice(1));
        const hidden = removed.length === added.length ? removed.some((line, i) => spacing(line) !== spacing(added[i]))
            : (removed.length > 0 && added.length > 0)
            // Only added or only removed: between two blank lines, its neighbors are joined or parted
            || [lines[0], lines.at(-1)].every(line => line.slice(1).trim() === '');
        return hidden ? lines : [];
    });
}

/**
 * The word-level difference of two texts, without git's file header: `[-removed-]{+added+}`, or colors. A word diff
 * does not show white space, so changes of it come as lines: the whole diff when nothing else changed, and after the
 * word diff otherwise. Empty when the texts differ at most in their line endings.
 */
export function difference(before, after, color = false) {
    before = lf(before);
    after = lf(after);
    if (before.equals(after)) return '';
    const spaceOnly = before.toString().replace(/\s+/g, ' ').trim() === after.toString().replace(/\s+/g, ' ').trim();
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'drift-'));
    try {
        fs.writeFileSync(path.join(dir, 'before'), before);
        fs.writeFileSync(path.join(dir, 'after'), after);
        const diff = (...options) => {
            const args = ['-c', 'core.autocrlf=false', 'diff', '--no-index', '--no-ext-diff', '--no-textconv', ...options,
                '--', 'before', 'after'];
            const out = git(dir, args, {ok: [0, 1]}).stdout.toString();
            const hunk = out.search(/^(\x1b\[[0-9;]*m)*@@/m);
            return hunk < 0 ? out : out.slice(hunk);
        };
        const colors = color ? '--color=always' : '--no-color';
        if (spaceOnly) return diff(colors);
        const words = diff(colors, `--word-diff=${color ? 'color' : 'plain'}`);
        const lines = hiddenSpace(diff('--no-color', '-U0'));
        if (lines.length === 0) return words;
        const paint = line => color ? `\x1b[${line[0] === '-' ? 31 : 32}m${line}\x1b[m` : line;
        return `${words}White space changed too; as lines:\n${lines.map(paint).join('\n')}\n`;
    } finally {
        fs.rmSync(dir, {recursive: true, force: true});
    }
}
