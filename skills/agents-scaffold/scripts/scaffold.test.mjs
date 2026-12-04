import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { appendFileSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const script = fileURLToPath(new URL('./scaffold.mjs', import.meta.url));

function sandbox(t) {
  const dir = mkdtempSync(join(tmpdir(), 'scaffold-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  return dir;
}

function cli(args, options = {}) {
  const result = spawnSync(process.execPath, [script, ...args], { encoding: 'utf8', ...options });
  if (result.error) throw result.error;
  return result;
}

function success(args, options) {
  const result = cli(args, options);
  assert.equal(result.status, 0, result.stderr);
  return result.stdout;
}

function read(dir, file) {
  return readFileSync(join(dir, file), 'utf8');
}

function checkDocumentLinks(dir, doc) {
  const markdown = read(dir, doc).replace(/<!--[\s\S]*?-->|^```[^\n]*\n[\s\S]*?^```\s*$|`[^`\n]+`/gm, '');
  const linkedFiles = new Set();
  for (const [, href] of markdown.matchAll(/\[[^\]\n]*\]\(([^\s)]+)\)/g)) {
    if (/^(?:[a-z][\w+.-]*:|\/\/)/i.test(href)) continue;
    const [path, fragment] = href.split('#');
    assert.ok(!path.startsWith('/'), `${doc}: ${href} must be relative`);
    const target = path ? resolve(dir, dirname(doc), decodeURIComponent(path)) : join(dir, doc);
    const targetFile = relative(dir, target);
    assert.ok(!targetFile.startsWith('../') && existsSync(target), `${doc}: ${href}`);
    if (path && targetFile !== doc) linkedFiles.add(targetFile);
    if (fragment && targetFile.endsWith('.md')) {
      const headings = [...read(dir, targetFile).matchAll(/^#{1,6}\s+(.+)$/gm)];
      const anchors = headings.map(([, title]) => title.trim().toLowerCase()
        .replace(/[^\p{L}\p{N}\p{M}\s_-]/gu, '').replace(/ /g, '-'));
      assert.ok(anchors.includes(decodeURIComponent(fragment)), `${doc}: ${href}`);
    }
  }
  return linkedFiles;
}

function make(dir, ...args) {
  const result = spawnSync('make', args, { cwd: dir, encoding: 'utf8' });
  if (result.error) throw result.error;
  return { status: result.status, output: result.stdout + result.stderr };
}

function configureChecks(dir, checks) {
  // 在生成的项目中接入实际 recipe，每个检查独立验证一个非空文件。
  const recipes = [];
  for (const check of checks) {
    writeFileSync(join(dir, `${check}.input`), 'project data');
    recipes.push(`${check}:\n\t@test -s ${check}.input`);
  }
  appendFileSync(join(dir, 'Makefile'), `\n${recipes.join('\n')}\n`);
}

function assertUnconfigured({ status, output }) {
  assert.notEqual(status, 0, output);
  assert.match(output, /configur|(?:set|define)\b|not (?:set|defined|implemented)|未(?:配置|设置|接入|定义)/i);
}

const renderMarkers = /\{\{(?:PROJECT|DESCRIPTION)\}\}|<!--\s*STACK_GUIDE\s*-->/;
const stacks = [
  { template: 'server', role: 'Server application' },
  { template: 'web', role: 'Web application' },
  { template: 'client', role: 'Client application' },
  { template: 'local', role: 'Local' },
];

for (const { template, role } of stacks) {
  const isService = template === 'server' || template === 'web';
  test(`creates a standalone ${template} project in place`, (t) => {
    const dir = join(sandbox(t), 'my project');
    const args = ['--template', template, '--dir', dir, '--name', 'my-app', '--no-git'];
    const preview = success([...args, '--dry-run']);
    assert.match(preview, /\[dry-run\]/);
    assert.ok(preview.includes(dir));
    assert.ok(preview.includes('my-app'));
    assert.ok(preview.includes(template));
    assert.equal(existsSync(dir), false);

    const summary = success(args);
    assert.ok(summary.includes(`created: ${dir}`));
    assert.doesNotMatch(summary, /backed up:/);
    const agents = read(dir, 'AGENTS.md');
    assert.equal(agents.split('\n')[0], '# my-app');
    assert.ok(agents.includes(role));
    assert.ok(agents.includes('single-repository'));
    assert.doesNotMatch(agents, /<!-- STACK_GUIDE -->|\{\{PROJECT\}\}/);
    assert.equal(read(dir, 'CLAUDE.md').trim(), '@AGENTS.md');
    assert.match(read(dir, 'Makefile'), /^APP_NAME\s+:= my-app$/m);
    const agentLinks = checkDocumentLinks(dir, 'AGENTS.md');
    for (const [doc, title] of [['CONTEXT.md', 'Context'], ['ROADMAP.md', 'Roadmap'], ['WORKFLOW.md', 'Development Workflow']]) {
      assert.equal(read(dir, doc).split('\n')[0], `# ${title} — my-app`);
      assert.ok(agentLinks.has(doc), `AGENTS.md → ${doc}`);
      checkDocumentLinks(dir, doc);
    }
    assert.equal(existsSync(join(dir, 'docs')), false);
    assert.equal(existsSync(join(dir, '.git')), false);
    assert.equal(existsSync(join(dir, 'AGENTS.md.bak')), false);
    assert.equal(existsSync(join(dir, 'CLAUDE.md.bak')), false);
    const providerConfigs = readdirSync(dir).filter((name) => /^(?:fly(?:\.[\w-]+)*\.toml|wrangler\.(?:toml|jsonc?))\b/i.test(name));
    assert.deepEqual(providerConfigs, []);
    assert.equal(existsSync(join(dir, '.env.example')), isService);

    const files = ['AGENTS.md', 'CLAUDE.md', 'CONTEXT.md', 'ROADMAP.md', 'WORKFLOW.md',
      '.gitignore', '.claude/settings.json', 'Makefile'];
    if (isService) files.push('.env.example');
    for (const file of files) assert.doesNotMatch(read(dir, file), renderMarkers, file);
  });

  test(`${template} README names the project and links to generated documentation`, (t) => {
    const dir = join(sandbox(t), 'checkout');
    success(['--template', template, '--dir', dir, '--name', 'readme-demo', '--no-git']);

    const readme = read(dir, 'README.md');
    assert.match(readme, /^#\s+.*\breadme-demo\b/m);
    assert.doesNotMatch(readme, renderMarkers);
    const links = checkDocumentLinks(dir, 'README.md');
    assert.ok([...links].some((path) => path.endsWith('.md')), 'README.md needs a relative document link');
  });

  test(`${template} README preserves the supplied description literally`, (t) => {
    const dir = join(sandbox(t), 'readme-demo');
    const description = '汇总账单并保留 $& 原始备注。';
    success(['--template', template, '--dir', dir, '--description', description, '--no-git']);

    const readme = read(dir, 'README.md');
    assert.match(readme, /^#\s+.*\breadme-demo\b/m);
    assert.ok(readme.includes(description), readme);
    assert.doesNotMatch(readme, renderMarkers);
  });

  test(`${template} git ignores local secrets and keeps shareable examples visible`, (t) => {
    const dir = join(sandbox(t), 'ignore-demo');
    success(['--template', template, '--dir', dir]);
    const ignored = ['.env', '.env.production', '.claude/settings.local.json', 'tmp/work.txt'];
    const allowed = ['.env.example', '.env.production.example', '.claude/settings.json'];
    const providerPaths = template === 'web' ? ['.dev.vars', '.dev.vars.production', '.wrangler/state/db'] : [];
    const output = execFileSync('git', ['-c', 'core.excludesFile=/dev/null', 'check-ignore', '--no-index', '--stdin'], {
      cwd: dir, encoding: 'utf8', input: [...ignored, ...allowed, ...providerPaths].join('\n') + '\n',
    });

    assert.deepEqual(output.trimEnd().split('\n').sort(), ignored.sort());
  });

  test(`${template} make test reports an unconfigured test suite and fails`, (t) => {
    const dir = join(sandbox(t), 'test-demo');
    success(['--template', template, '--dir', dir, '--no-git']);

    const result = make(dir, 'test');
    assertUnconfigured(result);
    assert.match(result.output, /test|测试/i);
    assert.doesNotMatch(result.output, /\btests? passed\b|应用测试(?:已|全部)?通过/i);
  });

  const releaseChecks = template === 'server' ? ['lint', 'govulncheck', 'test'] : ['lint', 'test'];
  const suites = [{ target: 'check', checks: ['fmt', ...releaseChecks] }];
  if (isService) suites.push({ target: 'release-check', checks: releaseChecks });
  for (const { target, checks } of suites) {
    for (const testConfigured of [false, true]) {
      const setup = testConfigured ? 'only the project test configured' : 'no checks configured';
      test(`${template} make ${target} fails with ${setup}`, (t) => {
        const dir = join(sandbox(t), 'check-demo');
        success(['--template', template, '--dir', dir, '--no-git']);
        if (testConfigured) {
          configureChecks(dir, ['test']);
          const projectTest = make(dir, 'test');
          assert.equal(projectTest.status, 0, projectTest.output);
        }

        assertUnconfigured(make(dir, target));
      });
    }

    test(`${template} make ${target} reports the last unconfigured check`, (t) => {
      const root = sandbox(t);
      for (const missing of checks) {
        const dir = join(root, `without-${missing}`);
        success(['--template', template, '--dir', dir, '--no-git']);
        configureChecks(dir, checks.filter((check) => check !== missing));

        assertUnconfigured(make(dir, target));
      }
    });

    test(`${template} make ${target} propagates every configured check result`, (t) => {
      const dir = join(sandbox(t), 'check-demo');
      success(['--template', template, '--dir', dir, '--no-git']);
      configureChecks(dir, checks);

      const passed = make(dir, target);
      assert.equal(passed.status, 0, passed.output);
      for (const check of checks) {
        const input = join(dir, `${check}.input`);
        writeFileSync(input, '');
        const failed = make(dir, target);
        assert.notEqual(failed.status, 0, `make ${target} ignored failing ${check}`);
        writeFileSync(input, 'project data');
      }
    });
  }
}

test('local make help lists the run entry point and run fails until configured', (t) => {
  const dir = join(sandbox(t), 'batch-demo');
  success(['--template', 'local', '--dir', dir, '--no-git']);

  const help = make(dir, 'help', 'CYAN=', 'RESET=');
  assert.equal(help.status, 0, help.output);
  assert.match(help.output, /^\s*run\s/m);
  assert.doesNotMatch(help.output, /^\s*(?:serve|deploy(?:-[\w-]+)?|db-up|docker-build|release-check)\s/m);
  assertUnconfigured(make(dir, 'run'));
});

for (const template of ['server', 'web']) {
  test(`${template} generates guidance, commands and environment examples without provider settings`, (t) => {
    const dir = join(sandbox(t), 'config-demo');
    success(['--template', template, '--dir', dir, '--no-git']);

    const providerSetting = /cloudflare|wrangler|flyctl|fly\.(?:io|toml)|\b(?:FLY|CF)_[A-Z0-9_]+/i;
    const files = ['AGENTS.md', 'Makefile', '.env.example'];
    assert.deepEqual(files.filter((file) => providerSetting.test(read(dir, file))), []);
  });

  test(`${template} make help lists build and release checks without deployment targets`, (t) => {
    const dir = join(sandbox(t), 'commands-demo');
    success(['--template', template, '--dir', dir, '--no-git']);

    const help = make(dir, 'help', 'CYAN=', 'RESET=');
    assert.equal(help.status, 0, help.output);
    assert.match(help.output, /^\s*build\s/m);
    assert.match(help.output, /^\s*release-check\s/m);
    assert.doesNotMatch(help.output, /^\s*(?:deploy(?:-[\w-]+)?|rollback|logs|ssh|scale|secrets-list)\s/m);
  });

  test(`${template} tools-check does not invoke a deployment CLI`, (t) => {
    const dir = join(sandbox(t), 'tools-demo');
    success(['--template', template, '--dir', dir, '--no-git']);

    const commands = make(dir, '-n', 'tools-check');
    assert.equal(commands.status, 0, commands.output);
    assert.match(commands.output, template === 'server' ? /docker compose/ : /\bnode\b/);
    assert.doesNotMatch(commands.output, /flyctl|wrangler/i);
  });
}

test('keeps a project name ending in the stack name', (t) => {
  const dir = join(sandbox(t), 'demo-server');
  mkdirSync(dir);
  success(['--template', 'server', '--no-git'], { cwd: dir });
  assert.equal(read(dir, 'AGENTS.md').split('\n')[0], '# demo-server');
  assert.match(read(dir, 'Makefile'), /^APP_NAME\s+:= demo-server$/m);
  const docker = make(dir, '-n', 'docker-build', 'db-up', 'db-down');
  assert.equal(docker.status, 0, docker.output);
  assert.match(docker.output, /docker build\s.*-t demo-server:latest\b/);
  assert.match(docker.output, /docker compose up\b/);
  assert.match(docker.output, /docker compose down\b/);
});

test('initializes an empty repository on main and reuses an existing branch', (t) => {
  const dir = join(sandbox(t), 'demo');
  const args = ['--template', 'web', '--dir', dir];
  success(args);
  const git = (...args) => execFileSync('git', args, { cwd: dir, encoding: 'utf8', stdio: 'pipe' }).trim();
  assert.equal(git('symbolic-ref', '--short', 'HEAD'), 'main');
  assert.throws(() => git('rev-parse', '--verify', 'HEAD'));
  assert.equal(git('ls-files'), '');
  git('branch', '-m', 'trunk');
  success([...args, '--on-conflict', 'overwrite']);
  assert.equal(git('symbolic-ref', '--short', 'HEAD'), 'trunk');
});

for (const policy of ['backup', 'overwrite']) {
  test(`previews and resolves shared and stack file conflicts with ${policy}`, (t) => {
    const dir = join(sandbox(t), 'demo');
    mkdirSync(join(dir, '.claude'), { recursive: true });
    mkdirSync(join(dir, 'docs/specs'), { recursive: true });
    writeFileSync(join(dir, 'docs/specs/.gitkeep'), 'original placeholder');
    writeFileSync(join(dir, 'docs/specs/feature.md'), '# Feature');
    const names = ['AGENTS.md', 'CLAUDE.md', 'CONTEXT.md', 'ROADMAP.md', 'WORKFLOW.md', '.claude/settings.json'];
    for (const name of names) writeFileSync(join(dir, name), `original ${name}`);
    writeFileSync(join(dir, 'AGENTS.md.bak'), 'older backup');
    writeFileSync(join(dir, '.claude/local.txt'), 'unrelated');
    const preserved = { 'README.md': '# Existing project\r\n', '.gitignore': '/my-private-dir/\r\n' };
    for (const [file, original] of Object.entries(preserved)) writeFileSync(join(dir, file), original);
    const args = ['--template', 'client', '--dir', dir, '--no-git'];
    if (policy === 'overwrite') args.push('--on-conflict', policy);
    const preview = success([...args, '--dry-run']);
    const conflicts = preview.split('\n').find((line) => line.includes('conflicts ('));
    assert.ok(conflicts?.includes(policy === 'overwrite' ? 'will overwrite' : 'will back up'));
    assert.ok(!conflicts.includes(join(dir, 'docs')));
    for (const name of names) {
      assert.ok(conflicts.includes(join(dir, name)));
      assert.equal(read(dir, name), `original ${name}`);
    }
    assert.equal(existsSync(join(dir, 'Makefile')), false);
    const summary = success(args);
    const backupPaths = summary.split('\n').filter((line) => line.startsWith('backed up: '));
    for (const [file, original] of Object.entries(preserved)) {
      assert.deepEqual({
        listedAsConflict: conflicts.includes(join(dir, file)),
        content: read(dir, file),
        backedUp: existsSync(join(dir, `${file}.bak`)),
      }, { listedAsConflict: false, content: original, backedUp: false }, file);
    }
    assert.equal(backupPaths.length, policy === 'backup' ? names.length : 0);
    for (const name of names) {
      assert.notEqual(read(dir, name), `original ${name}`);
      const backup = name === 'AGENTS.md' ? 'AGENTS.md.bak.1' : `${name}.bak`;
      assert.equal(existsSync(join(dir, backup)), policy === 'backup');
      if (policy === 'backup') {
        assert.ok(backupPaths.includes(`backed up: ${join(dir, backup)}`));
        assert.equal(read(dir, backup), `original ${name}`);
      }
    }
    assert.equal(read(dir, 'AGENTS.md.bak'), 'older backup');
    assert.equal(read(dir, '.claude/local.txt'), 'unrelated');
    assert.equal(read(dir, 'docs/specs/.gitkeep'), 'original placeholder');
    assert.equal(read(dir, 'docs/specs/feature.md'), '# Feature');
    assert.equal(existsSync(join(dir, 'docs/specs/.gitkeep.bak')), false);
    assert.equal(existsSync(join(dir, 'docs/plans')), false);
  });
}

const invalidGitConfig = { ...process.env, GIT_CONFIG_COUNT: '1', GIT_CONFIG_KEY_0: 'invalid', GIT_CONFIG_VALUE_0: 'x' };

test('reports recoverable files and backups when git init fails in an existing tree', (t) => {
  const dir = sandbox(t);
  mkdirSync(join(dir, '.claude'));
  writeFileSync(join(dir, '.claude/settings.json'), 'MY SETTINGS');
  writeFileSync(join(dir, 'notes.txt'), 'KEEP');
  const result = cli(['--name', 'demo', '--template', 'server', '--dir', dir], { env: invalidGitConfig });
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /partial:/);
  assert.match(result.stderr, /backed up \(originals preserved/);
  const entries = result.stderr.split('\n').filter((line) => line.startsWith('  ')).map((line) => line.trim());
  assert.ok(entries.includes(join(dir, '.claude/settings.json')));
  assert.ok(entries.includes(join(dir, '.claude/settings.json.bak')));
  assert.ok(!entries.includes(dir));
  assert.ok(!entries.includes(join(dir, 'notes.txt')));
  assert.equal(read(dir, '.claude/settings.json.bak'), 'MY SETTINGS');
  assert.equal(read(dir, 'notes.txt'), 'KEEP');
});

test('reports a newly created directory when git init fails', (t) => {
  const dir = join(sandbox(t), 'demo');
  const result = cli(['--template', 'web', '--dir', dir], { env: invalidGitConfig });
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /partial:/);
  assert.ok(result.stderr.split('\n').includes(`  ${dir}`));
  assert.ok(existsSync(join(dir, 'AGENTS.md')));
});

test('rejects invalid inputs before creating a repository', (t) => {
  const dir = join(sandbox(t), 'demo');
  for (const [args, error] of [
    [[], /--template/],
    [['--template', 'unknown'], /--template/],
    [['--template', 'client', '--on-conflict', 'unknown'], /--on-conflict/],
    ...['My-App', '1app', 'a', 'app_x', 'a'.repeat(51)].map((name) => [
      ['--template', 'client', '--name', name], /project name/i,
    ]),
  ]) {
    const result = cli(['--dir', dir, ...args]);
    assert.notEqual(result.status, 0);
    assert.match(result.stderr, error);
    assert.equal(existsSync(dir), false);
  }
  for (const flag of ['--name', '--dir', '--on-conflict', '--template', '--description']) {
    for (const tail of [[], ['--dry-run']]) {
      const result = cli(['--dir', dir, '--template', 'server', flag, ...tail]);
      assert.notEqual(result.status, 0);
      assert.ok(result.stderr.includes(flag), result.stderr);
      assert.equal(existsSync(dir), false);
    }
  }
});

test('rejects empty and multiline descriptions before writing files', (t) => {
  const dir = join(sandbox(t), 'readme-demo');
  for (const description of ['', ' \t ', '第一行\n第二行', '第一行\r第二行', '末尾换行\r\n']) {
    const result = cli(['--dir', dir, '--template', 'server', '--description', description, '--no-git']);
    assert.notEqual(result.status, 0);
    assert.match(result.stderr, /description|定位|描述/i);
    assert.doesNotMatch(result.stderr, /unknown option/i);
    assert.equal(existsSync(dir), false);
  }
});

test('CLI rejects positional arguments and unknown options before writing files', (t) => {
  const dir = join(sandbox(t), 'demo');
  for (const unexpected of ['single', '--unknown-option']) {
    const result = cli([unexpected, '--template', 'server', '--dir', dir, '--no-git']);
    assert.notEqual(result.status, 0);
    assert.ok(result.stderr.includes(unexpected));
    assert.equal(existsSync(dir), false);
  }
});

test('CLI help shows how to initialize a project with options', () => {
  const help = success(['--help']);
  assert.match(help, /scaffold\.mjs\s+--template/);
  for (const { template } of stacks) assert.ok(help.includes(template));
});

test('skill examples pair the preview with an identical initialization command', () => {
  const skill = readFileSync(new URL('../SKILL.md', import.meta.url), 'utf8');
  const commands = [...skill.matchAll(/```bash\n([\s\S]*?)```/g)].map((match) => match[1]).join('\n');
  const stub = 'node() { printf \'%s\\0\' "$@"; printf \'\\1\'; }\n';
  const output = execFileSync('bash', ['-eu', '-c', stub + commands], { encoding: 'utf8', stdio: 'pipe' });
  const calls = output.split('\x01').filter(Boolean).map((call) => call.split('\0').slice(0, -1));
  const examples = calls.filter((args) => args.includes('--template'));
  assert.ok(examples.length >= 2);
  assert.equal(examples.length % 2, 0);
  for (let i = 0; i < examples.length; i += 2) {
    assert.ok(examples[i][1].startsWith('--'));
    assert.ok(examples[i].includes('--dry-run'));
    assert.deepEqual(examples[i].filter((arg) => arg !== '--dry-run'), examples[i + 1]);
  }
});
