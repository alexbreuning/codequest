// Dev-only: verifies Haskell and F# content against the real in-browser compilers.
// Open /check.html with optional filters:
//   ?lang=haskell|fsharp   one language
//   ?from=11&to=20         only levels 11–20 (1-based)
//   ?only=levels|problems|sandbox  only course levels, practice problems or sandbox examples
// APL content and APL problem solutions are covered by unit tests.
import { regions } from '../content';
import { runners, outputMatches, type LangId, type RunResult } from '../runners';
import { problems } from '../problems';
import { parseResults, program, starter } from '../problems/harness';
import { SANDBOX_EXAMPLES } from '../content/sandbox-examples';
import { parsonsProgram } from '../levels/parsons-check';

const out = document.getElementById('out')!;
const log = (s: string) => { out.textContent += s + '\n'; };
const q = new URLSearchParams(location.search);
const want = q.get('lang');
const from = Number(q.get('from') ?? 1);
const to = Number(q.get('to') ?? 1e9);
const only = q.get('only');
const results: { id: string; ok: boolean; detail?: string }[] = [];
(window as any).__check = { results, done: false };

type Job = { id: string; check: (run: (src: string) => Promise<RunResult>) => Promise<string | null> };

/** Runs jobs with a few in flight (each Haskell run is its own worker; F# shares one compiler). */
async function pool(lang: LangId, jobs: Job[]) {
  const runner = runners[lang];
  const width = lang === 'haskell' ? 4 : 1;
  let next = 0;
  const worker = async () => {
    while (next < jobs.length) {
      const job = jobs[next++];
      let detail: string | null;
      try { detail = await job.check((src) => runner.run(src)); } catch (e) { detail = String(e); }
      results.push({ id: job.id, ok: detail === null, detail: detail ?? undefined });
      log(`${detail === null ? 'PASS' : 'FAIL'} ${job.id}${detail ? '  ' + detail : ''}`);
    }
  };
  await Promise.all(Array.from({ length: width }, worker));
}

function levelJobs(regionId: LangId): Job[] {
  const region = regions.find((r) => r.id === regionId)!;
  const jobs: Job[] = [];
  region.levels.forEach((level, li) => {
    if (li + 1 < from || li + 1 > to) return;
    level.steps.forEach((s, i) => {
      const id = `${level.id} #${i + 1} ${s.type}`;
      if (s.type === 'predict') {
        jobs.push({ id, check: async (run) => {
          const r = await run(s.code);
          return r.ok && outputMatches(r.stdout, s.options[s.answer]) ? null : `got ${JSON.stringify(r.stdout)} ${r.stderr}`;
        } });
      } else if (s.type === 'code') {
        jobs.push({ id, check: async (run) => {
          const r = await run(s.harness ? `${s.solution}\n${s.harness}\n` : s.solution);
          let detail = r.ok && outputMatches(r.stdout, s.expected) ? '' : `solution got ${JSON.stringify(r.stdout)} ${r.stderr}`;
          const st = await run(s.harness ? `${s.starter}\n${s.harness}\n` : s.starter);
          if (st.ok && outputMatches(st.stdout, s.expected)) detail += ' | starter already passes';
          return detail || null;
        } });
      } else if (s.type === 'learn' && s.code && /^main\b|printfn/m.test(s.code)) {
        jobs.push({ id, check: async (run) => {
          const r = await run(s.code! + '\n');
          return r.ok ? null : `learn example fails: ${r.stderr}`;
        } });
      } else if (s.type === 'parsons' && (regionId === 'apl' || /main|printfn/.test(s.lines.join('\n') + (s.harness ?? '')))) {
        // Reordered answers are graded by comparing output with this reference run.
        jobs.push({ id, check: async (run) => {
          const r = await run(parsonsProgram(s, s.lines));
          return !r.ok ? r.stderr : r.stdout.trim() ? null : 'prints nothing, so reorderings cannot be compared';
        } });
      } else if (s.type === 'fill' && /main|printfn/.test(s.template)) {
        jobs.push({ id, check: async (run) => {
          let k = 0;
          const r = await run(s.template.replace(/___/g, () => s.blanks[k++][0]) + '\n');
          return r.ok ? null : r.stderr;
        } });
      }
    });
  });
  return jobs;
}

function problemJobs(lang: LangId): Job[] {
  return problems.map((p) => ({
    id: `problem ${p.id} (${lang})`,
    check: async (run) => {
      const r = await run(program(lang, p, p[lang].solution));
      const { outcomes } = parseResults(p, r.stdout);
      const bad = outcomes.map((o, i) => (o.status === 'pass' ? '' : `t${i + 1}:${JSON.stringify(o)}`)).filter(Boolean);
      let detail = bad.length ? `${bad.join(' ')} ${r.stderr}` : '';
      const st = await run(program(lang, p, starter(lang, p)));
      const so = parseResults(p, st.stdout).outcomes;
      if (so.every((o) => o.status === 'pass')) detail += ' | starter already passes';
      if (!so.some((o) => o.status === 'error' || o.status === 'fail') && !st.stderr) detail += ' | starter neither fails nor errors';
      return detail || null;
    },
  }));
}

function sandboxJobs(lang: LangId): Job[] {
  return SANDBOX_EXAMPLES[lang].map((ex) => ({
    id: `sandbox ${lang}: ${ex.title}`,
    check: async (run) => {
      const r = await run(ex.code);
      return r.ok && !r.stderr && r.stdout.trim() ? null : `ok=${r.ok} stdout=${JSON.stringify(r.stdout)} stderr=${r.stderr}`;
    },
  }));
}

(async () => {
  for (const lang of ['haskell', 'fsharp'] as LangId[]) {
    if (want && want !== lang) continue;
    log(`== ${lang}: loading runtime…`);
    await runners[lang].load((m) => log('   ' + m));
    const t0 = performance.now();
    if (!only || only === 'levels') await pool(lang, levelJobs(lang));
    if (!only || only === 'problems') await pool(lang, problemJobs(lang));
    if (!only || only === 'sandbox') await pool(lang, sandboxJobs(lang));
    log(`   (${lang} took ${Math.round((performance.now() - t0) / 1000)} s)`);
  }
  const failed = results.filter((r) => !r.ok);
  log(`\nDone: ${results.length - failed.length}/${results.length} passed`);
  if (failed.length) log('Failures:\n' + failed.map((f) => `  ${f.id}  ${f.detail ?? ''}`).join('\n'));
  (window as any).__check.done = true;
})();
