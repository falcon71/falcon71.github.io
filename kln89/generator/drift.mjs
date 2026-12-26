// The drift check between a manual and the manual it was made from (lib/drift.mjs, README.md). The first argument is
// the derivation record. Exit code 1 when it could not run right, 0 otherwise, whatever it found.
import {parseArgs} from 'node:util';
import {
    checkRecord, difference, DriftError, movePath, openRecord, recordedText, recordFile, repoPath, unrecorded, workingText,
} from './lib/drift.mjs';

const USAGE = `usage: drift.mjs <record> [--list] [--color]
       drift.mjs <record> compare <file> [--color]
       drift.mjs <record> record <file> [<source> [--part <text>]]...
       drift.mjs <record> move <old path> <new path>`;

let color = Boolean(process.stdout.isTTY) && !process.env.NO_COLOR;
// A reader that closes the pipe, such as a pager, is no failure
process.stdout.on('error', error => {
    if (error.code !== 'EPIPE') throw error;
});
const print = (text = '') => process.stdout.write(text + '\n');
const fail = text => {
    process.stderr.write(text + '\n');
    process.exitCode = 1;
};
// npm runs a script in the package folder and names the folder it was called from in INIT_CWD
const bases = [process.env.INIT_CWD, process.cwd()].filter(Boolean);

const named = source => source.part ? `${source.file} (part: ${source.part})` : source.file;

/** What to do about a file of the record that is not there. */
function missingAdvice(record, entry) {
    const lines = [];
    if (entry.side.status === 'missing') {
        lines.push(`    MISSING: ${entry.side.file}`,
            `        If it was renamed: npm run drift -- move ${entry.side.file} <new path>`,
            `        If it was deleted, delete the entry from ${record.name}.`);
    }
    for (const source of entry.sources.filter(s => s.status === 'missing')) {
        lines.push(`    MISSING: ${source.file}`,
            `        If it was renamed or moved: npm run drift -- move ${source.file} <new path>`,
            `        If it was removed, name the sources that are left, or delete the entry from ${record.name}.`);
    }
    return lines;
}

function showChange(record, file, side) {
    print();
    print(`  --- ${side.file} since the record`);
    if (side.lost) {
        print(`  The recorded content (blob ${side.recorded}) is not in this repository, so the change cannot be shown:`);
        print('  a shallow clone, git removed it because it was never committed, or the file was');
        print('  recorded and then edited again before the commit.');
        print(`  Compare the sides (npm run drift -- compare ${file}), look at git log -p -- ${side.file}, then record again.`);
    } else {
        const diff = difference(recordedText(record, side.recorded), workingText(record, side.file), color);
        print(diff.trimEnd() || 'Only the line endings differ.');
    }
}

function list(record, diffs) {
    const entries = checkRecord(record);
    const drifted = entries.filter(e => [e.side, ...e.sources].some(s => s.status !== 'same'));
    if (record.files.length === 0) print('The record has no entries yet.');
    else if (drifted.length === 0) print('Nothing drifted: every recorded pair is as it was reconciled.');
    else {
        print('Changed since the record:');
        if (diffs) print('In the changes, [-text-] was removed and {+text+} was added (in a terminal: colors).');
    }

    for (const entry of drifted) {
        print();
        print(entry.side.file);
        for (const source of entry.sources) {
            const changed = [entry.side.status === 'changed' && 'the file', source.status === 'changed' && 'the source'].filter(Boolean);
            const missing = entry.side.status === 'missing' || source.status === 'missing';
            if (changed.length === 0 && !missing) continue;
            print(`  from ${named(source)}`);
            if (changed.length > 0) print(`    changed: ${changed.join(' and ')}`);
        }
        missingAdvice(record, entry).forEach(line => print(line));
        const changed = [entry.side, ...entry.sources].filter(s => s.status === 'changed');
        if (diffs) changed.forEach(side => showChange(record, entry.side.file, side));
        if (changed.some(s => s.lost)) {
            if (!diffs) print('    a recorded content is not in this repository');
            process.exitCode = 1;
        }
        if ([entry.side, ...entry.sources].some(s => s.status === 'missing')) process.exitCode = 1;
    }

    const open = unrecorded(record);
    if (open.length > 0) {
        print();
        print('Not recorded (the same path in both sites; record those that were made from the other):');
        open.forEach(({file, source}) => print(`  ${file}  from  ${source}`));
    }
}

function compare(record, fileArg) {
    const file = repoPath(record, fileArg, bases);
    const entry = checkRecord(record).find(e => e.side.file === file);
    if (!entry) throw new DriftError(`${file}: is not in the record; record it with its sources first`);
    print('[-text-] is only in the source, {+text+} only in the file (in a terminal: colors).');
    if (!values.color) print('To page through it in color: npm run -s drift -- compare <file> --color | less -R');
    for (const source of entry.sources) {
        print();
        print(`=== ${file} against ${named(source)}`);
        if (source.status === 'missing') {
            fail(`${source.file}: there is no such file; record ${file} again, naming its sources`);
            continue;
        }
        const diff = difference(workingText(record, source.file), workingText(record, file), color);
        print(diff ? diff.trimEnd() : 'No difference.');
    }
}

/** `<file> [<source> [--part <text>]]...`: a part belongs to the source before it. */
function record(opened, tokens) {
    let file;
    const sources = [];
    for (const token of tokens) {
        if (token.kind === 'positional') {
            if (file === undefined) file = token.value;
            else sources.push({file: token.value});
        } else if (token.kind === 'option' && token.name === 'part') {
            const source = sources.at(-1);
            if (!source || source.part !== undefined) throw new DriftError('--part belongs after the source it describes');
            source.part = token.value;
        } else if (token.kind === 'option') {
            throw new DriftError(`record takes no --${token.name}\n${USAGE}`);
        }
    }
    if (file === undefined) throw new DriftError(USAGE);
    const done = recordFile(opened, file, sources, bases);
    const accepted = (was, now) => was === null ? ' (new in this entry)'
        : was ? ` (changed since the last record: git diff ${was} ${now})` : '';
    print(`Recorded ${done.file.file}${accepted(done.file.was, done.file.state)}`);
    done.sources.forEach(source => print(`  from ${named(source)}${accepted(source.was, source.state)}`));
    for (const source of done.dropped) {
        const note = source.status === 'missing' ? ` (missing; recorded as blob ${source.state})`
            : source.status === 'changed' ? accepted(source.state, source.now) : '';
        print(`  no longer from ${named(source)}${note}`);
    }
}

function move(opened, oldArg, newArg) {
    const {from, to} = movePath(opened, oldArg, newArg, bases);
    print(`Moved ${from} to ${to}; the check shows what changed since the record.`);
}

let values;
try {
    const parsed = parseArgs({
        options: {list: {type: 'boolean'}, color: {type: 'boolean'}, part: {type: 'string', multiple: true}},
        allowPositionals: true,
        tokens: true,
    });
    values = parsed.values;
    color ||= Boolean(values.color);
    const [recordArg, command, ...rest] = parsed.positionals;
    if (recordArg === undefined) throw new DriftError(USAGE);
    if (command === 'record') {
        const second = parsed.tokens.filter(t => t.kind === 'positional')[1];
        const start = parsed.tokens.indexOf(second) + 1;
        if (parsed.tokens.slice(0, start).some(t => t.kind === 'option')) throw new DriftError(`options follow the command\n${USAGE}`);
        record(openRecord(recordArg), parsed.tokens.slice(start));
    } else if (command === 'move' && rest.length === 2 && !values.list && !values.part && !values.color) {
        move(openRecord(recordArg), ...rest);
    } else if (command === 'compare' && rest.length === 1 && !values.list && !values.part) {
        compare(openRecord(recordArg), rest[0]);
    } else if (command === undefined && !values.part) {
        list(openRecord(recordArg), !values.list);
    } else {
        throw new DriftError(USAGE);
    }
} catch (error) {
    if (error instanceof DriftError) fail(error.message);
    else if (error.code?.startsWith('ERR_PARSE_ARGS')) fail(`${error.message}\n${USAGE}`);
    else throw error;
}
