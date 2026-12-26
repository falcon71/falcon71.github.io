// The drift check, run as the command line runs it, in a temporary repository.
import {spawn, spawnSync} from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {afterEach, beforeEach, describe, expect, it} from 'vitest';

const CLI = fileURLToPath(new URL('../drift.mjs', import.meta.url));

// The blob ids of these contents
const ONE = '5626abf0f72e58d7a153368ba57db4c673c0e171';   // "one\n"
const TWO = 'f719efd430d52bcfc8566a43b2eb655688d38871';   // "two\n"
const THREE = '2bdf67abb163a4ffb2d7f3f0880c9fe5068ce782'; // "three\n"

const PAGE = 'new/src/content/docs/a.mdx';
const SOURCE = 'old/src/content/docs/a.mdx';

const CONFIG = {
    site: 'new', sourceSite: 'old',
    pairable: ['src/content/docs/**/*.md*', 'screens/**/fields.mdx', 'src/data/glossary.ts'],
};

let root: string;
let env: NodeJS.ProcessEnv;

function write(file: string, text: string) {
    fs.mkdirSync(path.dirname(path.join(root, file)), {recursive: true});
    fs.writeFileSync(path.join(root, file), text);
}

const read = (file: string) => fs.readFileSync(path.join(root, file), 'utf8');

function git(...args: string[]): string {
    const run = spawnSync('git', args, {cwd: root, env, encoding: 'utf8'});
    if (run.status !== 0) throw new Error(run.stderr);
    return run.stdout;
}

function drift(args: string[], cwd = 'new', extra: NodeJS.ProcessEnv = {}) {
    const record = path.join(root, 'new/docs/derivation.json');
    const run = spawnSync(process.execPath, [CLI, record, ...args], {cwd: path.join(root, cwd), env: {...env, ...extra}, encoding: 'utf8'});
    return {status: run.status, out: run.stdout, err: run.stderr};
}

const putRecord = (data: unknown) => write('new/docs/derivation.json', JSON.stringify(data));
const entries = () => JSON.parse(read('new/docs/derivation.json')).files;

beforeEach(() => {
    root = fs.realpathSync.native(fs.mkdtempSync(path.join(os.tmpdir(), 'drift-test-')));
    env = {...process.env, GIT_CONFIG_NOSYSTEM: '1', GIT_CONFIG_GLOBAL: path.join(root, 'no-config')};
    delete env.INIT_CWD;
    delete env.GIT_DIR;
    git('init', '-q');
    git('config', 'core.autocrlf', 'true');
    write('new/docs/.keep', '');
    write(PAGE, 'one\n');
    write(SOURCE, 'two\n');
    putRecord({config: CONFIG, files: []});
});

afterEach(() => {
    fs.rmSync(root, {recursive: true, force: true});
});

describe('record', () => {
    it('writes the entry with the states of the files as git would store them, sorted, several lines each', () => {
        write('new/src/data/glossary.ts', 'one\r\n');
        write('old/src/data/glossary.ts', 'two\r\n');
        expect(drift(['record', 'src/data/glossary.ts', '../old/src/data/glossary.ts', '--part', 'the terms']).status).toBe(0);
        expect(drift(['record', PAGE, SOURCE]).status).toBe(0);
        expect(read('new/docs/derivation.json')).toBe(JSON.stringify({
            config: CONFIG,
            files: [
                {file: PAGE, state: ONE, sources: [{file: SOURCE, state: TWO}]},
                {file: 'new/src/data/glossary.ts', state: ONE, sources: [{file: 'old/src/data/glossary.ts', state: TWO, part: 'the terms'}]},
            ],
        }, null, 4) + '\n');
    });

    it('stores the blobs, and a record holds after the commit', () => {
        write(PAGE, 'three\r\n');
        drift(['record', PAGE, SOURCE]);
        expect(git('cat-file', 'blob', THREE)).toBe('three\n');
        git('add', '-A');
        git('-c', 'user.name=t', '-c', 'user.email=t@t', 'commit', '-qm', 'c');
        fs.rmSync(path.join(root, PAGE));
        git('checkout', '--', PAGE);
        expect(drift([]).out).toContain('Nothing drifted');
    });

    it('renews an entry from the file alone and keeps sources and parts', () => {
        drift(['record', PAGE, SOURCE, '--part', 'a part']);
        write(SOURCE, 'three\n');
        expect(drift(['record', PAGE]).status).toBe(0);
        expect(entries()).toEqual([{file: PAGE, state: ONE, sources: [{file: SOURCE, state: THREE, part: 'a part'}]}]);
    });

    it('replaces the sources that are named, and takes several with their parts', () => {
        write('old/b.ts', 'three\n');
        drift(['record', PAGE, SOURCE, '--part', 'kept']);
        drift(['record', PAGE, SOURCE, 'old/b.ts', '--part', 'second']);
        expect(entries()[0].sources).toEqual([{file: SOURCE, state: TWO, part: 'kept'}, {file: 'old/b.ts', state: THREE, part: 'second'}]);
        const run = drift(['record', PAGE, 'old/b.ts', '--part', '']);
        expect(run.out).toContain(`no longer from ${SOURCE}`);
        expect(entries()[0].sources).toEqual([{file: 'old/b.ts', state: THREE}]);
    });

    it('takes paths from the folder npm was called from', () => {
        const run = drift(['record', 'a.mdx', SOURCE], 'new', {INIT_CWD: path.join(root, 'new/src/content/docs')});
        expect(run.status).toBe(0);
        expect(entries()[0].file).toBe(PAGE);
    });

    it.each([
        ['a file that does not exist', ['new/no.mdx', SOURCE], 'new/no.mdx: there is no such file'],
        ['a source that does not exist', [PAGE, 'old/no.mdx'], 'old/no.mdx: there is no such file'],
        ['a folder', ['new/src', SOURCE], 'new/src: there is no such file'],
        ['a file as its own source', [PAGE, '../' + PAGE], `${PAGE}: a file cannot be its own source`],
        ['a source named twice', [PAGE, SOURCE, SOURCE], `${SOURCE}: is named twice as a source`],
        ['a new file without sources', [PAGE], `${PAGE}: is not in the record yet; name its sources`],
        ['a part without a source', [PAGE, '--part', 'x'], '--part belongs after the source it describes'],
    ])('refuses %s', (_, args, message) => {
        const before = read('new/docs/derivation.json');
        const run = drift(['record', ...args]);
        expect(run.status).toBe(1);
        expect(run.err).toContain(message);
        expect(read('new/docs/derivation.json')).toBe(before);
    });

    it.runIf(process.platform === 'win32')('refuses a file as its own source in other letter case', () => {
        const run = drift(['record', PAGE, PAGE.toUpperCase()]);
        expect(run.err).toContain('a file cannot be its own source');
    });

    it('refuses a file outside the repository', () => {
        const outside = fs.mkdtempSync(path.join(os.tmpdir(), 'drift-outside-'));
        fs.writeFileSync(path.join(outside, 'x'), 'x');
        const run = drift(['record', PAGE, path.join(outside, 'x')]);
        fs.rmSync(outside, {recursive: true});
        expect(run.status).toBe(1);
        expect(run.err).toContain('is not inside the repository');
    });

    it('refuses to renew when a source is gone', () => {
        drift(['record', PAGE, SOURCE]);
        fs.rmSync(path.join(root, SOURCE));
        const run = drift(['record', PAGE]);
        expect(run.status).toBe(1);
        expect(run.err).toContain(`${SOURCE}: there is no such file; name the sources of ${PAGE} anew`);
    });
});

describe('the check', () => {
    beforeEach(() => {
        write('new/b.mdx', 'alpha beta gamma\n');
        write('old/b.mdx', 'delta epsilon zeta\n');
        drift(['record', PAGE, SOURCE, '--part', 'the ALT section']);
        drift(['record', 'new/b.mdx', 'old/b.mdx']);
    });

    it('says when nothing drifted, also with other line endings', () => {
        write(PAGE, 'one\r\n');
        const run = drift([]);
        expect(run.status).toBe(0);
        expect(run.out).toBe('Nothing drifted: every recorded pair is as it was reconciled.\n');
    });

    it.each([
        ['the file', ['new/b.mdx'], 'changed: the file'],
        ['the source', ['old/b.mdx'], 'changed: the source'],
        ['both', ['new/b.mdx', 'old/b.mdx'], 'changed: the file and the source'],
    ])('names the changed side: %s', (_, changed, line) => {
        for (const file of changed) write(file, 'changed\n');
        const run = drift(['--list']);
        expect(run.status).toBe(0);
        expect(run.out).toBe(`Changed since the record:\n\nnew/b.mdx\n  from old/b.mdx\n    ${line}\n`);
    });

    it('shows the word changes of each changed side, and none with --list', () => {
        write(SOURCE, 'two words\r\n');
        write('new/b.mdx', 'alpha BETA gamma\n');
        const {out} = drift([]);
        expect(out).toContain('from old/src/content/docs/a.mdx (part: the ALT section)');
        expect(out).toContain(`--- ${SOURCE} since the record`);
        expect(out).toContain('two {+words+}');
        expect(out).toContain('alpha [-beta-]{+BETA+} gamma');
        expect(out.includes('--- old/b.mdx since the record')).toBe(false);
        const short = drift(['--list']).out;
        expect(short.includes('since the record\n  ')).toBe(false);
        expect(short.includes('{+')).toBe(false);
    });

    it('shows a change of white space alone as lines', () => {
        write('new/b.mdx', '    alpha beta gamma\n');
        const {out} = drift([]);
        expect(out).toContain('-alpha beta gamma\n+    alpha beta gamma');
    });

    it('reports a recorded content that is gone, and still counts the pair as changed', () => {
        const data = JSON.parse(read('new/docs/derivation.json'));
        data.files[0].sources[0].state = '0123456789012345678901234567890123456789';
        putRecord(data);
        write('new/src/content/docs/a.mdx', 'three\n');
        const run = drift([]);
        expect(run.status).toBe(1);
        expect(run.out).toContain('changed: the source');
        expect(run.out).toContain('blob 0123456789012345678901234567890123456789) is not in this repository');
        // The other changed side is shown all the same
        expect(run.out).toContain('[-one-]{+three+}');
        expect(drift(['--list']).status).toBe(1);
    });

    it('reports a file and a source that are gone, with what to do, and lists the other pairs', () => {
        write('old/c.mdx', 'x\n');
        write('new/c.mdx', 'x\n');
        drift(['record', 'new/c.mdx', 'old/c.mdx']);
        fs.rmSync(path.join(root, 'new/b.mdx'));
        fs.rmSync(path.join(root, 'old/c.mdx'));
        write(SOURCE, 'changed\n');
        const run = drift(['--list']);
        expect(run.status).toBe(1);
        expect(run.out).toContain('MISSING: new/b.mdx\n        If it was renamed: npm run drift -- move new/b.mdx <new path>');
        expect(run.out).toContain('MISSING: old/c.mdx\n        If it was renamed or moved: npm run drift -- move old/c.mdx <new path>');
        expect(run.out).toContain(`from ${SOURCE} (part: the ALT section)\n    changed: the source`);
    });

    it('changes nothing', () => {
        git('add', '-A');
        write(PAGE, 'changed\n');
        const state = () => [read('new/docs/derivation.json'), git('count-objects'), git('ls-files', '-s'), git('for-each-ref')];
        const before = state();
        drift([]);
        drift(['compare', PAGE]);
        expect(state()).toEqual(before);
    });
});

describe('not recorded', () => {
    it('lists the files with the same path in both sites that match a pattern and have no entry', () => {
        for (const site of ['new', 'old']) {
            write(`${site}/screens/x/y/fields.mdx`, 'f\n');
            write(`${site}/screens/x/y/screen.ts`, 's\n');
            write(`${site}/src/data/glossary.ts`, 'g\n');
            write(`${site}/src/content/docs/deep/er/p.md`, 'p\n');
        }
        write('new/src/content/docs/only-new.mdx', 'n\n');
        write('old/src/content/docs/only-old.mdx', 'o\n');
        drift(['record', 'new/src/data/glossary.ts', 'old/src/data/glossary.ts']);
        const run = drift([]);
        expect(run.status).toBe(0);
        expect(run.out.split('Not recorded')[1].split('\n').slice(1)).toEqual([
            '  new/screens/x/y/fields.mdx  from  old/screens/x/y/fields.mdx',
            `  ${PAGE}  from  ${SOURCE}`,
            '  new/src/content/docs/deep/er/p.md  from  old/src/content/docs/deep/er/p.md',
            '',
        ]);
    });

    it('is shown for a record without entries', () => {
        expect(drift([]).out).toBe('The record has no entries yet.\n\n'
            + 'Not recorded (the same path in both sites; record those that were made from the other):\n'
            + `  ${PAGE}  from  ${SOURCE}\n`);
    });
});

describe('compare', () => {
    it('shows the word differences from each source as they are now', () => {
        write('old/b.ts', 'the knob turns\r\n');
        drift(['record', PAGE, SOURCE, 'old/b.ts', '--part', 'knobs']);
        write(PAGE, 'the key turns\n');
        const run = drift(['compare', 'src/content/docs/a.mdx']);
        expect(run.status).toBe(0);
        expect(run.out).toContain(`=== ${PAGE} against ${SOURCE}\n`);
        expect(run.out).toContain(`=== ${PAGE} against old/b.ts (part: knobs)\n`);
        expect(run.out).toContain('the [-knob-]{+key+} turns');
    });

    it('says when there is no difference', () => {
        write(SOURCE, 'one\r\n');
        drift(['record', PAGE, SOURCE]);
        expect(drift(['compare', PAGE]).out).toContain('No difference.');
    });

    it('fails for a file that is not recorded', () => {
        const run = drift(['compare', PAGE]);
        expect(run.status).toBe(1);
        expect(run.err).toContain(`${PAGE}: is not in the record`);
    });

    it('fails for a source that is gone and compares the others', () => {
        write('old/b.ts', 'x\n');
        drift(['record', PAGE, SOURCE, 'old/b.ts']);
        fs.rmSync(path.join(root, SOURCE));
        const run = drift(['compare', PAGE]);
        expect(run.status).toBe(1);
        expect(run.err).toContain(`${SOURCE}: there is no such file`);
        expect(run.out).toContain('[-x-]{+one+}');
    });
});

describe('a rename', () => {
    const PART = 'the ALT';
    const moved = 'old/src/content/docs/z.mdx';

    beforeEach(() => {
        drift(['record', PAGE, SOURCE, '--part', PART]);
    });

    function rename(from: string, to: string) {
        fs.renameSync(path.join(root, from), path.join(root, to));
    }

    it('of a source: move keeps state and part, and the check shows what changed with it', () => {
        rename(SOURCE, moved);
        write(moved, 'three\n');
        expect(drift([]).out).toContain(`move ${SOURCE} <new path>`);
        const run = drift(['move', SOURCE, moved]);
        expect(run.status).toBe(0);
        expect(entries()).toEqual([{file: PAGE, state: ONE, sources: [{file: moved, state: TWO, part: PART}]}]);
        expect(drift([]).out).toContain('[-two-]{+three+}');
    });

    it('of the file: move keeps the entry', () => {
        const to = 'new/src/content/docs/z.mdx';
        rename(PAGE, to);
        write(to, 'three\n');
        expect(drift([]).out).toContain(`move ${PAGE} <new path>`);
        expect(drift(['move', PAGE, to]).status).toBe(0);
        expect(entries()).toEqual([{file: to, state: ONE, sources: [{file: SOURCE, state: TWO, part: PART}]}]);
        expect(drift([]).out).toContain('[-one-]{+three+}');
    });

    it('in letter case alone counts as missing, and move follows it', () => {
        const to = 'new/src/content/docs/A.mdx';
        rename(PAGE, to);
        const run = drift([]);
        expect(run.status).toBe(1);
        expect(run.out).toContain(`MISSING: ${PAGE}`);
        expect(drift(['move', PAGE, to]).status).toBe(0);
        expect(entries().map((e: {file: string}) => e.file)).toEqual([to]);
        expect(drift([]).status).toBe(0);
    });

    it.each([
        ['a path the record does not have', ['old/no.mdx', SOURCE], 'old/no.mdx: is not in the record'],
        ['a path that is still there', [SOURCE, 'old/b.mdx'], `${SOURCE}: is still there`],
    ])('move refuses %s', (_, args, message) => {
        write('old/b.mdx', 'b\n');
        const before = read('new/docs/derivation.json');
        const run = drift(['move', ...args]);
        expect(run.status).toBe(1);
        expect(run.err).toContain(message);
        expect(read('new/docs/derivation.json')).toBe(before);
    });

    it.each([
        ['to a file that is not there', SOURCE, 'old/no.mdx', 'old/no.mdx: there is no such file'],
        ['to the other site', SOURCE, 'new/b.mdx', 'new/b.mdx: a source must be below old/'],
        ['to a source the entry has', SOURCE, 'old/b.mdx', 'old/b.mdx: is named twice as a source'],
        ['to a file that has an entry', PAGE, 'new/b.mdx', 'new/b.mdx: already has an entry'],
    ])('move refuses a move %s', (_, from, to, message) => {
        write('old/b.mdx', 'b\n');
        write('new/b.mdx', 'b\n');
        drift(['record', PAGE, SOURCE, 'old/b.mdx']);
        drift(['record', 'new/b.mdx', 'old/b.mdx']);
        fs.rmSync(path.join(root, from));
        const before = read('new/docs/derivation.json');
        const run = drift(['move', from, to]);
        expect(run.status).toBe(1);
        expect(run.err).toContain(message);
        expect(read('new/docs/derivation.json')).toBe(before);
    });
});

describe('what record accepts', () => {
    beforeEach(() => {
        write('old/q.mdx', 'q\n');
        drift(['record', PAGE, SOURCE, '--part', 'the ALT']);
    });

    it('names each side that had changed, with the command that shows it', () => {
        write(PAGE, 'three\n');
        write(SOURCE, 'three\n');
        const {out} = drift(['record', PAGE, SOURCE, 'old/q.mdx']);
        expect(out).toContain(`Recorded ${PAGE} (changed since the last record: git diff ${ONE} ${THREE})`);
        expect(out).toContain(`from ${SOURCE} (part: the ALT) (changed since the last record: git diff ${TWO} ${THREE})`);
        expect(out).toContain('from old/q.mdx (new in this entry)\n');
    });

    it('says nothing of the kind about a side that had not changed', () => {
        expect(drift(['record', PAGE]).out).toBe(`Recorded ${PAGE}\n  from ${SOURCE} (part: the ALT)\n`);
    });

    it('shows the part of a dropped source, and its recorded content when that was not reconciled', () => {
        fs.rmSync(path.join(root, SOURCE));
        const {out} = drift(['record', PAGE, 'old/q.mdx']);
        expect(out).toContain(`no longer from ${SOURCE} (part: the ALT) (missing; recorded as blob ${TWO})`);
    });

    it('names a dropped source that had changed, and stores what it is now', () => {
        write(SOURCE, 'three\n');
        const {out} = drift(['record', PAGE, 'old/q.mdx']);
        expect(out).toContain(`no longer from ${SOURCE} (part: the ALT) (changed since the last record: git diff ${TWO} ${THREE})`);
        expect(git('cat-file', 'blob', THREE)).toBe('three\n');
    });

    it('refuses a file and a source that are swapped or in the wrong site', () => {
        const before = read('new/docs/derivation.json');
        expect(drift(['record', SOURCE, PAGE]).err).toContain(`${SOURCE}: a recorded file must be below new/`);
        write('new/c.mdx', 'c\n');
        expect(drift(['record', PAGE, 'new/c.mdx']).err).toContain('new/c.mdx: a source must be below old/');
        expect(read('new/docs/derivation.json')).toBe(before);
    });
});

describe('white space beside word changes', () => {
    const before = 'Turn the knob.\n\nPress ENT now.\n\nLast paragraph here.\n- a\n- b\n';

    function changed(after: string) {
        write(SOURCE, before);
        drift(['record', PAGE, SOURCE]);
        write(SOURCE, after);
        return drift([]).out;
    }

    it('shows joined paragraphs and a new indent as lines', () => {
        const out = changed('Turn the key.\n\nPress ENT now.\nLast paragraph here.\n- a\n    - b\n');
        expect(out).toContain('Turn the [-knob.-]{+key.+}');
        expect(out).toContain('White space changed too');
        expect(out).toContain('\n-\n');
        expect(out).toContain('\n-- b\n+    - b');
    });

    it('shows as lines a paragraph removed with the blank lines on both sides', () => {
        const out = changed(before.replace('\n\nPress ENT now.\n\n', '\n'));
        expect(out).toContain('White space changed too; as lines:\n-\n-Press ENT now.\n-\n');
    });

    it('shows as lines a blank line replaced by a line of text', () => {
        const out = changed(before.replace('knob.\n\n', 'key.\nNew.\n'));
        expect(out).toContain('White space changed too; as lines:\n-Turn the knob.\n-\n+Turn the key.\n+New.\n');
    });

    it('shows as lines two lines of text joined', () => {
        const out = changed(before.replace('- a\n- b', '- a - c'));
        expect(out).toContain('White space changed too; as lines:\n-- a\n-- b\n+- a - c\n');
    });

    it.each([['trailing space', 'key.  '], ['a run of spaces', 'key.   Now.']])('shows as lines %s beside a word', (_, to) => {
        const out = changed(before.replace('knob.', to));
        expect(out).toContain(`White space changed too; as lines:\n-Turn the knob.\n+Turn the ${to.trimEnd()}`);
    });

    it('adds nothing for changes of words alone, also new paragraphs', () => {
        const out = changed(before.replace('knob', 'key').replace('Last', 'New paragraph.\n\nLast'));
        expect(out).toContain('{+New paragraph.+}');
        expect(out.includes('White space')).toBe(false);
    });
});

describe('an entry with two sources', () => {
    beforeEach(() => {
        write('old/q.mdx', 'q\n');
        drift(['record', PAGE, SOURCE, 'old/q.mdx']);
    });

    it('is listed with the diff of the second when only that changed', () => {
        write('old/q.mdx', 'three\n');
        const {out} = drift([]);
        expect(out).toContain('from old/q.mdx\n    changed: the source');
        expect(out).toContain('[-q-]{+three+}');
        expect(out.includes(`from ${SOURCE}`)).toBe(false);
    });

    it('shows the diffs of the file and of both sources', () => {
        write(PAGE, 'file\n');
        write(SOURCE, 'first\n');
        write('old/q.mdx', 'second\n');
        const {out} = drift([]);
        for (const change of ['{+file+}', '{+first+}', '{+second+}']) expect(out).toContain(change);
    });
});

describe('the exit code and the lists', () => {
    beforeEach(() => {
        drift(['record', PAGE, SOURCE]);
    });

    it.each([['file', PAGE], ['source', SOURCE]])('is 1 for a missing %s alone, and names the pair', (_, gone) => {
        fs.rmSync(path.join(root, gone));
        const run = drift(['--list']);
        expect(run.status).toBe(1);
        expect(run.out).toContain(`  from ${SOURCE}\n`);
        expect(run.out).toContain(`MISSING: ${gone}`);
    });

    it('lists what is not recorded also when something drifted', () => {
        write('new/src/data/glossary.ts', 'g\n');
        write('old/src/data/glossary.ts', 'g\n');
        write(PAGE, 'three\n');
        const {out} = drift([]);
        expect(out).toContain('changed: the file');
        expect(out).toContain('new/src/data/glossary.ts  from  old/src/data/glossary.ts');
    });

    it('says what to do about a recorded content that is gone', () => {
        const data = JSON.parse(read('new/docs/derivation.json'));
        data.files[0].state = '0123456789012345678901234567890123456789';
        putRecord(data);
        const {out} = drift([]);
        expect(out).toContain('recorded and then edited again before the commit');
        expect(out).toContain(`compare ${PAGE}`);
        expect(out).toContain(`git log -p -- ${PAGE}`);
        expect(drift(['--list']).out).toContain('a recorded content is not in this repository');
    });

    it('says when only the line endings differ', () => {
        git('config', 'core.autocrlf', 'false');
        write(PAGE, 'one\r\n');
        drift(['record', PAGE]);
        write(PAGE, 'one\n');
        expect(drift([]).out).toContain('Only the line endings differ.');
    });

    it('ends quietly when the reader closes the pipe', async () => {
        write(PAGE, 'long line\n'.repeat(100_000));
        const child = spawn(process.execPath, [CLI, path.join(root, 'new/docs/derivation.json')], {cwd: root, env});
        let err = '';
        child.stderr.on('data', data => err += data);
        child.stdout.destroy();
        const status = await new Promise(resolve => child.on('close', resolve));
        expect(err).toBe('');
        expect(status).toBe(0);
    });
});

describe('the command line', () => {
    beforeEach(() => {
        drift(['record', PAGE, SOURCE]);
        write(PAGE, 'three\n');
    });

    it('colors the check and compare with --color, without the hint then', () => {
        expect(drift(['--color']).out).toContain('\x1b[');
        const run = drift(['compare', PAGE, '--color']);
        expect(run.out).toContain('\x1b[');
        expect(run.out.includes('To page through')).toBe(false);
        expect(drift(['compare', PAGE]).out).toContain('To page through');
        expect(drift(['compare', PAGE]).out.includes('\x1b[')).toBe(false);
    });

    it('starts a change at its first hunk', () => {
        expect(drift([]).out).toContain(`--- ${PAGE} since the record\n@@ `);
    });

    it.each<[string, string[]]>([
        ['--part before the command', ['--part', 'x', 'record', PAGE, SOURCE]],
        ['--list with record', ['record', PAGE, '--list']],
        ['an unknown option', ['--frob']],
    ])('refuses %s with the usage', (_, args) => {
        const before = read('new/docs/derivation.json');
        const run = drift(args);
        expect(run.status).toBe(1);
        expect(run.err).toContain('usage: drift.mjs');
        expect(read('new/docs/derivation.json')).toBe(before);
    });

    it('takes one --part for each source', () => {
        const run = drift(['record', PAGE, SOURCE, '--part', 'a', '--part', 'b']);
        expect(run.err).toContain('--part belongs after the source it describes');
    });

    it('does not add " to compare" to the message of a file outside the repository', () => {
        expect(drift(['compare', CLI]).err.trim()).toBe(`${CLI}: is not inside the repository`);
    });
});

it('tries the current folder before the repository root', () => {
    write('src/content/docs/a.mdx', 'root\n');
    expect(drift(['record', 'src/content/docs/a.mdx', SOURCE]).status).toBe(0);
    expect(entries()[0].file).toBe(PAGE);
});

it('does not take files below node_modules or dot folders for pairs, nor what a pattern does not match', () => {
    putRecord({config: {...CONFIG, pairable: ['src/*.ts', 'screens/**/fields.mdx', 'data.ts', '**/z.md']}, files: []});
    const files = [
        'src/a.ts', 'src/deep/b.ts', 'xsrc/c.ts', 'src/d.tsx', 'screens/xfields.mdx', 'screens/fields.mdx',
        'data.ts', 'dataxts', 'olddata.ts', 'node_modules/z.md', '.astro/z.md', 'b/z.md', 'a/z.md', 'az.md',
    ];
    for (const site of ['new', 'old']) for (const file of files) write(`${site}/${file}`, 'x\n');
    const listed = drift([]).out.split('\n').filter(line => line.startsWith('  new/')).map(line => line.split('  ')[1]);
    expect(listed).toEqual(['new/a/z.md', 'new/b/z.md', 'new/data.ts', 'new/screens/fields.mdx', 'new/src/a.ts']);
});

describe('a record that is malformed', () => {
    const source = {file: SOURCE, state: TWO};
    const entry = {file: PAGE, state: ONE, sources: [source]};
    const withFiles = (...files: unknown[]) => ({config: CONFIG, files});

    it.each<[string, unknown, string]>([
        ['no config', {files: []}, '"config" must be an object'],
        ['no site', {config: {...CONFIG, site: undefined}, files: []}, '"config.site" must be a folder'],
        ['no patterns', {config: {...CONFIG, pairable: 'x'}, files: []}, '"config.pairable" must be a list of patterns'],
        ['no list', {config: CONFIG, files: {}}, '"files" must be a list'],
        ['an unknown field', withFiles({...entry, sate: ONE}), 'entry 1 has the unknown field "sate"'],
        ['a path with a backslash', withFiles({...entry, file: 'new\\a'}), '"file" must be a path relative to the repository root'],
        ['a path that leaves the root', withFiles({...entry, sources: [{...source, file: '../a'}]}), '"file" must be a path relative'],
        ['a short state', withFiles({...entry, state: 'abc'}), '"state" must be a git blob id'],
        ['two entries of a file', withFiles(entry, entry), `${PAGE} has more than one entry`],
        ['no sources', withFiles({...entry, sources: []}), '"sources" must be a list that is not empty'],
        ['a part that is no text', withFiles({...entry, sources: [{...source, part: 1}]}), '"part" must be a text'],
        ['a file as its source', withFiles({...entry, sources: [{...source, file: PAGE}]}), 'the file is its own source'],
        ['a pattern that is no text', {config: {...CONFIG, pairable: [1]}, files: []}, '"config.pairable" must be a list of patterns'],
        ['an unknown field at the top', {...withFiles(), more: 1}, 'the record has the unknown field "more"'],
        ['an unknown field of a source', withFiles({...entry, sources: [{...source, sate: ONE}]}), 'a source has the unknown field "sate"'],
        ['an absolute path', withFiles({...entry, file: '/a'}), '"file" must be a path relative'],
        ['a drive letter', withFiles({...entry, file: 'C:/a'}), '"file" must be a path relative'],
        ['an empty part of a path', withFiles({...entry, file: 'new//a'}), '"file" must be a path relative'],
        ['a dot in a path', withFiles({...entry, file: './new/a'}), '"file" must be a path relative'],
        ['a source twice', withFiles({...entry, sources: [source, source]}), `names the source ${SOURCE} twice`],
    ])('%s', (_, data, message) => {
        putRecord(data);
        const run = drift([]);
        expect(run.status).toBe(1);
        expect(run.err).toContain(message);
        expect(run.out).toBe('');
    });

    it('text that is not JSON', () => {
        write('new/docs/derivation.json', '<<<<<<< HEAD\n');
        const run = drift([]);
        expect(run.status).toBe(1);
        expect(run.err).toContain('derivation.json: is not JSON');
    });

    it('no record', () => {
        fs.rmSync(path.join(root, 'new/docs/derivation.json'));
        expect(drift([]).err).toContain('there is no such record');
    });
});

it('shows the usage for a command it does not know', () => {
    const run = drift(['frobnicate']);
    expect(run.status).toBe(1);
    expect(run.err).toContain('usage: drift.mjs');
});
